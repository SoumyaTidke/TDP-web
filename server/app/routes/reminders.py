from datetime import timedelta

from flask import Blueprint, g, jsonify, request

from ..extensions import db, limiter
from ..models import Case, Reminder, iso, utcnow
from ..security import error, login_required
from ..validation import text_field

bp = Blueprint("reminders", __name__, url_prefix="/api/v1")


def reminder_dict(r):
    return {
        "id": r.id,
        "caseId": r.case_id,
        "remindAt": iso(r.remind_at),
        "message": r.message,
        "sent": r.sent,
    }


@bp.post("/reminders")
@limiter.limit("30 per hour")
@login_required
def create_reminder():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)

    errors = {}
    case_id = payload.get("caseId")
    days = payload.get("days", 2)
    if not isinstance(case_id, int) or isinstance(case_id, bool):
        errors["caseId"] = "Required"
    if not isinstance(days, int) or isinstance(days, bool) or not (1 <= days <= 60):
        errors["days"] = "Choose 1 to 60 days"
    message = text_field(payload, "message", 200, errors) or "Check whether the seller has replied."
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    case = db.session.execute(
        db.select(Case).filter_by(id=case_id, user_id=g.user.id)
    ).scalar_one_or_none()
    if case is None:
        return error("Case not found", 404)

    reminder = Reminder(
        user_id=g.user.id,
        case_id=case.id,
        remind_at=utcnow() + timedelta(days=days),
        message=message,
    )
    db.session.add(reminder)
    db.session.commit()
    return jsonify(reminder=reminder_dict(reminder)), 201


@bp.get("/reminders")
@login_required
def list_reminders():
    stmt = (
        db.select(Reminder).filter_by(user_id=g.user.id).order_by(Reminder.remind_at.asc())
    )
    items = db.session.execute(stmt).scalars().all()
    return jsonify(items=[reminder_dict(r) for r in items])


# Stand-in for email: prints the due reminders and marks them as sent.
# Run:  flask --app run reminders send
@bp.cli.command("send")
def send_due():
    due = (
        db.session.execute(
            db.select(Reminder).filter(Reminder.sent.is_(False), Reminder.remind_at <= utcnow())
        )
        .scalars()
        .all()
    )
    for r in due:
        print(f"[REMINDER] user {r.user_id}, case C-{r.case_id:03d}: {r.message}")
        r.sent = True
    db.session.commit()
    print(f"{len(due)} reminder(s) processed. Real email sending comes later.")