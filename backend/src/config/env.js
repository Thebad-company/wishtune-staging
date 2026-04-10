import crypto from "node:crypto";

import { APP_NAME, DEFAULT_CONFIG, EMAIL_MODES } from "../constants/app-constants.js";
import { DEFAULT_AUTH_SETTINGS } from "../constants/auth-constants.js";
import { decrypt } from "../utils/crypto-utils.js";

const MASTER_KEY = String(process.env.MASTER_KEY || "").trim();

const maybeDecrypt = (value) => {
  const str = String(value || "").trim();
  if (str.startsWith("enc:")) {
    if (!MASTER_KEY) {
      throw new Error("MASTER_KEY must be set to decrypt encrypted environment variables");
    }
    try {
      return decrypt(str.slice(4), MASTER_KEY);
    } catch (error) {
      throw new Error(`Failed to decrypt environment variable: ${error.message}`);
    }
  }
  return str;
};

const parseInteger = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }

  const normalized = String(value).trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "yes";
};

const parseSameSite = (value, fallback) => {
  const normalized = String(value || fallback).trim().toLowerCase();
  if (normalized === "strict" || normalized === "none") {
    return normalized;
  }

  return "lax";
};

const parseAllowedOrigins = (value) => {
  const raw = String(value || DEFAULT_CONFIG.ALLOWED_ORIGINS.join(","));
  return raw
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

const parseEmailMode = (value) => {
  const normalized = String(value || DEFAULT_CONFIG.EMAIL_MODE).trim().toLowerCase();
  const supportedModes = new Set(Object.values(EMAIL_MODES));
  return supportedModes.has(normalized) ? normalized : DEFAULT_CONFIG.EMAIL_MODE;
};

const parseCodeLength = (value) => {
  const parsed = parseInteger(value, DEFAULT_AUTH_SETTINGS.CODE_LENGTH);
  if (parsed < 4) return 4;
  if (parsed > 8) return 8;
  return parsed;
};

const parseCookieName = (value) => {
  const normalized = String(value || DEFAULT_AUTH_SETTINGS.JWT_COOKIE_NAME).trim();
  if (/^[A-Za-z0-9_-]+$/.test(normalized)) {
    return normalized;
  }

  return DEFAULT_AUTH_SETTINGS.JWT_COOKIE_NAME;
};

const parseOptionalString = (value) => {
  const normalized = String(value || "").trim();
  return normalized || undefined;
};

const parseHost = (value, nodeEnv) => {
  const normalized = String(value || "").trim();

  if (nodeEnv === "production") {
    if (!normalized) {
      return "0.0.0.0";
    }

    const lowered = normalized.toLowerCase();
    if (lowered === "127.0.0.1" || lowered === "localhost" || lowered === "::1") {
      return "0.0.0.0";
    }

    return normalized;
  }

  if (normalized) {
    return normalized;
  }

  return DEFAULT_CONFIG.HOST;
};

const jsonLimitBytes = parseInteger(process.env.MAX_BODY_BYTES, DEFAULT_CONFIG.JSON_LIMIT_BYTES);
const authRequired = parseBoolean(process.env.AUTH_REQUIRED, DEFAULT_CONFIG.AUTH_REQUIRED);
const nodeEnv = String(process.env.NODE_ENV || DEFAULT_CONFIG.NODE_ENV).trim().toLowerCase();
const configuredJwtSecret = String(process.env.JWT_SECRET || process.env.AUTH_TOKEN_SECRET || "").trim();
if (nodeEnv === "production" && !configuredJwtSecret) {
  throw new Error("JWT_SECRET (or AUTH_TOKEN_SECRET) must be set in production");
}

if (configuredJwtSecret && configuredJwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters long");
}

const jwtSecret = maybeDecrypt(configuredJwtSecret) || crypto.randomBytes(48).toString("hex");
const authDebugCodeEnabled = parseBoolean(process.env.AUTH_DEBUG_CODE_ENABLED, false);
const cookieSecure = parseBoolean(process.env.AUTH_COOKIE_SECURE, nodeEnv === "production");
const cookieSameSite = parseSameSite(
  process.env.AUTH_COOKIE_SAME_SITE,
  DEFAULT_AUTH_SETTINGS.JWT_COOKIE_SAME_SITE,
);

if (cookieSameSite === "none" && !cookieSecure) {
  throw new Error("AUTH_COOKIE_SAME_SITE=none requires AUTH_COOKIE_SECURE=true");
}

export const config = Object.freeze({
  app: {
    name: APP_NAME,
  },
  server: {
    port: parseInteger(process.env.PORT, DEFAULT_CONFIG.PORT),
    host: parseHost(process.env.HOST, nodeEnv),
    jsonLimit: `${jsonLimitBytes}b`,
  },
  security: {
    allowedOrigins: parseAllowedOrigins(process.env.ALLOWED_ORIGINS),
    rateLimit: {
      windowMs: parseInteger(
        process.env.RATE_LIMIT_WINDOW_MS,
        DEFAULT_CONFIG.RATE_LIMIT_WINDOW_MS,
      ),
      maxRequests: parseInteger(
        process.env.RATE_LIMIT_MAX_REQUESTS,
        DEFAULT_CONFIG.RATE_LIMIT_MAX_REQUESTS,
      ),
    },
  },
  email: {
    mode: parseEmailMode(process.env.EMAIL_MODE),
    from: String(process.env.EMAIL_FROM || "").trim(),
    sendgridApiKey: maybeDecrypt(process.env.SENDGRID_API_KEY),
    smtp: {
      host: String(process.env.SMTP_HOST || "").trim(),
      port: parseInteger(process.env.SMTP_PORT, 587),
      secure: parseBoolean(process.env.SMTP_SECURE, false),
      user: String(process.env.SMTP_USER || "").trim(),
      pass: maybeDecrypt(process.env.SMTP_PASS),
    },
  },
  auth: {
    required: authRequired,
    jwtSecret,
    jwtIssuer: APP_NAME,
    jwtAlgorithms: ["HS256"],
    jwtExpiresIn: String(
      process.env.JWT_EXPIRES_IN || DEFAULT_AUTH_SETTINGS.JWT_EXPIRES_IN,
    ).trim(),
    codeLength: parseCodeLength(process.env.AUTH_CODE_LENGTH),
    codeTtlMs: parseInteger(process.env.AUTH_CODE_TTL_MS, DEFAULT_AUTH_SETTINGS.CODE_TTL_MS),
    maxCodeAttempts: parseInteger(
      process.env.AUTH_CODE_MAX_ATTEMPTS,
      DEFAULT_AUTH_SETTINGS.MAX_ATTEMPTS,
    ),
    debugCodeEnabled: authDebugCodeEnabled && nodeEnv !== "production",
    cookie: {
      name: parseCookieName(process.env.AUTH_COOKIE_NAME),
      maxAgeMs: parseInteger(
        process.env.AUTH_COOKIE_MAX_AGE_MS,
        DEFAULT_AUTH_SETTINGS.JWT_COOKIE_MAX_AGE_MS,
      ),
      sameSite: cookieSameSite,
      secure: cookieSecure,
      domain: parseOptionalString(process.env.AUTH_COOKIE_DOMAIN),
      path: DEFAULT_AUTH_SETTINGS.JWT_COOKIE_PATH,
    },
    rateLimit: {
      requestCodeWindowMs: parseInteger(
        process.env.AUTH_REQUEST_LIMIT_WINDOW_MS,
        DEFAULT_AUTH_SETTINGS.REQUEST_CODE_WINDOW_MS,
      ),
      requestCodeMax: parseInteger(
        process.env.AUTH_REQUEST_LIMIT_MAX,
        DEFAULT_AUTH_SETTINGS.REQUEST_CODE_MAX,
      ),
      verifyCodeWindowMs: parseInteger(
        process.env.AUTH_VERIFY_LIMIT_WINDOW_MS,
        DEFAULT_AUTH_SETTINGS.VERIFY_CODE_WINDOW_MS,
      ),
      verifyCodeMax: parseInteger(
        process.env.AUTH_VERIFY_LIMIT_MAX,
        DEFAULT_AUTH_SETTINGS.VERIFY_CODE_MAX,
      ),
    },
  },
  storage: {
    maxLeads: parseInteger(process.env.MAX_LEADS_IN_MEMORY, DEFAULT_CONFIG.MAX_LEADS_IN_MEMORY),
    maxEmailEvents: parseInteger(
      process.env.MAX_EMAIL_EVENTS_IN_MEMORY,
      DEFAULT_CONFIG.MAX_EMAIL_EVENTS_IN_MEMORY,
    ),
  },
  cashfree: {
    appId: String(process.env.CASHFREE_APP_ID || "").trim(),
    secretKey: String(process.env.CASHFREE_SECRET_KEY || "").trim(),
    env: String(process.env.CASHFREE_ENV || "sandbox").trim().toLowerCase(),
  },
  logging: {
    level: String(process.env.LOG_LEVEL || DEFAULT_CONFIG.LOG_LEVEL).trim().toLowerCase(),
    nodeEnv,
  },
  admin: {
    emails: String(process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  },
  googleSheet: {
    webhookUrl: String(process.env.GOOGLE_SHEET_WEBHOOK_URL || "").trim(),
  },
});
