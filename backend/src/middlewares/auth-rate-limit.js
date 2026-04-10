import rateLimit from "express-rate-limit";

import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";
import { sanitizePlainText } from "../utils/sanitize.js";

const normalizeEmail = (value) => sanitizePlainText(value || "").toLowerCase();

const keyByIpAndEmail = (req, prefix) => {
  const ip = req.ip || req.socket?.remoteAddress || "unknown-ip";
  const email = normalizeEmail(req.body?.email);
  return `${prefix}:${ip}:${email || "unknown-email"}`;
};

const createLimiter = ({ windowMs, limit, keyPrefix, message, code }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator(req) {
      return keyByIpAndEmail(req, keyPrefix);
    },
    handler(_req, _res, next) {
      next(
        new AppError(HTTP_STATUS.TOO_MANY_REQUESTS, message, {
          code,
        }),
      );
    },
  });

export const createAuthRateLimiters = ({ rateLimitConfig }) => ({
  requestCodeLimiter: createLimiter({
    windowMs: rateLimitConfig.requestCodeWindowMs,
    limit: rateLimitConfig.requestCodeMax,
    keyPrefix: "auth-request-code",
    message: "Too many OTP requests. Please try again later.",
    code: "AUTH_REQUEST_RATE_LIMITED",
  }),
  verifyCodeLimiter: createLimiter({
    windowMs: rateLimitConfig.verifyCodeWindowMs,
    limit: rateLimitConfig.verifyCodeMax,
    keyPrefix: "auth-verify-code",
    message: "Too many verification attempts. Please request a new code.",
    code: "AUTH_VERIFY_RATE_LIMITED",
  }),
});
