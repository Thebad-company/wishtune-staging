import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

export const createPaymentController = ({ paymentService }) => ({
  async createCashfreeOrder(req, res) {
    const { orderId, orderAmount, customerPhone, customerName, items, returnUrl } = req.body;
    
    if (!orderId || !orderAmount || !Array.isArray(items) || items.length === 0) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Missing required order parameters", {
        code: "MISSING_PARAMETERS",
      });
    }

    // Cashfree only accepts numbers with 2 decimal places max
    const normalizedAmount = Number(orderAmount).toFixed(2);

    const result = await paymentService.createOrder({
      orderId,
      orderAmount: normalizedAmount,
      customerEmail: req.auth.email,
      customerPhone,
      customerName,
      items,
      returnUrl,
    });

    res.status(HTTP_STATUS.OK).json({
      ok: true,
      paymentSessionId: result.paymentSessionId,
      orderId: result.orderId,
    });
  },

  async handleCashfreeWebhook(req, res) {
    try {
      // Cashfree sends the raw body for signature verification
      const rawBody = req.rawBody || JSON.stringify(req.body);
      const signature = req.headers["x-webhook-signature"];
      const timestamp = req.headers["x-webhook-timestamp"];

      if (!signature || !timestamp) {
         return res.status(HTTP_STATUS.BAD_REQUEST).json({ ok: false, message: "Missing signature headers" });
      }

      const isValid = paymentService.verifyWebhookSignature(rawBody, signature, timestamp);
      
      if (!isValid) {
         return res.status(HTTP_STATUS.UNAUTHORIZED).json({ ok: false, message: "Invalid signature" });
      }

      const result = await paymentService.handleWebhookPayload(req.body, rawBody);
      // We acknowledge the webhook receipt successfully so Cashfree stops retrying
      res.status(HTTP_STATUS.OK).json({ ok: true, received: true });
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({ ok: false, message: "Webhook processing failed" });
    }
  },

  // Called from ThankYouPage after Cashfree redirect — verifies with Cashfree and records purchase
  async verifyAndRecord(req, res) {
    const { orderId } = req.body;

    if (!orderId) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "orderId is required", { code: "MISSING_ORDER_ID" });
    }

    const items = await paymentService.verifyPaymentAndRecord({
      orderId,
      userEmail: req.auth.email,
    });

    res.status(HTTP_STATUS.OK).json({ ok: true, items });
  },

  // Called from "Sync Library" button — checks all pending orders for the user and fulfills any that are PAID
  async syncUserLibrary(req, res) {
    const items = await paymentService.syncUserLibrary({ userEmail: req.auth.email });
    res.status(HTTP_STATUS.OK).json({ ok: true, items });
  },

  // Admin: manually re-sync a specific order from Cashfree
  async syncOrder(req, res) {
    const { orderId } = req.params;
    if (!orderId) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "orderId param is required", { code: "MISSING_ORDER_ID" });
    }

    const items = await paymentService.verifyPaymentAndRecord({
      orderId,
      userEmail: req.auth.email,
    });

    res.status(HTTP_STATUS.OK).json({ ok: true, items });
  },

  // Admin: list recent payment attempts
  async listOrders(req, res) {
    const orders = await paymentService.listRecentOrders();
    res.status(HTTP_STATUS.OK).json({ ok: true, orders });
  },
});
