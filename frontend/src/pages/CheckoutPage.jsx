import React, { useEffect, useMemo, useState } from "react";
import { ShieldCheck, Lock, Mail, AlertCircle, ShoppingBag, ArrowLeft, CreditCard, Phone } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { completeCheckout, getLead, buildOrderItems, captureLead } from "../utils/checkoutFlow";
import { getTrackImage } from "../utils/imageMapping";
import { fetchLibrary, createCashfreeOrder, resolveApiUrl } from "../utils/authClient";
import { getCashfree } from "../utils/cashfree";

const parsePrice = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = parseFloat(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();
const isValidCheckoutEmail = (value) => {
  const email = normalizeEmail(value);
  if (!email || email.endsWith(".")) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, cartTotal, clearCart } = useCart();
  const { isAuthenticated, user, isAuthLoading, token } = useAuth();
  const lead = useMemo(() => getLead(), []);
  const [email, setEmail] = useState(user?.email || lead?.email || "");
  const [phone, setPhone] = useState(user?.phone || user?.user_metadata?.phone || "");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [alreadyOwned, setAlreadyOwned] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
    if (user?.phone) {
      setPhone(user.phone);
    } else if (user?.user_metadata?.phone) {
      setPhone(user.user_metadata.phone);
    }
  }, [user?.email, user?.phone, user?.user_metadata?.phone]);

  // Proactively check if user already owns any cart item
  useEffect(() => {
    if (!isAuthenticated || !token || !cart?.length) return;
    fetchLibrary({ token })
      .then((res) => {
        const libraryItemIds = new Set(
          (Array.isArray(res?.items) ? res.items : []).map((i) => i.item_id || i.id)
        );
        const ownsItem = cart.some((c) => libraryItemIds.has(c.id));
        if (ownsItem) setAlreadyOwned(true);
      })
      .catch(() => {}); // silently fail — backend will catch it too
  }, [isAuthenticated, token]);

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-white text-gray-900 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-24 h-24 rounded-full bg-purple-50 flex items-center justify-center mb-6">
          <ShoppingBag size={40} className="text-purple-300" />
        </div>
        <h2 className="text-3xl font-serif font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm">Looks like you haven't added any magic to your collection yet.</p>
        <button
          onClick={() => navigate("/shop")}
          className="bg-purple-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const handlePayment = async (e) => {
    e.preventDefault();
    setError("");

    if (isAuthLoading) {
      setError("Checking login status. Please wait a moment.");
      return;
    }

    if (!isAuthenticated) {
      navigate("/auth", { state: { next: "/checkout" } });
      return;
    }

    const safeEmail = normalizeEmail(email);
    const safePhone = String(phone || "").replace(/[^0-9]/g, "");
    const accountEmail = normalizeEmail(user?.email || "");

    if (!safeEmail) {
      setError("Please enter an email for delivery.");
      return;
    }

    if (!isValidCheckoutEmail(safeEmail)) {
      setError("Please enter a valid email (example: name@domain.com).");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(safePhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (accountEmail && safeEmail !== accountEmail) {
      setError(`Use your logged-in email (${accountEmail}) to complete checkout.`);
      return;
    }

    setIsProcessing(true);
    try {
      // Capture the lead immediately so we don't lose the email if they drop off
      await captureLead({
        email: safeEmail,
        source: "checkout",
        metadata: {
          cartItems: cart.length,
          total: cartTotal,
          phone: safePhone
        }
      });

      const orderIdObj = `WT-${Date.now()}`;
      const enrichedItems = buildOrderItems(cart);

      // Save order to localStorage BEFORE payment so it's available after redirect
      const pendingOrder = {
        id: orderIdObj,
        email: safeEmail,
        phone: safePhone,
        leadEmail: lead?.email || null,
        paymentStatus: "pending",
        paymentProvider: "cashfree",
        createdAt: new Date().toISOString(),
        total: Number(cartTotal || 0),
        items: enrichedItems,
      };
      localStorage.setItem('wishtune_last_order', JSON.stringify(pendingOrder));

      const returnUrl = `${window.location.origin}/thank-you?order_id=${orderIdObj}`;

      const { paymentSessionId, orderId: serverOrderId } = await createCashfreeOrder({
        body: {
          orderId: orderIdObj,
          orderAmount: cartTotal,
          customerPhone: safePhone,
          customerName: user?.user_metadata?.full_name || "Customer",
          items: enrichedItems,
          returnUrl
        },
        token
      });

      const cashfree = await getCashfree();

      // Don't use redirectTarget - let Cashfree handle it via returnUrl
      const result = await cashfree.checkout({
        paymentSessionId
      });

      if (result.error) {
        // Payment failed or was cancelled
        setError(result.error.message || "Payment failed. Please try again.");
        setIsProcessing(false);
        return;
      }

      // If we get paymentDetails immediately (modal/popup flow), process it
      if (result.paymentDetails) {
        // Update the order status in localStorage
        const order = await completeCheckout({
          email: safeEmail,
          cart,
          cartTotal,
          paymentResult: {
            status: "paid",
            provider: "cashfree",
            paymentId: result.paymentDetails.paymentMessage,
            orderId: serverOrderId
          },
        });

        clearCart();
        navigate("/thank-you", { state: { orderId: order.id } });
      }

    } catch (checkoutError) {
      if (checkoutError.code === "DUPLICATE_PURCHASE") {
        setAlreadyOwned(true);
      } else {
        setError(checkoutError.message || "Payment failed. Please try again.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto flex flex-col lg:flex-row gap-12">
        {/* Left Side: Form */}
        <div className="flex-1">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-purple-600 transition-colors mb-8 uppercase tracking-widest"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-gray-900">Checkout</h1>
          <p className="text-gray-500 mb-10 text-lg font-light leading-relaxed">Secure your transformative audio tools and start your journey today.</p>

          <form className="space-y-8" onSubmit={handlePayment}>
            <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-10 shadow-xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center">
                  <Mail className="text-purple-600" size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-bold italic">Delivery Account</h3>
                  <p className="text-gray-400 text-xs uppercase tracking-widest mt-0.5">Where your songs will be sent</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="relative group">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      readOnly={isAuthenticated}
                      className={`w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4.5 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-50 transition-all font-medium ${isAuthenticated ? "cursor-not-allowed text-gray-400" : ""
                        }`}
                    />
                  </div>

                  <div className="relative group">
                    <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition-colors" size={18} />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="Mobile Number (10 digits)"
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-14 pr-6 py-4.5 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-50 transition-all font-medium"
                    />
                  </div>

                <div className={`p-4 rounded-2xl flex gap-3 items-start transition-colors ${isAuthenticated ? 'bg-blue-50/50 border border-blue-100' : 'bg-purple-50/50 border border-purple-100'}`}>
                  {isAuthenticated ? (
                    <ShieldCheck size={18} className="text-blue-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={18} className="text-purple-500 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs leading-relaxed font-medium ${isAuthenticated ? 'text-blue-700' : 'text-purple-700'}`}>
                      {isAuthenticated
                        ? "Verified: Your songs will be permanently added to this account's digital library."
                        : "Action Required: Please log in with your email before proceeding to payment."}
                    </p>
                    {!isAuthenticated && (
                      <button
                        type="button"
                        onClick={() => navigate("/auth", { state: { next: location.pathname } })}
                        className="mt-2 text-[10px] font-black uppercase tracking-widest text-purple-600 hover:text-purple-800 flex items-center gap-1.5 transition-colors group/login"
                      >
                        Already have an account? Login <ArrowLeft size={10} className="rotate-180 group-hover/login:translate-x-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {alreadyOwned && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-6 flex flex-col items-center text-center gap-4"
              >
                <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center">
                  <ShieldCheck size={28} className="text-purple-600" />
                </div>
                <div>
                  <p className="text-lg font-serif font-bold text-purple-900">You already own this mixtape</p>
                  <p className="text-sm text-purple-600 mt-1 font-medium">It's waiting for you in your library — ready to play anytime.</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/my-songs")}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg shadow-purple-200 flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                >
                  Go to My Library <ArrowLeft size={16} className="rotate-180" />
                </button>
              </motion.div>
            )}

            {!alreadyOwned && error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-sm font-medium text-red-700 bg-red-50 border border-red-100 rounded-2xl p-5 flex gap-4 items-center"
              >
                <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                  <AlertCircle size={20} className="text-red-500" />
                </div>
                <span>{error}</span>
              </motion.div>
            )}

            {!alreadyOwned && (
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black text-xl py-6 rounded-2xl transition-all shadow-2xl shadow-purple-200 hover:shadow-purple-300 hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 uppercase tracking-widest"
              >
                <CreditCard size={24} />
                {isProcessing ? "Authorizing..." : `Secure Payment`}
              </button>
            )}

            <div className="flex items-center justify-center gap-6 opacity-30">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-4" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-6" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" />
            </div>
          </form>
        </div>

        {/* Right Side: Order Summary */}
        <div className="w-full lg:w-[400px]">
          <div className="bg-white rounded-[2.5rem] border border-gray-100 p-8 md:p-10 shadow-2xl lg:sticky lg:top-24">
            <h2 className="text-2xl font-serif font-bold mb-8 italic">Order Summary</h2>

            <div className="space-y-6 mb-10 h-max max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.map((item) => {
                const unitPrice = parsePrice(item.priceValue ?? item.price);
                const quantity = parseInt(item.quantity, 10) || 1;

                return (
                  <div key={item.id} className="flex gap-4 items-center group">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden shrink-0">
                      <img src={resolveApiUrl(item.img || item.image || getTrackImage(item.title))} alt={item.title} className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-300" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 truncate">{item.title}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">Qty: {quantity}</p>
                    </div>
                    <span className="text-sm font-black text-gray-900">
                      ₹{(unitPrice * quantity).toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-4 pt-8 border-t border-gray-50">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>₹{cartTotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 pb-4">
                <span>Digital Delivery</span>
                <span className="text-green-600 font-bold uppercase tracking-widest text-[10px]">Free</span>
              </div>
              <div className="flex justify-between items-center text-3xl font-serif font-bold pt-4 border-t border-gray-100">
                <span>Total</span>
                <span className="text-purple-600">₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-50 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                <Lock size={18} className="text-green-600" />
              </div>
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-relaxed">
                SSL Secured & Encrypted Checkout Powered by Cashfree
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
