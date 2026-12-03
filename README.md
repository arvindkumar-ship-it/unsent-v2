# unsent. — The Unsent Department

## Run (local)
```
npm install
npm run build
npm start          # open http://localhost:3001
# or dev mode: npm run dev   # open http://localhost:5173
```
Local mode stores data in `./unsent.db` (a SQLite file, via libSQL). Node 22 (tested).
First start prints the Admin ID + password ONCE in the terminal. Admin: `/admin/login`
Reset password: `npm run reset-admin`
Optional env: `ADMIN_ID` + `ADMIN_PASSWORD` (fixed admin login, see below)  `INSTAGRAM_URL=https://instagram.com/yourhandle`  `COOKIE_SECURE=true` (when served over HTTPS)  `SESSION_SECRET=...`  `DATA_DIR=...`

## Database
| Env vars | Where data lives |
|---|---|
| none | local file `unsent.db` (dev only — on Render this is wiped on every restart/redeploy) |
| `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` | Turso (hosted libSQL) — survives restarts/redeploys, free tier available |

`npm run reset-admin` uses the same rules, so it can reset the admin password on Turso from your own machine (set the two env vars first).

## Deploy 100% free (Render + Turso)
Render's free plan has no persistent disk and sleeps after 15 min idle, so the database must live outside it (Turso).
Without Turso, every restart/redeploy deletes all letters and creates a brand-new admin with a new password.

1. **Turso**: create a database, then copy its URL (`libsql://…`) and create an auth token.
   CLI: `turso db create unsent` · `turso db show unsent --url` · `turso db tokens create unsent`
   (You can also reuse the Turso DB of the old `unsent` site — the schema upgrades itself and keeps old letters + admin.)
2. **Create the admin once, from your own machine** (so the password shows in your terminal, not Render logs):
   - PowerShell: `$env:TURSO_DATABASE_URL="libsql://…"; $env:TURSO_AUTH_TOKEN="…"; npm install; npm start`
   - Copy the printed Admin ID + password, then stop the server (Ctrl+C). (Nothing printed = an admin already exists in that DB.)
3. **Render** → New → Web Service → connect your GitHub repo:
   - Build: `npm install && npm run build`   Start: `npm start`   Instance type: **Free**
   - Env: `NODE_VERSION=22`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `SESSION_SECRET=<long random string>`, `COOKIE_SECURE=true`, `ADMIN_ID=<your admin id>`, `ADMIN_PASSWORD=<10+ chars>`, `INSTAGRAM_URL=<optional>`
4. Open `https://<your-service>.onrender.com/admin/login` and log in with `ADMIN_ID` / `ADMIN_PASSWORD`.

## Fixed admin login (recommended)
Set `ADMIN_ID` and `ADMIN_PASSWORD` (min 10 characters) in the env. The admin login is then always exactly these values, after every restart/redeploy — no random password, no "change password" step.
- To change the password: edit `ADMIN_PASSWORD` in Render env → it is applied on the next deploy and all admin sessions are logged out.
- The dashboard's "Change password" is disabled in this mode (the env is the source of truth).
- Without these two vars, step 2 above applies (a random admin is created once and printed).

Notes: the first request after idle takes ~1 min (cold start). Set `SESSION_SECRET` — without it a secret file is written to Render's temporary disk and admin sessions reset on every restart. The Render log shows `[db: Turso]` when it is set up correctly.

## "Waking up" page (no blank screen while Render starts)
Render's free web service sleeps after 15 min idle, and while it wakes (~1 min) it cannot serve anything itself. So the waiting page lives on a **Render Static Site**, which never sleeps:

- People open the static site URL (share this one). It shows a themed "Some letters take a moment to arrive" page and checks `GET /api/health` on the web service every few seconds.
- As soon as the web service answers, it opens the real site at the same path (deep links like `/archive/UNS-...` keep working). If the service is already awake, this happens in under a second.

Setup: Render → New → **Static Site** → same GitHub repo:
- Build command: `node waking/build.mjs`   Publish directory: `waking/dist`
- Env: `APP_URL=https://<your-web-service>.onrender.com`
- Redirects/Rewrites → add rule: Source `/*`, Destination `/index.html`, Action **Rewrite**
