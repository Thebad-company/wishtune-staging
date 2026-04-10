import React, { useState, useEffect } from "react";
import {
  PlayCircle,
  Check,
  Star,
  ShieldCheck,
  Clock,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  ShoppingBag
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveApiUrl } from "../utils/authClient";

const patchEmbedCode = (html) => {
  if (!html) return html;
  let patched = html.trim();
  
  // Smart detection: If it's just a raw URL, wrap it in a standard Gocommercially iframe
  if (!patched.startsWith("<") && (patched.startsWith("http") || patched.includes("video.gocommercially.com"))) {
    // Ensure we have a valid URL
    const url = patched.startsWith("http") ? patched : `https://${patched}`;
    return `<iframe 
      src="${url}" 
      style="width: 100%; height: 100%; position: absolute; top: 0; left: 0;" 
      frameborder="0" 
      allowfullscreen 
      mozallowfullscreen 
      webkitallowfullscreen 
      oallowfullscreen 
      msallowfullscreen 
      scrolling="no"
      playsinline="true"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
    ></iframe>`;
  }

  if (patched.includes("<iframe") && !patched.includes("playsinline")) {
    patched = patched.replace("<iframe", '<iframe playsinline="true"');
  }
  if (patched.includes("<iframe") && !patched.includes("allow=")) {
    patched = patched.replace(
      "<iframe",
      '<iframe allow="autoplay; fullscreen; encrypted-media; picture-in-picture"'
    );
  }
  return patched;
};

// Mock Visualizer Component
const AudioVisualizer = ({ isPlaying }) => {
  return (
    <div className="w-full h-16 flex items-end justify-center gap-1 mb-6">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="w-2 bg-brand-gold rounded-t-full"
          animate={{
            height: isPlaying ? [10, 40, 20, 50, 10] : 10,
            opacity: isPlaying ? 1 : 0.3,
          }}
          transition={{
            duration: 0.5,
            repeat: Infinity,
            delay: i * 0.05,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// FAQ Component
const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 py-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full justify-between items-center text-left py-2 hover:text-brand-gold transition-colors"
      >
        <span className="font-semibold">{question}</span>
        {isOpen ? <Minus size={16} /> : <Plus size={16} />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <p className="text-gray-600 text-sm py-2 leading-relaxed">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};


const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isOwned } = useAuth();
  const [isPlaying, setIsPlaying] = useState(false);

  const owned = isOwned(id);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    async function fetchProduct() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        console.error('Error fetching product:', error);
      } else if (data) {
        setProduct({
          ...data,
          priceValue: Number(data.price_value)
        });
      }
      setLoading(false);
    }
    fetchProduct();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center">Product not found</div>;
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Left: Visual/Media */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="relative md:sticky md:top-24 h-fit"
        >
          <div className={`aspect-square sm:aspect-video md:aspect-square rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-gray-50 relative group transition-all duration-500 ${!product.image ? 'bg-black shadow-purple-500/10' : ''}`}>
            {(product.experience?.embed_code && owned) ? (
              <div className="w-full relative z-10 pointer-events-auto bg-black h-full flex items-center justify-center overflow-hidden" 
                   dangerouslySetInnerHTML={{ __html: patchEmbedCode(product.experience.embed_code) }} />
            ) : (
              <>
                <img
                  src={resolveApiUrl(product.image || "/images/placeholder.jpg")}
                  alt={product.title || "Product"}
                  className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                />
              </>
            )}
          </div>
        </motion.div>

        {/* Right: Details & Conversion */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="mb-4 flex items-center gap-2 text-brand-gold text-sm font-semibold tracking-wider uppercase">
            <Star size={16} fill="currentColor" />
            <span>Best Seller</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 leading-tight">
            {product.title || "Wishtune Special"}
          </h1>

          <div className="flex items-center gap-4 mb-8">
            <div className="flex items-baseline gap-3">
              {product.original_price && (
                <span className="text-2xl font-bold text-gray-400 line-through">
                  {product.original_price}
                </span>
              )}
              <span className="text-3xl font-bold text-brand-gold">
                {product.price || `$${product.priceValue || 49}`}
              </span>
            </div>
            <div className="flex items-center gap-1 text-yellow-400">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} size={16} fill="currentColor" />
              ))}
              <span className="text-gray-500 text-sm ml-2">
                ({product.reviews || 5}/5)
              </span>
            </div>
          </div>

          <p className="text-lg text-gray-700 mb-8 leading-relaxed">
            {product.description}
          </p>

          {/* New Audio Visualizer */}
          <AudioVisualizer isPlaying={isPlaying} />

          <div className="space-y-4 mb-10">
            {product.features && product.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <div className="bg-brand-gold/20 p-1 rounded-full text-brand-gold">
                  <Check size={16} strokeWidth={3} />
                </div>
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* New Affirmation & Experience Sections */}
          {product.experience && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-8 mb-12"
            >
              <div className="bg-purple-50 p-8 rounded-3xl border border-purple-100">
                <h3 className="text-xl font-serif font-bold mb-4 flex items-center gap-2 text-gray-900">
                  <Sparkles size={20} className="text-purple-600" />
                  Experience Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-1">What to Expect</label>
                    <p className="text-gray-700 text-sm leading-relaxed">{product.experience.expect}</p>
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-1">How You'll Feel</label>
                    <p className="text-gray-700 text-sm leading-relaxed">{product.experience.feel}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-black text-gray-400 block mb-1">Sound Design</label>
                    <p className="text-gray-700 text-sm leading-relaxed">{product.experience.types}</p>
                  </div>
                </div>
              </div>

              {product.affirmations && product.affirmations.length > 0 && (
                <div>
                  <h3 className="text-xl font-serif font-bold mb-4 text-gray-900">Included Affirmations</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {product.affirmations.map((aff, i) => (
                      <div key={i} className="bg-white border border-gray-100 p-4 rounded-2xl flex items-center gap-4 hover:border-purple-200 transition-colors shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                        <p className="text-gray-700 italic font-medium">"{aff}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          <div className="flex flex-col gap-4 mb-12">
            {owned ? (
              <button
                onClick={() => navigate("/my-songs")}
                className="block text-center w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-lg py-4 rounded-xl transition-all shadow-lg transform hover:-translate-y-1 flex items-center justify-center gap-2"
              >
                <PlayCircle size={20} />
                Already Owned — Play Now
              </button>
            ) : (
              <button
                onClick={() => {
                  addToCart({ 
                    ...product, 
                    img: product.image, 
                    priceValue: Number(product.price_value),
                    formattedPrice: product.price,
                    originalPrice: product.original_price
                  });
                  navigate("/cart");
                }}
                className="block text-center w-full bg-brand-gold hover:bg-white text-brand-dark hover:text-brand-plum font-bold text-lg py-4 rounded-xl transition-all shadow-glow transform hover:-translate-y-1"
              >
                Add to Cart & Continue
              </button>
            )}
            {/* Checkout Options could go here */}
          </div>

          {/* New FAQ Section */}
          {product.faqs && product.faqs.length > 0 && (
            <div>
              <h3 className="text-2xl font-serif mb-6 border-b border-gray-100 pb-2">
                Frequently Asked Questions
              </h3>
              <div>
                {product.faqs.map((faq, idx) => (
                  <FAQItem key={idx} question={faq.q} answer={faq.a} />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
