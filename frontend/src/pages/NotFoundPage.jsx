import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft, Sparkles, Music } from "lucide-react";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 flex items-center justify-center px-6 overflow-hidden relative font-inter">
      {/* Background Decorations */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-200 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-pink-100 rounded-full blur-[150px] animate-pulse-slow" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 max-w-2xl w-full text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-8 relative inline-block"
        >
          <div className="absolute inset-0 bg-purple-200/50 blur-[40px] rounded-full animate-pulse" />
          <div className="relative bg-white/80 backdrop-blur-xl border border-purple-100 rounded-[2.5rem] p-10 shadow-2xl">
            <h1 className="text-8xl font-serif font-black bg-gradient-to-br from-purple-700 to-pink-500 bg-clip-text text-transparent italic mb-2">
              404
            </h1>
            <div className="flex items-center justify-center gap-2 text-purple-600 font-bold uppercase tracking-[0.3em] text-xs">
              <Sparkles size={14} />
              Frequency Out of Range
              <Sparkles size={14} />
            </div>
          </div>
        </motion.div>

        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
          className="text-4xl md:text-5xl font-serif font-bold mb-6 text-gray-900"
        >
          Lost in the <span className="italic text-purple-600">Sound?</span>
        </motion.h2>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-lg text-gray-500 mb-12 font-light leading-relaxed max-w-lg mx-auto"
        >
          The page you're searching for seems to have drifted into another frequency. Let's guide you back to your auditory journey.
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <button
            onClick={() => navigate("/")}
            className="w-full sm:w-auto bg-purple-600 text-white font-bold py-5 px-10 rounded-2xl shadow-lg shadow-purple-600/20 hover:shadow-xl hover:shadow-purple-600/30 hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 group"
          >
            <Home size={20} className="group-hover:scale-110 transition-transform" />
            Return Home
          </button>
          
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto bg-white/80 backdrop-blur-md border border-gray-100 text-gray-700 font-bold py-5 px-10 rounded-2xl hover:bg-white hover:border-purple-200 hover:-translate-y-1 active:scale-95 transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Go Back
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="mt-20 flex items-center justify-center gap-8 grayscale opacity-20 pointer-events-none"
        >
          <Music size={24} />
          <div className="h-px w-24 bg-gray-400" />
          <Sparkles size={24} />
          <div className="h-px w-24 bg-gray-400" />
          <Home size={24} />
        </motion.div>
      </div>
    </div>
  );
};

export default NotFoundPage;
