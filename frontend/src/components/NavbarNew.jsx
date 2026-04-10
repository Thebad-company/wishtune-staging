import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Search, ChevronDown, Youtube, Instagram, Linkedin, Music2, Menu, X, User } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { cartCount, toggleCart } = useCart();
  const { isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Start Here", path: "/services" },
    { name: "Blog", path: "/blog" },
    ...(isAuthenticated ? [{ name: "My Songs", path: "/my-songs" }] : []),
    { name: "Contact", path: "/contact" },
  ];

  const moreLinks = [
    { name: "Privacy Policy", path: "/privacy-policy" },
    { name: "Refund Policy", path: "/refund-policy" },
    { name: "Terms & Conditions", path: "/terms-conditions" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-[1000] transition-all duration-700 border-b ${
        isScrolled
          ? "bg-white/40 backdrop-blur-3xl border-black/5 py-1 shadow-[0_8px_32px_0_rgba(0,0,0,0.05)]"
          : "bg-white/10 backdrop-blur-2xl border-black/5 py-2"
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 w-full">
        <div className="flex items-center justify-between h-14 md:h-16 w-full px-2">
          
          {/* Left: Logo */}
          <div className="flex items-center shrink-0">
            <Link to="/" className="flex items-center group">
              <img
                src="/images/wishtune-logo.png"
                alt="Wishtune Logo"
                className="h-8 md:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
          </div>

          {/* Center/Right: Navigation */}
          <div className="hidden md:flex items-center justify-center flex-1 mx-8 gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-6 py-2 text-[13px] font-bold tracking-widest uppercase transition-all duration-300 relative group ${
                  isActive(link.path)
                    ? "text-black"
                    : "text-black/50 hover:text-black"
                }`}
              >
                <span className="relative z-10">{link.name}</span>
                {isActive(link.path) && (
                  <motion.div 
                    layoutId="nav-active"
                    className="absolute bottom-[-4px] left-6 right-6 h-[2px] bg-black shadow-[0_0_12px_rgba(0,0,0,0.2)]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <div className="absolute bottom-[-4px] left-6 right-6 h-[2px] bg-black transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-center opacity-30" />
              </Link>
            ))}
            
            {/* Dropdown for More */}
            <div className="relative group px-6 py-2 cursor-pointer">
              <div className={`flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-widest transition-all duration-300 text-black/50 group-hover:text-black`}>
                More <ChevronDown size={14} className="group-hover:rotate-180 transition-transform duration-300" />
              </div>
              
              <div className="absolute top-[85%] right-0 mt-3 w-64 bg-white/90 backdrop-blur-3xl border border-black/5 rounded-3xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible group-hover:top-full transition-all duration-500 shadow-2xl scale-95 group-hover:scale-100 origin-top-right">
                <div className="p-2">
                  {moreLinks.map((link) => (
                    <Link
                      key={link.name}
                      to={link.path}
                      className="block px-6 py-4 text-[13px] font-medium text-black/50 hover:text-black hover:bg-black/5 rounded-[1.25rem] transition-all duration-300"
                    >
                      {link.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4 md:gap-8 min-w-[120px] justify-end shrink-0">
             <button
              onClick={toggleCart}
              className={`relative transition-colors group text-black/50 hover:text-black`}
            >
              <ShoppingBag size={21} strokeWidth={2} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 w-4.5 h-4.5 bg-black text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-lg">
                  {cartCount}
                </span>
              )}
            </button>

            <button className={`transition-colors text-black/50 hover:text-black hover:scale-110 transition-transform`}>
              <Search size={21} strokeWidth={2} />
            </button>

            {isAuthenticated ? (
              <button
                onClick={logout}
                className={`hidden md:flex items-center gap-2 group transition-all text-black/50 hover:text-red-600`}
              >
                <User size={19} strokeWidth={2} className="group-hover:scale-110 transition-transform" />
                <span className="text-[12px] font-bold uppercase tracking-widest transition-colors">Logout</span>
              </button>
            ) : (
              <Link
                to="/auth"
                className={`hidden md:flex items-center gap-2 group transition-all text-black/50 hover:text-black`}
              >
                <User size={19} strokeWidth={2} className="group-hover:scale-110 transition-transform" />
                <span className="text-[12px] font-bold uppercase tracking-widest">Login</span>
              </Link>
            )}
            
            {/* Mobile Menu Toggle */}
            <button
              className={`md:hidden text-black hover:scale-110 transition-transform`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>


      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-black/60 backdrop-blur-3xl border-t border-white/5 overflow-hidden"
          >
            <div className="flex flex-col p-8 gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`text-xl font-semibold tracking-widest uppercase transition-all duration-300 ${isActive(link.path) ? "text-white" : "text-white/60"
                    }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-2" />
              {moreLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-white/40 text-sm font-medium tracking-widest uppercase hover:text-white"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-xl font-semibold tracking-widest uppercase text-left transition-all duration-300 text-red-400"
                >
                  Logout
                </button>
              ) : (
                <Link
                  to="/auth"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-xl font-semibold tracking-widest uppercase text-left transition-all duration-300 text-white/60"
                >
                  Login
                </Link>
              )}
              <div className="flex items-center gap-8 mt-6 text-white/40">
                <a href="https://soundcloud.com/notsorial" target="_blank" rel="noopener noreferrer" className="hover:text-white"><Music2 size={24} /></a>
                <a href="https://www.youtube.com/@manifestologywithria" target="_blank" rel="noopener noreferrer" className="hover:text-white"><Youtube size={24} /></a>
                <a href="https://www.instagram.com/riiagupta/" target="_blank" rel="noopener noreferrer" className="hover:text-white"><Instagram size={24} /></a>
                <a href="https://www.linkedin.com/in/ria-gupta-007/" target="_blank" rel="noopener noreferrer" className="hover:text-white"><Linkedin size={24} /></a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
