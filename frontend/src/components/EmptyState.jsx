import { motion } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";

export default function EmptyState({ onOpenCreate, onLoadDemo }) {
  return (
    <motion.div
      key="empty-state"
      initial={{ opacity: 0, scale: 0.8, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: -20 }}
      transition={{ type: "spring", stiffness: 120, damping: 16 }}
      className="flex-1 flex flex-col items-center justify-center text-center"
    >
      <span className="text-xs uppercase tracking-[0.25em] font-semibold opacity-70 mb-2">
        Personal Finance Tracker
      </span>

      <h1 className="text-5xl font-black tracking-tight mb-10">MyBudget</h1>

      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.92 }}
        onClick={onOpenCreate}
        aria-label="Add expense"
        className="group w-24 h-24 rounded-full bg-[#064e3b] text-[#f8e7c9] flex items-center justify-center shadow-xl cursor-pointer"
      >
        <Plus className="w-12 h-12 stroke-[2.5] group-hover:rotate-90 transition-transform duration-300" />
      </motion.button>

      <p className="mt-5 text-sm font-medium opacity-80">
        Tap to add your first expense
      </p>

      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={onLoadDemo}
        className="mt-12 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#064e3b]/30 text-xs font-semibold hover:bg-[#064e3b]/10 transition cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        Try with Demo Data
      </motion.button>
    </motion.div>
  );
}
