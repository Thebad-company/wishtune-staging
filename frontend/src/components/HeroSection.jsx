import React from "react";
import { motion } from "framer-motion";
import {
  Bookmark,
  Sparkles,
  ChevronDown,
} from "lucide-react";

// Vertical Lines Background Component
const VerticalLinesBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
    {[...Array(40)].map((_, i) => (
      <motion.div
        key={i}
        initial={{ height: 0, opacity: 0 }}
        animate={{
          height: ["0%", "100%", "100%"],
          opacity: [0, 0.6, 0.3],
        }}
        transition={{
          duration: 2,
          delay: i * 0.03,
          ease: "easeOut",
        }}
        className="absolute w-px bg-gradient-to-b from-transparent via-purple-300 to-pink-200"
        style={{ left: `${(i / 40) * 100}%` }}
      />
    ))}
  </div>
);

/* ─── Wave background ───────────────────────────────────── */
const WaveBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-80">
    {[...Array(3)].map((_, i) => (
      <motion.div
        key={i}
        className="absolute w-[200%] h-[200%] left-[-50%] top-[-50%]"
        style={{ border: "1px solid rgba(147,51,234,0.3)", borderRadius: "40%", transform: "translateZ(0)" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 15 + i * 5, repeat: Infinity, ease: "linear", delay: i * -5 }}
      />
    ))}
    <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="wave-grad-hero" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(147,51,234,0)" />
          <stop offset="50%" stopColor="rgba(147,51,234,0.5)" />
          <stop offset="100%" stopColor="rgba(147,51,234,0)" />
        </linearGradient>
      </defs>
      {[...Array(5)].map((_, i) => (
        <motion.path
          key={i}
          fill="none"
          stroke="url(#wave-grad-hero)"
          strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{
            d: ["M0,50 C150,150 350,0 500,50 C650,100 850,-50 1000,50", "M0,50 C150,-50 350,100 500,50 C650,0 850,150 1000,50"],
            pathLength: 1,
            opacity: [0.4, 1, 0.4],
          }}
          transition={{ duration: 8 + i, repeat: Infinity, repeatType: "reverse", ease: "easeInOut", delay: i * 0.5 }}
          style={{ transform: `scaleY(${0.8 + i * 0.3}) translateY(${i * 25}px)`, transformOrigin: "center" }}
        />
      ))}
    </svg>

    {/* Floating Particles */}
    {[...Array(15)].map((_, i) => (
      <motion.div
        key={`p-${i}`}
        className="absolute w-2 h-2 rounded-full bg-purple-500/20 blur-sm"
        initial={{
          x: Math.random() * 100 + "%",
          y: Math.random() * 100 + "%",
          opacity: 0,
          scale: Math.random() + 0.5
        }}
        animate={{
          y: [null, "-20vh"],
          opacity: [0, 0.5, 0],
          scale: [null, 1.2]
        }}
        transition={{
          duration: 10 + Math.random() * 10,
          repeat: Infinity,
          delay: Math.random() * 10,
          ease: "easeInOut"
        }}
      />
    ))}
  </div>
);

const HeroSection = () => {
  return (
    <section className="relative min-h-[85vh] flex flex-col items-center justify-center pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden bg-gradient-to-b from-purple-50 via-pink-50 to-white">
      {/* Background Subtle Effects */}
      <VerticalLinesBackground />
      <WaveBackground />


      <div className="container-custom relative z-10 flex flex-col items-center text-center">
        {/* Sub-label with Waveform */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 md:mb-8 p-1.5 px-6 inline-flex items-center gap-3 bg-purple-100/60 backdrop-blur-md border border-purple-200 rounded-full"
        >
          <div className="flex items-center gap-1 h-4">
            <div className="w-0.5 bg-purple-600 animate-music-bar-1" />
            <div className="w-0.5 bg-purple-500 animate-music-bar-2" />
            <div className="w-0.5 bg-purple-400 animate-music-bar-3" />
          </div>
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-purple-700">
            AUDIO APOTHECARY • WORLD'S FIRST
          </span>
          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl md:text-7xl lg:text-[5.5rem] font-serif font-bold text-gray-900 leading-[1.1] md:leading-[0.95] mb-6 md:mb-8 max-w-5xl tracking-tight px-4"
        >
          Attract Your Dreams While You <br className="hidden md:block" />
          <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 bg-clip-text text-transparent italic font-normal animate-gradient block md:inline mt-2 md:mt-0">
            Shower, Sleep, or Party.
          </span>
        </motion.h1>

        {/* Sub-headline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="text-lg md:text-xl text-gray-500 max-w-2xl mb-8 md:mb-10 font-light leading-relaxed tracking-wide"
        >
          This is the World's first-ever Manifestation Music. <br className="hidden md:block" />
          Just press play and let your life change effortlessly.
        </motion.p>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="relative group"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full blur-xl opacity-10 group-hover:opacity-30 transition-opacity duration-500" />
          <button
            onClick={() => document.getElementById('quiz').scrollIntoView({ behavior: 'smooth' })}
            className="group relative bg-purple-600 text-white flex items-center gap-4 px-12 py-6 rounded-full text-xl font-bold shadow-xl shadow-purple-200 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:bg-purple-700"
          >
            <Bookmark className="w-6 h-6 fill-white group-hover:scale-110 transition-transform" />
            <span className="relative z-10">Start Listening Now</span>
            <div className="flex items-center gap-0.5 h-3 md:h-4 group-hover:opacity-100 opacity-0 transition-opacity">
              {[1, 2, 3, 1, 2].map((n, i) => (
                <div key={i} className={`w-0.5 bg-white/60 animate-music-bar-${n}`} />
              ))}
            </div>
          </button>
        </motion.div>

        {/* Media Logos Strip (Trust Signals) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1 }}
          className="mt-20 md:mt-24 w-full pt-8 border-t border-gray-100"
        >
          <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-8 md:gap-x-20 opacity-30 hover:opacity-100 transition-all duration-1000 grayscale">
            <div className="text-lg md:text-2xl font-black text-gray-900 tracking-tighter">dailyhunt</div>
            <div className="text-lg md:text-2xl font-serif font-bold text-gray-800 uppercase tracking-tighter">The Tribune</div>
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-gray-900 rounded-md flex items-center justify-center text-[10px] text-white font-black">G</div>
              <div className="text-lg md:text-2xl font-bold text-gray-900">Google News</div>
            </div>
            <div className="text-lg md:text-2xl font-black text-gray-900 italic tracking-[0.2em]">ANI</div>
            <div className="text-lg md:text-2xl font-serif font-bold text-gray-800 tracking-tight">Business Standard</div>
          </div>
        </motion.div>

        {/* Footnote */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-10 mb-2 text-[9px] md:text-[10px] text-gray-400 uppercase tracking-[0.8em] font-black"
        >
          Patent pending • Delivered online
        </motion.p>
      </div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-purple-300"
      >
        <ChevronDown size={32} />
      </motion.div>
    </section>
  );
};

export default HeroSection;
