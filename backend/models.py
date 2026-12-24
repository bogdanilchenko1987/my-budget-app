from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Expense(db.Model):
    __tablename__ = "expenses"

    # Стандартний набір категорій (кортеж, щоб випадково не змінити в коді)
    ALLOWED_CATEGORIES = (
        "Food",
        "Transport",
        "Housing & Utilities",
        "Entertainment",
        "Health",
        "Shopping",
        "Other",
    )

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    date = db.Column(
        db.String(10),
        nullable=False,
        default=lambda: datetime.now().strftime("%Y-%m-%d"),
    )

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "title": self.title,
            "amount": self.amount,
            "category": self.category,
            "date": self.date,
        }
