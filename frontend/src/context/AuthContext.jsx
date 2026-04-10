import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import {
  fetchCurrentUser,
  fetchLibrary,
  logoutAuthSession,
  requestAuthCode,
  verifyAuthCode,
} from "../utils/authClient";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("wishtune_auth_token"));
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [library, setLibrary] = useState([]);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchUserLibrary = async (authToken, active) => {
      setIsLibraryLoading(true);
      try {
        const libResponse = await fetchLibrary({ token: authToken });
        if (active) {
          setLibrary(libResponse.items || []);
        }
      } catch (err) {
        console.error("Failed to fetch library in AuthContext", err);
      } finally {
        if (active) setIsLibraryLoading(false);
      }
    };

    const loadUser = async () => {
      setIsAuthLoading(true);
      try {
        const response = await fetchCurrentUser({ token });
        if (!active) return;
        setUser(response.user || null);
      } catch (error) {
        if (!active) return;
        if (error?.code !== "AUTH_TOKEN_REQUIRED" && error?.code !== "INVALID_AUTH_TOKEN") {
          console.error("Failed to restore auth session", error);
        }
        setUser(null);
        setToken(null);
        localStorage.removeItem("wishtune_auth_token");
      } finally {
        if (active) {
          setIsAuthLoading(false);
          // If we have a user and token, fetch their library
          if (token) {
            fetchUserLibrary(token, active);
          }
        }
      }
    };

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user?.email),
      isAuthLoading,
      async requestCode({ email }) {
        return requestAuthCode({ email });
      },
      async verifyCode({ email, code, phone }) {
        const response = await verifyAuthCode({ email, code, phone });
        if (response?.token) {
          setToken(response.token);
          localStorage.setItem("wishtune_auth_token", response.token);
        }
        if (response?.user) {
          setUser(response.user || null);
          // Fetch library immediately after successful login
          if (response.token) {
            const lib = await fetchLibrary({ token: response.token });
            setLibrary(lib.items || []);
          }
        }
        return response;
      },
      isOwned(productId) {
        if (!library) return false;
        return library.some(item => item.id === productId);
      },
      async logout() {
        try {
          await logoutAuthSession({ token });
        } catch (error) {
          if (error?.code !== "AUTH_TOKEN_REQUIRED") {
            console.error("Logout request failed", error);
          }
        } finally {
          setUser(null);
          setToken(null);
          setLibrary([]);
          localStorage.removeItem("wishtune_auth_token");
        }
      },
      async refreshUser() {
        const response = await fetchCurrentUser({ token });
        setUser(response.user || null);
        return response?.user || null;
      },
      clearUser() {
        setUser(null);
      },
    }),
    [user, token, isAuthLoading, library, isLibraryLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
