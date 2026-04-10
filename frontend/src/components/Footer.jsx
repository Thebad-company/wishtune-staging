import React from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Linkedin, Youtube, Instagram, Music2 } from "lucide-react";
import SiteCredit from "./SiteCredit";

const Footer = () => {
  const { pathname } = useLocation();
  const isPlayerPage = pathname === '/my-songs' || pathname === '/';

  return (
    <footer className={`bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden pt-20 border-t border-amber-200/40 ${isPlayerPage ? 'pb-36 sm:pb-40' : 'pb-10'}`}>
      <div className="w-full relative z-10 flex flex-col items-center text-center">
        {/* Massive Brand Name - Animated */}
        <div className="w-full overflow-hidden mb-8 select-none flex justify-center">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="text-[12vw] md:text-[18vw] font-black font-sans leading-none tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 via-purple-500 via-pink-500 to-orange-500 whitespace-nowrap px-4"
          >
            WISHTUNE
          </motion.h1>
        </div>

        {/* Footer Bottom: Socials + Copyright + Links */}
        <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center pt-12 gap-8">
          {/* Social Links */}
          <div className="flex items-center gap-6">
            <a
              href="https://www.linkedin.com/in/ria-gupta-007/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#0077b5] transition-all bg-white p-3.5 rounded-full hover:bg-gray-50 border border-gray-100 shadow-sm hover:shadow-md"
            >
              <Linkedin size={22} />
            </a>
            <a
              href="https://www.youtube.com/@manifestologywithria"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#FF0000] transition-all bg-white p-3.5 rounded-full hover:bg-gray-50 border border-gray-100 shadow-sm hover:shadow-md"
            >
              <Youtube size={22} />
            </a>
            <a
              href="https://www.instagram.com/riiagupta/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#E1306C] transition-all bg-white p-3.5 rounded-full hover:bg-gray-50 border border-gray-100 shadow-sm hover:shadow-md"
            >
              <Instagram size={22} />
            </a>
            <a
              href="https://soundcloud.com/notsorial"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-[#ff3300] transition-all bg-white p-3.5 rounded-full hover:bg-gray-50 border border-gray-100 shadow-sm hover:shadow-md"
            >
              <Music2 size={22} />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-gray-500 text-xs md:text-sm tracking-[0.2em] font-bold uppercase">
            2026 Wishtune – All Rights Reserved.
          </p>

          {/* Bottom Bar: Links + SiteCredit */}
          <div className="w-full flex flex-col md:flex-row items-center justify-end gap-x-6 gap-y-4 pt-8 border-t border-gray-100">
            {/* Policy Links */}
            <div className="flex flex-wrap justify-center md:justify-end gap-x-3 gap-y-2 items-center text-gray-500 text-sm font-medium order-2 md:order-1">
              <a href="/privacy-policy" className="hover:text-gray-900 transition-colors text-[10px] md:text-[11px] uppercase tracking-widest font-bold">Privacy Policy</a>
              <span className="text-gray-200 hidden sm:inline">|</span>
              <a href="/terms-conditions" className="hover:text-gray-900 transition-colors text-[10px] md:text-[11px] uppercase tracking-widest font-bold">Terms & Conditions</a>
              <span className="text-gray-200 hidden sm:inline">|</span>
              <a href="/refund-policy" className="hover:text-gray-900 transition-colors text-[10px] md:text-[11px] uppercase tracking-widest font-bold">Refund Policy</a>
              <span className="text-gray-200 hidden md:inline">|</span>
              <a href="/contact" className="hover:text-gray-900 transition-colors text-[10px] md:text-[11px] uppercase tracking-widest font-bold">Contact</a>
            </div>

            <div className="order-1 md:order-2 flex items-center">
              <SiteCredit className="mt-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Subtle background glow behind the text */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[50%] bg-brand-plum/5 blur-[100px] pointer-events-none" />
    </footer >
  );
};

export default Footer;
