import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Disc3,
  ListMusic,
  Lock,
  Music2,
  Pause,
  Play,
  RefreshCw,
  SkipBack,
  SkipForward,
  Volume2,
  ShoppingBag,
  Headphones,
  SignalHigh,
  Sparkles,
  Zap
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import { useAuth } from "../context/AuthContext";
import { fetchLibrary, resolveApiUrl } from "../utils/authClient";
import { getTrackImage } from "../utils/imageMapping";

const formatTime = (seconds) => {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const remainder = safe % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
};

const normalizeLibraryItem = (item, fallbackOrderId = "Recent Order") => ({
  id: item.item_id || item.id || item.deliveryUrl || `track-${Math.random()}`,
  title: item.title || "Untitled Track",
  image: item.image || null,
  deliveryUrl: item.audioUrl || "",
  embedCode: item.embedCode || item.experience?.embed_code || null,
  quantity: Number.isFinite(item.quantity) ? item.quantity : 1,
  orderId: item.order_id || item.orderId || fallbackOrderId,
});

const patchEmbedCode = (html) => {
  if (!html) return html;
  let patched = html.trim();
  
  // Smart detection: If it's just a raw URL, wrap it in a standard Gocommercially iframe
  if (!patched.startsWith("<") && (patched.startsWith("http") || patched.includes("video.gocommercially.com"))) {
    // Ensure we have a valid URL
    const url = patched.startsWith("http") ? patched : `https://${patched}`;
    return `<iframe 
      src="${url}" 
      style="width: 100%; height: 100%; position: absolute; top: 0; left: 0;" 
      frameborder="0" 
      allowfullscreen 
      mozallowfullscreen 
      webkitallowfullscreen 
      oallowfullscreen 
      msallowfullscreen 
      scrolling="no"
      playsinline="true"
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
    ></iframe>`;
  }

  if (patched.includes("<iframe") && !patched.includes("playsinline")) {
    patched = patched.replace("<iframe", '<iframe playsinline="true"');
  }
  if (patched.includes("<iframe") && !patched.includes("allow=")) {
    patched = patched.replace(
      "<iframe",
      '<iframe allow="autoplay; fullscreen; encrypted-media; picture-in-picture"'
    );
  }
  return patched;
};

const buildFallbackItems = () => [];

const MySongsPage = () => {
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const { user, isAuthenticated, isAuthLoading, token } = useAuth();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [showBottomBar, setShowBottomBar] = useState(false);
  const [blobUrl, setBlobUrl] = useState("");
  const [isStreamLoading, setIsStreamLoading] = useState(false);

  const playlist = items;
  const currentTrack = playlist[currentIndex] || null;

  // Build authenticated streaming URL — ALWAYS route through the secure endpoint.
  // Never use /api/media directly; that is a public static route that bypasses auth.
  const getStreamUrl = (track) => {
    if (!track?.id) return "";

    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');

    // If it's a Supabase or external URL stored as deliveryUrl, use the stream proxy
    // by falling through to the library stream endpoint which resolves via product ID.
    // This ensures the server always verifies ownership before streaming.
    return `${apiBase}/api/library/stream/${track.id}`;
  };

  const currentStreamUrl = getStreamUrl(currentTrack);

  const loadLibrary = async () => {
    setIsLoading(true);
    setError("");
    try {
      const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8787').replace(/\/$/, '');
      
      // 1. Proactively sync the library first (recovers stuck pending orders)
      try {
        await fetch(`${apiBase}/api/payment/sync-library`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        });
      } catch (syncErr) {
        console.warn("Library proactive sync failed, proceeding with standard fetch", syncErr);
      }

      // 2. Fetch the updated library 
      const response = await fetchLibrary({ token });
      const libraryItems = Array.isArray(response?.items) ? response.items : [];

      // Deduplicate by item_id — keeps the first occurrence (most recent, since sorted desc)
      const seen = new Set();
      const uniqueItems = libraryItems.filter(item => {
        const key = item.item_id || item.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      setItems(uniqueItems.map((item) => normalizeLibraryItem(item)));
    } catch (libraryError) {
      setError(libraryError.message || "Could not load your songs");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) return;
    loadLibrary();
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentIndex >= playlist.length && playlist.length > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, playlist.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const handleScroll = () => {
      // Show bottom bar only when main player is scrolled out of view (~400px)
      setShowBottomBar(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch audio with Authorization header and create a blob URL
  useEffect(() => {
    if (!currentStreamUrl || !token) {
      setBlobUrl("");
      return;
    }

    let active = true;
    let objectUrl = "";

    const fetchAudio = async () => {
      setIsStreamLoading(true);
      setIsPlaying(false);
      setBlobUrl("");
      try {
        const res = await fetch(currentStreamUrl, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          console.error("Stream fetch failed:", res.status, currentStreamUrl);
          return;
        }
        const blob = await res.blob();
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
      } catch (err) {
        console.error("Stream fetch error:", err);
      } finally {
        if (active) setIsStreamLoading(false);
      }
    };

    fetchAudio();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [currentStreamUrl, token]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        console.error("Playback failed:", err);
        setIsPlaying(false);
      });
    } else {
      audio.pause();
    }
  }, [blobUrl, isPlaying]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex items-center justify-center font-inter text-purple-600">
        <div className="flex flex-col items-center gap-6">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-purple-100 rounded-full animate-spin border-t-purple-500" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles size={20} className="animate-pulse" />
            </div>
          </div>
          <div className="text-center space-y-2">
            <p className="text-xl font-bold font-serif text-gray-900">Fine-tuning your studio</p>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Digital Apothecary is Loading</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f8faf9] flex items-center justify-center px-4 font-inter">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8 bg-white border border-gray-100 rounded-[3rem] p-12 shadow-2xl"
        >
          <div className="w-20 h-20 bg-gray-900 rounded-[2rem] flex items-center justify-center mx-auto text-white shadow-xl">
            <Lock size={32} />
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl lg:text-4xl font-bold font-serif text-gray-900">Secure Access</h1>
            <p className="text-gray-500 leading-relaxed text-sm">
              Please authenticate with your purchase credentials to access your high-fidelity curated library.
            </p>
          </div>
          <button
            onClick={() => navigate("/auth")}
            className="w-full py-5 rounded-[1.5rem] bg-gray-900 text-white font-bold hover:bg-gray-800 transition-all shadow-xl flex items-center justify-center gap-2 group active:scale-95"
          >
            Authenticate Studio <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    );
  }

  if (playlist.length === 0 && !isLoading) {
    return (
      <div className="min-h-screen bg-[#f8faf9] font-inter px-4 flex items-center justify-center">
        <div className="max-w-3xl w-full bg-white border border-gray-100 rounded-[3.5rem] p-14 shadow-2xl text-center space-y-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 blur-[100px] rounded-full pointer-events-none" />

          <div className="w-24 h-24 bg-purple-50 rounded-[2rem] flex items-center justify-center mx-auto text-purple-600 shadow-inner border border-gray-50">
            <Music2 size={44} />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-5xl font-bold font-serif text-gray-900">Your Library is Processing</h1>
            <p className="text-gray-500 text-lg max-w-md mx-auto leading-relaxed">
              {isAuthenticated
                ? "If you just made a purchase, your songs will appear here within 1-2 minutes once payment is confirmed."
                : "No tracks were detected in your synchronized library. High-fidelity audio arrives once your purchase is verified."}
            </p>
          </div>

          {error && (
            <div className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-2xl p-5">
              Protocol Error: {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
            <button
              onClick={loadLibrary}
              className="px-10 py-5 rounded-[1.5rem] bg-purple-500 text-white font-bold hover:bg-purple-600 transition-all shadow-xl active:scale-95 flex items-center justify-center gap-2"
            >
              <RefreshCw size={20} className={isLoading ? "animate-spin" : ""} /> Sync Library
            </button>
            <Link
              to="/shop"
              className="px-10 py-5 rounded-[1.5rem] bg-white border border-gray-100 text-gray-900 font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95 flex items-center justify-center gap-2"
            >
              Explore Collection <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#f8faf9] text-gray-900 font-inter pb-32 sm:pb-40 relative">
      <audio
        ref={audioRef}
        src={blobUrl || null}
        preload="metadata"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime || 0)}
        onError={(e) => {
          console.error("Audio error:", e.currentTarget.error);
          setIsPlaying(false);
        }}
        onEnded={() => {
          if (playlist.length > 1) {
            setCurrentIndex((prev) => (prev + 1) % playlist.length);
            setIsPlaying(true);
          } else {
            setIsPlaying(false);
          }
        }}
      />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 pt-20 sm:pt-28 relative z-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 mb-6 sm:mb-8 border-b border-gray-200 pb-6">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-100 text-[9px] font-black text-purple-600 uppercase tracking-[0.2em] mb-2 sm:mb-4 shadow-sm"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${isPlaying ? 'bg-purple-400' : 'bg-gray-400'} opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${isPlaying ? 'bg-purple-500' : 'bg-gray-500'}`}></span>
              </span>
              Terminal Active
            </motion.div>
            <h1 className="text-xl sm:text-3xl md:text-5xl font-bold font-serif text-gray-900 tracking-tight mt-4 sm:mt-6">
              Wishtune <span className="text-purple-500 italic font-normal">Player</span>
            </h1>
            <p className="text-sm text-gray-500 mt-2 font-medium">
              Hello, <span className="text-purple-600 font-bold">{user?.name || user?.email?.split('@')[0] || "Listener"}</span> — Welcome to your sanctuary.
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Authenticated Account</p>
              <p className="text-sm font-bold text-gray-700">{user?.email || "Guest"}</p>
            </div>
            <button
              type="button"
              onClick={() => isAuthenticated ? loadLibrary() : navigate("/auth")}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-2xl bg-white border border-gray-200 text-gray-800 font-bold hover:bg-gray-50 transition-all active:scale-95 disabled:opacity-50 shadow-sm group text-xs sm:text-base backdrop-blur-md"
            >
              <RefreshCw size={14} className={`${isLoading ? "animate-spin" : "group-hover:rotate-180 transition-transform duration-700"} text-purple-600`} />
              Sync
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-8 text-sm text-red-600 bg-red-50 border border-red-200 rounded-2xl p-4 backdrop-blur-sm">
            {error}
          </div>
        )}

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch pb-20">

          {/* Column 1: Playlist / Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3 flex flex-col gap-6 order-2 lg:order-1"
          >
            <div className="bg-white border border-gray-100 rounded-[2rem] sm:rounded-[2.5rem] shadow-sm flex-1 flex flex-col overflow-hidden min-h-[300px] sm:min-h-[500px]">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center">
                    <ListMusic size={14} className="text-purple-500" />
                  </div>
                  <h2 className="font-bold font-serif text-lg text-gray-900">Your Mixes</h2>
                </div>
                <div className="w-6 h-6 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center">
                  <span className="text-[10px] font-black text-gray-500">{playlist.length}</span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-2">
                {playlist.map((track, index) => {
                  const isActive = index === currentIndex;
                  return (
                    <button
                      key={`${track.id}-${index}`}
                      type="button"
                      onClick={() => {
                        if (isActive) {
                          setIsPlaying(!isPlaying);
                        } else {
                          setCurrentIndex(index);
                          setCurrentTime(0);
                          setIsPlaying(true);
                        }
                      }}
                      className={`w-full text-left rounded-2xl p-3.5 transition-all duration-300 group flex items-center gap-4 ${isActive
                        ? "bg-purple-50 border-purple-100 text-gray-900 border"
                        : "hover:bg-gray-50 border border-transparent text-gray-500 hover:text-gray-900"
                        }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${isActive ? "bg-purple-500 shadow-inner" : "bg-white border border-gray-100 text-gray-400 group-hover:text-gray-900"
                        }`}>
                        {isActive && isPlaying ? (
                          <Pause size={14} fill="white" className="text-white" />
                        ) : (
                          <Play size={14} fill={isActive ? "white" : "currentColor"} className={isActive ? "text-white" : ""} />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`font-bold truncate text-[13px] ${isActive ? 'text-purple-700' : 'text-gray-700'}`}>{track.title}</p>
                        <p className={`text-[9px] uppercase tracking-widest font-black ${isActive ? 'text-purple-500' : 'text-gray-400'}`}>
                          ID: {track.orderId.split("-").pop()}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.aside>

          {/* Column 2: Focus Player */}
          <motion.section
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-6 flex flex-col order-1 lg:order-2"
          >
            <div className="bg-white rounded-[2.5rem] sm:rounded-[3rem] shadow-xl border border-gray-100 flex-1 flex flex-col p-4 sm:p-6 lg:p-10 relative overflow-hidden">
              {/* Accent Background Glow */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-50 blur-[100px] rounded-full pointer-events-none" />
              <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-purple-50 blur-[100px] rounded-full pointer-events-none" />

              {(isLoading || isAuthLoading) ? (
                <div className="flex-1 flex flex-col items-center justify-center p-12 z-20">
                  <div className="w-16 h-16 border-4 border-purple-50 border-t-purple-500 rounded-full animate-spin mb-8" />
                  <div className="space-y-2 text-center">
                    <p className="text-[10px] font-black text-purple-600 uppercase tracking-[0.3em] animate-pulse">Initializing Apothecary</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Synchronizing your sonic rituals...</p>
                  </div>
                </div>
              ) : currentTrack?.embedCode ? (
                <div className="flex-1 flex flex-col items-center z-10 relative w-full h-full min-h-[500px]">
                  <div className="w-full h-full relative z-10 pointer-events-auto" 
                       dangerouslySetInnerHTML={{ __html: patchEmbedCode(currentTrack.embedCode) }} />
                  <div className="mt-8 text-center space-y-2">
                    <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-serif text-gray-900 tracking-tight leading-tight px-4">{currentTrack?.title}</h2>
                  </div>
                </div>
              ) : (
                <>
                  {/* Track Visual Card */}
                  <div className="relative flex flex-col items-center justify-center flex-1 w-full max-w-xl mx-auto py-2">
                    <div className="aspect-square w-full max-w-[200px] sm:max-w-[240px] rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden shadow-2xl relative group/cover border border-gray-100 mb-4">
                      <img
                        src={resolveApiUrl(currentTrack?.image || getTrackImage(currentTrack?.title))}
                        alt="Track Cover"
                        className={`w-full h-full object-cover transition-transform duration-[60s] ease-linear ${isPlaying ? 'scale-110 rotate-3' : 'scale-100 rotate-0'}`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-80" />

                      {/* Status Badge */}
                      <div className="absolute top-3 left-3">
                        <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/90 backdrop-blur-md border border-white text-[8px] font-black text-gray-900 uppercase tracking-widest shadow-sm">
                          <SignalHigh size={8} className="text-purple-500" />
                          Lossless
                        </div>
                      </div>

                      {/* Disc Animation Overlay */}
                      <div className="absolute bottom-3 right-3">
                        <motion.div
                          animate={isPlaying ? { rotate: 360 } : {}}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                          className="w-10 h-10 rounded-full border border-white/20 bg-black/40 backdrop-blur-md flex items-center justify-center text-white shadow-xl"
                        >
                          <Disc3 className="w-5 h-5" />
                        </motion.div>
                      </div>
                    </div>

                    <div className="text-center space-y-1.5 z-10 relative mb-6">
                      <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-serif text-gray-900 tracking-tight leading-tight">{currentTrack?.title}</h2>
                      <p className="text-[9px] sm:text-[10px] font-bold text-purple-600 uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                        <Sparkles className="w-2.5 h-2.5" />
                        {currentTrack?.title?.includes('Demo') ? 'Unlock full library below' : 'Curated Personal Session'}
                      </p>
                    </div>

                    {/* Desktop Controls Integration */}
                    {/* Only show audio controls if there is a valid audio file */}
                    {currentTrack?.deliveryUrl && (
                      <div className="w-full max-w-md mx-auto">
                        <div className="space-y-4 mb-8">
                          <div className="relative h-1.5 bg-gray-100 rounded-full overflow-hidden group">
                          <input
                            type="range"
                            min="0"
                            max={duration || 0}
                            value={currentTime}
                            onChange={(e) => {
                              const val = parseFloat(e.target.value);
                              setCurrentTime(val);
                              if (audioRef.current) audioRef.current.currentTime = val;
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 z-20 cursor-pointer"
                          />
                          <div
                            className="absolute top-0 left-0 h-full bg-purple-500 transition-all rounded-full"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-8 sm:gap-10 pb-2">
                        <button onClick={() => { if (audioRef.current) audioRef.current.currentTime = 0; }} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                          <SkipBack className="w-6 h-6 sm:w-7 sm:h-7" fill="currentColor" />
                        </button>
                        <button onClick={() => !isStreamLoading && setIsPlaying(!isPlaying)} disabled={isStreamLoading} className="w-16 sm:w-20 h-16 sm:h-20 rounded-full bg-gray-900 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-all active:scale-95 disabled:opacity-60">
                          {isStreamLoading
                            ? <div className="w-6 h-6 border-2 border-gray-700 border-t-white rounded-full animate-spin" />
                            : isPlaying ? <Pause className="w-7 h-7 sm:w-8 sm:h-8" fill="white" /> : <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1" fill="white" />}
                        </button>
                        <button onClick={() => setCurrentIndex((prev) => (prev + 1) % playlist.length)} className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                          <SkipForward className="w-6 h-6 sm:w-7 sm:h-7" fill="currentColor" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </motion.section>

          {/* Column 3: Context / Marketplace */}
          <motion.aside
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-3 flex flex-col gap-6 order-3"
          >
            {/* Premium Upgrade / Store */}
            <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50 border border-purple-100 rounded-[2rem] sm:rounded-[2.5rem] p-6 sm:p-8 text-purple-950 relative overflow-hidden flex-1 group min-h-[220px] shadow-sm">
              <div className="absolute top-0 right-0 w-40 h-40 bg-purple-200/50 blur-[50px] rounded-full pointer-events-none transition-transform duration-700 group-hover:scale-110" />
              <div className="relative z-10 flex flex-col h-full">
                <div className="w-12 h-12 rounded-2xl bg-white border border-purple-100 flex items-center justify-center mb-6 shadow-sm group-hover:rotate-12 transition-transform duration-300">
                  <ShoppingBag size={22} className="text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold font-serif mb-3 leading-snug">Unlock Full<br />Collection</h3>
                <p className="text-xs text-purple-800/80 leading-relaxed mb-8 font-medium">
                  Get absolute access to clinical grade songs for focus, meditation, and deep daily rituals.
                </p>
                <div className="mt-auto">
                  <button
                    onClick={() => navigate("/shop")}
                    className="w-full py-4 rounded-2xl bg-purple-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-purple-700 transition-all shadow-lg shadow-purple-600/20 active:scale-[0.98]"
                  >
                    Explore Shop <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </div>
            </div>

            {/* Listening Tip */}
            <div className="p-6 bg-white border border-gray-100 rounded-[2rem] sm:rounded-[2.5rem] shadow-sm">
              <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Headphones size={12} /> Optimization
              </p>
              <p className="text-[11px] font-medium text-gray-500 leading-relaxed">
                For complete clinical immersion and subconscious absorption, close-backed headphones are highly recommended. Get relaxed and comfortable, best when heard with headphones/earphones, and enjoy.
              </p>
            </div>
          </motion.aside>
        </div>
      </div>

      {/* Floating Bottom Navigator - Only shows when scrolled down */}
      <AnimatePresence>
        {currentTrack?.deliveryUrl && showBottomBar && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="fixed bottom-0 left-0 right-0 z-50 px-4 sm:px-6 pb-4 sm:pb-6"
          >
            <div className="max-w-5xl mx-auto bg-white/90 backdrop-blur-3xl border border-gray-200 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-3xl sm:rounded-[2.5rem] p-3 sm:p-4 flex items-center gap-3 sm:gap-6">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl overflow-hidden shadow-sm shrink-0 border border-gray-100">
                  <img src={resolveApiUrl(currentTrack?.image || getTrackImage(currentTrack?.title))} alt="Mini Cover" className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-[7px] sm:text-[8px] font-black text-purple-500 uppercase tracking-widest hidden xs:block">Streaming</span>
                    <div className="flex gap-0.5 h-1.5 sm:h-2 items-end">
                      <div className="w-0.5 bg-purple-500 animate-music-bar-1" />
                      <div className="w-0.5 bg-purple-500 animate-music-bar-2" />
                    </div>
                  </div>
                  <p className="font-bold text-gray-900 truncate text-xs sm:text-sm">{currentTrack.title}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-3">
                <button
                  onClick={() => {
                    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
                    setIsPlaying(true);
                  }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gray-50 text-gray-400 hover:text-purple-500 hover:bg-purple-50 flex items-center justify-center transition-all"
                >
                  <SkipBack className="w-4 h-4 sm:w-[18px] sm:h-[18px]" fill="currentColor" />
                </button>
                <button
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-gray-900 text-white shadow-xl flex items-center justify-center transition-all active:scale-90"
                >
                  {isPlaying ? <Pause className="w-[18px] h-[18px] sm:w-5 sm:h-5" fill="white" /> : <Play className="w-[18px] h-[18px] sm:w-5 sm:h-5 ml-0.5" fill="white" />}
                </button>
                <button
                  onClick={() => {
                    setCurrentIndex((prev) => (prev + 1) % playlist.length);
                    setIsPlaying(true);
                  }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gray-50 text-gray-400 hover:text-purple-500 hover:bg-purple-50 flex items-center justify-center transition-all"
                >
                  <SkipForward className="w-4 h-4 sm:w-[18px] sm:h-[18px]" fill="currentColor" />
                </button>
              </div>

              <div className="hidden md:block w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden relative">
                <div
                  className="h-full bg-purple-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl border border-gray-100 text-gray-400 hover:text-purple-600 hover:bg-purple-50 flex items-center justify-center transition-all"
              >
                <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] -rotate-90" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MySongsPage;
