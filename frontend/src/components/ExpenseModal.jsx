import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

export default function ExpenseModal({
  isOpen,
  onClose,
  onSave,
  editingItem,
  categories,
}) {
  const [title, setTitle] = useState(editingItem?.title || "");
  const [amount, setAmount] = useState(
    editingItem ? String(editingItem.amount) : "",
  );
  const [category, setCategory] = useState(
    editingItem?.category || categories[0] || "Food",
  );
  const [date, setDate] = useState(
    editingItem?.date || new Date().toISOString().split("T")[0],
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSave(
        { title, amount: Number(amount), category, date },
        editingItem?.id,
      );
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#064e3b]/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-4 z-50"
        >
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.88, y: 70 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 60 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#f8e7c9] border-2 border-[#064e3b] w-full max-w-md rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-black">
                {editingItem ? "Edit Expense" : "New Expense"}
              </h2>
              <button
                onClick={onClose}
                aria-label="Close modal"
                className="p-1.5 rounded-full hover:bg-[#064e3b]/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-[#e85d3f]/15 border border-[#e85d3f] text-[#e85d3f] text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Morning Coffee"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/60 border-2 border-[#064e3b]/30 focus:border-[#064e3b] focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                    Amount ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/60 border-2 border-[#064e3b]/30 focus:border-[#064e3b] focus:outline-none font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-3 rounded-xl bg-white/60 border-2 border-[#064e3b]/30 focus:border-[#064e3b] focus:outline-none font-medium text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5 opacity-80">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white/60 border-2 border-[#064e3b]/30 focus:border-[#064e3b] focus:outline-none font-medium"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={submitting}
                type="submit"
                className="w-full py-3.5 mt-2 rounded-xl bg-[#064e3b] text-[#f8e7c9] font-black tracking-wide shadow-lg cursor-pointer disabled:opacity-50"
              >
                {submitting
                  ? "Saving..."
                  : editingItem
                    ? "Save Changes"
                    : "Add Expense"}
              </motion.button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
