import crypto from "node:crypto";
import { HTTP_STATUS } from "../constants/http-status.js";
import { AppError } from "../utils/app-error.js";

const CASHFREE_API_URLS = {
  sandbox: "https://sandbox.cashfree.com/pg",
  production: "https://api.cashfree.com/pg",
};

export const createPaymentService = ({ config, orderModel, orderEmailService, googleSheetService }) => {
  const syncedOrders = new Set(); // Simple in-memory deduping

  const syncOrderToSheet = async (type, order) => {
    if (!googleSheetService) return;
    if (syncedOrders.has(order.id)) return;
    
    syncedOrders.add(order.id);
    // Keep set small
    if (syncedOrders.size > 100) syncedOrders.delete(syncedOrders.values().next().value);

    await googleSheetService.appendData("ORDER", {
        orderId: order.id,
        email: order.email,
        phone: order.phone || "",
        amount: order.amount,
        items: order.items.map(i => i.title).join(", "),
        gatewayPaymentId: order.gatewayPaymentId,
        capturedAt: new Date().toISOString()
    }).catch(err => {
        syncedOrders.delete(order.id);
        console.error("Sheet Sync (Order) Fail:", err);
    });
  };

  const getHeaders = () => {
    const { appId, secretKey } = config.cashfree;
    if (!appId || !secretKey) {
      throw new AppError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Cashfree credentials are not configured",
        { code: "CASHFREE_NOT_CONFIGURED" }
      );
    }

    return {
      "Content-Type": "application/json",
      "x-api-version": "2023-08-01",
      "x-client-id": appId,
      "x-client-secret": secretKey,
    };
  };

  const getBaseUrl = () => {
    return CASHFREE_API_URLS[config.cashfree.env] || CASHFREE_API_URLS.sandbox;
  };

  return {
    async createOrder({ orderId, orderAmount, customerEmail, customerPhone, customerName, items, returnUrl }) {
      // 0. Verify that the user doesn't already own any of these items
      const existingLibrary = await orderModel.getLibraryByEmail(customerEmail);
      const ownedItemIds = new Set(existingLibrary.map(i => i.id));
      const duplicates = items.filter(item => ownedItemIds.has(item.id));
      
      if (duplicates.length > 0) {
        throw new AppError(HTTP_STATUS.CONFLICT, `You already own: ${duplicates.map(i => i.title).join(", ")}`, {
          code: "DUPLICATE_PURCHASE",
          duplicates: duplicates.map(i => i.id)
        });
      }

      // Create a pending order in our database first
      await orderModel.createPendingOrder({
        orderId,
        email: customerEmail,
        phone: customerPhone,
        amount: orderAmount,
        items
      });

      try {
        const response = await fetch(`${getBaseUrl()}/orders`, {
          method: "POST",
          headers: getHeaders(),
          body: JSON.stringify({
            order_id: orderId,
            order_amount: orderAmount,
            order_currency: "INR",
            customer_details: {
              customer_id: customerEmail.replace(/[^a-zA-Z0-9]/g, "_").substring(0, 50),
              customer_email: customerEmail,
              customer_phone: customerPhone || "9999999999", // Cashfree requires a phone number
              customer_name: customerName || "Customer",
            },
            order_meta: {
              return_url: returnUrl || undefined,
            },
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new AppError(HTTP_STATUS.BAD_REQUEST, data.message || "Failed to create Cashfree order", {
            code: "CASHFREE_ORDER_FAILED",
            details: data,
          });
        }

        return {
          paymentSessionId: data.payment_session_id,
          orderId: data.order_id,
          orderStatus: data.order_status,
        };
      } catch (error) {
        if (error instanceof AppError) throw error;
        throw new AppError(HTTP_STATUS.INTERNAL_SERVER_ERROR, "Error communicating with Cashfree API", {
          code: "CASHFREE_API_ERROR",
          cause: error,
        });
      }
    },

    verifyWebhookSignature(rawBody, signature, timestamp) {
      const { secretKey } = config.cashfree;
      if (!secretKey) return false;

      try {
        const payload = `${timestamp}${rawBody}`;
        const generatedSignature = crypto
          .createHmac("sha256", secretKey)
          .update(payload)
          .digest("base64");
          
        return generatedSignature === signature;
      } catch (error) {
        return false;
      }
    },
    
    async handleWebhookPayload(payload, rawBody) {
      // payload is the parsed JSON body from Cashfree's webhook
      const { order, payment } = payload.data || {};
      
      if (!order || !order.order_id) {
        throw new Error("Invalid webhook payload format");
      }
      
      const status = payment?.payment_status || "PENDING";
      const metadata = {};
      if (status === "SUCCESS") {
        metadata.paid_at = new Date().toISOString();
      }
      if (payment?.cf_payment_id) {
        metadata.gateway_payment_id = payment.cf_payment_id.toString();
      }
      if (rawBody) {
        metadata.raw_webhook_payload = rawBody;
      }
      
      // If payment is successful, record the paid_at timestamp
      if (status === "PAID" || status === "SUCCESS") {
        metadata.paid_at = new Date().toISOString();
      }
      
      console.log(`\n🔔 WEBHOOK RECEIVED for Order ${order.order_id}: status=${status}, pay_id=${payment?.cf_payment_id}`);
      
      // Update the pending order status
      await orderModel.updatePendingOrderStatus(order.order_id, status, metadata);

      // Only process successful payments
      if (status === "SUCCESS") {
         const pendingOrder = await orderModel.getPendingOrder(order.order_id);
         
         if (pendingOrder) {
            // Fulfill the order using the email service!
            // This handles recording the purchase AND sending the delivery email.
            try {
              await orderEmailService.sendOrderEmail({
                order: {
                  id: pendingOrder.id,
                  email: pendingOrder.email,
                  items: pendingOrder.items,
                  gatewayPaymentId: payment?.cf_payment_id?.toString() || null
                }
              });
              
              await syncOrderToSheet("ORDER", {
                id: pendingOrder.id,
                email: pendingOrder.email,
                phone: pendingOrder.phone,
                amount: pendingOrder.amount,
                items: pendingOrder.items,
                gatewayPaymentId: payment?.cf_payment_id?.toString() || null
              });
            } catch (emailError) {
              console.error("Fulfillment email/sync failed in webhook:", emailError);
              // We already recorded status, and since we don't want to block the webhook 
              // acknowledgment for a single email failure, we just log it.
            }
         }
         
         return { orderId: order.order_id, status: "SUCCESS" };
      }
      
      return { orderId: order.order_id, status };
    },

    async verifyPaymentAndRecord({ orderId, userEmail }) {
      // 1. Fetch the pending order from our DB to get items & email
      const pendingOrder = await orderModel.getPendingOrder(orderId);
      if (!pendingOrder) {
        throw new AppError(HTTP_STATUS.NOT_FOUND, "Order not found", { code: "ORDER_NOT_FOUND" });
      }

      // 2. Verify with Cashfree that the payment actually succeeded
      const response = await fetch(`${getBaseUrl()}/orders/${orderId}`, {
        method: "GET",
        headers: getHeaders(),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new AppError(HTTP_STATUS.BAD_GATEWAY, data.message || "Failed to verify payment with Cashfree", {
          code: "CASHFREE_VERIFY_FAILED",
        });
      }

      const orderStatus = data.order_status;
      if (orderStatus !== "PAID") {
        throw new AppError(HTTP_STATUS.PAYMENT_REQUIRED, `Payment not yet confirmed. Status: ${orderStatus}`, {
          code: "PAYMENT_NOT_CONFIRMED",
          status: orderStatus,
        });
      }

      // 3. We check for idempotency, but we DON'T return early if gateway_payment_id is missing or status is PENDING.
      // We want to ensure the DB is consistent.
      const existingLibrary = await orderModel.getLibraryByEmail(pendingOrder.email);
      const matchingItems = existingLibrary.filter((i) => i.order_id === orderId || i.orderId === orderId);
      const isAlreadyFullyRecorded = matchingItems.length > 0 && matchingItems.every(i => i.gateway_payment_id);

      if (isAlreadyFullyRecorded && pendingOrder.status === "PAID") {
        return matchingItems;
      }

      // 4. Fetch the gatewayPaymentId before recording the purchase
      let gatewayPaymentId = null;
      try {
        const paymentsResponse = await fetch(`${getBaseUrl()}/orders/${orderId}/payments`, {
          method: "GET",
          headers: getHeaders(),
        });
        if (paymentsResponse.ok) {
          const paymentsData = await paymentsResponse.json();
          const successfulPayment = Array.isArray(paymentsData) ? paymentsData.find(p => p.payment_status === "SUCCESS") : null;
          if (successfulPayment?.cf_payment_id) {
            gatewayPaymentId = successfulPayment.cf_payment_id.toString();
          }
        }
      } catch (err) {
        console.warn(`Failed to fetch payments for order ${orderId}:`, err.message);
      }

      // 5. Record the purchase AND send delivery email via orderEmailService
      const items = Array.isArray(pendingOrder.items) ? pendingOrder.items : [];
      try {
        await orderEmailService.sendOrderEmail({
          order: { id: orderId, email: pendingOrder.email, items, gatewayPaymentId },
        });

        await syncOrderToSheet("ORDER", {
            id: orderId,
            email: pendingOrder.email,
            phone: pendingOrder.phone,
            amount: pendingOrder.amount,
            items: items,
            gatewayPaymentId
        });
      } catch (emailErr) {
        // Email failed but we still want to grant library access — record manually
        console.error("Delivery email failed, recording purchase directly:", emailErr.message);
        await orderModel.recordPurchase({
          email: pendingOrder.email,
          orderId,
          items,
          purchasedAt: new Date().toISOString(),
          gatewayPaymentId,
        });
      }

      // 6. Update pending order status with paid_at timestamp and gateway_payment_id
      const metadata = { paid_at: new Date().toISOString() };
      if (gatewayPaymentId) {
        metadata.gateway_payment_id = gatewayPaymentId;
      }
      await orderModel.updatePendingOrderStatus(orderId, "PAID", metadata);
      return items;
    },

    // Sync all pending orders for a user — useful for "Sync Library" button
    async syncUserLibrary({ userEmail }) {
      const normalizedEmail = userEmail.toLowerCase();
      const pendingOrders = await orderModel.listPendingOrdersByEmail(normalizedEmail);

      console.log(`\n🔄 syncUserLibrary for ${normalizedEmail}: Found ${pendingOrders?.length || 0} pending orders`);

      if (!pendingOrders || pendingOrders.length === 0) {
        // No pending orders — return current library
        return orderModel.getLibraryByEmail(normalizedEmail);
      }

      // Try to verify and record each pending order
      for (const pending of pendingOrders) {
        try {
          console.log(`   - Verifying order ${pending.id}...`);
          await this.verifyPaymentAndRecord({ orderId: pending.id, userEmail: normalizedEmail });
        } catch (err) {
          // Payment may not be confirmed yet — log and continue
          console.warn(`   ⚠️ syncUserLibrary: skipping order ${pending.id}:`, err.message);
        }
      }

      // Return updated library
      return orderModel.getLibraryByEmail(normalizedEmail);
    },

    // Admin: list recent orders (all statuses)
    async listRecentOrders() {
      return orderModel.listPendingOrders(30);
    },
  };
};
