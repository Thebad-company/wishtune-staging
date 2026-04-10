import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

export const validateBody = (schema) => (req, _res, next) => {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message = firstIssue?.message || "Invalid request payload";

    next(
      new AppError(HTTP_STATUS.BAD_REQUEST, message, {
        code: "VALIDATION_ERROR",
        details: parsed.error.flatten(),
      }),
    );
    return;
  }

  req.validatedBody = parsed.data;
  next();
};
