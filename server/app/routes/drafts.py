from flask import Blueprint, jsonify, request

from ..draft_builder import build_draft
from ..extensions import limiter
from ..security import current_user, error
from ..validation import validate_draft_input
from ..analytics import track

bp = Blueprint("drafts", __name__, url_prefix="/api/v1")


@bp.post("/drafts")
@limiter.limit("30 per minute")
def create_draft():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)

    clean, errors = validate_draft_input(payload)
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    draft = build_draft(clean)
    track("draft_created")

    # Guests get the preview ONLY. The full text is never sent to them.
    if current_user() is None:
        return jsonify(gated=True, subject=draft["subject"], preview=draft["preview"])

    return jsonify(
        gated=False,
        subject=draft["subject"],
        text=draft["text"],
        problem=draft["problem"],
        relief=draft["relief"],
    )