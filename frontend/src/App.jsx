import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import { expensesApi } from "./api/expensesApi";
import EmptyState from "./components/EmptyState";
import AnalyticsPanel from "./components/AnalyticsPanel";
import ExpenseItem from "./components/ExpenseItem";
import ExpenseModal from "./components/ExpenseModal";

export default function App() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Залишаємо для оновлення списку після створення, редагування чи видалення
  const fetchData = async () => {
    try {
      const [expData, catData] = await Promise.all([
        expensesApi.getAll(),
        expensesApi.getCategories(),
      ]);
      setItems(expData.items || []);
      setAnalytics(expData.analytics || null);
      setCategories(catData.categories || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Початкове завантаження при відкритті сторінки (без скарг лінтера React 19)
  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      try {
        const [expData, catData] = await Promise.all([
          expensesApi.getAll(),
          expensesApi.getCategories(),
        ]);
        if (isMounted) {
          setItems(expData.items || []);
          setAnalytics(expData.analytics || null);
          setCategories(catData.categories || []);
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadInitialData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSaveExpense = async (payload, editId) => {
    if (editId) {
      await expensesApi.update(editId, payload);
    } else {
      await expensesApi.create(payload);
    }
    await fetchData();
  };

  const handleDeleteExpense = async (id) => {
    await expensesApi.remove(id);
    await fetchData();
  };

  const handleLoadDemo = async () => {
    setLoading(true);
    await expensesApi.loadDemo();
    await fetchData();
  };

  // Множина ID аномальних витрат для швидкої підсвітки карток
  const anomalyIds = new Set(
    (analytics?.anomalies || []).map((item) => item.id),
  );

  return (
    <div className="min-h-screen bg-[#f8e7c9] text-[#064e3b] font-sans selection:bg-[#064e3b] selection:text-[#f8e7c9] overflow-x-hidden">
      <div className="max-w-md mx-auto min-h-screen flex flex-col px-5 py-8">
        <AnimatePresence mode="wait">
          {!loading && items.length === 0 ? (
            <EmptyState
              onOpenCreate={handleOpenCreate}
              onLoadDemo={handleLoadDemo}
            />
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="flex-1 flex flex-col"
            >
              {/* Шапка дашборду */}
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-black tracking-tight">
                    MyBudget
                  </h1>
                  <p className="text-xs font-semibold opacity-70">
                    {items.length} {items.length === 1 ? "expense" : "expenses"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleLoadDemo}
                    title="Reset & Load Demo Data"
                    className="p-2.5 rounded-full border border-[#064e3b]/30 hover:bg-[#064e3b]/10 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                  </button>

                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={handleOpenCreate}
                    aria-label="Add expense"
                    className="w-11 h-11 rounded-full bg-[#064e3b] text-[#f8e7c9] flex items-center justify-center shadow-lg cursor-pointer"
                  >
                    <Plus className="w-6 h-6 stroke-[2.5]" />
                  </motion.button>
                </div>
              </header>

              {/* Аналітика Pandas + NumPy */}
              <AnalyticsPanel analytics={analytics} />

              {/* Історія витрат */}
              <h2 className="text-xs font-black uppercase tracking-wider mb-3 opacity-80">
                Recent Transactions
              </h2>
              <div className="space-y-3 flex-1 pb-6">
                <AnimatePresence>
                  {items.map((item) => (
                    <ExpenseItem
                      key={item.id}
                      item={item}
                      isAnomaly={anomalyIds.has(item.id)}
                      onEdit={handleOpenEdit}
                      onDelete={handleDeleteExpense}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Модальне вікно створення / редагування */}
        <ExpenseModal
          key={isModalOpen ? editingItem?.id || "create" : "closed"}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveExpense}
          editingItem={editingItem}
          categories={categories}
        />
      </div>
    </div>
  );
}
