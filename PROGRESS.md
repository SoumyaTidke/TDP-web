# C-Justice progress

## How to use this file
Paste this file at the start of a new chat, then say "We are now on Stage X, step Y".
Commit after every working step.

## Stages
- [x] Stage 1: project setup, Tailwind theme tokens, shared layout (Navbar, Footer, BottomTabs)
- [x] Stage 2: core UI components (Card, FormField, CopyField, Tabs, Accordion, Stepper, Modal, Toast, Tooltip, DataTable, StatusChip, Skeleton, Breadcrumbs, GateBanner)
- [x] Stage 3: public pages, English + Hindi (react-i18next)
- [x] Stage 4: wizard, rule-based draft builder, guest preview (mock data)
- [x] Stage 5: auth screens, dashboard, cases, profile, notifications (practice mode, mock data)
- [x] Stage 6: "File it" pack (config has TODO-VERIFY placeholders)
- [ ] Stage 7: Flask backend (auth, gated drafts, cases, reminders)
- [ ] Stage 8: database and connecting frontend to backend
- [ ] Stage 9: admin panel and analytics
- [ ] Stage 10: accessibility, security, testing, README

## Current setup
- Project folder: D:\TDP-web
- client/ = React + Vite + Tailwind (run: cd D:\TDP-web\client, then npm run dev)
- server/ = empty, Flask starts in Stage 7
- Site name lives in client/src/config/app.js
- Languages: en.json, hi.json plus en/hi .wz, .s5, .s6 files in client/src/i18n/locales (merged in i18n/index.js)

## Known limitations (to fix later)
- Sign-in is practice mode: no password is checked. Real auth in Stage 7.
- Gating is only in the UI for now. Must be enforced on the server in Stage 7.
- Cases are sample data and reset on refresh. Real saving in Stage 8.
- Draft and checklist are English only.
- Results page with tabs (Draft | Checklist | Timeline | File it) not built yet.
- components-demo page is for testing only: delete before launch.

## TODO-VERIFY (I must check these myself before launch)
- [ ] Portal field names and limits in client/src/config/portals.js (then set verified: true and lastVerified)
- [ ] Official links in CHANNEL_LINKS (client/src/config/app.js)
- [ ] Rights wording, "48 hours / one month" and "two years" statements against official texts
- [ ] Draft wording in client/src/lib/draftBuilder.js
- [ ] Contact email on the Contact page (en.json, contact.sections)
- [ ] Privacy and Terms text reviewed by a qualified person
- [ ] Hindi translations reviewed by a Hindi speaker

## Troubleshooting notes
- Terminal must be in D:\TDP-web\client before npm run dev
- "Found another Vite dev process": the server is already running, or stop it with Stop-Process -Id <PID> -Force
- Error 102 / connection refused: the dev server stopped, run npm run dev again
- Text shows keys like nav.home: i18n/index.js not replaced, or restart the server