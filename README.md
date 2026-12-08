# Mini Issue Tracker (MERN)

Register, log in, and manage your own issues. MongoDB, Express 5, React 19, Node.js.

## Requirements
- Node.js 22.12+ (or 20.19+)
- MongoDB: a local install, Docker, or a MongoDB Atlas connection string

## Setup
```bash
npm run install-all

cp server/.env.example server/.env      # Windows: copy server\.env.example server\.env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# paste the output into JWT_SECRET in server/.env

docker compose up -d                    # skip if MongoDB is already running, or set MONGO_URI to Atlas
npm run dev
```
Open http://localhost:5173 (the API runs on port 5000; if that port is taken, as it can be on macOS,
change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`).

## Production
```bash
npm run build
```
Set `NODE_ENV=production` and `COOKIE_SECURE=true` (requires HTTPS), then `npm start`.
Express serves both the API and the built React app. Behind a reverse proxy, also configure
Express `trust proxy` so rate limiting sees the real client IP.

## Tests
```bash
npm test
```
Needs a running MongoDB. Uses the `issue_tracker_test` database and **wipes it**.
If you set `TEST_MONGO_URI`, point it only at a disposable database.

## Structure
```
server/src/
  config/       environment and database connection
  models/       User, Issue
  routes/       URL to middleware to controller
  controllers/  request logic
  middleware/   auth (JWT), validation, rate limit, errors
  validators/   input rules
  utils/        ApiError, token and cookie helpers
client/src/
  api/          fetch wrapper
  context/      auth state
  components/   forms, dialogs, issue card, route guards
  pages/        login/register, dashboard
```

## API
| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | no | name, email, password |
| POST | /api/auth/login | no | email, password |
| POST | /api/auth/logout | cookie if present | clear cookie, revoke tokens |
| GET | /api/auth/me | yes | current user |
| GET | /api/issues?title=&status=&priority= | yes | list and search |
| POST | /api/issues | yes | create |
| GET | /api/issues/:id | yes | view |
| PATCH | /api/issues/:id | yes | update fields or status |
| DELETE | /api/issues/:id | yes | delete |

Priority: `low`, `medium`, `high`. Status: `open`, `in-progress`, `closed`.

## Security
- Passwords hashed with bcrypt (cost 12), never returned by the API
- JWT in an HttpOnly, SameSite=Strict cookie
- Logout invalidates the user's existing tokens (all devices)
- Every issue query is filtered by owner
- Input validation, 20kb body limit, Helmet headers, rate limit on register and login

## Not included
Pagination, password reset, email verification.
