from datetime import date, timedelta

from flask import Blueprint, g, jsonify, request
from sqlalchemy import func

from ..analytics import EVENT_NAMES
from ..content_service import is_stale
from ..extensions import db, limiter
from ..models import (
    AnalyticsEvent,
    AuditLog,
    Case,
    ContentCard,
    ContentVersion,
    Feedback,
    User,
    iso,
    utcnow,
)
from ..security import audit, error, login_required, role_required
from ..validation import STATUSES, text_field

bp = Blueprint("admin", __name__, url_prefix="/api/v1/admin")

STAFF = ("admin", "reviewer")  # content and feedback
DAYS = 14


def card_dict(c):
    return {
        "id": c.id,
        "slug": c.slug,
        "title": c.title,
        "body": c.body,
        "reviewedOn": c.reviewed_on.isoformat() if c.reviewed_on else None,
        "status": c.status,
        "version": c.current_version,
        "stale": is_stale(c),
    }


@bp.get("/overview")
@login_required
@role_required(*STAFF)
def overview():
    cards = db.session.execute(db.select(ContentCard)).scalars().all()
    data = {
        "cards": len(cards),
        "staleCards": sum(1 for c in cards if is_stale(c)),
        "feedback": db.session.scalar(db.select(func.count(Feedback.id))),
    }
    if g.user.role == "admin":
        data["users"] = db.session.scalar(db.select(func.count(User.id)))
        data["cases"] = db.session.scalar(db.select(func.count(Case.id)))
    return jsonify(data)


# ---------------- Content ----------------
@bp.get("/content")
@login_required
@role_required(*STAFF)
def list_content():
    cards = db.session.execute(db.select(ContentCard).order_by(ContentCard.id)).scalars().all()
    return jsonify(items=[card_dict(c) for c in cards])


@bp.get("/content/<int:card_id>/versions")
@login_required
@role_required(*STAFF)
def list_versions(card_id):
    card = db.session.get(ContentCard, card_id)
    if card is None:
        return error("Card not found", 404)
    rows = (
        db.session.execute(
            db.select(ContentVersion).filter_by(card_id=card.id).order_by(ContentVersion.version.desc())
        )
        .scalars()
        .all()
    )
    return jsonify(
        items=[
            {
                "version": v.version,
                "title": v.title,
                "body": v.body,
                "createdAt": iso(v.created_at),
                "createdBy": v.created_by,
            }
            for v in rows
        ]
    )


@bp.put("/content/<int:card_id>")
@limiter.limit("60 per hour")
@login_required
@role_required(*STAFF)
def update_content(card_id):
    card = db.session.get(ContentCard, card_id)
    if card is None:
        return error("Card not found", 404)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)

    errors = {}
    title = text_field(payload, "title", 120, errors, required=True)
    body = text_field(payload, "body", 4000, errors, required=True)

    status = payload.get("status", card.status)
    if not isinstance(status, str) or status not in ("draft", "published"):
        errors["status"] = "Must be draft or published"

    reviewed = card.reviewed_on
    if "reviewedOn" in payload:
        raw = payload["reviewedOn"]
        try:
            d = date.fromisoformat(raw) if isinstance(raw, str) else None
        except ValueError:
            d = None
        if d is None or d > date.today():
            errors["reviewedOn"] = "Use a date (YYYY-MM-DD) that is not in the future"
        else:
            reviewed = d
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    # A new version is saved only when the wording changed
    if title != card.title or body != card.body:
        card.current_version += 1
        db.session.add(
            ContentVersion(
                card_id=card.id,
                version=card.current_version,
                title=title,
                body=body,
                created_by=g.user.id,
            )
        )
        card.title = title
        card.body = body
    card.status = status
    card.reviewed_on = reviewed
    audit("content_updated", f"{card.slug} v{card.current_version} {status}")
    db.session.commit()
    return jsonify(item=card_dict(card))


@bp.post("/content/<int:card_id>/restore")
@limiter.limit("60 per hour")
@login_required
@role_required(*STAFF)
def restore_content(card_id):
    card = db.session.get(ContentCard, card_id)
    if card is None:
        return error("Card not found", 404)
    payload = request.get_json(silent=True)
    number = payload.get("version") if isinstance(payload, dict) else None
    if not isinstance(number, int) or isinstance(number, bool):
        return error("Choose a version", 422)
    old = db.session.execute(
        db.select(ContentVersion).filter_by(card_id=card.id, version=number)
    ).scalar_one_or_none()
    if old is None:
        return error("Version not found", 404)

    # Restoring adds a NEW version, so history is never rewritten
    card.current_version += 1
    db.session.add(
        ContentVersion(
            card_id=card.id,
            version=card.current_version,
            title=old.title,
            body=old.body,
            created_by=g.user.id,
        )
    )
    card.title = old.title
    card.body = old.body
    audit("content_restored", f"{card.slug} restored v{number} as v{card.current_version}")
    db.session.commit()
    return jsonify(item=card_dict(card))


# ---------------- Feedback ----------------
@bp.get("/feedback")
@login_required
@role_required(*STAFF)
def list_feedback():
    rows = (
        db.session.execute(db.select(Feedback).order_by(Feedback.id.desc()).limit(200))
        .scalars()
        .all()
    )
    return jsonify(
        items=[
            {
                "id": f.id,
                "page": f.page,
                "message": f.message,
                "createdAt": iso(f.created_at),
                "signedIn": f.user_id is not None,  # no email or name is shown
            }
            for f in rows
        ]
    )


# ---------------- Admin only ----------------
@bp.get("/users")
@login_required
@role_required("admin")
def list_users():
    counts = dict(
        db.session.execute(
            db.select(Case.user_id, func.count(Case.id)).group_by(Case.user_id)
        ).all()
    )
    users = db.session.execute(db.select(User).order_by(User.id.desc()).limit(500)).scalars().all()
    return jsonify(
        items=[
            {
                "id": u.id,
                "name": u.name,
                "email": u.email,
                "role": u.role,
                "consent": u.consent,
                "createdAt": iso(u.created_at),
                "cases": counts.get(u.id, 0),
            }
            for u in users
        ]
    )


@bp.get("/analytics")
@login_required
@role_required("admin")
def analytics():
    totals = dict(
        db.session.execute(
            db.select(AnalyticsEvent.name, func.count(AnalyticsEvent.id)).group_by(AnalyticsEvent.name)
        ).all()
    )
    day = func.date(AnalyticsEvent.created_at)
    since = utcnow() - timedelta(days=DAYS)
    rows = db.session.execute(
        db.select(day, func.count(AnalyticsEvent.id))
        .where(AnalyticsEvent.created_at >= since)
        .group_by(day)
    ).all()
    per_day = {str(d): n for d, n in rows}
    today = utcnow().date()
    days = []
    for i in range(DAYS - 1, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        days.append({"date": d, "count": per_day.get(d, 0)})

    by_status = dict(
        db.session.execute(db.select(Case.status, func.count(Case.id)).group_by(Case.status)).all()
    )
    return jsonify(
        events=[{"name": n, "count": totals.get(n, 0)} for n in EVENT_NAMES],
        days=days,
        cases={s: by_status.get(s, 0) for s in STATUSES},
    )


@bp.get("/audit")
@login_required
@role_required("admin")
def audit_log():
    stmt = db.select(AuditLog).order_by(AuditLog.id.desc()).limit(200)
    action = request.args.get("action", "")[:40]
    if action:
        stmt = stmt.filter_by(action=action)
    rows = db.session.execute(stmt).scalars().all()
    return jsonify(
        items=[
            {
                "id": a.id,
                "userId": a.user_id,
                "action": a.action,
                "detail": a.detail,
                "createdAt": iso(a.created_at),
            }
            for a in rows
        ]
    )