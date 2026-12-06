import hmac
import secrets
from functools import wraps

from flask import current_app, g, jsonify, request, session

from .extensions import db
from .models import AuditLog, User

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


def error(message, status=400, **extra):
    body = {"error": message}
    body.update(extra)
    return jsonify(body), status


def new_csrf():
    session["csrf"] = secrets.token_urlsafe(32)
    return session["csrf"]


def current_user():
    uid = session.get("uid")
    if not uid:
        return None
    return db.session.get(User, uid)


def login_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        user = current_user()
        if user is None:
            return error("Sign in required", 401)
        g.user = user
        return fn(*args, **kwargs)

    return wrapper


def role_required(*roles):
    """Used in Stage 9 for admin endpoints. Put it under @login_required."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if g.user.role not in roles:
                return error("You do not have access to this", 403)
            return fn(*args, **kwargs)

        return wrapper

    return decorator


def init_security(app):
    @app.before_request
    def csrf_check():
        # Every request that changes data must send the token from GET /me
        if not request.path.startswith("/api/") or request.method in SAFE_METHODS:
            return None
        sent = request.headers.get("X-CSRF-Token", "").encode()
        expected = session.get("csrf", "").encode()
        if not expected or not hmac.compare_digest(sent, expected):
            return error("Missing or invalid CSRF token", 403)
        return None

    @app.after_request
    def security_headers(resp):
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["X-Frame-Options"] = "DENY"
        resp.headers["Referrer-Policy"] = "no-referrer"
        resp.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if request.path.startswith("/api/"):
            resp.headers["Cache-Control"] = "no-store"
            # The API only returns JSON, so nothing may be loaded or framed from it
            resp.headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'"
        if current_app.config.get("SESSION_COOKIE_SECURE"):
            resp.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return resp

def audit(action, detail="", user_id=None):
    """Adds an audit row (the caller commits). Never put passwords or draft text in detail."""
    uid = user_id if user_id is not None else session.get("uid")
    db.session.add(AuditLog(user_id=uid, action=action, detail=detail[:200]))