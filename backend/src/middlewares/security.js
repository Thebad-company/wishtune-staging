import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

const isLocalDevOrigin = (origin) => {
  try {
    const parsed = new URL(origin);
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

export const createSecurityMiddlewares = ({
  allowedOrigins,
  rateLimitConfig,
  allowLocalhostDev,
}) => {
  const allowList = new Set(allowedOrigins);
  const isOriginAllowed = (origin) =>
    allowList.has(origin) || (allowLocalhostDev && isLocalDevOrigin(origin));

  const enforceAllowedOrigin = (req, _res, next) => {
    const origin = req.get("origin");
    if (!origin || isOriginAllowed(origin)) {
      next();
      return;
    }

    next(
      new AppError(HTTP_STATUS.FORBIDDEN, "Origin not allowed", {
        code: "ORIGIN_NOT_ALLOWED",
      }),
    );
  };

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || isOriginAllowed(origin)) {
        callback(null, true);
        return;
      }

      callback(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
    maxAge: 600,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  const corsMiddlewareWithPNA = (req, res, next) => {
    // Handle Private Network Access preflights (browser calling localhost from remote origin)
    if (req.method === "OPTIONS" && req.get("Access-Control-Request-Private-Network")) {
      res.setHeader("Access-Control-Allow-Private-Network", "true");
    }
    return corsMiddleware(req, res, next);
  };

  const rateLimiter = rateLimit({
    windowMs: rateLimitConfig.windowMs,
    limit: rateLimitConfig.maxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    handler(_req, _res, next) {
      next(
        new AppError(HTTP_STATUS.TOO_MANY_REQUESTS, "Too many requests", {
          code: "RATE_LIMITED",
        }),
      );
    },
  });

  return {
    helmetMiddleware: helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }),
    enforceAllowedOrigin,
    corsMiddleware: corsMiddlewareWithPNA,
    rateLimiter,
  };
};
