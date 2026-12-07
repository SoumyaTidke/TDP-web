import os
from datetime import timedelta
from .crypto import init_crypto
from dotenv import load_dotenv
from flask import Flask, jsonify
from flask_cors import CORS
from werkzeug.exceptions import HTTPException

from .extensions import db, limiter

def _db_url():
    url = os.environ.get("DATABASE_URL", "sqlite:///c_justice.db")
    # Render gives postgres://..., SQLAlchemy needs a driver name: postgresql+psycopg2://
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+psycopg2://", 1)
    elif url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg2://", 1)
    return url

def create_app(test_config=None):
    load_dotenv()
    app = Flask(__name__)
    if os.environ.get("BEHIND_PROXY", "false").lower() == "true":
        from werkzeug.middleware.proxy_fix import ProxyFix

        app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
    app.config.update(
        SECRET_KEY=os.environ.get("SECRET_KEY"),
        DRAFT_KEY=os.environ.get("DRAFT_KEY"),
        SQLALCHEMY_DATABASE_URI=_db_url(),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE", "false").lower() == "true",
        PERMANENT_SESSION_LIFETIME=timedelta(days=7),
        MAX_CONTENT_LENGTH=64 * 1024,  # reject requests bigger than 64 KB
    )
    if test_config:
        app.config.update(test_config)

    if app.config.get("SECRET_KEY") in (None, "", "change-me"):
        raise RuntimeError("SECRET_KEY is missing or still 'change-me'. Set a long random value in .env.")
    if not app.config.get("DRAFT_KEY"):
        raise RuntimeError("DRAFT_KEY is missing. See .env.example.")
    init_crypto(app)

    # Only the website's address may call the API from a browser
    origins = [
        o.strip()
        for o in os.environ.get("CORS_ORIGINS", "http://localhost:5173").split(",")
        if o.strip()
    ]
    CORS(
        app,
        resources={r"/api/*": {"origins": origins}},
        supports_credentials=True,
        allow_headers=["Content-Type", "X-CSRF-Token"],
    )

    db.init_app(app)
    limiter.init_app(app)

    from . import models  # noqa: F401  (registers the tables)
    from .security import init_security

    init_security(app)

    from .routes import account, admin, auth, cases, drafts, engage, info, reminders, saved

    for module in (auth, drafts, info, cases, reminders, saved, account, admin, engage):
        app.register_blueprint(module.bp)

    @app.errorhandler(HTTPException)
    def http_error(e):
        if e.code == 429:
            message = "Too many requests. Please wait a moment and try again."
        else:
            message = e.name
        return jsonify(error=message), e.code

    with app.app_context():
        db.create_all()
        from .content_service import seed_content

        seed_content()
        from .cli import register_cli

        register_cli(app)

    return app