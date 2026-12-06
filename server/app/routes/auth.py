from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from flask import Blueprint, jsonify, request, session
from sqlalchemy.exc import IntegrityError
from ..analytics import track

from ..extensions import db, limiter
from ..models import User
from ..security import audit, current_user, error, login_required, new_csrf
from ..validation import EMAIL_RE, text_field

bp = Blueprint("auth", __name__, url_prefix="/api/v1")

ph = PasswordHasher()
# Checked when the email is unknown, so "no such user" and "wrong password" take the same time
DUMMY_HASH = ph.hash("not-a-real-password")


def start_session(user):
    session.clear()  # a fresh session on every login
    session.permanent = True
    session["uid"] = user.id
    return new_csrf()


@bp.get("/me")
def me():
    user = current_user()
    token = session.get("csrf") or new_csrf()
    return jsonify(user=user.to_dict() if user else None, csrf=token)


@bp.patch("/me")
@login_required
def update_me():
    from flask import g

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)
    errors = {}
    if "name" in payload:
        name = text_field(payload, "name", 80, errors, required=True)
        if "name" not in errors:
            g.user.name = name
    if "consent" in payload:
        if not isinstance(payload["consent"], bool):
            errors["consent"] = "Must be true or false"
        else:
            g.user.consent = payload["consent"]
    if errors:
        db.session.rollback()
        return error("Please fix the highlighted fields", 422, fields=errors)
    db.session.commit()
    return jsonify(user=g.user.to_dict())


@bp.post("/auth/register")
@limiter.limit("10 per hour")
def register():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)

    errors = {}
    name = text_field(payload, "name", 80, errors, required=True)
    email = text_field(payload, "email", 254, errors, required=True).lower()
    if email and "email" not in errors and not EMAIL_RE.match(email):
        errors["email"] = "Enter a valid email address"
    password = payload.get("password")
    if not isinstance(password, str) or not (8 <= len(password) <= 128):
        errors["password"] = "Password must be 8 to 128 characters"
    consent = payload.get("consent", False)
    if not isinstance(consent, bool):
        errors["consent"] = "Must be true or false"
    if errors:
        return error("Please fix the highlighted fields", 422, fields=errors)

    user = User(name=name, email=email, password_hash=ph.hash(password), consent=consent)
    db.session.add(user)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return error("An account with this email already exists", 409)
    track("registered")
    token = start_session(user)
    audit("account_created", user_id=user.id)
    db.session.commit()
    return jsonify(user=user.to_dict(), csrf=token), 201


@bp.post("/auth/login")
@limiter.limit("10 per minute")
def login():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return error("Send JSON", 400)
    email = str(payload.get("email", "")).strip().lower()
    password = payload.get("password")
    if not isinstance(password, str):
        password = ""

    user = db.session.execute(db.select(User).filter_by(email=email)).scalar_one_or_none()
    try:
        ph.verify(user.password_hash if user else DUMMY_HASH, password)
        ok = user is not None
    except (VerificationError, InvalidHashError):
        ok = False

    if not ok:
        # No email and no password in the log, only that an attempt failed
        audit("login_failed", "bad email or password", user_id=user.id if user else None)
        db.session.commit()
        return error("Email or password is incorrect", 401)

    token = start_session(user)
    audit("login_success", user_id=user.id)
    db.session.commit()
    return jsonify(user=user.to_dict(), csrf=token)


@bp.post("/auth/logout")
def logout():
    if session.get("uid"):
        audit("logout")
        db.session.commit()
    session.clear()
    return jsonify(ok=True, csrf=new_csrf())