import { motion } from "framer-motion";
import { Pencil, Trash2, Calendar, Tag, AlertTriangle } from "lucide-react";
import { formatDateUA, formatMoney } from "../utils/formatters";

export default function ExpenseItem({ item, isAnomaly, onEdit, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, x: -30 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className={`p-4 rounded-2xl border-2 backdrop-blur-xs flex items-center justify-between gap-3 ${
        isAnomaly
          ? "border-[#e85d3f] bg-[#e85d3f]/10"
          : "border-[#064e3b]/20 bg-white/40"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-base truncate">{item.title}</h3>
          {isAnomaly && (
            <span
              title="Unusually high expense detected by NumPy"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#e85d3f] text-white text-[10px] font-bold uppercase tracking-wider shrink-0"
            >
              <AlertTriangle className="w-3 h-3" />
              High
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs opacity-75 mt-1 font-medium">
          <span className="inline-flex items-center gap-1">
            <Tag className="w-3 h-3" />
            {item.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatDateUA(item.date)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <span className="font-black text-lg mr-1">
          {formatMoney(item.amount)}
        </span>
        <button
          onClick={() => onEdit(item)}
          aria-label="Edit expense"
          className="p-2 rounded-xl hover:bg-[#064e3b]/10 transition cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          aria-label="Delete expense"
          className="p-2 rounded-xl text-[#e85d3f] hover:bg-[#e85d3f]/15 transition cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
