from flask import Blueprint, jsonify

from ..content_data import CHANNELS, CHECKLIST_COMMON, CHECKLIST_SPECIFIC
from ..content_service import split_body
from ..extensions import db
from ..models import ContentCard
from ..security import current_user, error
from ..validation import DISPUTE_TYPES

bp = Blueprint("info", __name__, url_prefix="/api/v1")


@bp.get("/rights")
def rights():
    cards = (
        db.session.execute(
            db.select(ContentCard).filter_by(status="published").order_by(ContentCard.id)
        )
        .scalars()
        .all()
    )
    items = []
    for c in cards:
        text, example = split_body(c.body)
        items.append(
            {
                "id": c.slug,
                "title": c.title,
                "text": text,
                "example": example,
                "reviewed": c.reviewed_on.isoformat() if c.reviewed_on else None,
            }
        )
    dates = [c.reviewed_on for c in cards if c.reviewed_on]
    return jsonify(reviewed=min(dates).isoformat() if dates else None, items=items)


@bp.get("/checklists/<dispute_type>")
def checklist(dispute_type):
    if dispute_type not in DISPUTE_TYPES:
        return error("Unknown type of problem", 404)
    specific = CHECKLIST_SPECIFIC[dispute_type]
    total = len(CHECKLIST_COMMON) + len(specific)

    # Guests only learn how many items there are
    if current_user() is None:
        return jsonify(gated=True, total=total)
    return jsonify(gated=False, total=total, common=CHECKLIST_COMMON, specific=specific)


@bp.get("/channels/<dispute_type>")
def channels(dispute_type):
    if dispute_type not in DISPUTE_TYPES:
        return error("Unknown type of problem", 404)
    items = [{**c, "recommended": i == 0} for i, c in enumerate(CHANNELS)]
    return jsonify(disputeType=dispute_type, items=items)