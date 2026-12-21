import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Lock,
  ArrowLeft,
  Delete,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar,
} from "lucide-react";
import amritaPhoto from "@/assets/amrita-photo.jpg";

const BIRTHDAY_PIN = "1221";
const SESSION_KEY = "amrita_birthday_pin_unlocked";

function getNextJan1Countdown() {
  const now = new Date();
  const isBirthdayToday = now.getMonth() === 0 && now.getDate() === 1;

  if (isBirthdayToday) {
    return { isBirthdayToday: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const targetYear = now.getFullYear() + 1;
  const target = new Date(targetYear, 0, 1, 0, 0, 0);
  const diff = Math.max(0, target.getTime() - now.getTime());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { isBirthdayToday: false, days, hours, minutes, seconds };
}

const reasonsList = [
  {
    emoji: "🌟",
    text: "You're such a kind and wonderful person, and I feel lucky to share such a good bond with you. 💖",
  },
  {
    emoji: "💗",
    text: "May your day be filled with love, laughter, and endless joy. 🌸",
  },
  {
    emoji: "💕",
    text: "Wishing you success, happiness, and everything your heart desires in 5th Level (Manav Sewa) & beyond. ✨",
  },
  {
    emoji: "🥳",
    text: "Stay the amazing person you are—always spreading positivity around. Have the happiest year ahead! 🎂",
  },
];

// Ready for user-provided photos (currently using amritaPhoto)
const memoryCards = [
  {
    image: amritaPhoto,
    date: "January 1 · Special Day",
    caption: "A bright smile that makes every moment unforgettable. 💖",
  },
  {
    image: amritaPhoto,
    date: "5th Level · Manav Sewa",
    caption: "Shining with dedication, kindness, and grace every single day. 🌸",
  },
  {
    image: amritaPhoto,
    date: "Forever Memories",
    caption: "Wishing you endless happiness and beautiful adventures ahead! ✨",
  },
];

const storyArcs = [
  {
    title: "A True Gem",
    text: "Always kind, grounded, and the reason behind everyone's smile — bringing warmth wherever you go.",
  },
  {
    title: "5th Level (Manav Sewa)",
    text: "Serving with dedication and heart in 5th Level Manav Sewa, inspiring everyone around you every single day.",
  },
  {
    title: "Creator & Dreamer",
    text: "Building helpful things with passion and creativity, turning every goal into reality one step at a time.",
  },
  {
    title: "January 1st Celebration",
    text: "Starting every new year with your special day — wishing you endless joy, peace, and bright adventures ahead!",
  },
];

const hallOfFameCards = [
  { title: "Kindness", caption: "Always the reason behind everyone's smile." },
  { title: "Dedication", caption: "Shining bright in 5th Level (Manav Sewa)." },
  { title: "Positivity", caption: "True to yourself, and that's your best vibe." },
  { title: "Inspiration", caption: "Turning big dreams into reality." },
  { title: "New Year Star", caption: "Born on January 1 — a fresh start every year!" },
];

const ambientHearts = [
  { left: "8%", delay: 0, duration: 9, emoji: "💖", size: "text-xl" },
  { left: "18%", delay: 2, duration: 11, emoji: "🌸", size: "text-lg" },
  { left: "30%", delay: 4, duration: 10, emoji: "💗", size: "text-2xl" },
  { left: "45%", delay: 1, duration: 12, emoji: "✨", size: "text-lg" },
  { left: "60%", delay: 3, duration: 9.5, emoji: "💕", size: "text-xl" },
  { left: "74%", delay: 5, duration: 11.5, emoji: "🦋", size: "text-lg" },
  { left: "86%", delay: 1.5, duration: 10.5, emoji: "💖", size: "text-2xl" },
  { left: "94%", delay: 3.5, duration: 9, emoji: "🌸", size: "text-xl" },
];

const twinkleStars = [
  { top: "12%", left: "15%", delay: 0 },
  { top: "22%", left: "82%", delay: 0.8 },
  { top: "38%", left: "28%", delay: 1.6 },
  { top: "48%", left: "70%", delay: 0.4 },
  { top: "65%", left: "12%", delay: 1.2 },
  { top: "74%", left: "88%", delay: 2.0 },
  { top: "86%", left: "40%", delay: 0.6 },
  { top: "18%", left: "52%", delay: 1.4 },
];

interface BurstItem {
  id: number;
  x: number;
  y: number;
  emoji: string;
}

const burstEmojis = ["💖", "💗", "🌸", "✨", "🎉", "💕", "🦋"];

const AmritaBirthday = () => {
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "true";
    } catch {
      return false;
    }
  });
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [countdown, setCountdown] = useState(getNextJan1Countdown);
  const [revealedReasons, setRevealedReasons] = useState<number>(1);
  const [bursts, setBursts] = useState<BurstItem[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const storylaneRef = useRef<HTMLElement | null>(null);
  const reasonsRef = useRef<HTMLElement | null>(null);

  const triggerBurst = useCallback(() => {
    const baseId = Date.now();
    const items: BurstItem[] = Array.from({ length: 16 }, (_, i) => ({
      id: baseId + i,
      x: (Math.random() - 0.5) * 320,
      y: -(80 + Math.random() * 220),
      emoji: burstEmojis[i % burstEmojis.length],
    }));
    setBursts((prev) => [...prev, ...items]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id < baseId || b.id >= baseId + 16));
    }, 1400);
  }, []);

  const handleDigit = useCallback(
    (digit: string) => {
      if (isUnlocked) return;
      setError(false);
      setPin((prev) => {
        if (prev.length >= 4) return prev;
        const next = prev + digit;
        if (next.length === 4) {
          if (next === BIRTHDAY_PIN) {
            try {
              sessionStorage.setItem(SESSION_KEY, "true");
            } catch {
              // ignore storage errors
            }
            setIsUnlocked(true);
            setTimeout(triggerBurst, 200);
            return "";
          } else {
            setError(true);
            setShakeKey((k) => k + 1);
            setTimeout(() => setPin(""), 350);
          }
        }
        return next;
      });
    },
    [isUnlocked, triggerBurst]
  );

  const handleBackspace = useCallback(() => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  const handleLock = () => {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore storage errors
    }
    setPin("");
    setError(false);
    setIsUnlocked(false);
  };

  useEffect(() => {
    if (isUnlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isUnlocked, handleDigit, handleBackspace]);

  // Countdown to Jan 1
  useEffect(() => {
    if (!isUnlocked) return;
    setCountdown(getNextJan1Countdown());
    const timer = setInterval(() => {
      setCountdown(getNextJan1Countdown());
    }, 1000);
    return () => clearInterval(timer);
  }, [isUnlocked]);

  // Falling Sakura petals animation
  useEffect(() => {
    if (!isUnlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const numPetals = 50;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const petals = Array.from({ length: numPetals }, () => {
      const w = 18 + Math.random() * 14;
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 2 - canvas.height,
        w,
        h: 15 + Math.random() * 10,
        opacity: Math.min(0.85, w / 38),
        xSpeed: 1.1 + Math.random() * 1.7,
        ySpeed: 0.9 + Math.random() * 1.1,
      };
    });

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of petals) {
        p.x += p.xSpeed;
        p.y += p.ySpeed;
        if (p.y > canvas.height || p.x > canvas.width) {
          p.x = -p.w;
          p.y = Math.random() * canvas.height * 0.6 - 40;
        }
        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.bezierCurveTo(
          p.x + p.w / 2,
          p.y - p.h / 2,
          p.x + p.w,
          p.y,
          p.x + p.w / 2,
          p.y + p.h / 2
        );
        ctx.bezierCurveTo(
          p.x,
          p.y + p.h,
          p.x - p.w / 2,
          p.y,
          p.x,
          p.y
        );
        ctx.closePath();
        ctx.fillStyle = "#FFB7C5";
        ctx.fill();
        ctx.restore();
      }
      animId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [isUnlocked]);

  const scrollHallOfFame = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const delta = direction === "right" ? 320 : -320;
    el.scrollBy({ left: delta, behavior: "smooth" });
  };

  const handleReasonButton = () => {
    triggerBurst();
    if (revealedReasons < reasonsList.length) {
      setRevealedReasons((prev) => prev + 1);
    } else {
      storylaneRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#160714] text-pink-50 flex items-center justify-center p-4 relative overflow-hidden select-none">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-600/25 rounded-full blur-3xl animate-pulse" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-500/20 rounded-full blur-3xl" />
        </div>

        <motion.div
          key={shakeKey}
          initial={{ opacity: 0, y: 16 }}
          animate={
            error
              ? { opacity: 1, x: [0, -10, 10, -8, 8, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={{ duration: 0.35 }}
          className="relative z-10 max-w-sm w-full rounded-3xl bg-pink-950/40 border border-pink-400/25 backdrop-blur-xl p-7 text-center shadow-2xl space-y-6"
        >
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30"
          >
            <Heart className="w-8 h-8 text-white fill-white" />
          </motion.div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-black tracking-tight text-white">
              Enter Birthday PIN
            </h1>
            <p className="text-xs text-pink-200/80">
              4-digit PIN daalein page unlock karne ke liye
            </p>
          </div>

          {/* 4 Pink Heart PIN Indicators */}
          <div className="flex items-center justify-center gap-4 py-1">
            {[0, 1, 2, 3].map((i) => {
              const filled = i < pin.length;
              return (
                <motion.div
                  key={i}
                  animate={{ scale: filled ? 1.15 : 1 }}
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center transition-colors ${
                    error
                      ? "border-red-400/70 bg-red-500/15"
                      : filled
                      ? "border-pink-400 bg-pink-500/25 shadow-md shadow-pink-500/20"
                      : "border-pink-300/20 bg-white/5"
                  }`}
                >
                  <Heart
                    className={`w-5 h-5 transition-all ${
                      filled
                        ? "text-pink-400 fill-pink-400 scale-100"
                        : "text-pink-300/30 scale-90"
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-300">
              Galat PIN hai, dobara try karein!
            </p>
          )}

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleDigit(d)}
                className="h-12 rounded-xl bg-white/5 hover:bg-pink-500/25 active:scale-95 border border-pink-300/15 text-lg font-bold text-white transition"
              >
                {d}
              </button>
            ))}
            <Link
              to="/"
              className="h-12 rounded-xl bg-white/5 hover:bg-white/10 border border-pink-300/15 text-xs font-semibold text-pink-200 flex items-center justify-center transition"
            >
              Home
            </Link>
            <button
              type="button"
              onClick={() => handleDigit("0")}
              className="h-12 rounded-xl bg-white/5 hover:bg-pink-500/25 active:scale-95 border border-pink-300/15 text-lg font-bold text-white transition"
            >
              0
            </button>
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="h-12 rounded-xl bg-white/5 hover:bg-pink-500/25 active:scale-95 border border-pink-300/15 text-pink-200 flex items-center justify-center transition"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      animate={{
        backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
      }}
      transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
      style={{
        backgroundImage:
          "linear-gradient(135deg, #ffd1dc 0%, #f4e6fa 25%, #ffefd5 50%, #f4e6fa 75%, #ffd1dc 100%)",
        backgroundSize: "300% 300%",
      }}
      className="min-h-screen text-[#2c3e50] relative overflow-x-hidden"
    >
      {/* Falling Sakura Cherry Blossoms Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-20"
      />

      {/* Ambient Floating Hearts & Butterflies */}
      <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden">
        {ambientHearts.map((item, idx) => (
          <motion.span
            key={idx}
            initial={{ y: "105vh", opacity: 0, rotate: 0 }}
            animate={{
              y: "-15vh",
              opacity: [0, 0.7, 0.7, 0],
              rotate: 360,
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: "linear",
            }}
            style={{ left: item.left }}
            className={`absolute ${item.size}`}
          >
            {item.emoji}
          </motion.span>
        ))}

        {/* Twinkling Sparkles */}
        {twinkleStars.map((star, idx) => (
          <motion.span
            key={idx}
            animate={{ opacity: [0, 0.9, 0], scale: [0.5, 1.3, 0.5] }}
            transition={{
              duration: 3,
              delay: star.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{ top: star.top, left: star.left }}
            className="absolute w-2 h-2 rounded-full bg-white shadow-[0_0_10px_#fff]"
          />
        ))}
      </div>

      {/* Celebration Burst Overlay */}
      <div className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center">
        <AnimatePresence>
          {bursts.map((b) => (
            <motion.span
              key={b.id}
              initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
              animate={{ opacity: 0, x: b.x, y: b.y, scale: 1.4, rotate: 180 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className="absolute text-2xl"
            >
              {b.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Floating Controls */}
      <div className="fixed top-4 right-4 z-30 flex items-center gap-2">
        <button
          type="button"
          onClick={triggerBurst}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white text-pink-600 text-xs font-semibold shadow-md backdrop-blur transition active:scale-95"
        >
          <Sparkles className="w-3.5 h-3.5" /> Celebrate
        </button>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/85 hover:bg-white text-[#2c3e50] text-xs font-semibold shadow-md backdrop-blur transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>
        <button
          onClick={handleLock}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-pink-500 hover:bg-pink-600 text-white text-xs font-semibold shadow-md transition"
        >
          <Lock className="w-3.5 h-3.5" /> Lock
        </button>
      </div>

      {/* Section 1: Hero Welcome */}
      <header className="min-h-screen relative flex items-center justify-center text-white overflow-hidden bg-gradient-to-br from-[#2c3e50] via-[#6b245b] to-[#ff69b4]">
        <div className="absolute inset-0 bg-black/25" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 text-center px-4 max-w-3xl mx-auto space-y-5"
        >
          {/* Floating Photo with Pink Glow Ring */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
            className="mx-auto w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-pink-200 shadow-[0_0_35px_rgba(255,105,180,0.65)]"
          >
            <img
              src={amritaPhoto}
              alt="Amrita Gupta"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-pink-500/30 border border-pink-200/50 text-pink-100 text-xs font-bold backdrop-blur"
          >
            <Calendar className="w-3.5 h-3.5" /> Birthday: January 1
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            className="text-4xl sm:text-6xl md:text-7xl font-black drop-shadow-lg tracking-tight"
          >
            Happy Birthday, Amrita Gupta! 💗
          </motion.h1>
          <p className="text-base sm:text-xl font-semibold text-pink-100">
            Celebrating a wonderful journey of kindness, smiles, and 5th Level (Manav Sewa)
          </p>

          {/* Countdown to Jan 1 */}
          <div className="pt-1">
            {countdown.isBirthdayToday ? (
              <motion.div
                animate={{ scale: [1, 1.04, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-pink-500/35 border border-pink-200/50 text-xl font-bold tracking-wide backdrop-blur"
              >
                <Sparkles className="w-5 h-5 text-pink-200" />
                Today is January 1 — Happy Birthday! 🎉
              </motion.div>
            ) : (
              <div className="inline-block px-6 py-4 rounded-2xl bg-white/10 border border-white/25 backdrop-blur">
                <p className="text-xs uppercase tracking-widest text-pink-200 mb-1">
                  Countdown to January 1
                </p>
                <div className="text-2xl sm:text-3xl font-bold tracking-widest">
                  {countdown.days}d {countdown.hours}h {countdown.minutes}m{" "}
                  {countdown.seconds}s
                </div>
              </div>
            )}
          </div>

          <div className="pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                triggerBurst();
                reasonsRef.current?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-pink-500/35"
            >
              Click to Enter Our World 💕
            </motion.button>
          </div>
        </motion.div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12 md:p-12 relative z-10 space-y-20">
        {/* Section 2: Interactive Wishes / Reasons Cards */}
        <section ref={reasonsRef} className="max-w-3xl mx-auto text-center pt-4">
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-pink-600 mb-3 drop-shadow-sm"
          >
            Happy Birthday Amrita 💖
          </motion.h2>
          <p className="text-sm sm:text-base text-slate-600 mb-8">
            Click below to reveal each special wish one by one!
          </p>

          <div className="space-y-4">
            <AnimatePresence>
              {reasonsList.slice(0, revealedReasons).map((reason, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 24, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  className="bg-white/90 backdrop-blur p-6 rounded-2xl shadow-lg border border-pink-200 text-left flex items-start gap-4"
                >
                  <span className="text-2xl flex-shrink-0">{reason.emoji}</span>
                  <p className="text-base sm:text-lg text-slate-700 font-medium leading-relaxed">
                    {reason.text}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="mt-8 space-y-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleReasonButton}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-pink-500/25"
            >
              {revealedReasons < reasonsList.length
                ? "Click Here... 💕"
                : "Enter Our Storylane 💫"}
            </motion.button>
            <p className="text-xs font-semibold text-pink-700/80">
              Wish {revealedReasons} of {reasonsList.length}
            </p>
          </div>
        </section>

        {/* Section 3: Our Beautiful Memories Photo Cards */}
        <section ref={storylaneRef} className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-pink-600 mb-3">
              Our Beautiful Memories ✨
            </h2>
            <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto">
              Every moment with you is a treasure worth celebrating.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {memoryCards.map((card, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                whileHover={{ y: -10, scale: 1.03 }}
                className="bg-white/90 rounded-3xl p-5 shadow-xl border border-pink-100 overflow-hidden"
              >
                <div className="overflow-hidden rounded-2xl mb-4">
                  <img
                    src={card.image}
                    alt={card.date}
                    className="w-full h-64 object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <p className="text-lg font-bold text-pink-500 mb-1">
                  {card.date}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {card.caption}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Section 4: A Special Message For You */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-pink-600 mb-8 drop-shadow-sm">
            A Special Message For You
          </h2>
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="text-left text-base sm:text-lg leading-relaxed space-y-4 bg-white/95 p-8 rounded-2xl shadow-lg border border-pink-100"
          >
            <p className="font-semibold">Hey Amrita Gupta,</p>
            <p>
              Wish you a very Happy Birthday, Amrita Gupta! May God fulfill all
              your wishes, may you have an endless supply of happy days, and may
              all your dreams turn into reality.
            </p>
            <p>
              Thank you for always being so kind and the reason behind
              everyone&apos;s smile, always connected to your roots, a true
              friend to everyone, and shining in 5th Level (Manav Sewa). You
              always stay yourself and that&apos;s your vibe — we are all very
              lucky to have a real gem like you.
            </p>
            <p className="text-right mt-6 font-semibold text-pink-500">
              Warm Wishes ❤️
            </p>
          </motion.div>
        </motion.section>

        {/* Section 5: Your Story Arc */}
        <section className="max-w-5xl mx-auto">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-center mb-12 text-[#2c3e50]">
            Your Story Arc
          </h2>
          <div className="space-y-10">
            {storyArcs.map((item, idx) => {
              const reverse = idx % 2 === 1;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: reverse ? 36 : -36 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55 }}
                  whileHover={{ scale: 1.02 }}
                  className={`flex flex-col ${
                    reverse ? "md:flex-row-reverse" : "md:flex-row"
                  } items-center gap-8 bg-white/90 p-6 rounded-2xl shadow-md border border-pink-100`}
                >
                  <img
                    src={amritaPhoto}
                    alt={item.title}
                    className="w-full md:w-5/12 h-64 object-cover rounded-xl shadow-lg border-4 border-white"
                  />
                  <div
                    className={`text-center ${
                      reverse ? "md:text-right" : "md:text-left"
                    } flex-1 space-y-2`}
                  >
                    <h3 className="text-2xl font-black text-pink-500">
                      {item.title}
                    </h3>
                    <p className="text-base sm:text-lg text-slate-600">
                      {item.text}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Section 6: Hall of Fame */}
        <section className="max-w-6xl mx-auto">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-center mb-12 text-[#2c3e50]">
            Hall of Fame
          </h2>
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollHallOfFame("left")}
              aria-label="Scroll left"
              className="hidden md:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white rounded-full p-2.5 shadow-md text-pink-500 transition"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              type="button"
              onClick={() => scrollHallOfFame("right")}
              aria-label="Scroll right"
              className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white rounded-full p-2.5 shadow-md text-pink-500 transition"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            <div
              ref={scrollerRef}
              className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory gap-6 p-4 -mx-4"
            >
              {hallOfFameCards.map((card, idx) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ y: -8, scale: 1.03 }}
                  className="snap-center flex-shrink-0 w-10/12 sm:w-1/2 md:w-1/3 lg:w-1/4"
                >
                  <div className="bg-white/95 p-6 rounded-2xl shadow-lg text-center h-full border border-pink-100 flex flex-col items-center justify-between space-y-4">
                    <motion.div
                      animate={{ scale: [1, 1.12, 1] }}
                      transition={{
                        repeat: Infinity,
                        duration: 2.2,
                        delay: idx * 0.25,
                      }}
                      className="w-14 h-14 rounded-2xl bg-pink-50 flex items-center justify-center"
                    >
                      <Heart className="w-7 h-7 text-pink-500 fill-pink-500" />
                    </motion.div>
                    <h3 className="text-2xl font-black text-pink-500">
                      {card.title}
                    </h3>
                    <p className="text-sm text-slate-600">
                      &ldquo;{card.caption}&rdquo;
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Finale */}
        <section className="text-center pb-8">
          <motion.h2
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="text-3xl sm:text-4xl md:text-5xl font-black text-pink-600 mb-3"
          >
            Happy Birthday, Amrita Gupta! 💖
          </motion.h2>
          <p className="text-slate-600 text-base sm:text-lg mb-5">
            January 1 · Wishing you endless happiness and success!
          </p>
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={triggerBurst}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white font-bold text-sm shadow-lg shadow-pink-500/30"
          >
            Send Birthday Love 💖
          </motion.button>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#2c3e50] text-white p-8 text-center relative z-10">
        <p className="font-medium">Enjoy your day to the fullest.</p>
        <p className="text-sm opacity-70 mt-2">Hope you liked it...</p>
      </footer>
    </motion.div>
  );
};

export default AmritaBirthday;
