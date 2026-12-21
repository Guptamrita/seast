import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Cake, Sparkles, Heart, Lock, ArrowLeft, Delete } from "lucide-react";

const BIRTHDAY_PIN = "1221";
const SESSION_KEY = "amrita_birthday_pin_unlocked";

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
    [isUnlocked]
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

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#160714] text-pink-50 flex items-center justify-center p-4 relative overflow-hidden select-none">
        {/* Pink decorative glow */}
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
          <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
            <Heart className="w-8 h-8 text-white fill-white" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-black tracking-tight text-white">
              Enter Birthday PIN
            </h1>
            <p className="text-xs text-pink-200/80">
              4-digit PIN daalein page unlock karne ke liye
            </p>
          </div>

          {/* 4 PIN Heart Indicators */}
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
    <div className="min-h-screen bg-[#160714] text-pink-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Pink decorative background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-pink-600/25 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-rose-500/20 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-lg w-full rounded-3xl bg-pink-950/40 border border-pink-400/25 backdrop-blur-xl p-8 text-center shadow-2xl space-y-6"
      >
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30">
          <Cake className="w-8 h-8 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold border border-pink-400/30">
            <Sparkles className="w-3.5 h-3.5" /> Special Celebration
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Happy Birthday, Amrita! 🎉
          </h1>
          <p className="text-sm text-pink-100/85 leading-relaxed">
            Wishing you a wonderful year ahead filled with happiness, good health, and continued success in 5th Level (Manav Sewa) and everything you do.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-pink-500/10 border border-pink-400/25 text-xs text-pink-200 flex items-center justify-center gap-2">
          <Heart className="w-4 h-4 text-pink-400 fill-pink-500" />
          <span>Made with warm wishes for Amrita Gupta</span>
          <Heart className="w-4 h-4 text-pink-400 fill-pink-500" />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-pink-300/20 text-xs font-semibold text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <button
            onClick={handleLock}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-pink-500/25 hover:bg-pink-500/35 border border-pink-400/40 text-xs font-semibold text-pink-200 transition"
          >
            <Lock className="w-4 h-4" /> Lock Page
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AmritaBirthday;
