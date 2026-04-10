import pinoHttp from "pino-http";

import { logger } from "../config/logger.js";

export const requestLogger = pinoHttp({
  logger,
  customSuccessMessage(req, res) {
    return `${req.method} ${req.originalUrl} completed with ${res.statusCode}`;
  },
  customErrorMessage(req, res) {
    return `${req.method} ${req.originalUrl} failed with ${res.statusCode}`;
  },
});
