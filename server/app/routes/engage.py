from flask import Blueprint, jsonify, request

from ..analytics import CLIENT_EVENTS, track
from ..extensions import db, limiter
from ..models import Feedback
from ..security import current_user, error
from ..validation import text_field

bp = Blueprint("engage", __name__, url_prefix="/api/v1")


@bp.post("/feedback")
@limiter.limit("5 per hour")
def send_feedback():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)
    errors = {}
    message = text_field(payload, "message", 1000, errors, required=True, min_len=5)
    page = text_field(payload, "page", 100, errors)
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    user = current_user()
    db.session.add(Feedback(user_id=user.id if user else None, page=page, message=message))
    db.session.commit()
    return jsonify(ok=True), 201


@bp.post("/events")
@limiter.limit("120 per hour")
def event():
    payload = request.get_json(silent=True)
    name = payload.get("name") if isinstance(payload, dict) else None
    if name not in CLIENT_EVENTS:
        return error("Unknown event", 422)
    track(name)
    return "", 204