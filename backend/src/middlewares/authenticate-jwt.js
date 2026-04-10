import jwt from "jsonwebtoken";

import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

const parseBearerToken = (authHeader) => {
  if (!authHeader) {
    return "";
  }

  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Bearer" || !token) {
    return "";
  }

  return token.trim();
};

const parseCookieHeader = (cookieHeader) => {
  const cookies = {};
  if (!cookieHeader) {
    return cookies;
  }

  cookieHeader.split(";").forEach((segment) => {
    const [rawKey, ...rawValue] = segment.split("=");
    const key = String(rawKey || "").trim();
    if (!key) {
      return;
    }

    const value = String(rawValue.join("=") || "").trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  });

  return cookies;
};

export const createJwtVerificationMiddleware = ({
  required,
  jwtSecret,
  jwtIssuer,
  jwtAlgorithms,
  cookieName,
}) => (req, _res, next) => {
  const bearerToken = parseBearerToken(req.get("authorization"));
  const cookies = parseCookieHeader(req.get("cookie"));
  const token = bearerToken || cookies[cookieName] || "";
  const secret = String(jwtSecret || "").trim();

  // If auth is not required and no token provided, skip verification
  if (!required && !token) {
    req.auth = null;
    next();
    return;
  }

  // If no secret configured and not required, skip
  if (!secret && !required) {
    req.auth = null;
    next();
    return;
  }

  // If token is required but not provided, error
  if (!token && required) {
    next(
      new AppError(HTTP_STATUS.UNAUTHORIZED, "Authorization token is required", {
        code: "AUTH_TOKEN_REQUIRED",
      }),
    );
    return;
  }

  // If no secret configured but required, error
  if (!secret && required) {
    next(
      new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "JWT secret is not configured", {
        code: "JWT_SECRET_MISSING",
      }),
    );
    return;
  }

  // If token is provided, verify it
  if (token) {
    if (!secret) {
      next(
        new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "JWT secret is not configured", {
          code: "JWT_SECRET_MISSING",
        }),
      );
      return;
    }

    try {
      const claims = jwt.verify(token, secret, {
        issuer: jwtIssuer,
        algorithms: jwtAlgorithms,
      });
      req.auth = claims;
      next();
    } catch {
      if (!required) {
        req.auth = null;
        next();
        return;
      }

      next(
        new AppError(HTTP_STATUS.UNAUTHORIZED, "Invalid or expired authorization token", {
          code: "INVALID_AUTH_TOKEN",
        }),
      );
    }
  } else {
    // No token provided and not required
    req.auth = null;
    next();
  }
};
