import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, Sparkles, BookOpen, Clock } from "lucide-react";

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

const blogPosts = [
  {
    id: "music-vs-manifestation-music",
    title: "Regular Music vs Manifestation Music",
    excerpt: "Read this if you’ve ever felt a song shift your mood—but didn’t know it could shift your life too. We all love music. It heals...",
    category: "Science of Manifestation",
    image: "/blog/manifestation.png",
    readTime: "5 min read",
  },
  {
    id: "fun-and-manifestation",
    title: "Fun = Faster Results",
    excerpt: "Read this if you’ve been taking manifestation too seriously and forgot what joy feels like. Here’s the plot twist no one talks about...",
    category: "Spiritual Glow Up",
    image: "/blog/fun=faster.png",
    readTime: "4 min read",
  },
  {
    id: "silent-affirmations-science",
    title: "How Do Silent Affirmations Work?",
    excerpt: "Read this if you want to manifest without doing the most. What if I told you that your brain could be reprogrammed… without you even knowing?",
    category: "Science of Manifestation",
    image: "/blog/silent.png",
    readTime: "6 min read",
  },
  {
    id: "manifestation-mythbusting",
    title: "Manifestation Mythbusting",
    excerpt: "Read this if you’ve been trying to “stay positive” but still feel stuck. If positive thinking alone worked, you’d already be living your dream life...",
    category: "Science of Manifestation",
    image: "/blog/manifestation mythbusting.png",
    readTime: "5 min read",
  },
  {
    id: "21-day-shift-subconscious",
    title: "The 21-Day Shift",
    excerpt: "Read this if you’ve been stuck in the same loops and are ready to break free—for real this time. You’re not stuck because you’re broken...",
    category: "Mind Rewiring & Habits",
    image: "/blog/21day.png",
    readTime: "7 min read",
  },
  {
    id: "music-rewires-subconscious",
    title: "Music Rewires Minds",
    excerpt: "Read this if you’ve ever caught yourself singing a lyric you didn’t even realize you knew. Music isn’t just something you hear. It’s part of your blueprint...",
    category: "Science of Manifestation",
    image: "/blog/music-rewires-subconcious.jpeg",
    readTime: "5 min read",
  },
  {
    id: "rewrite-your-identity",
    title: "Why Your Old Identity Is Sabotaging Your Manifestations",
    excerpt: "Read this if you feel like you’re doing all the right things… but nothing’s changing. Your identity is the thermostat of your life...",
    category: "Mind Rewiring & Habits",
    image: "/blog/rewrite-identitiy.jpeg",
    readTime: "6 min read",
  },
  {
    id: "manifesting-money-frequency",
    title: "How I Manifested More Money by Changing My Frequency",
    excerpt: "Read this if you’ve been working hard, but your bank account isn’t matching your effort. I used to think money was about hard work...",
    category: "Science of Manifestation",
    image: "/blog/manifesting-money-frequency.jpeg",
    readTime: "6 min read",
  },
  {
    id: "letting-go-manifestation",
    title: "Why Letting Go Isn’t Giving Up",
    excerpt: "For the girl who’s been manifesting, affirming, obsessing—and still waiting. Letting go is the final key that unlocks the door...",
    category: "Spiritual Glow Up",
    image: "/blog/letting-go-manifestation.png",
    readTime: "4 min read",
  },
];

const BlogPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 pt-40 pb-24 px-4 relative overflow-hidden">
      <VerticalLinesBackground />

      {/* Blog Hero */}
      <div className="max-w-6xl mx-auto text-center mb-32 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 p-1.5 px-6 inline-flex items-center gap-3 bg-purple-100/60 backdrop-blur-md border border-purple-200 rounded-full"
        >
          <BookOpen className="w-4 h-4 text-purple-600" />
          <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.4em] text-purple-700">
            THE WISHTUNE JOURNAL
          </span>
          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-8xl font-serif font-bold mb-10 leading-tight tracking-tight text-gray-900"
        >
          Deep Dives into <br />
          <span className="bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 bg-clip-text text-transparent italic font-normal">Subconscious Flow.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 text-xl md:text-2xl max-w-2xl mx-auto leading-relaxed font-light"
        >
          Exploring the intersection of sound science, neural plasticity, and the art of effortless manifestation.
        </motion.p>
      </div>

      {/* Grid */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 relative z-10">
        {blogPosts.map((post, i) => (
          <Link to={`/blog/${post.id}`} key={post.id} className="group block h-full">
            <motion.article
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/70 backdrop-blur-md border border-purple-100 rounded-[2.5rem] overflow-hidden hover:border-purple-400 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-900/5 h-full flex flex-col group"
            >
              {/* Image Container */}
              <div className="relative aspect-[4/3] overflow-hidden bg-purple-100">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  onError={(e) => {
                    e.target.src = "https://images.unsplash.com/photo-1514525253361-bee243870eb2?auto=format&fit=crop&q=80&w=800";
                  }}
                />
                <div className="absolute top-6 left-6">
                  <span className="px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-purple-600 border border-purple-100 shadow-sm">
                    {post.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-10 flex flex-col flex-1">
                <div className="flex items-center gap-2 mb-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  <Clock size={14} className="text-purple-400" />
                  {post.readTime}
                </div>

                <h2 className="text-2xl font-serif font-bold mb-4 text-gray-900 leading-tight group-hover:text-purple-600 transition-colors">
                  {post.title}
                </h2>

                <p className="text-gray-500 text-base leading-relaxed mb-8 line-clamp-3 font-light">
                  {post.excerpt}
                </p>

                <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase tracking-widest text-purple-600 group-hover:gap-4 transition-all duration-300">
                  Get the Full Shift <ArrowUpRight size={18} className="translate-y-[-1px]" />
                </div>
              </div>
            </motion.article>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BlogPage;
