from flask import Blueprint, g, jsonify, request

from ..extensions import db, limiter
from ..models import Case, iso, utcnow
from ..security import error, login_required
from ..validation import STATUSES, validate_case_input
from ..analytics import track

bp = Blueprint("cases", __name__, url_prefix="/api/v1")


def case_dict(c):
    return {
        "id": c.id,
        "code": f"C-{c.id:03d}",
        "disputeType": c.dispute_type,
        "platform": c.platform,
        "orderId": c.order_id,
        "amount": c.amount,
        "status": c.status,
        "sentAt": iso(c.sent_at),
        "createdAt": iso(c.created_at),
    }


def own_case(case_id):
    # Always filtered by the signed-in user: nobody can open someone else's case
    stmt = db.select(Case).filter_by(id=case_id, user_id=g.user.id)
    return db.session.execute(stmt).scalar_one_or_none()


@bp.post("/cases")
@limiter.limit("60 per hour")
@login_required
def create_case():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)
    clean, errors = validate_case_input(payload)
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    case = Case(
        user_id=g.user.id,
        dispute_type=clean["disputeType"],
        platform=clean["platform"],
        order_id=clean["orderId"],
        amount=clean["amount"],
    )
    db.session.add(case)
    db.session.commit()
    track("case_created")
    return jsonify(case=case_dict(case)), 201


@bp.get("/cases")
@login_required
def list_cases():
    stmt = db.select(Case).filter_by(user_id=g.user.id).order_by(Case.created_at.desc())
    status = request.args.get("status")
    if status:
        if status not in STATUSES:
            return error("Unknown status", 422)
        stmt = stmt.filter_by(status=status)
    cases = db.session.execute(stmt).scalars().all()
    return jsonify(items=[case_dict(c) for c in cases])


@bp.get("/cases/<int:case_id>")
@login_required
def get_case(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    return jsonify(case=case_dict(case))


@bp.patch("/cases/<int:case_id>")
@login_required
def update_case(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)

    status = payload.get("status")
    if not isinstance(status, str) or status not in STATUSES:
        return error("Choose a valid status", 422, fields={"status": "Invalid"})

    # The first time a case is marked Sent, its timeline starts
    if status == "Sent" and case.sent_at is None:
        case.sent_at = utcnow()
    case.status = status
    db.session.commit()
    return jsonify(case=case_dict(case))