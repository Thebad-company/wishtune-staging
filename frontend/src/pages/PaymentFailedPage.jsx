import React from "react";
import { XCircle, ArrowLeft, RefreshCw } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import SiteCredit from "../components/SiteCredit";

const PaymentFailedPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const errorMessage = location.state?.error || "Your payment could not be completed.";
  const orderId = location.state?.orderId;

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 to-white flex items-center justify-center px-4 py-20">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl w-full text-center"
      >
        <div className="bg-white rounded-[3rem] border border-red-100 p-12 md:p-16 shadow-2xl">
          <div className="w-24 h-24 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-8">
            <XCircle size={48} className="text-red-500" />
          </div>
          
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 text-gray-900">
            Payment Failed
          </h1>
          
          <p className="text-gray-500 text-lg mb-8 leading-relaxed max-w-md mx-auto">
            {errorMessage}
          </p>

          {orderId && (
            <div className="bg-gray-50 rounded-2xl p-4 mb-8 inline-block">
              <p className="text-xs text-gray-400 uppercase tracking-widest font-black mb-1">
                Order Reference
              </p>
              <p className="text-sm font-mono text-gray-700">{orderId}</p>
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={() => navigate("/checkout")}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-5 px-8 rounded-2xl transition-all shadow-xl shadow-purple-200 hover:shadow-purple-300 flex items-center justify-center gap-3"
            >
              <RefreshCw size={20} />
              Try Again
            </button>
            
            <button
              onClick={() => navigate("/shop")}
              className="w-full bg-white hover:bg-gray-50 text-gray-900 font-bold py-5 px-8 rounded-2xl transition-all border border-gray-200 flex items-center justify-center gap-3"
            >
              <ArrowLeft size={20} />
              Back to Shop
            </button>
          </div>

          <div className="mt-10 pt-8 border-t border-gray-100">
            <p className="text-xs text-gray-400 leading-relaxed">
              If you continue to experience issues, please contact our support team.
              Your cart has been saved and no charges were made.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentFailedPage;
