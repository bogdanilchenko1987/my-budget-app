const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const expensesApi = {
  async getAll() {
    const res = await fetch(`${BASE_URL}/expenses`);
    if (!res.ok) throw new Error("Failed to load expenses");
    return res.json();
  },

  async getCategories() {
    const res = await fetch(`${BASE_URL}/categories`);
    if (!res.ok) throw new Error("Failed to load categories");
    return res.json();
  },

  async create(payload) {
    const res = await fetch(`${BASE_URL}/expenses`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to create expense");
    return data;
  },

  async update(id, payload) {
    const res = await fetch(`${BASE_URL}/expenses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to update expense");
    return data;
  },

  async remove(id) {
    const res = await fetch(`${BASE_URL}/expenses/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) throw new Error("Failed to delete expense");
    return res.json();
  },

  async loadDemo() {
    const res = await fetch(`${BASE_URL}/demo`, { method: "POST" });
    if (!res.ok) throw new Error("Failed to load demo data");
    return res.json();
  },
};
