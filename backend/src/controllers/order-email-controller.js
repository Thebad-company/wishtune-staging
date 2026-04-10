import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

export const createOrderEmailController = ({ orderEmailService, orderModel }) => ({
  async sendOrderEmail(req, res) {
    await orderEmailService.sendOrderEmail({
      order: req.validatedBody,
      authEmail: req.auth?.email || "",
    });
    res.status(HTTP_STATUS.OK).json({ ok: true });
  },

  async recordPurchase(req, res) {
    const { orderId, email, items } = req.body;
    const authEmail = req.auth?.email;

    // Verify the email matches the authenticated user
    if (authEmail && authEmail.toLowerCase() !== email.toLowerCase()) {
      throw new AppError(HTTP_STATUS.FORBIDDEN, "Email mismatch", {
        code: "EMAIL_MISMATCH",
      });
    }

    // Record the purchase directly
    await orderModel.recordPurchase({
      email,
      orderId,
      items,
      purchasedAt: new Date().toISOString()
    });

    res.status(HTTP_STATUS.OK).json({
      ok: true,
      message: "Purchase recorded successfully"
    });
  }
});
