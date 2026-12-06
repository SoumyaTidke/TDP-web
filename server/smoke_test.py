import sys

from app import create_app

app = create_app(
    {
        "TESTING": True,
        "SECRET_KEY": "test-secret",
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
    """A browser stand-in: keeps cookies and the CSRF token."""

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

    def send(self, method, path, body=None, csrf=True):
        headers = {"X-CSRF-Token": self.csrf} if (csrf and self.csrf) else {}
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

# ---------- Guest ----------
guest = Api()
r = guest.get("/me")
check("guest /me returns no user and a csrf token", r.get_json()["user"] is None and guest.csrf)

r = guest.send("post", "/drafts", DRAFT, csrf=False)
check("POST without CSRF token is refused (403)", r.status_code == 403)

r = guest.send("post", "/drafts", DRAFT)
body = r.get_data(as_text=True)
check("guest gets a preview, gated=true", r.status_code == 200 and r.get_json()["gated"] is True)
check("guest response does NOT contain the full draft", "Relief requested" not in body and "Yours faithfully" not in body)

r = guest.send("post", "/drafts", {**DRAFT, "description": ""})
check("missing description is rejected (422)", r.status_code == 422 and "description" in r.get_json()["fields"])

r = guest.send("post", "/drafts", {**DRAFT, "amount": "abc"})
check("bad amount is rejected (422)", r.status_code == 422)

check("guest cannot list cases (401)", guest.get("/cases").status_code == 401)
r = guest.get("/checklists/damaged")
check("guest checklist is gated, no items", r.get_json()["gated"] is True and "common" not in r.get_json())
check("rights are public", len(guest.get("/rights").get_json()["items"]) == 6)
check("channels: first one is recommended", guest.get("/channels/refund").get_json()["items"][0]["recommended"])
check("unknown type returns 404", guest.get("/channels/nonsense").status_code == 404)

# ---------- Register and sign in ----------
user1 = Api()
user1.get("/me")
r = user1.send("post", "/auth/register", {"name": "Asha", "email": "asha@example.com", "password": "short", "consent": True})
check("short password rejected (422)", r.status_code == 422)

r = user1.send("post", "/auth/register", {"name": "Asha", "email": "Asha@Example.com", "password": "longenough1", "consent": True})
check("register works (201)", r.status_code == 201 and r.get_json()["user"]["email"] == "asha@example.com")
check("password hash is never returned", "password" not in r.get_data(as_text=True))

r = user1.send("post", "/auth/register", {"name": "Asha", "email": "asha@example.com", "password": "longenough1"})
check("duplicate email rejected (409)", r.status_code == 409)

check("/me shows the signed-in user", user1.get("/me").get_json()["user"]["name"] == "Asha")

r = user1.send("patch", "/me", {"name": "Asha K", "consent": False})
check("profile update works", r.status_code == 200 and r.get_json()["user"]["name"] == "Asha K")

# ---------- Signed-in features ----------
r = user1.send("post", "/drafts", DRAFT)
check("signed-in user gets the FULL draft", r.get_json()["gated"] is False and "Relief requested" in r.get_json()["text"])

r = user1.get("/checklists/damaged")
check("signed-in checklist has items", r.get_json()["gated"] is False and len(r.get_json()["common"]) == 4)

r = user1.send("post", "/cases", CASE)
case_id = r.get_json()["case"]["id"]
check("create case (201), status Draft", r.status_code == 201 and r.get_json()["case"]["status"] == "Draft")

r = user1.send("patch", f"/cases/{case_id}", {"status": "Sent"})
check("mark Sent starts the timeline", r.get_json()["case"]["sentAt"] is not None)
check("invalid status rejected (422)", user1.send("patch", f"/cases/{case_id}", {"status": "Won"}).status_code == 422)
check("list cases", len(user1.get("/cases").get_json()["items"]) == 1)
check("filter by status", len(user1.get("/cases?status=Resolved").get_json()["items"]) == 0)

r = user1.send("post", "/reminders", {"caseId": case_id, "days": 2})
check("create reminder (201)", r.status_code == 201)
check("reminder days out of range rejected", user1.send("post", "/reminders", {"caseId": case_id, "days": 500}).status_code == 422)

# ---------- Another user must not see user1's data ----------
user2 = Api()
user2.get("/me")
user2.send("post", "/auth/register", {"name": "Ravi", "email": "ravi@example.com", "password": "anotherpass1"})
check("user2 cannot open user1's case (404)", user2.get(f"/cases/{case_id}").status_code == 404)
check("user2 cannot change user1's case (404)", user2.send("patch", f"/cases/{case_id}", {"status": "Resolved"}).status_code == 404)
check("user2 cannot add reminders to user1's case (404)", user2.send("post", "/reminders", {"caseId": case_id}).status_code == 404)
check("user2 sees an empty list", user2.get("/cases").get_json()["items"] == [])

# ---------- Logout and login ----------
user1.send("post", "/auth/logout")
check("after logout, cases need sign-in (401)", user1.get("/cases").status_code == 401)

user1.get("/me")
r = user1.send("post", "/auth/login", {"email": "asha@example.com", "password": "wrong-password"})
check("wrong password rejected (401)", r.status_code == 401)
r = user1.send("post", "/auth/login", {"email": "nobody@example.com", "password": "whatever123"})
check("unknown email gives the same 401", r.status_code == 401 and r.get_json()["error"] == "Email or password is incorrect")
r = user1.send("post", "/auth/login", {"email": "asha@example.com", "password": "longenough1"})
check("correct login works", r.status_code == 200)
check("cases are back after login", len(user1.get("/cases").get_json()["items"]) == 1)

print()
passed = sum(results)
print(f"{passed} of {len(results)} checks passed")
sys.exit(0 if passed == len(results) else 1)