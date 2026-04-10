import React from "react";
import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield, FileText, Scale } from "lucide-react";
import { motion } from "framer-motion";

// Vertical Lines Background Component for consistency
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

const TextPage = ({ title, content, date }) => {
  // Select Icon based on title
  const getHeaderIcon = () => {
    if (title.toLowerCase().includes('privacy')) return <Shield size={42} className="text-purple-600" />;
    if (title.toLowerCase().includes('refund')) return <FileText size={42} className="text-purple-600" />;
    return <Scale size={42} className="text-purple-600" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 pt-40 pb-24 px-4 relative overflow-hidden">
      <VerticalLinesBackground />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Back Button */}
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-3 text-purple-600 hover:text-purple-800 transition-all font-bold uppercase tracking-widest text-[10px] mb-12"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
        </motion.div>

        {/* Document Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/70 backdrop-blur-3xl rounded-[3rem] shadow-2xl shadow-purple-900/5 border border-purple-100 p-8 md:p-20 overflow-hidden"
        >
          {/* Header */}
          <div className="mb-20 text-center relative">
             <div className="flex justify-center mb-8 opacity-80">
                <div className="p-5 rounded-3xl bg-purple-50 border border-purple-100 shadow-sm">
                  {getHeaderIcon()}
                </div>
             </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 text-gray-900 leading-tight">
              {title}
            </h1>
            {date && (
              <div className="flex items-center justify-center gap-2">
                <div className="h-px w-8 bg-purple-200" />
                <p className="text-purple-500/80 text-[10px] uppercase tracking-[0.3em] font-black">
                  {date}
                </p>
                <div className="h-px w-8 bg-purple-200" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="prose prose-xl max-w-none break-words
                         prose-headings:font-serif prose-headings:text-gray-900 prose-headings:font-bold 
                         prose-p:leading-relaxed prose-p:text-gray-600 prose-p:font-light 
                         prose-li:text-gray-600 prose-li:font-light
                         prose-strong:font-bold prose-strong:text-purple-700
                         prose-hr:border-purple-50
                         prose-a:text-purple-600 prose-a:font-bold prose-a:no-underline hover:prose-a:text-purple-800">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
          
          {/* Footer Signature */}
          <div className="mt-20 pt-10 border-t border-purple-50 text-center">
            <p className="text-gray-400 text-xs font-medium uppercase tracking-widest">
              © {new Date().getFullYear()} Wishtune • Your Audio Apothecary
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default TextPage;
