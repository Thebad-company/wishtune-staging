import React, { useState } from "react";
import { ShieldAlert, Mail, KeyRound, ArrowRight, Music, Sparkles } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../context/AuthContext";

const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { requestCode, verifyCode, user } = useAuth();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("request");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const safeEmail = normalizeEmail(email);
  const redirectPath = typeof location.state?.from === "string" ? location.state.from : "/admin/dashboard";

  // Redirect if already logged in as admin
  React.useEffect(() => {
    if (user?.isAdmin) {
      navigate(redirectPath);
    }
  }, [user, navigate, redirectPath]);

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
      await requestCode({ email: safeEmail });
      setStep("verify");
      setMessage("Admin verification code sent!");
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
    // Accept numeric OTP (4-8 digits) OR any text entry — backend decides if it's valid
    const isNumericCode = /^\d{4,8}$/.test(safeCode);
    const isTextPassword = safeCode.length >= 4;

    if (!isNumericCode && !isTextPassword) {
      setError("Enter the valid code or password to continue.");
      return;
    }

    setIsLoading(true);
    try {
      const resp = await verifyCode({
        email: safeEmail,
        code: safeCode,
      });

      if (!resp?.user?.isAdmin) {
        setError("Unauthorized. Admin access required.");
      } else {
        navigate(redirectPath);
      }
    } catch (verifyError) {
      setError(verifyError.message || "Verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#fcfaff] text-gray-900 flex items-center justify-center px-4 py-20 overflow-hidden font-inter">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-100/50 rounded-full blur-[120px] pointer-events-none transition-all duration-1000" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-50/50 rounded-full blur-[150px] pointer-events-none transition-all duration-1000" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg z-10"
      >
        <div className="bg-white/70 backdrop-blur-xl border border-white/40 rounded-[2.5rem] p-10 shadow-[0_20px_50px_rgba(0,0,0,0.05)] relative overflow-hidden">
          {/* Subtle top accent */}
          <div className="absolute top-0 left-0 w-full h-[4px] bg-gradient-to-r from-purple-200 via-purple-500 to-blue-200 opacity-30" />

          <div className="text-center mb-10">
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-purple-50 border border-purple-100 shadow-sm mb-6"
            >
              <ShieldAlert className="text-purple-600" size={32} />
            </motion.div>
            <h1 className="text-4xl font-bold font-outfit text-purple-950 mb-3 tracking-tight">Admin Console</h1>
            <p className="text-gray-500 text-sm font-medium">
              {step === "request"
                ? "Secure login for Wishtune administrators."
                : "A verification code has been sent to your email."}
            </p>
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
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-purple-900/40 ml-1">Email Address</label>
                  <div className="relative group/input">
                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-purple-300 group-focus-within/input:text-purple-600 transition-colors" size={20} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      className="w-full rounded-2xl bg-gray-50/50 border border-gray-100 px-14 py-4 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-500/5 transition-all placeholder:text-gray-400 font-medium"
                      placeholder="admin@wishtune.com"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group w-full bg-purple-600 hover:bg-purple-700 text-white font-bold h-14 rounded-2xl transition-all disabled:opacity-50 shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Continue</span>
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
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
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-purple-900/40 ml-1">Security Code / Password</label>
                  <div className="relative group/input">
                    <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 text-purple-300 group-focus-within/input:text-purple-600 transition-colors" size={20} />
                    <input
                      type="password"
                      required
                      value={code}
                      onChange={(event) => setCode(event.target.value)}
                      className="w-full rounded-2xl bg-gray-50/50 border border-gray-100 px-14 py-4 text-gray-900 focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-500/5 text-center text-xl font-bold transition-all placeholder:text-gray-200"
                      placeholder="••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold h-14 rounded-2xl transition-all disabled:opacity-50 shadow-lg shadow-purple-200 flex items-center justify-center"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Verify Identity"
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setStep("request")}
                  className="w-full text-center text-sm font-semibold text-purple-600 hover:text-purple-800 transition-colors"
                >
                  Change Email
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="min-h-[60px] mt-6">
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center ring-4 ring-emerald-500/5"
                >
                  {message}
                </motion.div>
              )}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-sm font-medium text-rose-700 bg-rose-50 border border-rose-100 rounded-2xl p-4 text-center ring-4 ring-rose-500/5"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* Visual background pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-multiply" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
    </div>
  );
};

export default AdminLoginPage;
