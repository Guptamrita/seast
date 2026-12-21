import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Cake, Sparkles, Heart, Lock, ArrowLeft } from "lucide-react";
import { useSiteAuth } from "@/hooks/useSiteAuth";

const AmritaBirthday = () => {
  const { lock } = useSiteAuth();

  return (
    <div className="min-h-screen bg-[#030d1e] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle decorative background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 max-w-lg w-full rounded-3xl bg-white/5 border border-white/15 backdrop-blur-xl p-8 text-center shadow-2xl space-y-6"
      >
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center shadow-lg">
          <Cake className="w-8 h-8 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold border border-amber-400/30">
            <Sparkles className="w-3.5 h-3.5" /> Special Celebration
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Happy Birthday, Amrita! 🎉
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Wishing you a wonderful year ahead filled with happiness, good health, and continued success in 5th Level (Manav Sewa) and everything you do.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center justify-center gap-2">
          <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
          <span>Made with warm wishes for Amrita Gupta</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>
          <button
            onClick={() => lock()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-xs font-semibold text-amber-300 transition"
          >
            <Lock className="w-4 h-4" /> Lock Page
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AmritaBirthday;
