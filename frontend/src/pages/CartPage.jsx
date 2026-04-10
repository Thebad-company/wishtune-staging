import React from "react";
import { useNavigate } from "react-router-dom";
import { ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useCart } from "../context/CartContext";
import { supabase } from "../lib/supabaseClient";
import { resolveApiUrl } from "../utils/authClient";

const parsePrice = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  const parsed = parseFloat(String(value || "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, addToCart, removeFromCart } = useCart();
  const [recommendedProducts, setRecommendedProducts] = React.useState([]);

  React.useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase.from('products').select('*').limit(5);
      if (!error && data) {
        setRecommendedProducts(data);
      }
    }
    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 pt-28 pb-16 px-4">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.4fr_1fr] gap-10">
        <section>
          <div className="flex items-center gap-3 mb-6">
            <ShoppingBag className="text-brand-gold" />
            <h1 className="text-3xl md:text-4xl font-serif font-bold">Your Cart</h1>
          </div>

          {!cart || cart.length === 0 ? (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center">
              <p className="text-lg mb-4">Your cart is empty.</p>
              <button
                onClick={() => navigate("/shop")}
                className="bg-brand-gold text-brand-dark px-6 py-3 rounded-xl font-bold hover:bg-brand-gold-dark transition-colors"
              >
                Browse Songs
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => {
                const unitPrice = parsePrice(item.priceValue ?? item.price);

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-gray-200 p-4 md:p-5 flex gap-4 items-center"
                  >
                    <img
                      src={resolveApiUrl(item.img || item.image || "/images/hero-bg.png")}
                      alt={item.title}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <h2 className="font-bold text-lg">{item.title}</h2>
                      <p className="text-brand-gold font-semibold">
                        ₹{unitPrice.toLocaleString()}
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <span className="text-sm text-gray-500 border border-gray-200 rounded-lg px-3 py-2">
                          Qty: 1
                        </span>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-600"
                          aria-label={`Remove ${item.title}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    <div className="font-bold text-right">
                      ₹{unitPrice.toLocaleString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="rounded-2xl border border-gray-200 h-fit p-6 sticky top-28 bg-gray-50">
          <h2 className="text-xl font-serif font-bold mb-4">Summary</h2>
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Items</span>
            <span>{Array.isArray(cart) ? cart.length : 0}</span>
          </div>
          <div className="flex justify-between text-2xl font-serif font-bold mb-6">
            <span>Total</span>
            <span className="text-brand-gold">₹{cartTotal.toLocaleString()}</span>
          </div>
          <button
            onClick={() => navigate("/checkout")}
            disabled={!cart || cart.length === 0}
            className="w-full bg-brand-gold text-brand-dark py-4 rounded-xl font-bold hover:bg-brand-gold-dark disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Proceed to Payment <ArrowRight size={18} />
          </button>
          <button
            onClick={() => navigate("/shop")}
            className="w-full mt-3 py-3 rounded-xl border border-gray-300 hover:bg-white transition-colors"
          >
            Add More Songs
          </button>
        </aside>
      </div>

      <section className="max-w-6xl mx-auto mt-16">
        <h3 className="text-2xl font-serif font-bold mb-6">Add Songs</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {recommendedProducts.map((product) => (
            <button
              key={product.id}
              onClick={() => addToCart({ ...product, priceValue: Number(product.price_value), img: product.image })}
              className="text-left border border-gray-200 rounded-2xl p-4 bg-white hover:border-brand-gold/40 hover:shadow-lg transition-all"
            >
              <img
                src={resolveApiUrl(product.image)}
                alt={product.title}
                className="w-full h-28 object-cover rounded-lg mb-3"
              />
              <h4 className="font-semibold leading-tight mb-1">{product.title}</h4>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{product.description}</p>
              <div className="flex justify-between items-center">
                <span className="text-brand-gold font-bold">{product.price}</span>
                <span className="text-sm font-semibold text-gray-700">Add +</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CartPage;
