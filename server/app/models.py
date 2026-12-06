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

class DisputeType(db.Model):
    __tablename__ = "dispute_types"

    code = db.Column(db.String(20), primary_key=True)
    label = db.Column(db.String(80), nullable=False)


class Platform(db.Model):
    __tablename__ = "platforms"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(60), unique=True, nullable=False)
    active = db.Column(db.Boolean, nullable=False, default=True)


class Draft(db.Model):
    """One saved draft per case. The text is stored ENCRYPTED in ciphertext."""

    __tablename__ = "drafts"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    case_id = db.Column(db.Integer, db.ForeignKey("cases.id"), nullable=False, unique=True)
    ciphertext = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )


class EvidenceItem(db.Model):
    """A checklist item the user has ticked for a case."""

    __tablename__ = "evidence_items"
    __table_args__ = (db.UniqueConstraint("case_id", "item_id", name="uq_evidence_case_item"),)

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    case_id = db.Column(db.Integer, db.ForeignKey("cases.id"), nullable=False, index=True)
    item_id = db.Column(db.String(10), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class ChecklistTemplate(db.Model):
    """dispute_type is NULL for the items everyone gets. Used from Stage 9."""

    __tablename__ = "checklist_templates"
    __table_args__ = (
        db.UniqueConstraint("dispute_type", "item_key", name="uq_template_type_item"),
    )

    id = db.Column(db.Integer, primary_key=True)
    dispute_type = db.Column(db.String(20), nullable=True, index=True)
    item_key = db.Column(db.String(10), nullable=False)
    text = db.Column(db.String(300), nullable=False)
    position = db.Column(db.Integer, nullable=False, default=0)


class ContentCard(db.Model):
    __tablename__ = "content_cards"
    __table_args__ = (
        db.CheckConstraint("status IN ('draft','published')", name="ck_card_status"),
    )

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(60), unique=True, nullable=False)
    title = db.Column(db.String(120), nullable=False)
    body = db.Column(db.Text, nullable=False)
    reviewed_on = db.Column(db.Date, nullable=True)
    status = db.Column(db.String(12), nullable=False, default="draft")
    current_version = db.Column(db.Integer, nullable=False, default=1)


class ContentVersion(db.Model):
    __tablename__ = "content_versions"
    __table_args__ = (db.UniqueConstraint("card_id", "version", name="uq_card_version"),)

    id = db.Column(db.Integer, primary_key=True)
    card_id = db.Column(db.Integer, db.ForeignKey("content_cards.id"), nullable=False, index=True)
    version = db.Column(db.Integer, nullable=False)
    title = db.Column(db.String(120), nullable=False)
    body = db.Column(db.Text, nullable=False)
    created_by = db.Column(db.Integer, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class Feedback(db.Model):
    __tablename__ = "feedback"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True, index=True)
    page = db.Column(db.String(100), nullable=False, default="")
    message = db.Column(db.String(1000), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)


class AnalyticsEvent(db.Model):
    """Anonymous: no user id, no IP address."""

    __tablename__ = "analytics_events"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(40), nullable=False, index=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow, index=True)


class AuditLog(db.Model):
    """user_id has no foreign key on purpose, so the log survives account deletion."""

    __tablename__ = "audit_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=True, index=True)
    action = db.Column(db.String(40), nullable=False, index=True)
    detail = db.Column(db.String(200), nullable=False, default="")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=utcnow)