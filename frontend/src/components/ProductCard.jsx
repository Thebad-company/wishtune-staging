import React from "react";
import { ShoppingBag, PlayCircle, Video } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveApiUrl } from "../utils/authClient";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isOwned } = useAuth();

  const owned = isOwned(product.id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({ ...product, price: product.priceValue });
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-[3rem] border border-gray-100 hover:border-purple-200 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden group relative flex flex-col h-full"
    >
      {/* Full Card Link Overlay */}
      <Link 
        to={`/product/${product.id}`} 
        className="absolute inset-0 z-10 cursor-pointer" 
        aria-label={`View ${product.title}`}
      />

      {/* Image Area */}
      <div className="aspect-square relative flex items-center justify-center overflow-hidden bg-gray-50 border-b border-gray-100 pointer-events-none">
        {product.image ? (
          <img
            src={resolveApiUrl(product.image)}
            alt={product.title}
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-1000"
          />
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-300 group-hover:text-purple-300 transition-colors duration-500">
            <Video size={56} className="animate-pulse" />
            <span className="text-[12px] font-black uppercase tracking-widest font-serif">Premium Playback</span>
          </div>
        )}

        {/* Subtle Bottom Glow for contrast on text */}
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1 relative z-0 pointer-events-none">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900 font-serif leading-tight">
            {product.title}
          </h3>
          <span className="text-purple-600 font-black text-sm shrink-0 ml-4">{product.price || "Free"}</span>
        </div>

        <p className="text-gray-500 text-[13px] leading-relaxed mb-6 line-clamp-3 font-medium">
          {product.description || "No description available."}
        </p>

        <div className="mt-auto space-y-4">
          <div className="flex flex-wrap gap-2 mb-2">
            {(product.tags || []).slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-bold uppercase tracking-wider bg-gray-50 text-gray-400 px-2 py-1 rounded-lg border border-gray-100"
              >
                {tag}
              </span>
            ))}
          </div>

          {owned ? (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate("/my-songs");
              }}
              className="w-full bg-black text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 pointer-events-auto cursor-pointer shadow-lg hover:bg-purple-700 relative z-30 active:scale-95"
            >
              <PlayCircle size={18} />
              <span>Play Now</span>
            </button>
          ) : (
            <button
              onClick={handleAddToCart}
              className="w-full bg-white text-gray-900 border border-gray-100 hover:bg-black hover:text-white hover:border-black font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 pointer-events-auto cursor-pointer shadow-sm hover:shadow-xl relative z-30 active:scale-95 group/btn"
            >
              <ShoppingBag size={18} className="group-hover/btn:scale-110 transition-transform" />
              <span>Add to Cart</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
