import React, { useState } from "react";
import { ShieldCheck, Mail, KeyRound, ArrowRight, Music, Sparkles } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../context/AuthContext";

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { requestCode, verifyCode } = useAuth();

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("request");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const safeEmail = normalizeEmail(email);
  const redirectPath = typeof location.state?.next === "string" ? location.state.next : "/my-songs";

  const handleRequestCode = async (event) => {
    if (event?.preventDefault) {
      event.preventDefault();
    }

    setError("");
    setMessage("");

    if (!safeEmail) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    try {
      const result = await requestCode({ email: safeEmail });
      setStep("verify");
      setMessage("Magic code sent! ✨ Check your inbox.");
    } catch (requestError) {
      setError(requestError.message || "Could not send verification code");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    setError("");

    const safeCode = String(code || "").trim();
    if (!/^\d{4,8}$/.test(safeCode)) {
      setError("Enter the code sent to your email to continue.");
      return;
    }

    setIsLoading(true);
    try {
      await verifyCode({
        email: safeEmail,
        code: safeCode,
        phone: phone.trim() || null,
      });
      navigate(redirectPath);
    } catch (verifyError) {
      setError(verifyError.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 flex flex-col items-center justify-center px-4 pt-40 pb-24 overflow-hidden font-inter">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200/50 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-100/40 rounded-full blur-[150px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
        <div className="absolute top-[30%] right-[15%] w-[100px] h-[100px] bg-purple-300/20 rounded-full blur-[40px] animate-float" />

        {/* Subtle SVG Wave - matching LandingPage */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 1000 1000" preserveAspectRatio="none">
            <path d="M0,500 C150,600 350,400 500,500 C650,600 850,400 1000,500 V1000 H0 Z" fill="rgba(147, 51, 234, 0.1)" />
          </svg>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg z-10"
      >
        <div className="bg-white/80 backdrop-blur-2xl border border-purple-100 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden group max-w-xl mx-auto">
          {/* Subtle line decoration */}
          <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-purple-400 to-transparent opacity-30" />

          <div className="text-center mb-10">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-[1.25rem] bg-purple-50 border border-purple-100 mb-6 shadow-sm group-hover:shadow-md transition-shadow duration-500"
            >
              <Music className="text-purple-600" size={30} />
            </motion.div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 bg-gradient-to-r from-purple-700 to-pink-600 bg-clip-text text-transparent">
              {step === "request" ? "Welcome Back" : "One More Step"}
            </h1>
            <p className="text-gray-500 text-lg max-w-sm mx-auto font-light">
              {step === "request"
                ? "Enter your email for instant access to your library."
                : `Enter the code we sent to your email.`}
            </p>
            {step === "request" && (
              <div className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-widest border border-purple-100 shadow-sm">
                Login with OTP <span className="text-purple-400 font-medium lowercase tracking-normal">(no signup needed)</span>
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {step === "request" ? (
              <motion.form
                key="request-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleRequestCode}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-purple-400 ml-1 uppercase tracking-[0.2em]">Email Address</label>
                  <div className="relative group/input">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within/input:text-purple-600 transition-colors" size={20} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full rounded-[1.25rem] bg-gray-50/50 border border-gray-100 px-14 py-4.5 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-100 transition-all duration-300 placeholder:text-gray-400"
                      placeholder="e.g. wanderer@wishtune.fm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-purple-400 ml-1 uppercase tracking-[0.2em]">Phone Number</label>
                  <div className="relative group/input">
                    <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within/input:text-purple-600 transition-colors" size={20} />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="w-full rounded-[1.25rem] bg-gray-50/50 border border-gray-100 px-14 py-4.5 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-100 transition-all duration-300 placeholder:text-gray-400"
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold h-16 rounded-[1.25rem] shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30 active:scale-[0.98] transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-3"
                >
                  <span className="flex items-center gap-2">
                    {isLoading ? "Preparing..." : "Unlock Access"}
                    {!isLoading && <Sparkles size={18} />}
                  </span>
                </button>
              </motion.form>
            ) : (
              <motion.form
                key="verify-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onSubmit={handleVerifyCode}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-purple-400 ml-1 uppercase tracking-[0.2em]">6-Digit Magic Code</label>
                  <div className="relative group/input">
                    <KeyRound
                      className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within/input:text-purple-600 transition-colors"
                      size={20}
                    />
                    <input
                      type="text"
                      required
                      value={code}
                      onChange={(event) => setCode(event.target.value.replace(/[^0-9]/g, ""))}
                      className="w-full rounded-[1.25rem] bg-gray-50/50 border border-gray-100 px-14 py-4.5 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-100 tracking-[0.4em] text-center text-2xl font-bold transition-all duration-300 placeholder:text-gray-300"
                      placeholder="••••••"
                      maxLength={8}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold h-16 rounded-[1.25rem] shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30 active:scale-[0.98] transition-all duration-300 disabled:opacity-50"
                >
                  <span className="flex items-center justify-center gap-2">
                    {isLoading ? "Verifying..." : "Enter the Realm"}
                    {!isLoading && <ArrowRight size={20} />}
                  </span>
                </button>

                <div className="flex flex-col gap-4 text-center">
                  <button
                    type="button"
                    onClick={handleRequestCode}
                    disabled={isLoading}
                    className="text-xs font-bold text-purple-600 hover:text-purple-800 transition-colors uppercase tracking-widest"
                  >
                    Resend Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("request");
                      setCode("");
                      setError("");
                      setMessage("");
                    }}
                    className="text-[10px] font-medium text-gray-400 hover:text-gray-600 transition-colors uppercase tracking-widest"
                  >
                    Change Email Address
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Feedback Messages */}
          <div className="min-h-[50px] mt-6">
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-2xl p-4 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                    <ShieldCheck size={16} className="text-green-600" />
                  </div>
                  <span>{message}</span>
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-xs font-medium text-red-700 bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  </div>
                  <span>{error}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Nav */}
        <div className="mt-12 flex flex-col items-center gap-6">


          <div className="flex items-center gap-3 grayscale opacity-30">
            <ShieldCheck size={16} />
            <span className="text-[10px] uppercase tracking-[0.25em] font-black">Wishtune Secure Access Protocol</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthPage;
