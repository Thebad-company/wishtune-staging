import { Router } from "express";

import { asyncHandler } from "../utils/async-handler.js";
import { requestCodeSchema, verifyCodeSchema } from "../validators/auth-validator.js";

export const createAuthRoutes = ({
  authController,
  validateBody,
  requireJwt,
  optionalJwt,
  requestCodeRateLimit,
  verifyCodeRateLimit,
}) => {
  const router = Router();

  router.post(
    "/api/auth/request-code",
    requestCodeRateLimit,
    validateBody(requestCodeSchema),
    asyncHandler(authController.requestCode),
  );

  router.post(
    "/api/auth/verify-code",
    verifyCodeRateLimit,
    validateBody(verifyCodeSchema),
    asyncHandler(authController.verifyCode),
  );

  router.post(
    "/api/auth/logout",
    asyncHandler(authController.logout),
  );

  router.get(
    "/api/auth/me",
    optionalJwt,
    asyncHandler(authController.getMe),
  );

  return router;
};
