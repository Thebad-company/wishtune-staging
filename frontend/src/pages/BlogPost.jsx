import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, PlayCircle, Sparkles, Clock, Calendar, User, Share2 } from "lucide-react";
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

// Blog Content Data
const blogPostsData = {
  "music-vs-manifestation-music": {
    title: "Regular Music vs Manifestation Music",
    subtitle: "(Read this if you’ve ever felt a song shift your mood—but didn’t know it could shift your life too)",
    category: "Science of Manifestation",
    date: "June 5, 2025",
    readTime: "5 Min Read",
    image: "/blog/manifestation.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "We all love music. It heals. It moves us. It brings memories alive.
            But not all music is created to <span className="text-purple-600 italic font-medium">evolve you.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          Some music meets you where you are. Other music? It reprograms who you’re becoming. That’s the difference between regular music and manifestation music—and once you experience the shift, you’ll never go back.
        </p>

        {/* Section 1 */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">🎵</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">Regular Music = Emotional Echo</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Regular music is nostalgic. Emotional. Relatable. It’s that breakup anthem that lets you cry it out. That hype song you play on repeat when you’re getting ready.</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "Your brain is always listening—and it doesn’t just hear music, it learns from it."
            </p>
            <p>If you constantly loop songs that repeat: <b>“I always mess it up…”</b>, <b>“I’m not enough…”</b>, or <b>“Love hurts…”</b>, your subconscious starts to treat those lyrics as internal beliefs.</p>
            <p>It’s unintentional—but powerful. You’re reinforcing an identity without even realizing it.</p>
          </div>
        </div>

        {/* Section 2 */}
        <div className="bg-pink-50/30 rounded-[2.5rem] p-10 md:p-14 border border-pink-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-pink-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-pink-100 group-hover:scale-110 transition-transform">🎧</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">Manifestation Music = Subconscious Upgrade</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Now imagine this: You’re vibing to an upbeat track… And underneath the music are affirmations like: <b>“I am safe to receive.”</b>, <b>“I am worthy of love and overflow.”</b>, or <b>“Abundance is normal for me.”</b></p>
            <p>You can’t hear them—but your subconscious can. This is manifestation music: Music that doesn’t just entertain you—it elevates you.</p>
            <p className="text-purple-700 font-bold">It’s not just a vibe. It’s neuroplasticity on a beat.</p>
          </div>
        </div>

        {/* Section 3: Why it Works */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-xl text-purple-600 shadow-sm">💡</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">Why This Works</h3>
          </div>
          <div className="space-y-8 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Your brain operates in different wave states depending on what you’re doing. When you’re relaxed, walking, dancing, or even cleaning, you naturally shift into alpha or theta states—aka your <b>subconscious sweet spots.</b></p>
            <p>These are the same states used in hypnosis and deep meditation. So when affirmations are embedded into music and played during these moments, your brain absorbs them with zero resistance.</p>
            <p className="font-medium text-gray-900">No overthinking. No trying harder. Just vibing + reprogramming at once.</p>
          </div>
        </div>

        {/* Section 4: How to Use */}
        <div className="bg-gray-50 rounded-[2.5rem] p-10 md:p-14 border border-gray-100">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-200 flex items-center justify-center text-xl text-gray-400 shadow-sm">🔁</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">How to Use Manifestation Music Daily</h3>
          </div>
          <div className="grid gap-6">
            {[
              { t: "Choose your frequency goal", d: "Confidence? Wealth? Healing? Love? Pick a tape focused on one theme." },
              { t: "Layer it into your routine", d: "While driving, walking, working out, showering, or even cleaning." },
              { t: "Let it loop", d: "The subconscious learns through repetition. No need to force results—just immerse yourself." }
            ].map((item, i) => (
              <div key={i} className="flex gap-4 p-6 bg-white rounded-2xl border border-gray-50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">{i + 1}</div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">{item.t}</h4>
                  <p className="text-gray-500 font-light">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
            <Sparkles size={16} /> ✨ Ask This Before Pressing Play:
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight mb-8">
            “Is this music reinforcing who I’ve been… <br className="hidden md:block" />
            Or activating who I’m <span className="italic underline underline-offset-8">becoming?</span>”
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl">
            That question alone will change your playlist—and if you let it… your entire identity.
          </p>
        </blockquote>
      </div>
    )
  },
  "fun-and-manifestation": {
    title: "Fun = Faster Results",
    subtitle: "(Read this if you’ve been taking manifestation too seriously and forgot what joy feels like)",
    category: "Spiritual Glow Up",
    date: "June 5, 2025",
    readTime: "4 Min Read",
    image: "/blog/fun=faster.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-pink-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "Here’s the plot twist no one talks about: Your manifestations don’t come faster because you 'tried harder'. They come faster because you <span className="text-pink-500 italic font-medium">relaxed.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          When you’re having fun—like genuine, can’t-stop-smiling kind of fun—your nervous system shifts. You exit fight-or-flight. Your brain produces happy chemicals. And your emotional frequency rises.
        </p>

        {/* Receiving Mode */}
        <div className="bg-pink-50/50 rounded-[2.5rem] p-10 md:p-14 border border-pink-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-pink-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white border border-pink-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">✨</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0">The Energy of Play = The Frequency of Receiving</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Most people are trying to manifest from tension. They ask: <b>"Am I doing enough?"</b>, <b>"Why isn’t it here yet?"</b>, <b>"What else should I be fixing?"</b></p>
            <p className="p-6 bg-white rounded-2xl border border-pink-50 italic text-pink-600 shadow-sm font-medium">
              "When you’re dancing, laughing, flirting with life—you stop needing and start allowing."
            </p>
            <p>Not because you worked harder. But because you let go. Suddenly, things start flowing. Synchronicities appear. Opportunities land in your lap.</p>
          </div>
        </div>

        {/* Practical Fun */}
        <div className="bg-purple-50/30 rounded-[2.5rem] p-10 md:p-14 border border-purple-100">
          <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">What “Fun” Actually Looks Like in Manifestation:</h3>
          <div className="grid gap-6">
            {[
              "Laughing with friends instead of obsessing over your vision board",
              "Creating just because it feels good",
              "Playing your manifestation mixtape while dancing in your room",
              "Resting and trusting instead of micromanaging the timeline"
            ].map((text, i) => (
              <div key={i} className="flex items-start gap-4 p-5 bg-white/70 rounded-2xl">
                <div className="mt-1.5 w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                <p className="text-gray-600 text-lg font-light leading-snug">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Try This Energy Flip */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center text-xl text-purple-600 shadow-sm">💡</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">Try This Energy Flip</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Do one thing today that feels fun but “unproductive.” Remind yourself: <b>"Fun is productive when it raises my frequency."</b></p>
            <div className="p-10 bg-gradient-to-tr from-purple-100/50 to-pink-100/50 rounded-3xl border border-white shadow-sm flex flex-col items-center text-center">
              <label className="text-[10px] uppercase tracking-[0.4em] font-black text-purple-400 mb-4">Your Daily Affirmation</label>
              <p className="text-2xl md:text-3xl font-serif font-bold text-purple-700 leading-tight">
                “My joy is magnetic. The more I enjoy, the more I receive.”
              </p>
            </div>
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
             ✨ Key Takeaway
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight mb-8">
            Manifestation is emotional. It’s not logic-based. The happier, safer, freer you feel—the faster things align.
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl">
            So no, you don’t need to hustle harder. <span className="italic underline underline-offset-8">You need to play like it’s already yours.</span>
          </p>
        </blockquote>
      </div>
    )
  },
  "silent-affirmations-science": {
    title: "How Do Silent Affirmations Work?",
    subtitle: "(Read this if you want to manifest without doing the most)",
    category: "Science of Manifestation",
    date: "June 5, 2025",
    readTime: "6 Min Read",
    image: "/blog/silent.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "What if I told you that your brain could be reprogrammed… <span className="text-purple-600 italic font-medium">without you even noticing?</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          That’s the power of silent affirmations—also called subliminal affirmations—and they’re not as "woo" as they sound. They’re backed by how the subconscious mind actually works.
        </p>

        {/* How It Works */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">🧠</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">How Silent Affirmations Work</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Your conscious mind has a filter. It decides what to believe, what to reject, and what to doubt. But your subconscious doesn’t argue. It just absorbs.</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "Silent affirmations are spoken affirmations layered beneath music, just below your hearing range."
            </p>
            <p>You can’t consciously hear them, but your subconscious does. Which means: <b>No resistance. No mental arguments. No ego getting in the way.</b> Your subconscious just listens, learns, and shifts.</p>
          </div>
        </div>

        {/* Effectiveness */}
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1 bg-pink-50/30 rounded-[2.5rem] p-10 border border-pink-100">
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-6">Why They’re Effective</h3>
            <p className="text-gray-600 font-light leading-relaxed mb-6">
              Because you don’t need to believe them to receive them. They work best when you’re relaxed—cleaning, walking, working, even sleeping.
            </p>
            <p className="text-purple-700 font-bold">Your conscious mind checks out, and your subconscious becomes wide open.</p>
          </div>
          <div className="flex-1 bg-gray-50 rounded-[2.5rem] p-10 border border-gray-100">
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-6">Transformation Without Burnout</h3>
            <p className="text-gray-600 font-light leading-relaxed mb-6">
              You don’t even have to be “in the mood to manifest.” You just press play and let the rewiring happen beneath the surface.
            </p>
            <p className="text-pink-600 font-bold">This is passive reprogramming at its most powerful.</p>
          </div>
        </div>

        {/* When to Use */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 border border-gray-100 shadow-sm">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">When to Use Them:</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { t: "Morning Routine", d: "Set the tone for the day while getting ready." },
                { t: "Working or Studying", d: "Improve focus and confidence passively." },
                { t: "Walks & Gym", d: "Layer growth into your physical movement." },
                { t: "Sleep Tape", d: "The deepest state of subconscious absorption." }
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 hover:bg-purple-50 rounded-2xl transition-colors">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 text-sm font-bold">0{i+1}</div>
                  <div>
                    <h4 className="font-bold text-gray-900">{item.t}</h4>
                    <p className="text-xs text-gray-500">{item.d}</p>
                  </div>
                </div>
              ))}
           </div>
        </div>

        {/* Best Practices */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-200">💎</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">Best Practices</h3>
          </div>
          <div className="space-y-6">
            <div className="flex gap-6 items-start">
               <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold shrink-0 mt-1">✓</div>
               <p className="text-xl text-gray-600 font-light leading-relaxed"><b>Pick one theme at a time.</b> Wealth, confidence, love, etc. Don't overwhelm the system.</p>
            </div>
            <div className="flex gap-6 items-start">
               <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold shrink-0 mt-1">✓</div>
               <p className="text-xl text-gray-600 font-light leading-relaxed"><b>Play it daily for 21 days.</b> We love a consistent rewire arc for lasting neural pathways.</p>
            </div>
            <div className="flex gap-6 items-start">
               <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold shrink-0 mt-1">✓</div>
               <p className="text-xl text-gray-600 font-light leading-relaxed"><b>Let go of needing to “feel” it instantly.</b> Trust the process—this works beneath the surface.</p>
            </div>
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Essential Principle
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Your results don't come from your conscious effort; they come from your subconscious blueprint. Silent affirmations rewrite that blueprint while you simply live your life.
          </p>
        </blockquote>
      </div>
    )
    },
  "manifestation-mythbusting": {
    title: "Manifestation Mythbusting",
    subtitle: "(Read this if you’ve been trying to “stay positive” but still feel stuck)",
    category: "Science of Manifestation",
    date: "June 5, 2025",
    readTime: "5 Min Read",
    image: "/blog/manifestation mythbusting.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "Let’s be honest: If positive thinking alone worked, you’d already be living your <span className="text-purple-600 italic font-medium">dream life.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          But here’s the truth most “manifestation experts” won’t say out loud: You don’t manifest what you say. You manifest <span className="text-gray-900 font-bold">how you feel.</span>
        </p>

        {/* The Problem */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">⚠️</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">The Problem With Just “Thinking Positive”</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>The conscious mind loves affirmations. But the subconscious? It needs proof and repetition. When you’re thinking positive thoughts on the surface but carrying emotional baggage underneath, you create a vibrational mismatch.</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "The universe responds to your dominant emotional signal—not just your cute journaling session."
            </p>
          </div>
        </div>

        {/* What Actually Manifests */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 border border-gray-100 shadow-sm">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">What Actually Manifests Results:</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { t: "Regulated NS", d: "A nervous system that feels safe enough to receive abundance.", icon: "🧘‍♀️" },
                { t: "Scientific Repetition", d: "Subconscious commands that speak beneath conscious resistance.", icon: "📻" },
                { t: "Identity Shifts", d: "The core belief that you ALREADY are that person.", icon: "🪞" }
              ].map((item, i) => (
                <div key={i} className="flex flex-col gap-4 p-6 bg-purple-50/50 rounded-2xl border border-purple-100">
                  <div className="text-3xl">{item.icon}</div>
                  <h4 className="font-bold text-gray-900">{item.t}</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">{item.d}</p>
                </div>
              ))}
           </div>
        </div>

        {/* What to Do Instead */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-pink-100 flex items-center justify-center text-xl text-pink-600 shadow-sm">🚀</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">What To Do Instead:</h3>
          </div>
          <div className="grid gap-6">
            {[
              { t: "Acknowledge Your Truth", d: "Acknowledge how you actually feel. No bypassing. Just gentle awareness." },
              { t: "Regulate Before Aligning", d: "Dance. Shake. Breathe. Then visualize once your system is calm." },
              { t: "Speak Beneath Resistance", d: "Use subconscious tools like subliminal music while in a receptive state (walking or sleeping)." },
              { t: "Repeat, Don’t Perform", d: "The goal isn’t to appear positive. It’s to feel emotionally safe enough to receive." }
            ].map((item, i) => (
              <div key={i} className="flex gap-4 p-6 bg-white/70 rounded-2xl border border-gray-50 transition-all hover:bg-white hover:shadow-lg">
                <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold shrink-0">{i + 1}</div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">{item.t}</h4>
                  <p className="text-gray-500 font-light">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Essential Principle
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Stop trying to be "high-vibe" and start trying to be "truthful." Manifestation works when your internal identity matches your external desire.
          </p>
        </blockquote>
      </div>
    )
  },
  "21-day-shift-subconscious": {
    title: "The 21-Day Shift",
    subtitle: "(Read this if you’ve been stuck in the same loops and are ready to break free—for real this time)",
    category: "Mind Rewiring & Habits",
    date: "June 5, 2025",
    readTime: "7 Min Read",
    image: "/blog/21day.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "You’re not stuck because you’re broken. You’re stuck because your brain is <span className="text-purple-600 italic font-medium">loyal to its wiring.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          The good news? Wiring can change. Neuroscience shows it takes approximately 21 days to begin creating a new neural pathway. That means the way you think, feel, and react isn’t fixed—it’s flexible.
        </p>

        {/* Why 21 Days */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">🧬</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">Why 21 Days Actually Works</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>With consistency, the brain will start to treat the new belief as more “real” than the old one. Repetition + emotional charge tell your subconscious: “Hey… this is who we are now.”</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "By day 22, what once felt like a stretch starts to feel like home."
            </p>
          </div>
        </div>

        {/* Belief Blocks */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
              <h4 className="text-purple-600 font-black uppercase tracking-widest text-[10px] mb-4">Phase 1: Repetition</h4>
              <p className="text-gray-600 text-sm leading-relaxed">The brain needs to hear the new "command" repeatedly until it becomes part of the neural default.</p>
           </div>
           <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
              <h4 className="text-pink-600 font-black uppercase tracking-widest text-[10px] mb-4">Phase 2: Emotion</h4>
              <p className="text-gray-600 text-sm leading-relaxed">Identity shifts stick when they are anchored in high-vibration feelings (Safety, Power, Abundance).</p>
           </div>
           <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all">
              <h4 className="text-purple-600 font-black uppercase tracking-widest text-[10px] mb-4">Phase 3: Environment</h4>
              <p className="text-gray-600 text-sm leading-relaxed">The subconscious absorbs the cues from your physical and digital space. Consistency is the only bridge.</p>
           </div>
        </div>

        {/* How to Do It */}
        <div className="bg-gray-50 rounded-[2.5rem] p-10 md:p-14 border border-gray-100">
          <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">Here’s How to Do It:</h3>
          <div className="grid gap-6">
            {[
              { t: "Pick 1 Identity to Step Into", d: "Maybe it’s 'the version of me who always feels supported' or 'the woman who is financially sovereign'." },
              { t: "Choose Your Tools", d: "Use affirmations, scripting, audio tapes, visualizations—whatever feels fun and sustainable." },
              { t: "Commit to 21 Days Without Pressure", d: "Even 5 minutes a day is enough if you’re emotionally present." },
              { t: "Celebrate Your Shifts", d: "Keep track of small wins. The brain loves proof, and noticing progress rewires faster." }
            ].map((item, i) => (
              <div key={i} className="flex gap-4 p-6 bg-white rounded-2xl border border-gray-50 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0">{i + 1}</div>
                <div>
                  <h4 className="text-lg font-serif font-bold text-gray-900 mb-1">{item.t}</h4>
                  <p className="text-gray-500 font-light">{item.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Essential Shift
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Change doesn’t happen by force. It happens when the subconscious starts feeling safe with a new reality.
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl mt-8">
            Daily saturation doesn't just shift your mindset. It shifts your nervous system. <span className="italic underline underline-offset-8">And that’s what makes results stick.</span>
          </p>
        </blockquote>
      </div>
    )
  },
  "music-rewires-subconscious": {
    title: "Music Rewires Minds",
    subtitle: "(Read this if you’ve ever caught yourself singing a lyric you didn’t even realize you knew)",
    category: "Science of Manifestation",
    date: "June 5, 2025",
    readTime: "6 Min Read",
    image: "/blog/music-rewires-subconcious.jpeg",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "Here’s the truth: Music isn’t just something you hear. It’s something your brain <span className="text-purple-600 italic font-medium">absorbs.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          Unlike books or advice or conscious affirmations, music doesn’t ask your permission to change you. It just does. It slides past logic and dances directly into your subconscious.
        </p>

        {/* Why Music Bypasses */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">📻</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">Why Music Bypasses Resistance</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Your brain is like a bouncer—it guards your beliefs and filters out anything that feels unfamiliar or threatening. But music? Music charms the bouncer.</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "When you’re relaxed (driving, walking, scrolling), your brain drops into alpha or theta brainwave states—the exact same states used in deep meditation and hypnosis."
            </p>
            <p>This is why one song can change your mood. One lyric can reinforce a belief. One beat can trigger a memory. Now imagine if that same song had intentional affirmations woven underneath it.</p>
          </div>
        </div>

        {/* The Science */}
        <div className="bg-pink-50/30 rounded-[2.5rem] p-10 md:p-14 border border-pink-100">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">📊</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0">The Science of Subliminal Sound</h3>
          </div>
          <div className="space-y-6 text-gray-600 font-light leading-relaxed">
            <p>When affirmations are layered below the conscious hearing threshold, your logical mind can’t reject them. They bypass your ego and speak directly to the part of you that actually controls your reality—your subconscious.</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
               {["Doing your skincare routine", "Driving to work", "Dancing in the mirror"].map((text, i) => (
                 <div key={i} className="p-4 bg-white/70 rounded-2xl border border-pink-50 text-sm text-center font-medium text-pink-600">
                    {text}
                 </div>
               ))}
            </div>
          </div>
        </div>

        {/* Real Life Application */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 border border-gray-100 shadow-sm">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">Real-Life Application:</h3>
           <div className="grid gap-6">
              {[
                { t: "Pick a Theme", d: "Want to attract more love? Confidence? Money? Choose a mixtape built with that frequency." },
                { t: "Play it Passively", d: "Let it run in the background while you go about your day. No effort required." },
                { t: "Repeat Daily", d: "Your subconscious learns through repetition. You don’t have to 'try' to change. Just let it play." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-4 p-5 bg-purple-50/30 rounded-2xl border border-purple-100">
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-purple-600 font-bold shrink-0 shadow-sm">{i+1}</div>
                  <div>
                    <h4 className="font-bold text-gray-900">{item.t}</h4>
                    <p className="text-sm text-gray-500">{item.d}</p>
                  </div>
                </div>
              ))}
           </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Essential Realization
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            You don’t need more motivation. You need better inputs. Because what goes into your ears doesn’t just influence your mood—it creates your mindset.
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl mt-8">
            Put your transformation on autopilot while still enjoying music you love. <span className="italic underline underline-offset-8">When your mindset shifts, so does your entire reality.</span>
          </p>
        </blockquote>
      </div>
    )
  },
  "rewrite-your-identity": {
    title: "Why Your Old Identity Is Sabotaging Your Manifestations",
    subtitle: "(Read this if you feel like you’re doing all the right things… but nothing’s changing)",
    category: "Mind Rewiring & Habits",
    date: "June 5, 2025",
    readTime: "7 Min Read",
    image: "/blog/rewrite-identitiy.jpeg",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "You don’t manifest what you want. You manifest what you <span className="text-purple-600 italic font-medium">are.</span> And 'what you are' = your identity."
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          Your identity is that quiet internal baseline that says, “This is who I am,” “This is how life works for me,” or “This is what I’m worthy of.” If that identity was built around survival, struggle, or people-pleasing, you’ll subconsciously block the things you’re asking for.
        </p>

        {/* Identity Loop */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-purple-100 group-hover:scale-110 transition-transform">🔃</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0 p-0">What Is an Identity Loop?</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>It’s that invisible emotional ceiling you keep bumping into. You might say: “I’m manifesting love,” but your identity says: “I always get hurt.” Or: “I want to be rich,” but your identity says: “I don’t know how to handle money.”</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "No matter how hard you try to 'act as if'... your baseline identity will energetically shrink, sabotage, or delay what’s trying to come in."
            </p>
          </div>
        </div>

        {/* How did you get this */}
        <div className="bg-pink-50/30 rounded-[2.5rem] p-10 md:p-14 border border-pink-100">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-8">How Did You Even Get This Identity?</h3>
           <p className="text-gray-600 text-lg font-light leading-relaxed mb-10">We all became who we needed to be to feel safe. For some, it was the achiever. For others, the helper, fixer, performer, or invisible one. For some, it happened through:</p>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {["Repetition & Conditioning", "Trauma & Roles", "Childhood Dynamics", "Environmental Cues"].map((text, i) => (
                <div key={i} className="p-5 bg-white/70 rounded-2xl border border-pink-50 text-sm font-bold text-pink-600 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-pink-400" /> {text}
                </div>
              ))}
           </div>
        </div>

        {/* How to Change It */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-200">🛠️</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900 m-0">How to Reprogram It:</h3>
          </div>
          <div className="grid gap-8">
            {[
              { t: "Name the Old Identity (Lovingly)", d: "Write down what the 'old version' believes, fears, and expects. Thank her for keeping you safe—then decide she doesn't run the show anymore." },
              { t: "Build Your 'Next Self' Identity", d: "Design your new identity blueprint: 'The version of me who receives with ease expects...' This isn't delusional; it's design." },
              { t: "Act From Her State", d: "Ask: 'What would the version of me who already has it do right now?' From confidence, not panic. Then do that." }
            ].map((item, i) => (
              <div key={i} className="flex gap-6 p-8 bg-white/70 rounded-[2rem] border border-gray-100 transition-all hover:bg-white hover:shadow-xl">
                 <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold shrink-0 shadow-sm">{i+1}</div>
                 <div className="space-y-2">
                    <h4 className="text-xl font-serif font-bold text-gray-900">{item.t}</h4>
                    <p className="text-gray-500 font-light leading-relaxed">{item.d}</p>
                 </div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Key Realization
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Once your identity shifts, your actions change, your energy calibrates, and your life reorganizes itself to match your new "normal."
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl mt-8">
            You don’t need more tools. You need to shift who you think you are. <span className="italic underline underline-offset-8">This is when manifestation becomes natural.</span>
          </p>
        </blockquote>
      </div>
    )
  },
  "manifesting-money-frequency": {
    title: "How I Manifested More Money by Changing My Frequency",
    subtitle: "(Read this if you’ve been working hard, but your bank account isn’t matching your effort)",
    category: "Science of Manifestation",
    date: "June 2, 2025",
    readTime: "6 Min Read",
    image: "/blog/manifesting-money-frequency.jpeg",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-green-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "I used to think money came from doing more. Work more. Save more. Hustle more. Then I realized something: <span className="text-green-600 italic font-medium">Money isn’t just logical. It’s energetic.</span>"
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          Strategy alone leads to exhaustion and anxiety. But once I shifted my frequency? The money came in without the burnout. Because money responds not to how hard you try—but to how open, safe, and worthy you feel receiving it.
        </p>

        {/* Money Frequency */}
        <div className="bg-green-50/50 rounded-[2.5rem] p-10 md:p-14 border border-green-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-green-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white border border-green-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">💸</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0">Wait… Money Has a Frequency?</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>Everything is energy. If your nervous system is still operating from: <b>“Money is hard to get,”</b> <b>“I always run out,”</b> or <b>“I don’t know how to keep it,”</b> no strategy will stick. You’ll either repel it or sabotage it once it comes.</p>
            <p className="p-6 bg-white rounded-2xl border border-green-50 italic text-green-600 shadow-sm font-medium">
              "So I stopped focusing on strategy and started focusing on my state."
            </p>
          </div>
        </div>

        {/* The Action Steps */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 border border-gray-100 shadow-sm">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">What I Did to Change My Frequency:</h3>
           <div className="grid gap-8">
             {[
               { t: "I stopped talking sh*t about money", d: "No more 'I'm broke' jokes. No more panicking over small purchases. Money won’t flow where it’s being insulted—it's a relationship." },
               { t: "I healed my receiving wound", d: "Every compliment, gift, or offer of help—I practiced receiving it without deflecting. This rewired my brain to feel safe receiving larger sums." },
               { t: "I acted like money liked me", d: "I treated money with respect and expectation. I blessed it when it left, knowing it would return—multiplied." }
             ].map((item, i) => (
                <div key={i} className="flex gap-6 items-start">
                   <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold shrink-0 mt-1">{i+1}</div>
                   <div className="space-y-2">
                      <h4 className="text-xl font-serif font-bold text-gray-900">{item.t}</h4>
                      <p className="text-gray-500 font-light leading-relaxed">{item.d}</p>
                   </div>
                </div>
             ))}
           </div>
        </div>

        {/* The Realization */}
        <div className="bg-purple-50/30 rounded-[2.5rem] p-10 md:p-14 border border-purple-100">
          <h3 className="text-2xl font-serif font-bold text-gray-900 mb-6">The Attraction Shift</h3>
          <p className="text-gray-600 font-light leading-relaxed mb-6">
            When you chase money from fear, you push it away. When you open to money from alignment, it finds you.
          </p>
          <div className="p-6 bg-white rounded-2xl border border-purple-50 flex items-center gap-4">
             <div className="text-2xl">💡</div>
             <p className="text-purple-700 font-medium">Instead of "How can I make more?", ask: "Where am I NOT letting myself have more?"</p>
          </div>
        </div>

        {/* Affirmation Loop */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-green-600 flex items-center justify-center text-xl text-white shadow-lg shadow-green-200">✨</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">Shift Your Money Frequency:</h3>
          </div>
          <div className="space-y-6">
            <p className="text-gray-500 italic mb-8">Try this 3-minute affirmation loop (say it out loud or whisper it in the shower):</p>
            <div className="grid gap-4">
               {[
                 "Money comes to me because I’m a match for ease.",
                 "I’m not behind—I’m on divine payroll.",
                 "The more I trust, the faster it flows.",
                 "I attract, I don’t chase."
               ].map((text, i) => (
                 <div key={i} className="p-6 bg-green-50/50 rounded-2xl border border-green-100 text-green-800 font-serif italic text-xl">
                    {text}
                 </div>
               ))}
            </div>
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-green-600 to-emerald-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Essential Mindset
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Now breathe, unclench, and go do something that makes you feel rich in energy. True abundance starts from your state, not your spreadsheet.
          </p>
        </blockquote>
      </div>
    )
  },
  "letting-go-manifestation": {
    title: "Why Letting Go Isn’t Giving Up",
    subtitle: "(For the girl who’s been manifesting, affirming, obsessing—and still waiting)",
    category: "Spiritual Glow Up",
    date: "June 2, 2025",
    readTime: "4 Min Read",
    image: "/blog/letting-go-manifestation.png",
    content: (
      <div className="space-y-12">
        <div className="relative group">
          <div className="absolute -left-6 top-0 bottom-0 w-1 bg-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <p className="text-3xl md:text-4xl font-serif leading-[1.3] text-gray-900 tracking-tight mb-4">
            "Maybe it hasn't shown up yet because you haven't <span className="text-purple-600 italic font-medium">let it go.</span> Letting go isn’t giving up—it’s what makes it finally come."
          </p>
        </div>

        <p className="text-xl text-gray-500 font-light leading-relaxed">
          Let’s talk about the “waiting room” phase of manifestation. You’ve done the work, asked, felt it, and meditated. But if you’re obsessing over the "how" or the "when," you're creating emotional static that blocks the very thing you want.
        </p>

        {/* What Letting Go Means */}
        <div className="bg-purple-50/50 rounded-[2.5rem] p-10 md:p-14 border border-purple-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-purple-900/5 group">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white border border-purple-100 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">🎈</div>
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-gray-900 m-0">What Letting Go Really Means</h3>
          </div>
          <div className="space-y-6 text-gray-600 text-lg md:text-xl font-light leading-relaxed">
            <p>It doesn’t mean you stop caring. It means giving up the <b>pressure</b> around it. It’s the energy shift from: “Why isn’t it here?” to “It’s on the way. I’m not chasing—I’m preparing.”</p>
            <p className="p-6 bg-white rounded-2xl border border-purple-50 italic text-purple-600 shadow-sm font-medium">
              "Letting go is when you stop begging the universe and start trusting your frequency."
            </p>
          </div>
        </div>

        {/* Blocked Energy */}
        <div className="bg-pink-50/30 rounded-[2.5rem] p-10 md:p-14 border border-pink-100">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-8">Why Holding On Blocks It:</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { t: "Obsessive Checking", d: "Checking the mirror or bank account too much signals 'lack' to the universe." },
                { t: "Fear-Based Scripting", d: "Writing affirmations out of fear they won't work creates desperation." }
              ].map((item, i) => (
                <div key={i} className="p-6 bg-white/70 rounded-2xl border border-pink-50">
                  <h4 className="font-bold text-gray-900 mb-2">{item.t}</h4>
                  <p className="text-sm text-gray-500">{item.d}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Practice List */}
        <div className="bg-white rounded-[2.5rem] p-10 md:p-14 border border-gray-100 shadow-sm">
           <h3 className="text-3xl font-serif font-bold text-gray-900 mb-10">What Letting Go Looks Like:</h3>
           <div className="grid gap-6">
              {[
                "Taking a day off from your manifestation routine",
                "Doing something playful just because it feels good",
                "Declaring: 'Even if it hasn’t arrived, I’m still safe and supported'",
                "Trusting that it’s inevitable, aligned, and already done."
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-4 p-5 bg-purple-50/30 rounded-2xl border border-purple-100">
                  <div className="mt-1.5 w-2 h-2 rounded-full bg-purple-400 shrink-0" />
                  <p className="text-gray-600 text-lg font-light leading-snug">{text}</p>
                </div>
              ))}
           </div>
        </div>

        {/* Say This With Me */}
        <div className="pt-8">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-12 h-12 rounded-2xl bg-purple-600 flex items-center justify-center text-xl text-white shadow-lg shadow-purple-200">🗣️</div>
            <h3 className="text-3xl font-serif font-bold text-gray-900">Say This With Me:</h3>
          </div>
          <div className="space-y-6">
             {[
               "“I’ve done my part. I release the rest.”",
               "“My job is the belief. The how isn’t mine to carry.”",
               "“I surrender—not out of fear, but out of deep knowing.”"
             ].map((quote, i) => (
               <div key={i} className="p-8 bg-gradient-to-tr from-purple-50 to-pink-50 rounded-3xl border border-white text-2xl font-serif text-purple-700 italic text-center">
                  {quote}
               </div>
             ))}
          </div>
        </div>

        <blockquote className="relative p-8 md:p-16 bg-gradient-to-br from-purple-600 to-pink-500 rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <Sparkles size={120} className="text-white" />
          </div>
          <h3 className="relative z-10 text-white/70 text-sm font-black uppercase tracking-[0.3em] mb-8">
             ✨ Final Truth
          </h3>
          <p className="relative z-10 text-2xl md:text-3xl font-serif font-bold text-white leading-tight">
            Surrender is not giving up; it is the ultimate act of faith.
          </p>
          <p className="relative z-10 text-white/90 text-lg font-light leading-relaxed max-w-2xl mt-8">
            Go live your life. Dance. Work. Rest. Eat pasta. <span className="italic underline underline-offset-8">Let the universe do its part.</span>
          </p>
        </blockquote>
      </div>
    )
  },
};

const BlogPost = () => {
  const { id } = useParams();
  const post = blogPostsData[id] || blogPostsData["music-vs-manifestation-music"];

  // Scroll to top on load
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-pink-50 to-white text-gray-900 pt-40 pb-24 px-4 relative overflow-hidden">
      <VerticalLinesBackground />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-12 flex justify-between items-center"
        >
          <Link
            to="/blog"
            className="inline-flex items-center gap-3 text-purple-600 hover:text-purple-800 transition-all font-bold uppercase tracking-widest text-[10px]"
          >
            <ArrowLeft size={16} /> Back to Journal
          </Link>

          <button className="text-gray-400 hover:text-purple-600 transition-colors">
            <Share2 size={18} />
          </button>
        </motion.div>

        {/* main article card */}
        <article className="bg-white/70 backdrop-blur-3xl rounded-[3rem] shadow-2xl shadow-purple-900/5 border border-purple-100 overflow-hidden p-6 md:p-16">
          {/* Header */}
          <header className="mb-16 text-center max-w-3xl mx-auto border-b border-purple-50 pb-16">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center items-center gap-6 text-[10px] font-black text-purple-600 mb-8 uppercase tracking-[0.3em]"
            >
              <div className="flex items-center gap-2">
                <Calendar size={12} /> {post.date}
              </div>
              <div className="flex items-center gap-2">
                <Clock size={12} /> {post.readTime}
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-6xl font-serif font-bold mb-8 text-gray-900 leading-[1.1] tracking-tight"
            >
              {post.title.split(' vs ').length > 1 ? (
                <>
                  {post.title.split(' vs ')[0]} <br className="hidden md:block" />
                  <span className="bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent italic font-normal">vs {post.title.split(' vs ')[1]}.</span>
                </>
              ) : post.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-gray-500 text-lg md:text-xl font-light italic"
            >
              {post.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-center gap-3 text-gray-400 text-xs font-bold uppercase tracking-widest mt-10"
            >
              <User size={14} className="text-purple-400" /> By Wishtune Research Team
            </motion.div>
          </header>

          {/* Hero Image */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="w-full aspect-video rounded-[2.5rem] overflow-hidden mb-16 border border-purple-100 shadow-xl shadow-purple-900/5 relative group"
          >
            <div className="absolute inset-0 bg-purple-600/5 group-hover:bg-transparent transition-colors z-10" />
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover transform scale-105 group-hover:scale-100 transition-transform duration-1000"
              onError={(e) => {
                e.target.src = "https://images.unsplash.com/photo-1514525253361-bee243870eb2?auto=format&fit=crop&q=80&w=800";
              }}
            />
          </motion.div>

          {/* Content */}
          <div className="prose prose-xl max-w-none prose-headings:font-serif prose-headings:text-gray-900 prose-headings:font-bold prose-headings:mt-16 prose-p:leading-relaxed prose-p:text-gray-600 prose-p:font-light prose-strong:font-bold prose-strong:text-gray-900 prose-blockquote:border-purple-200 prose-blockquote:bg-purple-50/50 prose-blockquote:rounded-3xl prose-blockquote:p-10 prose-blockquote:italic prose-blockquote:text-purple-700 pb-16">
            {post.content}
          </div>

          {/* Bottom Actions Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-16 border-t border-purple-50">
            <div className="bg-purple-600 rounded-[2.5rem] p-10 text-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative z-10 h-full flex flex-col items-center">
                <Sparkles size={32} className="text-white/40 mb-6" />
                <h3 className="text-2xl font-serif font-bold mb-3 text-white">
                  Shop The Vibe
                </h3>
                <p className="text-sm text-white/70 mb-8 font-light flex-grow">
                  Get the exact audio technology mentioned in this article.
                </p>
                <Link
                  to="/shop"
                  className="block w-full bg-white text-purple-600 font-bold py-5 rounded-2xl hover:scale-[1.02] transition-transform shadow-xl"
                >
                  Start Listening Now
                </Link>
              </div>
            </div>

            <div className="bg-purple-50 border border-purple-100 rounded-[2.5rem] p-10 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 mb-6">
                <PlayCircle size={32} />
              </div>
              <h3 className="text-2xl font-serif font-bold mb-3 text-gray-900">
                Free Gift
              </h3>
              <p className="text-sm text-gray-500 mb-8 font-light flex-grow">
                Try the technology before you buy. Download our starter track.
              </p>
              <Link
                to="/shop"
                className="flex items-center justify-center gap-3 text-purple-600 font-bold hover:text-purple-800 transition-all border-2 border-purple-200 w-full py-5 rounded-2xl hover:bg-purple-100"
              >
                Get Free Track
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};

export default BlogPost;
