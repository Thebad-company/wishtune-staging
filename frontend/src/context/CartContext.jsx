import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const sanitizeCart = (rawCart) => {
    if (!Array.isArray(rawCart)) return [];

    const uniqueItems = new Map();
    rawCart.forEach((item) => {
        if (!item || !item.id) return;
        uniqueItems.set(item.id, { ...item, quantity: 1 });
    });

    return Array.from(uniqueItems.values());
};

export const useCart = () => {
    return useContext(CartContext);
};

export const CartProvider = ({ children }) => {

    // Initialize cart from local storage with validation
    const [cart, setCart] = useState(() => {
        try {
            const storedCart = localStorage.getItem('wishtune_cart');
            const parsed = storedCart ? JSON.parse(storedCart) : [];
            return sanitizeCart(parsed);
        } catch (error) {
            console.error("Failed to parse cart from local storage", error);
            // If error, clear storage to prevent persistent crash
            localStorage.removeItem('wishtune_cart');
            return [];
        }
    });

    const [isCartOpen, setIsCartOpen] = useState(false);

    // Save to local storage whenever cart changes
    useEffect(() => {
        localStorage.setItem('wishtune_cart', JSON.stringify(sanitizeCart(cart)));
    }, [cart]);

    const addToCart = (product) => {
        if (!product || !product.id) return; // Safety check

        setCart((prevCart) => {
            const safePrevCart = sanitizeCart(prevCart);
            const existingItem = safePrevCart.find((item) => item.id === product.id);
            if (existingItem) {
                return safePrevCart.map((item) =>
                    item.id === product.id ? { ...item, ...product, quantity: 1 } : item
                );
            }
            return sanitizeCart([...safePrevCart, { ...product, quantity: 1 }]);
        });
        setIsCartOpen(true);
    };

    const removeFromCart = (productId) => {
        setCart((prevCart) => {
            const safePrevCart = sanitizeCart(prevCart);
            return safePrevCart.filter((item) => item.id !== productId);
        });
    };

    const updateQuantity = (productId) => {
        setCart((prevCart) => {
            const safePrevCart = sanitizeCart(prevCart);
            return safePrevCart.map((item) =>
                item.id === productId ? { ...item, quantity: 1 } : item
            );
        });
    };

    const clearCart = () => {
        setCart([]);
        localStorage.removeItem('wishtune_cart');
    };

    // Safe calculation of total
    const cartCount = Array.isArray(cart) ? cart.length : 0;

    // Safe calculation of total — use priceValue (numeric), fallback to parsing the price string
    const cartTotal = Array.isArray(cart) ? cart.reduce((total, item) => {
        // priceValue is the reliable numeric field set by addToCart
        // price_value is the raw DB field that may be stale in localStorage (e.g. 0.2)
        // item.price is the display string e.g. "Rs. 1,999"
        let price = 0;
        if (typeof item.priceValue === 'number' && item.priceValue > 1) {
            price = item.priceValue;
        } else {
            const parsed = parseFloat(String(item.price || '').replace(/[^0-9.]/g, ''));
            price = (Number.isFinite(parsed) && parsed > 1) ? parsed : 0;
        }
        return total + price;
    }, 0) : 0;

    const toggleCart = () => setIsCartOpen(prev => !prev);

    return (
        <CartContext.Provider value={{
            cart,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart,
            isCartOpen,
            setIsCartOpen,
            toggleCart,
            cartCount,
            cartTotal
        }}>
            {children}
        </CartContext.Provider>
    );
};
