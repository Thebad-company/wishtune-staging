import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError, isAppError } from "../utils/app-error.js";

const normalizeError = (error) => {
  if (isAppError(error)) {
    return error;
  }

  if (error?.type === "entity.too.large") {
    return new AppError(HTTP_STATUS.PAYLOAD_TOO_LARGE, "Request body too large", {
      code: "PAYLOAD_TOO_LARGE",
    });
  }

  if (error?.type === "entity.parse.failed" || error instanceof SyntaxError) {
    return new AppError(HTTP_STATUS.BAD_REQUEST, "Invalid JSON payload", {
      code: "INVALID_JSON",
    });
  }

  return new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Internal server error", {
    code: "INTERNAL_SERVER_ERROR",
    expose: false,
    cause: error,
  });
};

export const notFoundHandler = (_req, _res, next) => {
  next(
    new AppError(HTTP_STATUS.NOT_FOUND, "Not found", {
      code: "NOT_FOUND",
    }),
  );
};

export const errorHandler = (error, req, res, _next) => {
  const appError = normalizeError(error);
  const requestLogger = req.log;

  const logContext = {
    method: req.method,
    url: req.originalUrl,
    statusCode: appError.statusCode,
    code: appError.code,
    details: appError.details,
  };

  if (appError.statusCode >= HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    requestLogger?.error(logContext, appError.message);
  } else {
    requestLogger?.warn(logContext, appError.message);
  }

  res.status(appError.statusCode).json({
    error: appError.expose ? appError.message : "Internal server error",
    code: appError.code,
  });
};
