# unsent. — The Unsent Department
## Run
npm install   # no native compilers needed (Node 22.5+ incl. 26)
npm run build && npm start      # open http://localhost:3001
# or dev mode: npm run dev       # open http://localhost:5173
First start prints the Admin ID + password ONCE in the terminal. Admin: /admin/login
Reset password: npm run reset-admin
Optional env: INSTAGRAM_URL=https://instagram.com/yourhandle  COOKIE_SECURE=true (when served over HTTPS)  SESSION_SECRET=...

## Deploy (Render)
Build: npm install && npm run build   Start: npm start
Env: NODE_VERSION=22  COOKIE_SECURE=true  DATA_DIR=/var/data  SESSION_SECRET=<random>  INSTAGRAM_URL=<optional>
Needs a paid instance + persistent disk mounted at /var/data (SQLite lives there).
