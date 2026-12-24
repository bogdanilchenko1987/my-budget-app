from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
from models import Expense, db
from services import ExpenseAnalyzer

app = Flask(__name__)
CORS(app)  # Дозволяємо запити з React-фронтенду

# Налаштування бази даних SQLite (файл budget.db створиться автоматично в папці backend)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///budget.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# Створюємо таблиці в базі даних при старті сервера
with app.app_context():
    db.create_all()


def validate_expense(data: dict) -> tuple[bool, str]:
    # """Перевірка вхідних даних від клієнта перед записом у базу."""
    if not data:
        return False, "No JSON payload provided"

    title = str(data.get("title", "")).strip()
    if not title:
        return False, "Title is required"

    category = str(data.get("category", "")).strip()
    if category not in Expense.ALLOWED_CATEGORIES:
        return False, f"Invalid category. Allowed: {', '.join(Expense.ALLOWED_CATEGORIES)}"

    try:
        amount = float(data.get("amount", 0))
        if amount <= 0:
            return False, "Amount must be greater than 0"
    except (ValueError, TypeError):
        return False, "Amount must be a valid number"

    date_str = str(data.get("date", "")).strip()
    if date_str:
        try:
            datetime.strptime(date_str, "%Y-%m-%d")
        except ValueError:
            return False, "Date must be in YYYY-MM-DD format"

    return True, ""


# --- 1. Список категорій для React ---
@app.route("/api/categories", methods=["GET"])
def get_categories():
    return jsonify({"categories": list(Expense.ALLOWED_CATEGORIES)})


# --- 2. Отримати всі витрати + повний аналітичний звіт ---
@app.route("/api/expenses", methods=["GET"])
def get_expenses():
    expenses = Expense.query.order_by(Expense.date.desc(), Expense.id.desc()).all()
    records = [item.to_dict() for item in expenses]

    # Передаємо дані в наш ООП-сервіс (Pandas + NumPy)
    analyzer = ExpenseAnalyzer(records)
    analytics = analyzer.build_report()

    return jsonify({
        "items": records,
        "analytics": analytics,
    })


# --- 3. Створити нову витрату (CREATE) ---
@app.route("/api/expenses", methods=["POST"])
def create_expense():
    data = request.get_json(silent=True)
    is_valid, error_msg = validate_expense(data)
    if not is_valid:
        return jsonify({"error": error_msg}), 400

    new_expense = Expense(
        title=data["title"].strip(),
        category=data["category"].strip(),
        amount=round(float(data["amount"]), 2),
        date=data.get("date") or datetime.now().strftime("%Y-%m-%d"),
    )

    db.session.add(new_expense)
    db.session.commit()

    return jsonify({"message": "Expense created", "item": new_expense.to_dict()}), 201


# --- 4. Оновити витрату за ID (UPDATE) ---
@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id: int):
    expense = db.session.get(Expense, expense_id)
    if not expense:
        return jsonify({"error": "Expense not found"}), 404

    data = request.get_json(silent=True)
    is_valid, error_msg = validate_expense(data)
    if not is_valid:
        return jsonify({"error": error_msg}), 400

    expense.title = data["title"].strip()
    expense.category = data["category"].strip()
    expense.amount = round(float(data["amount"]), 2)
    if data.get("date"):
        expense.date = data["date"].strip()

    db.session.commit()
    return jsonify({"message": "Expense updated", "item": expense.to_dict()})


# --- 5. Видалити витрату за ID (DELETE) ---
@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id: int):
    expense = db.session.get(Expense, expense_id)
    if not expense:
        return jsonify({"error": "Expense not found"}), 404

    db.session.delete(expense)
    db.session.commit()
    return jsonify({"message": "Expense deleted"})


# --- 6. Завантажити демо-дані (для кнопки 'Try Demo Data') ---
@app.route("/api/demo", methods=["POST"])
def load_demo_data():
    # Очищаємо поточну таблицю перед завантаженням демо-набору
    Expense.query.delete()

    demo_items = [
        Expense(title="Monthly Apartment Rent", category="Housing & Utilities", amount=650.0, date="2026-10-05"),
        Expense(title="Supermarket Groceries", category="Food", amount=145.5, date="2026-10-12"),
        Expense(title="Metro Pass", category="Transport", amount=35.0, date="2026-10-15"),
        Expense(title="Monthly Apartment Rent", category="Housing & Utilities", amount=650.0, date="2026-11-05"),
        Expense(title="Dinner with Friends", category="Entertainment", amount=85.0, date="2026-11-14"),
        Expense(title="Pharmacy & Vitamins", category="Health", amount=60.0, date="2026-11-20"),
        Expense(title="Monthly Apartment Rent", category="Housing & Utilities", amount=650.0, date="2026-12-05"),
        Expense(title="Weekly Groceries", category="Food", amount=160.0, date="2026-12-10"),
        Expense(title="Winter Jacket", category="Shopping", amount=240.0, date="2026-12-15"),
        Expense(title="New Gaming Monitor (Anomaly)", category="Shopping", amount=1450.0, date="2026-12-20"),
    ]

    db.session.add_all(demo_items)
    db.session.commit()

    return jsonify({"message": "Demo data loaded successfully"}), 201


# Глобальний перехоплювач непередбачених помилок сервера
@app.errorhandler(500)
def internal_error(error):
    db.session.rollback()
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)

