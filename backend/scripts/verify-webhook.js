/**
 * Verification Script: Test Webhook Logic
 * 
 * This script imports the actual payment service and order model to test
 * the webhook handling logic, including amount verification and gateway ID storage.
 */

import dotenv from "dotenv";
dotenv.config();

import { createPaymentService } from "../src/services/payment-service.js";
import { createOrderModel } from "../src/models/order-model.js";
import { logger } from "../src/config/logger.js";

async function runTest() {
  const orderModel = createOrderModel({ maxRecords: 100 });
  
  // Mock dependencies
  const config = {
    cashfree: {
      appId: process.env.CASHFREE_APP_ID,
      secretKey: process.env.CASHFREE_SECRET_KEY,
      env: "sandbox"
    }
  };
  
  const orderEmailService = {
    sendOrderEmail: async ({ order }) => {
      console.log(`[Mock Email] Sending fulfillment email for order ${order.id} to ${order.email}`);
      return { ok: true };
    }
  };

  const paymentService = createPaymentService({ config, orderModel, orderEmailService });

  const testOrderId = `WT-TEST-${Date.now()}`;
  const testEmail = "test@example.com";
  const testAmount = 2499.00;
  const testItems = [{ id: "sleep", title: "Sleep Mixtape", unitPrice: 2499, quantity: 1, deliveryUrl: "/test" }];

  console.log(`\n1. Creating mock pending order: ${testOrderId}`);
  try {
    await orderModel.createPendingOrder({
      orderId: testOrderId,
      email: testEmail,
      amount: testAmount,
      items: testItems
    });
    console.log("✅ Pending order created.");
  } catch (err) {
    console.error("❌ Failed to create pending order. Did you add the new columns to Supabase?", err.message);
    process.exit(1);
  }

  const mockPayload = {
    data: {
      order: { order_id: testOrderId },
      payment: {
        payment_status: "SUCCESS",
        cf_payment_id: "CF_MOCK_123456",
        order_amount: testAmount
      }
    }
  };
  const mockRawBody = JSON.stringify(mockPayload);

  console.log(`\n2. Simulating Webhook for ${testOrderId} with amount ${testAmount}`);
  try {
    const result = await paymentService.handleWebhookPayload(mockPayload, mockRawBody);
    console.log("✅ Webhook result:", result);
  } catch (err) {
    console.error("❌ Webhook processing failed:", err.message);
  }

  console.log(`\n3. Verifying database state for ${testOrderId}`);
  const { data: updatedOrder, error } = await (await import("../src/config/supabase.js")).supabase
    .from("pending_orders")
    .select("*")
    .eq("id", testOrderId)
    .single();

  if (error) {
    console.error("❌ Error fetching updated order:", error.message);
  } else {
    console.log("✅ Final DB Record State:");
    console.log(`   - Status: ${updatedOrder.status}`);
    console.log(`   - Gateway ID: ${updatedOrder.gateway_payment_id}`);
    console.log(`   - Raw Payload Saved: ${updatedOrder.raw_webhook_payload ? "Yes" : "No"}`);
    
    if (updatedOrder.gateway_payment_id === "CF_MOCK_123456" && updatedOrder.status === "SUCCESS") {
      console.log("\n🎊 VERIFICATION SUCCESSFUL!");
    } else {
      console.log("\n⚠️ VERIFICATION FAILED: ID or Status mismatch.");
    }
  }
}

runTest().catch(console.error);
