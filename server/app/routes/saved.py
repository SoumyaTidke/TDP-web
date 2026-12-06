from flask import Blueprint, g, jsonify, request

from ..content_data import CHECKLIST_COMMON, CHECKLIST_SPECIFIC
from ..crypto import decrypt_json, encrypt_json
from ..extensions import db, limiter
from ..models import Case, Draft, EvidenceItem, Reminder, iso
from ..security import audit, error, login_required
from ..validation import validate_draft_input

bp = Blueprint("saved", __name__, url_prefix="/api/v1")


def own_case(case_id):
    stmt = db.select(Case).filter_by(id=case_id, user_id=g.user.id)
    return db.session.execute(stmt).scalar_one_or_none()


def own_draft(case_id):
    return db.session.execute(db.select(Draft).filter_by(case_id=case_id)).scalar_one_or_none()


def valid_item_ids(dispute_type):
    return {i["id"] for i in CHECKLIST_COMMON + CHECKLIST_SPECIFIC[dispute_type]}


@bp.put("/cases/<int:case_id>/draft")
@limiter.limit("60 per hour")
@login_required
def save_draft(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    # Drafts are stored only with the user's consent
    if not g.user.consent:
        return error("Turn on saved drafts in your profile first", 403)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), dict):
        return error("Send the draft data", 422)
    clean, errors = validate_draft_input(payload["data"])
    text = payload.get("draftText")
    if not isinstance(text, str) or not text.strip() or len(text) > 8000:
        errors["draftText"] = "Draft text is required (up to 8000 characters)"
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    token = encrypt_json({"data": clean, "draftText": text})
    draft = own_draft(case.id)
    if draft is None:
        db.session.add(Draft(user_id=g.user.id, case_id=case.id, ciphertext=token))
    else:
        draft.ciphertext = token
    audit("draft_saved", f"case {case.id}")
    db.session.commit()
    return jsonify(saved=True)


@bp.get("/cases/<int:case_id>/draft")
@login_required
def get_draft(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    draft = own_draft(case.id)
    if draft is None:
        return jsonify(draft=None)
    content = decrypt_json(draft.ciphertext)
    if content is None:
        return error("The saved draft could not be read", 500)
    return jsonify(
        draft={
            "data": content["data"],
            "draftText": content["draftText"],
            "updatedAt": iso(draft.updated_at),
        }
    )


@bp.delete("/cases/<int:case_id>/draft")
@login_required
def delete_draft(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    db.session.execute(db.delete(Draft).where(Draft.case_id == case.id))
    audit("draft_deleted", f"case {case.id}")
    db.session.commit()
    return jsonify(ok=True)


@bp.get("/cases/<int:case_id>/evidence")
@login_required
def get_evidence(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    rows = db.session.execute(db.select(EvidenceItem).filter_by(case_id=case.id)).scalars()
    return jsonify(ticked=sorted(r.item_id for r in rows))


@bp.put("/cases/<int:case_id>/evidence")
@limiter.limit("300 per hour")
@login_required
def set_evidence(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    payload = request.get_json(silent=True)
    ticked = payload.get("ticked") if isinstance(payload, dict) else None
    valid = valid_item_ids(case.dispute_type)
    if (
        not isinstance(ticked, list)
        or len(ticked) > 30
        or any(not isinstance(i, str) or i not in valid for i in ticked)
    ):
        return error("Invalid checklist items", 422, fields={"ticked": "Invalid"})

    wanted = set(ticked)
    db.session.execute(db.delete(EvidenceItem).where(EvidenceItem.case_id == case.id))
    for item_id in wanted:
        db.session.add(EvidenceItem(user_id=g.user.id, case_id=case.id, item_id=item_id))
    db.session.commit()
    return jsonify(ticked=sorted(wanted))


@bp.delete("/cases/<int:case_id>")
@login_required
def delete_case(case_id):
    case = own_case(case_id)
    if case is None:
        return error("Case not found", 404)
    cid = case.id
    for model in (Draft, EvidenceItem, Reminder):
        db.session.execute(db.delete(model).where(model.case_id == cid))
    db.session.delete(case)
    audit("case_deleted", f"case {cid}")
    db.session.commit()
    return jsonify(ok=True)