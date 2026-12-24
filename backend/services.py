import numpy as np
import pandas as pd


class ExpenseAnalyzer:
    # """Клас для очищення даних та розрахунку фінансової аналітики."""

    def __init__(self, records: list[dict]):
        self.df = self._prepare_dataframe(records)

    def _prepare_dataframe(self, records: list[dict]) -> pd.DataFrame:
        """1. Pandas: очищення сирих даних та підготовка колонки місяця."""
        if not records:
            return pd.DataFrame(columns=["id", "title", "category", "amount", "date", "month"])

        df = pd.DataFrame(records)
        df["title"] = df["title"].astype(str).str.strip()
        df["category"] = df["category"].astype(str).str.strip()
        df["amount"] = pd.to_numeric(df["amount"], errors="coerce").fillna(0.0)
        df = df[df["amount"] > 0]

        # Перетворюємо дату на формат datetime і дістаємо 'РРРР-ММ' для групування по місяцях
        df["date_dt"] = pd.to_datetime(df["date"], errors="coerce")
        df = df.dropna(subset=["date_dt"])
        df["month"] = df["date_dt"].dt.to_period("M").astype(str)
        return df

    def get_summary(self) -> dict:
        # """2. Базова статистика та групування витрат по категоріях."""
        if self.df.empty:
            return {
                "total": 0.0,
                "average": 0.0,
                "max_expense": 0.0,
                "by_category": {},
            }

        amounts = self.df["amount"].to_numpy()
        by_category = self.df.groupby("category")["amount"].sum().round(2).to_dict()

        return {
            "total": round(float(np.sum(amounts)), 2),
            "average": round(float(np.mean(amounts)), 2),
            "max_expense": round(float(np.max(amounts)), 2),
            "by_category": by_category,
        }

    def get_monthly_pivot(self) -> list[dict]:
        # """3. Pandas: зведена таблиця (місяці x категорії)."""
        if self.df.empty:
            return []

        pivot = pd.pivot_table(
            self.df,
            values="amount",
            index="month",
            columns="category",
            aggfunc="sum",
            fill_value=0.0,
        ).round(2)

        # reset_index() повертає колонку 'month' зі статусу індексу у звичайну колонку
        return pivot.reset_index().to_dict(orient="records")

    def detect_anomalies(self) -> list[dict]:
        # """4а. NumPy: пошук незвично великих витрат (> 2x від середнього чеку)."""
        if len(self.df) < 3:
            return []

        amounts = self.df["amount"].to_numpy()
        threshold = np.mean(amounts) * 2
        anomalies = self.df[self.df["amount"] > threshold]

        return anomalies[["id", "title", "category", "amount", "date"]].to_dict(orient="records")

    def predict_next_month(self) -> float:
        # """4б. NumPy: прогноз витрат на наступний місяць за трендом попередніх місяців."""
        if self.df.empty:
            return 0.0

        monthly_totals = self.df.groupby("month")["amount"].sum().sort_index().to_numpy()

        # Якщо поки є дані лише за 1 місяць — прогнозуємо таку ж суму
        if len(monthly_totals) == 1:
            return round(float(monthly_totals[0]), 2)

        # Будуємо лінію тренду по індексах місяців [0, 1, 2...] і рахуємо наступний крок
        x = np.arange(len(monthly_totals))
        slope, intercept = np.polyfit(x, monthly_totals, 1)
        prediction = slope * len(monthly_totals) + intercept

        return round(float(max(0.0, prediction)), 2)

    def build_report(self) -> dict:
        # """Збирає всю аналітику в один готовий словник для API."""
        return {
            "summary": self.get_summary(),
            "monthly_pivot": self.get_monthly_pivot(),
            "anomalies": self.detect_anomalies(),
            "next_month_prediction": self.predict_next_month(),
        }
