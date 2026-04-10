import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Award,
  Users,
  Globe,
  CheckCircle,
  Music,
  User,
  BookOpen,
  Plus,
  Minus,
  ArrowRight,
  Play,
  Zap,
  Ear,
  Sparkles,
  ChevronRight
} from "lucide-react";

// Reuse background elements from Hero for consistency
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

const TrustSignal = ({ icon, title, desc }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="flex flex-col items-center text-center p-8 rounded-3xl bg-white/60 backdrop-blur-md border border-purple-100 hover:border-purple-300 transition-all duration-300 group shadow-sm"
  >
    <div className="text-purple-600 mb-6 p-3 bg-purple-50 rounded-2xl group-hover:scale-110 transition-transform">
      {icon}
    </div>
    <h3 className="text-xl font-serif font-bold text-gray-900 mb-3 tracking-tight">{title}</h3>
    <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
  </motion.div>
);

const FeatureStep = ({ number, title, desc, details }) => (
  <motion.div 
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true }}
    className="relative pl-12 border-l border-purple-200 pb-16 last:pb-0"
  >
    <div className="absolute left-[-13px] top-0 w-6 h-6 rounded-full bg-white border-2 border-purple-500 flex items-center justify-center text-[10px] font-bold text-purple-600 z-10 shadow-lg shadow-purple-100">
      {number}
    </div>
    <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 mb-4">{title}</h3>
    <p className="text-gray-600 mb-4 leading-relaxed text-lg">{desc}</p>
    <div className="p-5 rounded-2xl bg-purple-50/50 border border-purple-100 text-gray-500 text-sm italic leading-relaxed">
      {details}
    </div>
  </motion.div>
);

const ServiceCard = ({ icon, title, desc, link, linkText, color }) => (
  <div className={`group relative p-8 rounded-[2.5rem] border border-purple-100 overflow-hidden transition-all duration-500 hover:border-purple-400 bg-white shadow-xl shadow-purple-900/5`}>
    <div className={`absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-500 ${color}`} />
    <div className="relative z-10 flex flex-col h-full">
      <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 mb-8 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">{title}</h3>
      <p className="text-gray-600 mb-8 flex-grow leading-relaxed">{desc}</p>
      <Link
        to={link}
        className="inline-flex items-center gap-2 text-purple-600 font-bold group/link"
      >
        <span className="border-b-2 border-purple-200 pb-0.5 group-hover/link:border-purple-600 transition-colors">{linkText}</span>
        <ArrowRight size={18} className="group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </div>
  </div>
);

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-gray-100 py-8 last:border-0 hover:bg-purple-50/20 transition-colors px-4 rounded-xl">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full justify-between items-center text-left group"
      >
        <span className="text-xl md:text-2xl font-serif font-bold text-gray-900 group-hover:text-purple-600 transition-colors pr-8">
          {question}
        </span>
        <div className={`shrink-0 w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center transition-all duration-300 ${isOpen ? 'bg-purple-600 border-purple-600 text-white rotate-180' : 'text-gray-400'}`}>
          {isOpen ? <Minus size={16} /> : <Plus size={16} />}
        </div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-6 text-gray-500 leading-relaxed text-lg max-w-3xl whitespace-pre-line">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ServicesPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white pt-32 pb-24 overflow-hidden relative">
      <VerticalLinesBackground />
      
      {/* Hero Section */}
      <section className="container-custom relative z-10 text-center mb-32">
        <motion.div
           initial={{ opacity: 0, scale: 0.8 }}
           animate={{ opacity: 1, scale: 1 }}
           className="mb-8 p-1.5 px-6 inline-flex items-center gap-3 bg-purple-100/60 backdrop-blur-md border border-purple-200 rounded-full"
        >
          <div className="flex items-center gap-1 h-4">
             <div className="w-0.5 bg-purple-600 animate-music-bar-1" />
             <div className="w-0.5 bg-purple-500 animate-music-bar-2" />
             <div className="w-0.5 bg-purple-400 animate-music-bar-3" />
          </div>
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-purple-700">
            THE CONTENT OF YOUR SHIFT
          </span>
          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-5xl md:text-8xl font-serif font-bold mb-12 leading-[1.1] tracking-tight text-gray-900"
        >
          Effortless <br />
          <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 bg-clip-text text-transparent italic font-normal">Transformation.</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-16 font-light"
        >
          A unique blend of psychology and high-fidelity sound design created to bypass resistance and rewire your mind while you live your life.
        </motion.p>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto px-4">
          <TrustSignal
            icon={<Award size={28} />}
            title="5+ Years Study"
            desc="Graduated with First Class Honors in Psychology."
          />
          <TrustSignal
            icon={<Users size={28} />}
            title="Hundreds Changed"
            desc="Helping people dissolve blocks and manifest with ease."
          />
          <TrustSignal
            icon={<Globe size={28} />}
            title="10k+ Listeners"
            desc="Worldwide adoption with listeners shifting daily."
          />
          <TrustSignal
            icon={<CheckCircle size={28} />}
            title="Real-Life Tested"
            desc="Proven through personal practice before sharing."
          />
        </div>
      </section>

      {/* The 4 Steps */}
      <section className="container-custom relative z-10 py-32 border-t border-purple-100">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 px-4">
          <div className="lg:col-span-5">
            <h2 className="text-4xl md:text-6xl font-serif font-bold text-gray-900 mb-8 sticky top-44">
              How to <br />
              <span className="text-purple-400 italic">Start Your Shift.</span>
            </h2>
            <div className="p-10 rounded-[2rem] bg-white border border-purple-100 sticky top-[28rem] shadow-xl shadow-purple-900/5">
              <h4 className="text-purple-600 font-bold uppercase tracking-widest text-sm mb-4">The Result</h4>
              <p className="text-gray-600 leading-relaxed italic text-lg">"It feels like great music, but works like deep mindset therapy."</p>
            </div>
          </div>
          
          <div className="lg:col-span-7 space-y-4">
            <FeatureStep 
              number="1"
              title="Choose what you want to shift."
              desc="Confidence. Love. Money. Focus. Self-worth. Pick a mixtape designed around that intention."
              details="Each track is built to sound like music you'd actually play. Underneath, it's layered with intentional messaging created to reinforce a new internal baseline."
            />
            <FeatureStep 
              number="2"
              title="Press play while you live your life."
              desc="Play while you shower, drive, cook, or wind down for bed. No extra routine needed."
              details="Relaxed, automatic states reduce overthinking, making it easier to absorb repeated emotional cues naturally."
            />
            <FeatureStep 
              number="3"
              title="It will feel like great music."
              desc="You won't need to strain to 'hear' anything. The track stays immersive and easy to replay."
              details="Dance. Cook. Drive. Chill. The goal is effortless consistency, not effortful mindset work."
            />
            <FeatureStep 
              number="4"
              title="Notice the shift."
              desc="Most notice mood first, then confidence + decisions, then external results follow."
              details="With daily listening, new thoughts start feeling more natural. Outcomes begin to match the version of you you're practicing."
            />
          </div>
        </div>
      </section>

      {/* Service Grid */}
      <section className="bg-white/50 backdrop-blur-sm py-40 border-y border-purple-100">
        <div className="container-custom">
          <div className="text-center mb-24 px-4">
            <h2 className="text-4xl md:text-6xl font-serif font-bold text-gray-900 mb-6">
              Manifest <span className="text-purple-600 italic">Your Way.</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">Choose the path that fits your current journey best.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-4">
            <ServiceCard
              icon={<Music size={28} />}
              title="Start With Music"
              desc="Manifest effortlessly with every beat you listen to. Bypasses resistance instantly."
              link="/shop"
              linkText="Browse Library"
              color="bg-purple-600"
            />
            <ServiceCard
              icon={<User size={28} />}
              title="Personalized Coaching"
              desc="Get 1:1 guidance to supercharge your results with localized mindset shifts."
              link="/contact"
              linkText="Book Session"
              color="bg-pink-500"
            />
            <ServiceCard
              icon={<BookOpen size={28} />}
              title="Deepen With Journals"
              desc="Rewire even faster with guided inner work prompts designed for daily anchoring."
              link="/shop"
              linkText="Get Journal"
              color="bg-indigo-600"
            />
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="container-custom py-32 px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          <div className="text-center group">
            <Sparkles className="mx-auto mb-8 text-purple-400 group-hover:scale-110 group-hover:text-purple-600 transition-all" size={48} />
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">Effortless Manifesting</h3>
            <p className="text-gray-500 leading-relaxed">Watch aligned opportunities show up because you changed your mental frequency.</p>
          </div>
          <div className="text-center group">
            <Zap className="mx-auto mb-8 text-pink-400 group-hover:scale-110 group-hover:text-pink-600 transition-all" size={48} />
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">Clearer Energy</h3>
            <p className="text-gray-500 leading-relaxed">Wake up lighter and more magnetic. No more overthinking or low-energy days.</p>
          </div>
          <div className="text-center group">
            <CheckCircle className="mx-auto mb-8 text-indigo-400 group-hover:scale-110 group-hover:text-indigo-600 transition-all" size={48} />
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-4">Bold Confidence</h3>
            <p className="text-gray-500 leading-relaxed">Trust yourself fully. Move toward your dreams without second-guessing.</p>
          </div>
        </div>
      </section>

      {/* FAQ Expanded */}
      <section className="container-custom py-32 border-t border-purple-100">
        <div className="max-w-4xl mx-auto px-4">
          <span className="text-purple-600 font-bold uppercase tracking-[0.4em] text-xs mb-6 block text-center">Frequently Asked Questions</span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 text-center mb-20">Burning Questions</h2>
          
          <div className="space-y-4">
            <FAQItem
              question="Why 21 Days to See Results?"
              answer="Your brain is shaped by what you repeat. The more often you hear a message, the more familiar it feels—and what feels familiar starts to feel true.\n\nWith daily listening over about 21 days, new belief patterns start to become your natural baseline. It is the neurobiological sweet spot for forming new mental habits."
            />
            <FAQItem
              question="What Are Affirmations?"
              answer="Affirmations are simple, intentional statements that reinforce the mindset you want to build. Examples: 'I am worthy of love', 'I trust myself'.\n\nWishTune uses intentional messaging layered into music to replace old mental scripts with healthier ones effortlessly."
            />
            <FAQItem
              question="How Does It Work If I Can't Hear the Affirmations?"
              answer="Great question! You are actually not meant to 'listen for' them. WishTune is designed so the experience feels like music, not a mental exercise.\n\nWhen you are relaxed, your brain is more receptive to repeated emotional cues. Music lowers resistance, repetition builds familiarity, and familiarity shifts your baseline."
            />
            <FAQItem
              question="What Type of Music Will I Hear?"
              answer="Real music you would actually play. Modern genres like house, chill beats, melodic electronic, and high-energy focus vibes. Minimal distracting lyrics ensure the experience stays clean and easy to repeat."
            />
            <FAQItem
              question="How Long Should I Listen Each Day?"
              answer="Consistency matters more than intensity. A starting point is 10–30 minutes daily, or one full track. Background listening during your commute or while getting ready counts toward your results."
            />
            <FAQItem
              question="How Will I Know It's Working?"
              answer="Internal changes first: calmer mood, more confidence. Then behaviour changes: better boundaries and habits. Finally, external results follow: opportunities and outcomes match the new version of you."
            />
          </div>
        </div>
      </section>

      {/* Related Resources */}
      <section className="container-custom py-32 border-t border-purple-100 bg-white/30">
        <h2 className="text-3xl font-serif font-bold text-gray-900 mb-12 text-center">Resources for Your Journey</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
          {[
            { title: "Music Rewires Minds", desc: "How sound slips into your subconscious without resistance.", link: "/blog" },
            { title: "The 21-Day Shift", desc: "Why 3 weeks can rebuild your entire belief system.", link: "/blog" },
            { title: "Manifestation Mythbusting", desc: "Why 'positive thinking' is not enough to manifest.", link: "/blog" },
            { title: "Silent Affirmations", desc: "How hidden words reprogram you even while relaxing.", link: "/blog" },
            { title: "Fun = Faster Results", desc: "Why having fun unlocks your manifestation speed.", link: "/blog" },
            { title: "Music vs Manifestation Music", desc: "The real difference between vibing and evolving.", link: "/blog" }
          ].map((blog, i) => (
            <Link key={i} to={blog.link} className="p-8 rounded-3xl bg-white border border-purple-50 hover:border-purple-300 hover:shadow-xl hover:shadow-purple-900/5 transition-all group">
              <h4 className="text-xl font-serif font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">{blog.title}</h4>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 font-light">{blog.desc}</p>
              <div className="flex items-center gap-2 text-purple-600 text-[10px] font-black uppercase tracking-widest">
                Read Article <ChevronRight size={14} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-custom py-32 text-center relative px-4">
        <div className="relative z-10">
          <h2 className="text-5xl md:text-8xl font-serif font-bold text-gray-900 mb-12 leading-tight tracking-tight">
            Ready to <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent italic font-normal">Change Your Tune?</span>
          </h2>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6">
            <Link
              to="/shop"
              className="bg-purple-600 text-white px-12 py-6 rounded-full font-bold text-xl hover:bg-purple-700 transition-all duration-300 shadow-xl shadow-purple-200 flex items-center gap-3"
            >
              Browse the Mixtapes <ChevronRight size={22} />
            </Link>
            <Link
              to="/contact"
              className="px-12 py-6 rounded-full font-bold text-xl border-2 border-purple-100 text-purple-600 hover:bg-purple-50 transition-all duration-300"
            >
              Ask a Question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;
