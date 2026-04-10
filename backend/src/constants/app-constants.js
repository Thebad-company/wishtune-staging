export const APP_NAME = "wishtune-api";

export const EMAIL_MODES = Object.freeze({
  LOG: "log",
  SMTP: "smtp",
  SENDGRID: "sendgrid",
});

export const DEFAULT_CONFIG = Object.freeze({
  PORT: 8787,
  HOST: "127.0.0.1",
  JSON_LIMIT_BYTES: 64 * 1024,
  RATE_LIMIT_WINDOW_MS: 60 * 1000,
  RATE_LIMIT_MAX_REQUESTS: 120,
  ALLOWED_ORIGINS: ["http://localhost:5173"],
  EMAIL_MODE: EMAIL_MODES.LOG,
  AUTH_REQUIRED: false,
  MAX_LEADS_IN_MEMORY: 1000,
  MAX_EMAIL_EVENTS_IN_MEMORY: 1000,
  LOG_LEVEL: "info",
  NODE_ENV: "development",
});
