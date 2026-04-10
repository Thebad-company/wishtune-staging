import { HTTP_STATUS } from "../constants/http-status.js";

export class AppError extends Error {
  constructor(statusCode, message, options = {}) {
    super(message);

    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = options.code || "APP_ERROR";
    this.details = options.details;
    this.expose = options.expose ?? statusCode < HTTP_STATUS.INTERNAL_SERVER_ERROR;
    this.cause = options.cause;
  }
}

export const isAppError = (error) => error instanceof AppError;
