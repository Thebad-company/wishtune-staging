import React, { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send } from "lucide-react";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    interest: "1:1 Coaching",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Construct the mailto link with the form data
    const subject = encodeURIComponent(`New Inquiry: ${formData.interest} from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\nInterested In: ${formData.interest}\n\nMessage:\n${formData.message}`
    );
    
    window.location.href = `mailto:support@riagupta.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50/30 to-white pt-32 pb-24 px-4 flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl bg-gray-50/50 border border-gray-100 rounded-[2rem] sm:rounded-[3rem] p-8 sm:p-12 lg:p-16 shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24">
          
          {/* Left Column: Contact Info */}
          <div className="flex flex-col">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 mb-6">
              Contact Information
            </h2>
            <p className="text-gray-600 leading-relaxed mb-12 max-w-sm">
              Fill out the form and Ria or her team will get back to you within 24 hours.
            </p>

            <div className="flex items-start gap-4 flex-1">
              <div className="w-12 h-12 rounded-full bg-amber-100/50 border border-amber-200/50 flex items-center justify-center shrink-0">
                <Mail className="text-brand-gold w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">
                  Email
                </p>
                <a href="mailto:support@riagupta.com" className="font-bold text-gray-900 hover:text-brand-gold transition-colors">
                  support@riagupta.com
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Form */}
          <div className="flex flex-col">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                  Your Name
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-brand-gold/50 focus:ring-4 focus:ring-brand-gold/10 transition-all placeholder:text-gray-400"
                />
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-brand-gold/50 focus:ring-4 focus:ring-brand-gold/10 transition-all placeholder:text-gray-400"
                />
              </div>

              {/* Interest */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                  I'm Interested In
                </label>
                <select
                  name="interest"
                  value={formData.interest}
                  onChange={handleChange}
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-brand-gold/50 focus:ring-4 focus:ring-brand-gold/10 transition-all appearance-none cursor-pointer"
                >
                  <option value="1:1 Coaching">1:1 Coaching</option>
                  <option value="Audio Programs">Audio Programs</option>
                  <option value="Workshops">Workshops / Speaking</option>
                  <option value="Other">Other / General Inquiry</option>
                </select>
              </div>

              {/* Message */}
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-1">
                  Message
                </label>
                <textarea
                  name="message"
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us a bit about your goals..."
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3.5 text-gray-900 focus:outline-none focus:border-brand-gold/50 focus:ring-4 focus:ring-brand-gold/10 transition-all placeholder:text-gray-400 resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full bg-[#dcc49c] hover:bg-[#cdb285] text-gray-900 font-bold px-6 py-4 rounded-xl transition-colors shadow-sm mt-4 flex items-center justify-center gap-2 group"
              >
                <Send size={18} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                Send Message
              </button>
            </form>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default ContactPage;
