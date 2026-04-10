const LEAD_STORAGE_KEY = "wishtune_lead";
const LAST_ORDER_STORAGE_KEY = "wishtune_last_order";
const ORDER_HISTORY_STORAGE_KEY = "wishtune_orders";

const DEMO_ASSET = "demo-track.mp3";

const DELIVERY_ASSETS = {
  sleep: "sleep-mixtape.mp3",
  party: "party-mixtape.mp3",
  shower: "shower-mixtape.mp3",
  personalized: "demo-track.mp3",
  journal: "demo-track.mp3",
  "infinite-bundle": "demo-track.mp3",
};

const normalizePrice = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = parseFloat(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const parseStorageJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to parse storage key: ${key}`, error);
    return fallback;
  }
};

export const getLead = () => {
  const lead = parseStorageJson(LEAD_STORAGE_KEY, null);
  if (!lead || typeof lead !== "object") return null;
  return lead;
};

export const captureLead = async ({ email, source = "funnel", metadata = {} }) => {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Lead email is required");
  }

  const payload = {
    email: normalizedEmail,
    source,
    metadata,
    capturedAt: new Date().toISOString(),
  };

  localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(payload));

  const webhookUrl = import.meta.env.VITE_LEAD_WEBHOOK_URL || "/api/lead/capture";
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch (error) {
      // Keep local capture even if the webhook fails.
      console.error("Lead capture webhook failed", error);
    }
  }

  return payload;
};

const buildDownloadUrl = (productId) => {
  const asset = DELIVERY_ASSETS[productId] || DEMO_ASSET;
  const baseUrl = String(import.meta.env.VITE_API_BASE_URL || "http://localhost:8787").replace(/\/$/, "");

  return `${baseUrl}/api/library/stream/${asset}`;
};

export const buildOrderItems = (cart = []) =>
  cart.map((item) => ({
    id: item.id,
    title: item.title,
    quantity: parseInt(item.quantity, 10) || 1,
    unitPrice: normalizePrice(item.priceValue ?? item.price),
    deliveryUrl: item.experience?.audio_url || buildDownloadUrl(item.id),
  }));

const appendOrderHistory = (order) => {
  const history = parseStorageJson(ORDER_HISTORY_STORAGE_KEY, []);
  const safeHistory = Array.isArray(history) ? history : [];
  localStorage.setItem(
    ORDER_HISTORY_STORAGE_KEY,
    JSON.stringify([order, ...safeHistory].slice(0, 25)),
  );
};

const sendDeliveryEmail = async (order) => {
  const webhookUrl = import.meta.env.VITE_EMAIL_WEBHOOK_URL || "/api/email/send-order";

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(order),
    });

    if (!response.ok) {
      const raw = await response.text();
      console.error("Email webhook returned non-200", raw);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("Email webhook failed", error);
    return "failed";
  }
};

export const completeCheckout = async ({ email, cart, cartTotal, paymentResult = null }) => {
  if (!Array.isArray(cart) || cart.length === 0) {
    throw new Error("Cart is empty");
  }

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Customer email is required");
  }

  // Small pause to keep consistent post-payment UX.
  await new Promise((resolve) => setTimeout(resolve, 300));

  const lead = getLead();
  const order = {
    id: paymentResult?.orderId || `WT-${Date.now()}`,
    email: normalizedEmail,
    leadEmail: lead?.email || null,
    paymentStatus: paymentResult?.status || "paid",
    paymentProvider: paymentResult?.provider || import.meta.env.VITE_PAYMENT_PROVIDER || "demo",
    paymentId: paymentResult?.paymentId || null,
    paymentOrderId: paymentResult?.orderId || null,
    paymentSignature: paymentResult?.signature || null,
    createdAt: new Date().toISOString(),
    total: Number(cartTotal || 0),
    items: buildOrderItems(cart),
  };

  if (order.paymentProvider !== "cashfree") {
    order.emailStatus = await sendDeliveryEmail(order);
  } else {
    order.emailStatus = "webhook_pending";
  }

  localStorage.setItem(LAST_ORDER_STORAGE_KEY, JSON.stringify(order));
  appendOrderHistory(order);
  return order;
};

export const getLastOrder = () => {
  const order = parseStorageJson(LAST_ORDER_STORAGE_KEY, null);
  if (!order || typeof order !== "object") return null;
  return order;
};
