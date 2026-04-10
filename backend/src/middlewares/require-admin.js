import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";
import { config } from "../config/env.js";

export const createRequireAdminMiddleware = () => {
  return (req, res, next) => {
    try {
      // The user must be authenticated first (via requireJwt)
      const user = req.auth;
      
      if (!user || !user.email) {
        throw new AppError(HTTP_STATUS.UNAUTHORIZED, "Authentication required", {
          code: "AUTH_REQUIRED",
        });
      }

      const adminEmails = config.admin.emails;
      if (!adminEmails.includes(user.email.toLowerCase())) {
        throw new AppError(HTTP_STATUS.FORBIDDEN, "Admin access required", {
          code: "ADMIN_REQUIRED",
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
