import sys

from cryptography.fernet import Fernet

from app import create_app
from app.extensions import db
from app.models import AuditLog, Case, Draft, EvidenceItem, User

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
TEXT = "Subject: Test\n\nThe phone arrived with a cracked screen."

a = Api()
a.get("/me")
a.send("post", "/auth/register", {"name": "Asha", "email": "asha@example.com", "password": "longenough1"})
cid = a.send("post", "/cases", CASE).get_json()["case"]["id"]

# ---------- Consent and encrypted drafts ----------
r = a.send("put", f"/cases/{cid}/draft", {"data": DRAFT, "draftText": TEXT})
check("saving a draft WITHOUT consent is refused (403)", r.status_code == 403)

a.send("patch", "/me", {"consent": True})
r = a.send("put", f"/cases/{cid}/draft", {"data": DRAFT, "draftText": TEXT})
check("saving a draft with consent works", r.status_code == 200)

with app.app_context():
    row = db.session.execute(db.select(Draft)).scalar_one()
    check(
        "the stored draft is encrypted (no readable text in the database)",
        "cracked screen" not in row.ciphertext and "Amazon" not in row.ciphertext,
    )

r = a.get(f"/cases/{cid}/draft")
check("saved draft is decrypted for its owner", r.get_json()["draft"]["draftText"] == TEXT)
r = a.send("put", f"/cases/{cid}/draft", {"data": DRAFT, "draftText": ""})
check("empty draft text is rejected (422)", r.status_code == 422)

# ---------- Evidence ----------
r = a.send("put", f"/cases/{cid}/evidence", {"ticked": ["c1", "d1"]})
check("tick evidence works", r.status_code == 200)
check("ticks are saved", a.get(f"/cases/{cid}/evidence").get_json()["ticked"] == ["c1", "d1"])
r = a.send("put", f"/cases/{cid}/evidence", {"ticked": ["zzz"]})
check("unknown checklist item rejected (422)", r.status_code == 422)

# ---------- Another user ----------
b = Api()
b.get("/me")
b.send("post", "/auth/register", {"name": "Ravi", "email": "ravi@example.com", "password": "anotherpass1"})
check("user2 cannot read user1's draft (404)", b.get(f"/cases/{cid}/draft").status_code == 404)
check("user2 cannot read user1's evidence (404)", b.get(f"/cases/{cid}/evidence").status_code == 404)
check("user2 cannot delete user1's case (404)", b.send("delete", f"/cases/{cid}").status_code == 404)
check("user2 cannot export user1's data", b.get("/me/export").get_json()["cases"] == [])

# ---------- Export ----------
data = a.get("/me/export").get_json()
check("export has the case and its decrypted draft", data["cases"][0]["draft"]["draftText"] == TEXT)
check("export has the evidence ticks", data["cases"][0]["evidence"] == ["c1", "d1"])
check("export never contains the password hash", "password" not in str(data))

# ---------- Delete draft and case ----------
a.send("delete", f"/cases/{cid}/draft")
check("deleting a draft works", a.get(f"/cases/{cid}/draft").get_json()["draft"] is None)

cid2 = a.send("post", "/cases", CASE).get_json()["case"]["id"]
a.send("put", f"/cases/{cid2}/draft", {"data": DRAFT, "draftText": TEXT})
r = a.send("delete", f"/cases/{cid2}")
check("deleting a case works", r.status_code == 200 and a.get(f"/cases/{cid2}").status_code == 404)
with app.app_context():
    left = db.session.execute(db.select(Draft).filter_by(case_id=cid2)).scalar_one_or_none()
    check("deleting a case also removes its draft", left is None)

# ---------- Delete account ----------
check("delete account without password (422)", a.send("delete", "/me", {}).status_code == 422)
check("delete account with wrong password (403)", a.send("delete", "/me", {"password": "nope"}).status_code == 403)
r = a.send("delete", "/me", {"password": "longenough1"})
check("delete account with the right password works", r.status_code == 200)
check("after deleting, /me shows no user", a.get("/me").get_json()["user"] is None)
with app.app_context():
    gone = (
        db.session.execute(db.select(User).filter_by(email="asha@example.com")).scalar_one_or_none() is None
        and db.session.execute(db.select(Case).filter_by(user_id=1)).first() is None
        and db.session.execute(db.select(Draft).filter_by(user_id=1)).first() is None
        and db.session.execute(db.select(EvidenceItem).filter_by(user_id=1)).first() is None
    )
    check("user, cases, drafts and ticks are all gone", gone)
    logged = db.session.execute(db.select(AuditLog).filter_by(action="account_deleted")).first()
    check("the audit log kept a record of the deletion", logged is not None)

print()
passed = sum(results)
print(f"{passed} of {len(results)} checks passed")
sys.exit(0 if passed == len(results) else 1)