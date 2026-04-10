import { Router } from "express";

import { asyncHandler } from "../utils/async-handler.js";
import { sendOrderEmailSchema } from "../validators/order-validator.js";

export const createOrderRoutes = ({ orderEmailController, validateBody, requireJwt, requireAdmin }) => {
  const router = Router();

  // ONLY Admins can manually trigger order emails & purchases without payment verification
  router.post(
    "/api/email/send-order",
    requireJwt,
    requireAdmin,
    validateBody(sendOrderEmailSchema),
    asyncHandler(orderEmailController.sendOrderEmail),
  );

  router.post(
    "/api/order/record-purchase",
    requireJwt,
    requireAdmin,
    asyncHandler(orderEmailController.recordPurchase),
  );

  return router;
};
