from argon2.exceptions import InvalidHashError, VerificationError
from flask import Blueprint, g, jsonify, request, session

from ..crypto import decrypt_json
from ..extensions import db, limiter
from ..models import Case, Draft, EvidenceItem, Feedback, Reminder, iso, utcnow
from ..security import audit, error, login_required, new_csrf
from .auth import ph
from .cases import case_dict
from .reminders import reminder_dict

bp = Blueprint("account", __name__, url_prefix="/api/v1")


@bp.get("/me/export")
@login_required
def export_me():
    uid = g.user.id
    cases = db.session.execute(db.select(Case).filter_by(user_id=uid).order_by(Case.id)).scalars().all()
    drafts = {
        d.case_id: d
        for d in db.session.execute(db.select(Draft).filter_by(user_id=uid)).scalars()
    }
    ticks = {}
    for e in db.session.execute(db.select(EvidenceItem).filter_by(user_id=uid)).scalars():
        ticks.setdefault(e.case_id, []).append(e.item_id)
    reminders = db.session.execute(
        db.select(Reminder).filter_by(user_id=uid).order_by(Reminder.remind_at)
    ).scalars()

    items = []
    for c in cases:
        d = drafts.get(c.id)
        items.append(
            {
                **case_dict(c),
                "draft": decrypt_json(d.ciphertext) if d else None,
                "evidence": sorted(ticks.get(c.id, [])),
            }
        )

    audit("data_exported")
    db.session.commit()
    return jsonify(
        user=g.user.to_dict(),
        cases=items,
        reminders=[reminder_dict(r) for r in reminders],
        exportedAt=iso(utcnow()),
    )


@bp.delete("/me")
@limiter.limit("5 per hour")
@login_required
def delete_me():
    payload = request.get_json(silent=True)
    password = payload.get("password") if isinstance(payload, dict) else None
    if not isinstance(password, str) or not password:
        return error("Enter your password to confirm", 422, fields={"password": "Required"})
    try:
        ph.verify(g.user.password_hash, password)
    except (VerificationError, InvalidHashError):
        return error("Password is incorrect", 403)

    uid = g.user.id
    for model in (EvidenceItem, Draft, Reminder, Case):
        db.session.execute(db.delete(model).where(model.user_id == uid))
    db.session.execute(db.update(Feedback).where(Feedback.user_id == uid).values(user_id=None))
    db.session.delete(g.user)
    audit("account_deleted", user_id=uid)
    db.session.commit()

    session.clear()
    return jsonify(ok=True, csrf=new_csrf())