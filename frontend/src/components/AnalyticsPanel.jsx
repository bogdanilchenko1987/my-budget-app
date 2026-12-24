import { motion } from "framer-motion";
import { TrendingUp, PieChart, AlertTriangle } from "lucide-react";
import { formatMoney } from "../utils/formatters";

export default function AnalyticsPanel({ analytics }) {
  if (!analytics || !analytics.summary) return null;

  const { summary, anomalies, next_month_prediction } = analytics;
  const categories = Object.entries(summary.by_category || {}).sort(
    (a, b) => b[1] - a[1],
  );

  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-6 space-y-3"
    >
      {/* Картки ключових показників (NumPy) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-[#064e3b] text-[#f8e7c9] shadow-md">
          <span className="text-[11px] uppercase tracking-wider opacity-75 font-bold block">
            Total Spent
          </span>
          <span className="text-2xl font-black mt-1 block">
            {formatMoney(summary.total)}
          </span>
          <span className="text-xs opacity-80 mt-1 block">
            Avg: {formatMoney(summary.average)}
          </span>
        </div>

        <div className="p-4 rounded-2xl border-2 border-[#064e3b]/25 bg-white/45 backdrop-blur-xs">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider opacity-75 font-bold">
            <TrendingUp className="w-3.5 h-3.5" />
            Next Month Est.
          </div>
          <span className="text-2xl font-black mt-1 block">
            {formatMoney(next_month_prediction)}
          </span>
          <span className="text-xs opacity-75 mt-1 block">
            NumPy trend forecast
          </span>
        </div>
      </div>

      {/* Сповіщення про аномалії, якщо NumPy їх знайшов */}
      {anomalies && anomalies.length > 0 && (
        <div className="p-3.5 rounded-2xl border-2 border-[#e85d3f] bg-[#e85d3f]/10 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 text-[#e85d3f] shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-black text-[#e85d3f] block uppercase tracking-wide">
              High Spending Alert ({anomalies.length})
            </span>
            <span className="opacity-85 font-medium">
              Unusual expense detected: <strong>{anomalies[0].title}</strong> (
              {formatMoney(anomalies[0].amount)})
            </span>
          </div>
        </div>
      )}

      {/* Розподіл витрат по категоріях (Pandas groupby) */}
      {categories.length > 0 && (
        <div className="p-4 rounded-2xl border-2 border-[#064e3b]/20 bg-white/40 backdrop-blur-xs">
          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider mb-3 opacity-80">
            <PieChart className="w-3.5 h-3.5" />
            Spending by Category
          </div>

          <div className="space-y-2.5">
            {categories.map(([cat, amount]) => {
              const percent =
                summary.total > 0
                  ? Math.round((amount / summary.total) * 100)
                  : 0;

              return (
                <div key={cat}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>{cat}</span>
                    <span>
                      {formatMoney(amount)} ({percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#064e3b]/15 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="h-full bg-[#064e3b] rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.section>
  );
}
