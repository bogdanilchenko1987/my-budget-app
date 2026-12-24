from services import ExpenseAnalyzer


def test_empty_data():
    # """Перевіряємо, що порожній список не ламає аналітику і повертає нулі."""
    analyzer = ExpenseAnalyzer([])
    report = analyzer.build_report()

    assert report["summary"]["total"] == 0.0
    assert report["summary"]["average"] == 0.0
    assert report["anomalies"] == []
    assert report["next_month_prediction"] == 0.0


def test_summary_and_cleaning():
    # """Перевіряємо підрахунок суми, групування по категоріях та чистку пробілів."""
    sample_data = [
        {"id": 1, "title": "  Coffee ", "category": "Food", "amount": 5.0, "date": "2026-11-10"},
        {"id": 2, "title": "Lunch", "category": "Food", "amount": 15.0, "date": "2026-11-12"},
        {"id": 3, "title": "Taxi", "category": "Transport", "amount": 20.0, "date": "2026-11-15"},
    ]
    analyzer = ExpenseAnalyzer(sample_data)
    summary = analyzer.get_summary()

    assert summary["total"] == 40.0
    assert summary["max_expense"] == 20.0
    assert summary["by_category"] == {"Food": 20.0, "Transport": 20.0}


def test_anomaly_detection():
    # """Перевіряємо пошук аномально великої витрати (> 2x від середнього чеку)."""
    sample_data = [
        {"id": 1, "title": "Bread", "category": "Food", "amount": 10.0, "date": "2026-11-01"},
        {"id": 2, "title": "Milk", "category": "Food", "amount": 10.0, "date": "2026-11-02"},
        {"id": 3, "title": "Bus", "category": "Transport", "amount": 10.0, "date": "2026-11-03"},
        {"id": 4, "title": "New Laptop", "category": "Shopping", "amount": 1000.0, "date": "2026-11-04"},
    ]
    analyzer = ExpenseAnalyzer(sample_data)
    anomalies = analyzer.detect_anomalies()

    assert len(anomalies) == 1
    assert anomalies[0]["title"] == "New Laptop"


def test_next_month_prediction():
    # """Перевіряємо лінійний прогноз росту витрат по місяцях (100 -> 200 -> 300)."""
    sample_data = [
        {"id": 1, "title": "Rent", "category": "Housing & Utilities", "amount": 100.0, "date": "2026-10-05"},
        {"id": 2, "title": "Rent", "category": "Housing & Utilities", "amount": 200.0, "date": "2026-11-05"},
    ]
    analyzer = ExpenseAnalyzer(sample_data)
    prediction = analyzer.predict_next_month()

    assert prediction == 300.0
