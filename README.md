# C-Justice

A guided web app that helps Indian consumers, mainly college students, prepare complaints about e-commerce problems (damaged or defective product, not delivered, refund denied or delayed, wrong item, misleading listing).

It teaches consumer rights, builds an editable complaint draft by fixed rules, lists evidence to collect, and shows where to complain (seller, National Consumer Helpline 1915, e-Jagriti).

**It does not file complaints, give legal advice, or promise any outcome.** A disclaimer is shown on every page.

## Features
- Six-step wizard: Issue, Details, Review, Draft, Checklist, File
- Rule-based draft builder (not AI), built on the server
- Guests see a draft preview only. The full draft and checklist are sent only to signed-in users, enforced on the server
- "File it" pack: one copy box per portal field with character counters
- Cases, evidence ticks, deadline badges and reminders
- Saved drafts are encrypted and stored only with consent. Data export and account deletion
- Know Your Rights with a quiz. English and Hindi (navigation, wizard labels, rights)
- Admin panel: content editor with versions, feedback inbox, users, audit log, anonymous analytics
- Light and dark mode, mobile-first layout, keyboard and screen-reader support

## Tech stack
- Frontend: React, Vite, Tailwind CSS, React Router, React Hook Form + Zod, react-i18next
- Backend: Python, Flask, SQLAlchemy, Flask-Limiter, Argon2, Fernet encryption
- Database: SQLite for development, PostgreSQL planned for production
- Tests: Python smoke scripts for the API, Vitest for frontend helpers

## Project structure
```
TDP-web/
  client/   React app (src/pages, src/components, src/context, src/i18n, src/config)
  server/   Flask API (app/routes, app/models.py, app/security.py, smoke_test*.py)
  PROGRESS.md
```

## Setup (Windows, PowerShell)
Needs Node.js 20.19 or newer, Python 3.10 or newer, and Git.

**Backend**
```powershell
cd server
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
Edit `.env`:
- `SECRET_KEY`: `python -c "import secrets; print(secrets.token_hex(32))"`
- `DRAFT_KEY`: `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"`
- Back up `DRAFT_KEY`. Without it saved drafts cannot be read.

**Frontend**
```powershell
cd client
npm install
```

## Run (two terminals)
```powershell
# Terminal 1
cd server; .\venv\Scripts\Activate.ps1; python run.py      # http://127.0.0.1:5000

# Terminal 2
cd client; npm run dev                                      # http://localhost:5173
```
Vite forwards `/api` to Flask. Open http://localhost:5173.

## Make an admin
Register on the site, then in `server` with the venv active:
```powershell
flask --app run make-admin you@example.com            # admin
flask --app run make-admin you@example.com --role reviewer
```

## Tests
```powershell
cd server
python smoke_test.py; python smoke_test2.py; python smoke_test3.py; python smoke_test4.py

cd ..\client
npm test
npm run build
```

## Security summary
- Argon2 password hashes; same answer and timing for unknown email and wrong password
- HttpOnly, SameSite=Lax session cookie, fresh session on every login and logout
- CSRF token required on every request that changes data
- Server-side validation, parameterised queries, role checks, per-user ownership checks
- Rate limits on login, registration, drafts, feedback and writes
- Encrypted saved drafts, stored only with consent
- Audit log (no passwords, emails or draft text), anonymous analytics (event name and time only)
- Secrets in `.env`, never committed. The server refuses to start with a placeholder secret
- Restricted CORS, security headers, request size limit

## Known limitations
- Draft builder is rule-based. Draft and checklist are English only
- Hindi covers navigation, wizard labels and rights only. Admin screens are English only
- Reminders are stored, not emailed. No password reset or email verification yet
- Rate-limit counters are in memory (use Redis when running several servers)
- SQLite only. Move to PostgreSQL with migrations before going live

## Before launch (verify yourself)
- Portal field names and limits in `client/src/config/portals.js`, then set `verified: true`
- Official links, the 48-hour, one-month and two-year statements, and the rights wording
- Draft wording in `server/app/draft_builder.py`
- Contact email, Privacy and Terms text reviewed by a qualified person, Hindi reviewed by a Hindi speaker

## Disclaimer
C-Justice is an information and drafting aid. It is not legal advice. Always check details on the official portals before you submit anything.