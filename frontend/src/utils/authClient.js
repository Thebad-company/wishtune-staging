const getApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (envUrl) return String(envUrl).replace(/\/$/, "");
  
  // Hardcoded fallback for production if variable is missing
  // This ensures things work on Vercel even if env vars aren't set yet
  return "https://wishtune.onrender.com";
};

export const resolveApiUrl = (path) => {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return `${getApiBaseUrl()}${path}`;
};

const parseJsonSafely = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const requestJson = async ({ path, method = "GET", body, token }) => {
  const headers = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response;
  try {
    const requestUrl = resolveApiUrl(path);
    response = await fetch(requestUrl, {
      method,
      headers,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    const apiBaseUrl = getApiBaseUrl();
    const isDev = Boolean(import.meta.env.DEV);
    const targetHint = apiBaseUrl || "same-origin /api";
    const helpHint = isDev
      ? "Run: cd backend && npm run dev (expects http://127.0.0.1:8787)."
      : "Check frontend VITE_API_BASE_URL and backend ALLOWED_ORIGINS.";

    const error = new Error(`Cannot connect to API server (${targetHint}). ${helpHint}`);
    error.code = "API_UNREACHABLE";
    throw error;
  }

  const payload = await parseJsonSafely(response);

  if (!response.ok) {
    const fallbackMessage =
      response.status >= 500
        ? "API server is currently unavailable."
        : "Request failed";
    const message = payload?.error || payload?.message || fallbackMessage;
    const error = new Error(message);
    error.code = payload?.code || "REQUEST_FAILED";
    throw error;
  }

  return payload;
};

export const requestAuthCode = ({ email }) =>
  requestJson({
    path: "/api/auth/request-code",
    method: "POST",
    body: { email },
  });

export const verifyAuthCode = ({ email, code, phone }) =>
  requestJson({
    path: "/api/auth/verify-code",
    method: "POST",
    body: { email, code, phone },
  });

export const fetchCurrentUser = ({ token } = {}) =>
  requestJson({
    path: "/api/auth/me",
    method: "GET",
    token,
  });

export const logoutAuthSession = ({ token } = {}) =>
  requestJson({
    path: "/api/auth/logout",
    method: "POST",
    token,
  });

export const fetchLibrary = ({ token } = {}) =>
  requestJson({
    path: "/api/library",
    method: "GET",
    token,
  });

export const createCashfreeOrder = ({ body, token }) =>
  requestJson({
    path: "/api/payment/create-order",
    method: "POST",
    body,
    token, // Requires JWT token of the logged-in user
  });
