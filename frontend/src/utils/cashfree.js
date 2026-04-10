import { load } from '@cashfreepayments/cashfree-js';

let cashfreeInstance = null;

export const getCashfree = async () => {
  if (cashfreeInstance) {
    return cashfreeInstance;
  }

  // Use "sandbox" or "production" based on environment setup
  // We'll default to sandbox for safety if not explicitly overriden
  const isProd = import.meta.env.VITE_CASHFREE_ENV === "production";

  try {
    cashfreeInstance = await load({
      mode: isProd ? "production" : "sandbox",
    });
    return cashfreeInstance;
  } catch (error) {
    console.error("Failed to load Cashfree SDK", error);
    throw new Error("Payment gateway is temporarily unavailable");
  }
};
