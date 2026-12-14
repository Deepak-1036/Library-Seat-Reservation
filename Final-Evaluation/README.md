# Library Seat & Resource Reservation System (MERN Stack)

Full-stack MERN application (**MongoDB**, **Express**, **React + Vite**, **Node.js**) converted from the original HTML/CSS/JS frontend into a React Single Page Application while preserving the original UI design and MVC backend APIs.

---
## Deployed link: 
https://library-seat-reservation-nilak.vercel.app/

## Project Structure

```text
Final-Evaluation/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── components/             # Reusable layouts, cards, modals, route guards
│   │   ├── context/                # AuthContext (JWT token & session state)
│   │   ├── pages/                  # 12 page components mapped to routes
│   │   ├── services/               # api.js (fetch wrapper using VITE_API_URL)
│   │   ├── styles/                 # Scoped page stylesheets + global style.css
│   │   ├── utils/                  # Shared formatting & time helpers
│   │   ├── App.jsx                 # React Router routes + .htm aliases
│   │   └── main.jsx
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   └── vite.config.js              # Dev proxy /api -> http://localhost:5000
├── server/                         # Express + Mongoose MVC backend
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/seeder.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── README.md
```

---

## Prerequisites

- **Node.js** v18+
- **MongoDB** (local instance at `mongodb://127.0.0.1:27017/library_reservation` or MongoDB Atlas URI)

---

## Environment Variables

### Server (`server/.env`)

Create `server/.env` from `server/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/library_reservation
JWT_SECRET=library_secret_jwt_key_super_secure_2026
NODE_ENV=development
GOOGLE_CLIENT_ID=
```

### Client (`client/.env`, optional)

Create `client/.env` from `client/.env.example` only if connecting to a non-proxied backend URL:

```env
# Leave empty during local dev to use Vite's /api proxy to http://localhost:5000
VITE_API_URL=
```

---

## Setup & Running Locally

### 1. Start the Backend Server

```bash
cd server
npm install
npm run seed   # Run once to seed demo users & resources on a new/empty database
npm start
# or for hot reload:
npm run dev
```

The API server listens on `http://0.0.0.0:5000` (health check: `http://localhost:5000/api/health`).

> **Note:** The server does not auto-seed on startup. Run `npm run seed` once whenever connecting to a new or empty database (local MongoDB or MongoDB Atlas).

### 2. Start the React Client

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The React app opens on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000`.

### 3. Production Build (Client)

```bash
cd client
npm run build
```

---

## Demo Credentials (Auto-Seeded)

| Role    | Email                  | Password      |
|---------|------------------------|---------------|
| Student | `student@library.com`  | `password123` |
| Faculty | `faculty@library.com`  | `faculty123`  |
| Admin   | `admin@library.com`    | `admin123`    |

---

## Backend Changes From Original `backend/`

- Removed `express.static` and HTML `sendFile` fallback from `server/server.js` (frontend is now served by Vite).
- Added **`PUT /api/users/password`** (JWT protected) in `server/routes/userRoutes.js` and `server/controllers/userController.js` to support the Profile page's **Change Password** modal:
  - Verifies `currentPassword` against the stored bcrypt hash.
  - Requires `newPassword` of at least 6 characters (confirmation matched on the client).
  - Hashes and saves the new password and returns `{ success: true, message }`.
- Fixed **`GET /api/reservations/slots`** (`getOccupiedSlots` in `server/controllers/reservationController.js`) to match `resourceId` whether stored as a numeric `legacyId`, string, or Mongo `ObjectId`.

---

## Deploying to Render

### 1. Set Up MongoDB Atlas

1. Create a free **M0** cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Under **Database Access**, create a database user with read/write permissions (e.g., `library_user` and a strong password).
3. Under **Network Access**, add `0.0.0.0/0` ("Allow Access from Anywhere") so Render's dynamic IPs can connect.
4. Click **Connect → Drivers** and copy the `mongodb+srv://` connection string, making sure the database name `/library_reservation` is included before `?`:
   ```text
   mongodb+srv://<db_user>:<db_password>@<cluster-url>/library_reservation?retryWrites=true&w=majority
   ```

### 2. Choose Blueprint (`render.yaml`) or Manual Deploy

- **Option A — Render Blueprint (`render.yaml`):**
  - Render detects `render.yaml` only at the **Git repository root**.
  - `Final-Evaluation/render.yaml` uses `rootDir: server` and `rootDir: client`, which works directly if `Final-Evaluation/` is your Git repo root.
  - If your Git repo root is the parent folder, copy or move `render.yaml` to that repo root and update `rootDir` to `Final-Evaluation/server` and `Final-Evaluation/client` (or the relative path from your repo root).
  - In Render Dashboard: **New + → Blueprint**, connect your repository, and fill in the `sync: false` secrets.
- **Option B — Manual Services:**
  - **Backend Web Service (`library-api`):** Root Directory `server` (or `Final-Evaluation/server`), Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`.
  - **Frontend Static Site (`library-client`):** Root Directory `client` (or `Final-Evaluation/client`), Build Command `npm install && npm run build`, Publish Directory `dist`, and add a **Redirects/Rewrites** rule in the Render Dashboard: Source `/*` → Destination `/index.html` → Action `Rewrite`.
  - *(Note: `client/public/_redirects` is included for other static hosts, but **Render ignores `_redirects`**; SPA routing on Render relies on the `routes` rewrite in `render.yaml` or the Dashboard **Redirects/Rewrites** setting.)*

### 3. Environment Variables

#### Backend (`library-api`)
| Variable | Example / Placeholder Value | Required |
|---|---|---|
| `MONGODB_URI` | `mongodb+srv://<db_user>:<db_password>@<cluster-url>/library_reservation?retryWrites=true&w=majority` | Yes |
| `JWT_SECRET` | `<long-random-secret-string>` | Yes |
| `JWT_EXPIRES_IN` | `7d` | Optional (defaults to `7d`) |
| `CLIENT_URL` | `https://library-client.onrender.com` *(comma-separated for multiple origins)* | Yes (in production) |
| `NODE_ENV` | `production` | Yes |
| `GOOGLE_CLIENT_ID` | `<google-oauth-client-id>` | Optional |

#### Frontend (`library-client`)
| Variable | Example / Placeholder Value | Required |
|---|---|---|
| `VITE_API_URL` | `https://library-api.onrender.com` *(no trailing `/` or `/api`)* | Yes |

> **Important:** `VITE_API_URL` is injected by Vite **at build time**, and `src/services/api.js` already prepends `/api/...` to every endpoint. Use only the backend origin (e.g., `https://library-api.onrender.com`), and trigger a manual rebuild/redeploy of `library-client` whenever you change `VITE_API_URL`.

### 4. Exact Order to Set `VITE_API_URL` & `CLIENT_URL`

1. Deploy **`library-api`** first with `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, and a temporary placeholder or empty `CLIENT_URL`. Wait until `/api/health` is live and note its URL (e.g., `https://library-api.onrender.com`).
2. Set `VITE_API_URL=https://library-api.onrender.com` on **`library-client`**, then build/deploy **`library-client`**. Note its URL (e.g., `https://library-client.onrender.com`).
3. Update `CLIENT_URL=https://library-client.onrender.com` on **`library-api`** (save changes so the web service restarts with the live frontend origin).

### 5. Seed MongoDB Atlas Once

From your local terminal inside `server/` (with `MONGODB_URI` pointing to your Atlas cluster in `server/.env` or your shell environment), run once on a new/empty database:

```bash
cd server
npm run seed
```

### 6. Troubleshooting

- **CORS errors in browser:** Verify `CLIENT_URL` on `library-api` matches the exact static site URL (`https://...` with no trailing slash). If multiple origins are needed, separate them with commas.
- **404 on page refresh (e.g. `/dashboard`):** Render ignores `_redirects`. Verify `render.yaml` has the `routes` entry (`type: rewrite`, `source: /*`, `destination: /index.html`), or add it under **Redirects/Rewrites** in the Render Dashboard for `library-client`.
- **Slow first request (30–60s):** Render's free Web Service tier spins down after inactivity; the initial `/api/health` or login request wakes the container.
- **Wrong `VITE_API_URL` / `/api/api/...` or localhost requests:** Ensure `VITE_API_URL` is set to `https://<your-api>.onrender.com` (without `/api`) and **redeploy/rebuild** `library-client`, since Vite bakes `VITE_*` variables into `dist/` during `npm run build`.
