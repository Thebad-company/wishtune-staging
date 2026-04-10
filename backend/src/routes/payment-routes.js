import { Router } from "express";
import { asyncHandler } from "../utils/async-handler.js";

export const createPaymentRoutes = ({ paymentController, requireJwt }) => {
  const router = Router();

  // Secure route for generating Cashfree orders, requires authenticated user
  router.post(
    "/api/payment/create-order",
    requireJwt,
    asyncHandler(paymentController.createCashfreeOrder),
  );

  // Verify Cashfree payment and record purchase in user library
  router.post(
    "/api/payment/verify-and-record",
    requireJwt,
    asyncHandler(paymentController.verifyAndRecord),
  );

  // Secure route to sync the entire library (check all pending orders)
  router.post(
    "/api/payment/sync-library",
    requireJwt,
    asyncHandler(paymentController.syncUserLibrary),
  );

  // Public webhook route for Cashfree callbacks. Signature is verified in the controller.
  router.post(
    "/api/payment/webhook",
    asyncHandler(paymentController.handleCashfreeWebhook),
  );

  // Admin route to manually sync an order status from Cashfree
  router.post(
    "/api/payment/sync-order/:orderId",
    requireJwt,
    asyncHandler(paymentController.syncOrder),
  );

  // Admin route to list recent payment attempts
  router.get(
    "/api/payment/list-orders",
    requireJwt,
    asyncHandler(paymentController.listOrders),
  );

  return router;
};
