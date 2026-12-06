import sys
from datetime import date, timedelta

from cryptography.fernet import Fernet

from app import create_app
from app.extensions import db
from app.models import User

app = create_app(
    {
        "TESTING": True,
        "SECRET_KEY": "test-secret",
        "DRAFT_KEY": Fernet.generate_key().decode(),
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SESSION_COOKIE_SECURE": False,
        "RATELIMIT_ENABLED": False,
    }
)

BASE = "/api/v1"
results = []


def check(name, condition):
    results.append(bool(condition))
    print(("PASS  " if condition else "FAIL  ") + name)


class Api:
    def __init__(self):
        self.c = app.test_client()
        self.csrf = None

    def _grab(self, r):
        data = r.get_json(silent=True)
        if isinstance(data, dict) and data.get("csrf"):
            self.csrf = data["csrf"]
        return r

    def get(self, path):
        return self._grab(self.c.get(BASE + path))

    def send(self, method, path, body=None):
        headers = {"X-CSRF-Token": self.csrf} if self.csrf else {}
        return self._grab(getattr(self.c, method)(BASE + path, json=body, headers=headers))


def promote(email, role):
    with app.app_context():
        u = db.session.execute(db.select(User).filter_by(email=email)).scalar_one()
        u.role = role
        db.session.commit()


DRAFT = {
    "disputeType": "damaged",
    "platform": "Amazon",
    "orderId": "402-1234567",
    "amount": "1499",
    "purchaseDate": "2020-01-15",
    "name": "Asha",
    "description": "The phone arrived with a cracked screen.",
}
CASE = {k: v for k, v in DRAFT.items() if k != "description"}
ADMIN_PATHS = ["/admin/content", "/admin/feedback", "/admin/users", "/admin/analytics", "/admin/audit", "/admin/overview"]

# ---------- Guest ----------
guest = Api()
guest.get("/me")
check("rights come from the database (6 cards)", len(guest.get("/rights").get_json()["items"]) == 6)
check("guest is refused on every admin route (401)", all(guest.get(p).status_code == 401 for p in ADMIN_PATHS))

r = guest.send("post", "/feedback", {"message": "The quiz is great", "page": "/rights"})
check("guest can send feedback (201)", r.status_code == 201)
check("empty feedback is rejected (422)", guest.send("post", "/feedback", {"message": ""}).status_code == 422)
check("anonymous event is accepted (204)", guest.send("post", "/events", {"name": "wizard_started"}).status_code == 204)
check("unknown event is rejected (422)", guest.send("post", "/events", {"name": "hacked"}).status_code == 422)
check("browser cannot fake a server-side event (422)", guest.send("post", "/events", {"name": "registered"}).status_code == 422)

# ---------- Normal user ----------
u = Api()
u.get("/me")
u.send("post", "/auth/register", {"name": "Asha", "email": "asha@example.com", "password": "longenough1"})
check("normal user is refused on every admin route (403)", all(u.get(p).status_code == 403 for p in ADMIN_PATHS))

# ---------- Reviewer ----------
promote("asha@example.com", "reviewer")
check("reviewer can list content (6)", len(u.get("/admin/content").get_json()["items"]) == 6)
check("reviewer can read feedback", "quiz is great" in u.get("/admin/feedback").get_data(as_text=True))
check("feedback shows no email", "email" not in u.get("/admin/feedback").get_data(as_text=True))
check("reviewer cannot see users (403)", u.get("/admin/users").status_code == 403)
check("reviewer cannot see analytics (403)", u.get("/admin/analytics").status_code == 403)
check("reviewer cannot see the audit log (403)", u.get("/admin/audit").status_code == 403)
check("reviewer overview has no user counts", "users" not in u.get("/admin/overview").get_json())

card = u.get("/admin/content").get_json()["items"][0]
cid = card["id"]
base = {"title": card["title"], "body": card["body"], "status": "published"}
edited = {**base, "title": "Right to safety (updated)"}

r = u.send("put", f"/admin/content/{cid}", {**edited, "reviewedOn": date.today().isoformat()})
check("editing a card creates version 2", r.status_code == 200 and r.get_json()["item"]["version"] == 2)
check("public rights show the new title", any(i["title"] == "Right to safety (updated)" for i in guest.get("/rights").get_json()["items"]))
check("two versions are stored", len(u.get(f"/admin/content/{cid}/versions").get_json()["items"]) == 2)

u.send("put", f"/admin/content/{cid}", {**edited, "status": "draft"})
check("unpublished card disappears from the public site", len(guest.get("/rights").get_json()["items"]) == 5)
u.send("put", f"/admin/content/{cid}", {**edited, "status": "published"})
check("republished card comes back", len(guest.get("/rights").get_json()["items"]) == 6)
check("a status change does not add a version", len(u.get(f"/admin/content/{cid}/versions").get_json()["items"]) == 2)

check("bad status rejected (422)", u.send("put", f"/admin/content/{cid}", {**edited, "status": "weird"}).status_code == 422)
check("too-long title rejected (422)", u.send("put", f"/admin/content/{cid}", {**edited, "title": "x" * 200}).status_code == 422)
check("empty body rejected (422)", u.send("put", f"/admin/content/{cid}", {**edited, "body": ""}).status_code == 422)
future = (date.today() + timedelta(days=5)).isoformat()
check("future review date rejected (422)", u.send("put", f"/admin/content/{cid}", {**edited, "reviewedOn": future}).status_code == 422)
check("unknown card is 404", u.send("put", "/admin/content/9999", edited).status_code == 404)

r = u.send("post", f"/admin/content/{cid}/restore", {"version": 1})
check("restoring version 1 makes version 3", r.status_code == 200 and r.get_json()["item"]["version"] == 3)
check("restored title is the original", r.get_json()["item"]["title"] == "Right to safety")
check("unknown version is 404", u.send("post", f"/admin/content/{cid}/restore", {"version": 99}).status_code == 404)

r = u.send("put", f"/admin/content/{cid}", {**base, "reviewedOn": "2020-01-01"})
check("an old review date flags the card as stale", r.get_json()["item"]["stale"] is True)
r = u.send("put", f"/admin/content/{cid}", {**base, "reviewedOn": date.today().isoformat()})
check("marking it reviewed today clears the flag", r.get_json()["item"]["stale"] is False)

# ---------- Admin ----------
promote("asha@example.com", "admin")
u.send("post", "/drafts", DRAFT)
u.send("post", "/cases", CASE)

r = u.get("/admin/users")
check("admin can list users with emails", r.status_code == 200 and "asha@example.com" in r.get_data(as_text=True))
check("user list never contains password hashes", "argon2" not in r.get_data(as_text=True))
check("admin overview has user counts", "users" in u.get("/admin/overview").get_json())

an = u.get("/admin/analytics").get_json()
ev = {e["name"]: e["count"] for e in an["events"]}
print("ANALYTICS EVENT COUNTS:", ev)
check("analytics counts every kind of event", all(ev[n] >= 1 for n in ("wizard_started", "registered", "draft_created", "case_created")))
check("analytics has 14 days", len(an["days"]) == 14)
check("analytics holds no personal data", "asha" not in str(an) and "email" not in str(an))

audit = u.get("/admin/audit").get_json()["items"]
check("audit log recorded the content edits", any(a["action"] == "content_updated" for a in audit))
check("audit log recorded the restore", any(a["action"] == "content_restored" for a in audit))
check("audit filter works", all(a["action"] == "content_restored" for a in u.get("/admin/audit?action=content_restored").get_json()["items"]))

print()
passed = sum(results)
print(f"{passed} of {len(results)} checks passed")
sys.exit(0 if passed == len(results) else 1)