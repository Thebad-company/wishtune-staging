import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Check, Mail, ArrowRight, RefreshCw, Music2, Disc3 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { getLastOrder } from "../utils/checkoutFlow";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { fetchLibrary } from "../utils/authClient";

const ThankYouPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAuthLoading, token } = useAuth();
  const [libraryItems, setLibraryItems] = useState([]);
  const [isLibraryLoading, setIsLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState("");

  const order = useMemo(() => {
    const storedOrder = getLastOrder();
    
    // Check both location state AND query parameters (for Cashfree redirects)
    const searchParams = new URLSearchParams(location.search);
    const requestedOrderId = location.state?.orderId || searchParams.get("order_id") || searchParams.get("orderId");

    if (!requestedOrderId) return storedOrder;
    
    // If it's a new order but not stored yet, or doesn't match, return a placeholder
    if (!storedOrder || storedOrder.id !== requestedOrderId) {
      return { id: requestedOrderId, email: "your account", isPending: true, items: [] };
    }
    return storedOrder;
  }, [location.state, location.search]);

  const { clearCart } = useCart();

  const loadLibrary = async () => {
    setIsLibraryLoading(true);
    setLibraryError("");

    try {
      const response = await fetchLibrary({ token });
      setLibraryItems(Array.isArray(response?.items) ? response.items : []);
    } catch (error) {
      setLibraryError(error.message || "Could not load your purchased songs");
    } finally {
      setIsLibraryLoading(false);
    }
  };

  useEffect(() => {
    // If we have a successful order ID, we should clear the cart here 
    // to handle the case where the user was redirected away before CheckoutPage could do it.
    if (order?.id) {
       clearCart();
    }
  }, [order?.id]);

  useEffect(() => {
    if (isAuthLoading || !isAuthenticated || !token || !order?.id) return;

    let active = true;

    const processOrder = async () => {
      setIsLibraryLoading(true);
      setLibraryError("");

      try {
        const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');

        const isPendingStatus = order.isPending || order.paymentStatus === "pending";

        if (isPendingStatus) {
          // Cashfree redirect flow: verify payment with Cashfree and record the purchase
          const verifyRes = await fetch(`${apiBase}/api/payment/verify-and-record`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            credentials: 'include',
            body: JSON.stringify({ orderId: order.id })
          });

          if (!verifyRes.ok) {
            const errData = await verifyRes.json().catch(() => ({}));
            // Payment not confirmed, cancelled, or failed
            if (verifyRes.status === 402) {
              console.warn('Payment not yet confirmed:', errData.message);
              // The payment was cancelled or failed or pending. Redirect to failed page.
              navigate('/payment-failed');
              return;
            }
            throw new Error(errData.message || 'Could not verify payment');
          }

          const verifyData = await verifyRes.json();
          if (active) {
            // Update local order items so they don't show unconditionally
            order.items = Array.isArray(verifyData.items) ? verifyData.items : [];
            setLibraryItems(order.items);
            
            // Mark it as paid in localStorage so we don't re-verify forever
            order.paymentStatus = "paid";
            localStorage.setItem('wishtune_last_order', JSON.stringify(order));
          }
        } else {
          // No order items, or it was already verified locally — load the library
          await loadLibrary();
        }
      } catch (error) {
        if (active) setLibraryError(error.message || 'Could not load your purchased songs');
      } finally {
        if (active) setIsLibraryLoading(false);
      }
    };

    processOrder();
    return () => { active = false; };
  }, [isAuthLoading, isAuthenticated, token, order?.id]);

  if (!order && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f030e] text-white flex items-center justify-center p-4">
        <div className="max-w-xl text-center space-y-4">
          <AlertCircle className="mx-auto text-brand-gold" size={36} />
          <h1 className="text-3xl font-serif font-bold">No recent order found</h1>
          <p className="text-white/60">
            Complete checkout first to see your delivery details.
          </p>
          <button
            onClick={() => navigate("/auth", { state: { next: "/my-songs" } })}
            className="inline-flex items-center gap-2 text-brand-gold hover:text-white transition-colors"
          >
            Login to My Songs <ArrowRight size={14} />
          </button>
          <button
            onClick={() => navigate("/shop")}
            className="inline-flex items-center gap-2 text-brand-gold hover:text-white transition-colors"
          >
            Go to Shop <ArrowRight size={14} />
          </button>
        </div>
      </div>
    );
  }

  const streamItems = order?.items || libraryItems;

  // Show order items if available, otherwise show library items
  const displayItems = streamItems.length > 0 ? streamItems : [];
  const showPendingMessage = order?.isPending || (order && libraryItems.length === 0 && !isLibraryLoading);

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 flex items-center justify-center px-4 py-20 overflow-hidden font-inter">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/50 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-100/40 rounded-full blur-[150px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[15%] w-[100px] h-[100px] bg-purple-300/20 rounded-full blur-[40px] animate-float" />
        
        {/* Subtle SVG Wave */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <path d="M0,500 C150,600 350,400 500,500 C650,600 850,400 1000,500 V1000 H0 Z" fill="rgba(147, 51, 234, 0.1)" />
          </svg>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl w-full z-10"
      >
        <div className="bg-white/80 backdrop-blur-2xl border border-purple-100 rounded-[2.5rem] p-8 md:p-12 shadow-2xl relative overflow-hidden">
          {/* Top decoration */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-30" />

          <div className="text-center mb-10">
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
              className="w-20 h-20 bg-green-50 border border-green-100 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-sm"
            >
              <Check size={40} className="text-green-500" strokeWidth={3} />
            </motion.div>

            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3 bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent">
              Payment Successful
            </h1>
            <p className="text-gray-500 text-lg font-light">
              {order ? `Order ${order.id} has been confirmed.` : "Your account songs are ready to play."}
            </p>
          </div>

          <div className="space-y-6">
            {/* Tracks List */}
            <div className="space-y-4">
              <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Music2 size={14} />
                Your Purchased Tracks
              </h3>
              
              {isLibraryLoading && !order && (
                <div className="flex items-center gap-3 text-gray-400 text-sm py-2 ml-1">
                  <RefreshCw size={14} className="animate-spin text-purple-500" />
                  Syncing your library...
                </div>
              )}

              {libraryError && (
                <div className="text-xs font-medium text-red-700 bg-red-50 border border-red-100 rounded-xl p-4">
                  {libraryError}
                </div>
              )}

              <div className="space-y-2">
                {displayItems.length === 0 && !isLibraryLoading ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400 text-sm italic mb-4">
                      {showPendingMessage 
                        ? "Your purchase is being processed. Items will appear shortly."
                        : "No tracks found in this order."}
                    </p>
                    {showPendingMessage && (
                      <button
                        onClick={() => {
                          setIsLibraryLoading(true);
                          window.location.reload();
                        }}
                        disabled={isLibraryLoading}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-purple-100 text-purple-700 hover:bg-purple-200 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50"
                      >
                        <RefreshCw size={18} className={isLibraryLoading ? "animate-spin" : ""} />
                        Verify Payment & Sync Library
                      </button>
                    )}
                  </div>
                ) : (
                  displayItems.map((item) => (
                    <div
                      key={`${item.id}-${item.deliveryUrl}`}
                      className="group bg-white/50 border border-purple-50 hover:border-purple-200 rounded-xl p-4 flex items-center justify-between transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                          <Disc3 size={16} />
                        </div>
                        <span className="font-semibold text-gray-800">{item.title}</span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">Stream Only</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

          <div className="mt-12 flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate("/my-songs")}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold h-14 rounded-2xl shadow-lg shadow-purple-600/20 hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2"
            >
              Enter Streaming Studio
              <ArrowRight size={18} />
            </button>
            <button
              onClick={() => navigate("/shop")}
              className="flex-1 bg-white border border-purple-100 hover:border-purple-300 text-purple-700 font-bold h-14 rounded-2xl transition-all duration-300 flex items-center justify-center gap-2"
            >
              Continue Shopping
            </button>
          </div>
        </div>

        {/* Footer Support Info */}
        <div className="mt-10 text-center">
          <p className="text-xs text-gray-400 font-medium">
            Having trouble? Email our support team at <span className="text-purple-400">hello@wishtune.fm</span>
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default ThankYouPage;
