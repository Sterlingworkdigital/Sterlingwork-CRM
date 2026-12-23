# Sterling Work CRM

Private CRM for Sterling Work at crm.sterlingwork.co.uk. Plain HTML, CSS and JavaScript, no build step. The owner doesn't code: explain changes in plain English.

- `public/index.html`: styles, page shell, dialogs. `app.js`: core, pipeline, tasks, campaigns, agents. `reports.js`: report builder and dashboards. `more.js`: leads, quotes, forecast, calendar, automations, setup, lead record, search.
- `public/cloud.js`: Supabase storage behind `db.collection().onSnapshot`, `db.doc().set/delete`, `db.bulk`. `public/auth.js`: sign-in, invite, reset, compulsory authenticator code.
- `api/`: Vercel functions. Anything that needs a secret goes here and reads it from `process.env`.
- `supabase/migrations/`: add a new numbered file for each database change. Never edit one that has been run.
- All records live in `public.records` (collection, id, data). A new collection must be added to the `check` in a new migration and to `COLS` in `app.js`.

Rules
- Never put a secret in `public/`, in git or in chat. Only the publishable key reaches the browser.
- Never weaken `private.allowed()`, turn off row level security, or remove the two-step check.
- Escape every value with `esc()` before it goes into HTML. No inline scripts: the security header blocks them.
- No sample or made-up records.
- Work on a branch and check the Vercel preview before merging to `main`, which goes live by itself.
- Run `npm test` and `python3 tests/browser.test.py` before pushing.
- Style: Manrope at 13px, JetBrains Mono for small labels, white and near-black, orange `#ff4f1a` as an accent, thin borders. Keep it compact.
