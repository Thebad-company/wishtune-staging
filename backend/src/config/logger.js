import pino from "pino";

import { config } from "./env.js";

export const logger = pino({
  level: config.logging.level,
  base: {
    service: config.app.name,
    env: config.logging.nodeEnv,
  },
  redact: {
    paths: ["req.headers.authorization", "req.headers.cookie", "res.headers['set-cookie']"],
    censor: "[REDACTED]",
  },
});
