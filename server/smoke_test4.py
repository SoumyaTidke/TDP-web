import sys

from cryptography.fernet import Fernet

from app import create_app
from app.extensions import db
from app.models import AuditLog

KEY = Fernet.generate_key().decode()
BASE = "/api/v1"
results = []


def check(name, condition):
    results.append(bool(condition))
    print(("PASS  " if condition else "FAIL  ") + name)


def make(**extra):
    cfg = {
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "DRAFT_KEY": KEY,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SESSION_COOKIE_SECURE": False,
        "RATELIMIT_ENABLED": False,
    }
    cfg.update(extra)
    return create_app(cfg)


class Api:
    def __init__(self, app):
        self.c = app.test_client()
        self.csrf = None

    def _grab(self, r):
        data = r.get_json(silent=True)
        if isinstance(data, dict) and data.get("csrf"):
            self.csrf = data["csrf"]
        return r

    def get(self, path):
        return self._grab(self.c.get(BASE + path))

    def send(self, method, path, body=None, csrf=True):
        headers = {"X-CSRF-Token": self.csrf} if (csrf and self.csrf) else {}
        return self._grab(getattr(self.c, method)(BASE + path, json=body, headers=headers))


# ---------- Placeholder secret ----------
try:
    make(SECRET_KEY="change-me")
    refused = False
except RuntimeError:
    refused = True
check("the server refuses to start with SECRET_KEY=change-me", refused)

app = make()
a = Api(app)

# ---------- Headers and cookies ----------
r = a.get("/me")
check("API sends nosniff", r.headers.get("X-Content-Type-Options") == "nosniff")
check("API cannot be framed", r.headers.get("X-Frame-Options") == "DENY")
check("API sends a locked-down CSP", "default-src 'none'" in (r.headers.get("Content-Security-Policy") or ""))
check("API responses are not cached", r.headers.get("Cache-Control") == "no-store")
check("Permissions-Policy is set", "camera=()" in (r.headers.get("Permissions-Policy") or ""))
check("no HSTS while cookies are not secure", "Strict-Transport-Security" not in r.headers)

cookies = Api(app).c.get(BASE + "/me").headers.getlist("Set-Cookie")
check("session cookie is HttpOnly and SameSite=Lax", any("HttpOnly" in c and "SameSite=Lax" in c for c in cookies))

app.config["SESSION_COOKIE_SECURE"] = True
check("HSTS is sent when cookies are secure", "Strict-Transport-Security" in Api(app).get("/me").headers)
app.config["SESSION_COOKIE_SECURE"] = False

# ---------- CSRF and size limits ----------
guest = Api(app)
guest.get("/me")
check("admin write without CSRF token is refused (403)", guest.send("put", "/admin/content/1", {}, csrf=False).status_code == 403)
check("admin write with token but no sign-in is refused (401)", guest.send("put", "/admin/content/1", {}).status_code == 401)
r = guest.send("post", "/feedback", {"message": "x" * 70000})
check("oversized request body is rejected (413)", r.status_code == 413)

# ---------- Passwords ----------
r = guest.send("post", "/auth/register", {"name": "A", "email": "long@example.com", "password": "x" * 129})
check("a 129-character password is rejected (422)", r.status_code == 422)

# ---------- Audit log of sign-ins ----------
a.send("post", "/auth/register", {"name": "Asha", "email": "asha@example.com", "password": "longenough1"})
a.send("post", "/auth/logout")
a.get("/me")
a.send("post", "/auth/login", {"email": "nobody@example.com", "password": "wrong-pass-123"})
a.send("post", "/auth/login", {"email": "asha@example.com", "password": "longenough1"})

with app.app_context():
    rows = db.session.execute(db.select(AuditLog)).scalars().all()
    actions = [x.action for x in rows]
    check("audit: account created", "account_created" in actions)
    check("audit: logout", "logout" in actions)
    check("audit: failed login", "login_failed" in actions)
    check("audit: successful login", "login_success" in actions)
    text = " ".join(f"{x.action} {x.detail}" for x in rows)
    check(
        "audit rows never contain emails or passwords",
        "nobody@example.com" not in text and "asha@example.com" not in text and "wrong-pass" not in text and "longenough1" not in text,
    )

# ---------- Rate limiting (last: the limiter is shared between apps) ----------
limited = make(RATELIMIT_ENABLED=True)
b = Api(limited)
b.get("/me")
codes = [
    b.send("post", "/auth/login", {"email": "x@example.com", "password": "wrong-pass-123"}).status_code
    for _ in range(12)
]
check("login is rate limited after 10 attempts (429)", 429 in codes and codes[0] == 401)
r = b.send("post", "/auth/login", {"email": "x@example.com", "password": "wrong-pass-123"})
check("the 429 answer is a clear JSON message", r.status_code == 429 and "Too many requests" in r.get_json()["error"])

print()
passed = sum(results)
print(f"{passed} of {len(results)} checks passed")
sys.exit(0 if passed == len(results) else 1)