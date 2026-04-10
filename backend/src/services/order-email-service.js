import { EMAIL_MODES } from "../constants/app-constants.js";
import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";
import { sanitizePlainText } from "../utils/sanitize.js";
import { nowIso } from "../utils/time.js";
import { buildOrderEmailHtml } from "./email/template-builder.js";

const normalizeOrderItems = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => ({
    id: sanitizePlainText(item.id || ""),
    title: sanitizePlainText(item.title),
    quantity: Number.isFinite(item.quantity) ? item.quantity : 1,
    unitPrice: Number.isFinite(item.unitPrice) ? item.unitPrice : 0,
    deliveryUrl: sanitizePlainText(item.deliveryUrl),
  }));
};

export const createOrderEmailService = ({ emailConfig, orderModel, providers }) => ({
  async sendOrderEmail({ order, authEmail }) {
    const normalizedOrder = {
      id: sanitizePlainText(order.id),
      email: sanitizePlainText(order.email).toLowerCase(),
      items: normalizeOrderItems(order.items),
      gatewayPaymentId: order.gatewayPaymentId || null,
    };

    const normalizedAuthEmail = sanitizePlainText(authEmail || "").toLowerCase();
    if (normalizedAuthEmail && normalizedAuthEmail !== normalizedOrder.email) {
      throw new AppError(HTTP_STATUS.BAD_REQUEST, "Checkout email must match logged-in account", {
        code: "ACCOUNT_EMAIL_MISMATCH",
      });
    }

    const provider = providers[emailConfig.mode];
    if (!provider) {
      throw new AppError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Unsupported email mode configuration",
        {
          code: "UNSUPPORTED_EMAIL_MODE",
        },
      );
    }

    const purchasedAt = nowIso();
    const subject = `[Wishtune Access] ${normalizedOrder.id}`;
    const html = buildOrderEmailHtml(normalizedOrder);

    try {
      // Record the purchase FIRST so the user's library is populated
      // even if the email send has a transient failure.
      await orderModel.recordPurchase({
        email: normalizedOrder.email,
        orderId: normalizedOrder.id,
        items: normalizedOrder.items,
        purchasedAt,
        gatewayPaymentId: normalizedOrder.gatewayPaymentId,
      });

      await provider.send({
        to: normalizedOrder.email,
        subject,
        html,
        orderId: normalizedOrder.id,
        itemCount: normalizedOrder.items.length,
      });

      await orderModel.createEmailEvent({
        orderId: normalizedOrder.id,
        email: normalizedOrder.email,
        provider: emailConfig.mode,
        status: "sent",
        sentAt: nowIso(),
      });
    } catch (error) {
      // Purchase is already recorded above — only log the email failure.
      await orderModel.createEmailEvent({
        orderId: normalizedOrder.id,
        email: normalizedOrder.email,
        provider: emailConfig.mode,
        status: "failed",
        sentAt: nowIso(),
      });
      throw error;
    }

    return {
      mode: emailConfig.mode,
      orderId: normalizedOrder.id,
    };
  },
});

export const getSupportedEmailModes = () => Object.values(EMAIL_MODES);
