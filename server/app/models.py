from datetime import datetime, timezone

from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


def iso(dt):
    """Datetime -> ISO text (SQLite drops the timezone, so we put UTC back)."""
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.isoformat()


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(254), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="user")
    consent = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "consent": self.consent,
        }


class Case(db.Model):
    __tablename__ = "cases"
    __table_args__ = (
        db.CheckConstraint(
            "status IN ('Draft','Sent','Escalated','Resolved')", name="ck_case_status"
        ),
        db.Index("ix_cases_user_status", "user_id", "status"),
    )

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    dispute_type = db.Column(db.String(20), nullable=False)
    platform = db.Column(db.String(60), nullable=False)
    order_id = db.Column(db.String(60), nullable=False, default="")
    amount = db.Column(db.String(12), nullable=False, default="")
    status = db.Column(db.String(12), nullable=False, default="Draft")
    sent_at = db.Column(db.DateTime(timezone=True), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class Reminder(db.Model):
    __tablename__ = "reminders"
    __table_args__ = (db.Index("ix_reminders_due", "sent", "remind_at"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    case_id = db.Column(db.Integer, db.ForeignKey("cases.id"), nullable=False, index=True)
    remind_at = db.Column(db.DateTime(timezone=True), nullable=False)
    message = db.Column(db.String(200), nullable=False)
    sent = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)