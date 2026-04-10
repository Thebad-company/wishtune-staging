import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { resolveApiUrl } from "../utils/authClient";
import {
  ShoppingBag,
  Star,
  Sparkles,
  RotateCcw,
  Moon,
  Zap,
  Droplets,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import TestimonialsSection from "../components/TestimonialsSection";
import ProductCard from "../components/ProductCard";
import HeroSection from "../components/HeroSection";

/* ─── Quiz config ───────────────────────────────────────── */
const quizSteps = [
  {
    key: "goal",
    question: "What do you want to improve?",
    type: "pill",
    options: ["Health", "Money", "Beauty", "Love", "Everything"],
  },
  {
    key: "context",
    question: "Where do you listen to music the most?",
    type: "card",
    options: [
      { label: "While Sleeping", emoji: "🌙", productId: "sleep" },
      { label: "While Partying", emoji: "🎉", productId: "party" },
      { label: "While Showering", emoji: "🚿", productId: "shower" },
      { label: "While Driving", emoji: "🚗", productId: "shower" },
    ],
  },
  {
    key: "duration",
    question: "How long do you want to listen?",
    type: "pill",
    options: ["10 mins", "30 mins", "60 mins"],
  },
];

const goalCopy = {
  Health: "frequencies tuned to support your physical well-being",
  Money: "tracks wired to shift your financial mindset",
  Beauty: "sounds that amplify your confidence and radiance",
  Love: "vibrations that open your heart and attract connection",
  Everything: "a complete sonic transformation for your life",
};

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
        <linearGradient id="wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(147,51,234,0)" />
          <stop offset="50%" stopColor="rgba(147,51,234,0.5)" />
          <stop offset="100%" stopColor="rgba(147,51,234,0)" />
        </linearGradient>
      </defs>
      {[...Array(5)].map((_, i) => (
        <motion.path
          key={i}
          fill="none"
          stroke="url(#wave-grad)"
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
  </div>
);

/* ─── Inline quiz step ──────────────────────────────────── */
const InlineStep = ({ step, onSelect }) => {
  const [picked, setPicked] = useState(null);

  const choose = (opt) => {
    const isObj = typeof opt === "object";
    const val = isObj ? opt.label : opt;
    const pid = isObj ? opt.productId : null;
    setPicked(val);
    setTimeout(() => onSelect(val, pid), 340);
  };

  if (step.type === "pill") {
    return (
      <div className="flex flex-wrap gap-3 justify-center px-2">
        {step.options.map((opt) => (
          <motion.button
            key={opt}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => choose(opt)}
            className={`px-5 md:px-7 py-3 rounded-full border-2 font-bold text-xs md:text-base transition-all duration-200 ${picked === opt
              ? "bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-200"
              : "border-purple-200 text-gray-700 bg-white/70 hover:border-purple-500 hover:bg-purple-50"
              }`}
          >
            {opt}
          </motion.button>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-2xl mx-auto">
      {step.options.map((opt) => (
        <motion.button
          key={opt.label}
          whileHover={{ scale: 1.05, y: -3 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => choose(opt)}
          className={`flex flex-col items-center gap-3 py-6 px-3 rounded-2xl border-2 font-semibold text-sm transition-all duration-200 ${picked === opt.label
            ? "bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-200"
            : "border-gray-100 bg-white text-gray-700 hover:border-purple-300 hover:shadow-md"
            }`}
        >
          <span className="text-3xl">{opt.emoji}</span>
          <span>{opt.label}</span>
        </motion.button>
      ))}
    </div>
  );
};

/* ─── Main component ────────────────────────────────────── */
const LandingPage = () => {
  const { addToCart } = useCart();
  const [products, setProducts] = useState([]);

  // Quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState({ goal: null, context: null, productId: null, duration: null });
  const resultRef = useRef(null);

  useEffect(() => {
    supabase.from("products").select("*").then(({ data, error }) => {
      if (!error && data) setProducts(data);
    });
  }, []);

  const handleAnswer = (value, pid) => {
    const key = quizSteps[quizStep].key;
    setAnswers((prev) => ({ ...prev, [key]: value, ...(pid ? { productId: pid } : {}) }));
    const next = quizStep + 1;
    setQuizStep(next);
    if (next === quizSteps.length) {
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 400);
    }
  };

  const resetQuiz = () => {
    setQuizStep(0);
    setAnswers({ goal: null, context: null, productId: null, duration: null });
  };

  const recommended = products.find((p) => p.category_id === answers.productId) || products[0] || null;
  const quizDone = quizStep >= quizSteps.length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-purple-50/30 to-white text-gray-900 font-sans">

      {/* ── NEW PREMIUM HERO ── */}
      <HeroSection />


      {/* ── INLINE QUIZ ── */}
      <section id="quiz" className="py-16 md:py-20 bg-white relative">
        <div className="max-w-3xl mx-auto px-6 text-center">

          {/* Progress dots */}
          <div className="flex items-center justify-center gap-3 mb-12">
            {quizSteps.map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  width: i <= quizStep ? "2rem" : "0.5rem",
                  backgroundColor: i < quizStep ? "#9333ea"
                    : i === quizStep && !quizDone ? "#d8b4fe"
                      : "#e5e7eb",
                }}
                transition={{ duration: 0.3 }}
                className="h-2 rounded-full"
              />
            ))}
            <motion.div
              animate={{ width: quizDone ? "2rem" : "0.5rem", backgroundColor: quizDone ? "#9333ea" : "#e5e7eb" }}
              transition={{ duration: 0.3 }}
              className="h-2 rounded-full"
            />
          </div>

          {/* Active question */}
          <AnimatePresence mode="wait">
            {!quizDone && (
              <motion.div
                key={quizStep}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex flex-col items-center gap-10"
              >
                <h2 className="text-2xl md:text-4xl font-serif font-bold text-gray-900">
                  {quizSteps[quizStep].question}
                </h2>
                <InlineStep key={quizStep} step={quizSteps[quizStep]} onSelect={handleAnswer} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── RESULT ── */}
          <AnimatePresence>
            {quizDone && (
              <motion.div
                ref={resultRef}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="flex flex-col items-center gap-10"
              >
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-purple-100 text-purple-700 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                    <Sparkles className="w-3 h-3" /> Your Perfect Match
                  </div>
                  <h2 className="text-2xl md:text-4xl font-serif font-bold text-gray-900 mb-2">
                    We found it for you ✨
                  </h2>
                  {answers.goal && (
                    <p className="text-gray-500 font-light">
                      Based on your goal, we picked {goalCopy[answers.goal] || "the right sound for you"}.
                    </p>
                  )}
                </div>

                {/* Recommended product card */}
                {recommended && (
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-sm bg-white rounded-[2.5rem] border border-gray-100 hover:border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden group flex flex-col text-left mx-auto"
                  >
                    <div className="h-64 relative overflow-hidden shrink-0 bg-gray-50 flex items-center justify-center p-6">
                      <img
                        src={resolveApiUrl(recommended.image)}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700"
                        alt={recommended.title}
                      />
                      <span className="absolute top-6 left-6 bg-purple-600 text-white px-4 py-1.5 rounded-full text-xs font-black shadow-lg z-10">
                        ✦ Recommended
                      </span>
                    </div>
                    <div className="p-8 flex flex-col flex-grow">
                      <h3 className="text-xl font-serif font-bold mb-2 text-gray-900 group-hover:text-purple-700 transition-colors">
                        {recommended.title}
                      </h3>
                      <p className="text-gray-500 text-sm mb-6 leading-relaxed flex-grow">
                        {recommended.description}
                      </p>
                      <div className="mt-auto">
                        <div className="flex items-center justify-between mb-5">
                          <div className="flex items-baseline gap-2">
                            {recommended.original_price && (
                              <span className="text-base font-bold text-gray-400 line-through">
                                {recommended.original_price}
                              </span>
                            )}
                            <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                              {recommended.price}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-purple-600 font-bold">
                            <Star size={14} className="fill-purple-600" />
                            <span>4.9/5</span>
                          </div>
                        </div>
                        <button
                          onClick={() => addToCart({ ...recommended, img: recommended.image, formattedPrice: recommended.price, originalPrice: recommended.original_price, priceValue: Number(recommended.price_value) })}
                          className="w-full bg-purple-600 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 hover:bg-purple-700 flex items-center justify-center gap-2 shadow-md shadow-purple-200"
                        >
                          <ShoppingBag size={18} />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                <button
                  onClick={resetQuiz}
                  className="flex items-center gap-2 text-sm text-gray-400 hover:text-purple-600 transition-colors"
                >
                  <RotateCcw size={14} /> Retake the quiz
                </button>

                {/* Bridge to shop */}
                <div className="flex flex-col items-center gap-3 pt-4 border-t border-gray-100 w-full">
                  <p className="text-gray-400 text-sm">Or explore everything we offer</p>
                  <a
                    href="#shop-by-mood"
                    className="inline-flex items-center gap-2 text-purple-600 font-bold text-sm hover:text-purple-800 transition-colors"
                  >
                    Browse full collection ↓
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ── SHOP BY CATEGORY ── */}
      <section id="shop-by-mood" className="py-20 bg-gradient-to-b from-white to-purple-50 relative">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-purple-600 font-bold uppercase tracking-widest text-sm mb-3 block">
              Shop by Mood
            </span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900">
              Choose Your{" "}
              <span className="italic font-normal text-purple-600">Experience</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { id: "sleep", label: "Sleep Better", sub: "Fall asleep faster, naturally", icon: <Moon size={28} />, bg: "bg-indigo-50", border: "hover:border-indigo-300", iconColor: "text-indigo-600" },
              { id: "party", label: "Social Energy", sub: "Boost charisma & vibe", icon: <Zap size={28} />, bg: "bg-pink-50", border: "hover:border-pink-300", iconColor: "text-pink-600" },
              { id: "shower", label: "Shower Clarity", sub: "Reset your mind in minutes", icon: <Droplets size={28} />, bg: "bg-teal-50", border: "hover:border-teal-300", iconColor: "text-teal-600" },
            ].map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link
                  to={`/shop/${cat.id}`}
                  className={`flex flex-col gap-5 p-8 rounded-[2rem] border-2 border-gray-100 ${cat.border} ${cat.bg} transition-all duration-300 shadow-md hover:shadow-xl group`}
                >
                  <div className={`w-12 h-12 rounded-full bg-white flex items-center justify-center ${cat.iconColor} shadow-sm group-hover:scale-110 transition-transform`}>
                    {cat.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-gray-900 mb-1 group-hover:text-purple-700 transition-colors">
                      {cat.label}
                    </h3>
                    <p className="text-gray-500 text-sm">{cat.sub}</p>
                  </div>
                  <span className="text-purple-600 font-bold text-sm group-hover:underline">
                    Shop now →
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FULL COLLECTION ── */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-purple-600 font-bold uppercase tracking-widest text-sm mb-3 block">
              Browse
            </span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900">
              Full{" "}
              <span className="italic font-normal text-purple-600">Collection</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <ProductCard product={{ ...product, priceValue: Number(product.price_value) }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── INSIDE THE EXPERIENCE ── */}
      <section className="py-24 md:py-32 bg-white relative overflow-hidden">
        <div className="max-w-6xl relative z-10 mx-auto px-6">
          <div className="text-center mb-20">
            <span className="text-purple-600 font-bold uppercase tracking-widest text-sm mb-4 block">
              Inside the Science
            </span>
            <h2 className="text-4xl md:text-6xl font-serif font-bold mb-6 text-gray-900">
              What You'll <span className="italic font-normal">Experience</span>
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto font-light leading-relaxed">
              Each category is precision-engineered to shift your state through subconscious absorption.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { id: "sleep", title: "Sleep", feel: "Calm, peaceful, and deeply grounded.", expect: "Evening sessions designed to help you bypass conscious resistance and enter a state of deep recovery.", affirmations: ["I am safe and supported.", "I allow myself deep rest."], bg: "bg-indigo-50/50", iconColor: "text-indigo-600" },
              { id: "party", title: "Partying", feel: "Magnetic, energetic, and charismatic.", expect: "High-vibration rituals to reinforce positive beliefs and elevate your presence in any social setting.", affirmations: ["I am confident and magnetic.", "I belong in every room."], bg: "bg-pink-50/50", iconColor: "text-pink-600" },
              { id: "shower", title: "Showering", feel: "Grounded, connected, and mentally sharp.", expect: "Precision-engineered sessions to clear mental clutter and help you get back into your rhythm quickly.", affirmations: ["I am focused and clear.", "I cultivate powerful energy."], bg: "bg-teal-50/50", iconColor: "text-teal-600" },
            ].map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`${item.bg} p-10 rounded-[2.5rem] border border-transparent hover:border-purple-200 transition-all duration-500 group shadow-sm hover:shadow-xl`}
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-10 h-10 rounded-full bg-white border border-gray-100 flex items-center justify-center ${item.iconColor} shadow-sm group-hover:scale-110 transition-transform`}>
                    <Sparkles size={20} />
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-gray-900">{item.title}</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-2">How You'll Feel</label>
                    <p className="text-gray-700 font-medium">{item.feel}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-2">The Technique</label>
                    <p className="text-gray-600 text-sm leading-relaxed">{item.expect}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-2">Core Affirmations</label>
                    <ul className="space-y-2">
                      {item.affirmations.map((aff, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-purple-700/80 italic font-medium">
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-300 shrink-0" />
                          "{aff}"
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection />

      {/* ── FINAL CTA ── */}
      <section className="py-24 text-center px-6 bg-gradient-to-t from-purple-50 to-white relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_70%)] from-purple-100 opacity-50" />
        <div className="relative z-10 max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-6xl font-serif font-bold mb-8 text-gray-900">
            Stop forcing your mind <br />
            <span className="italic text-purple-600">to be quiet.</span>
          </h2>
          <p className="text-xl text-gray-500 mb-12 max-w-2xl mx-auto font-light">
            Let the sound do the heavy lifting for you.
          </p>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
