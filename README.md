# Library Seat & Resource Reservation System

A full-stack web application built by our team for students, faculty, and library staff to browse library resources, book time slots without double-booking conflicts, join priority-weighted waiting lists with automatic promotion on cancellation, and manage user profiles, history, and notifications.

---
## Deployed Link
https://library-seat-reservation-nilak.vercel.app/

## Backend Deployed Link
https://library-seat-reservation-backend.onrender.com


## Key Features

- **Authentication & Security:** User registration and login with bcrypt password hashing, JWT session tokens, Google sign-in (demo profile flow; real token verification when `GOOGLE_CLIENT_ID` and a `credential` token are configured), and 6-digit OTP forgot/reset password flow.
- **Role-Based Access Control:** Distinct `student`, `faculty`, and `admin` roles across protected routes and API endpoints (including admin-only resource management and user directory access).
- **Resource Browsing & Filtering:** Search and filter library seats, computers, reference books, study rooms, and equipment by category and availability (`Available`, `In Use` / `Reserved`, `Maintenance`), with admin add/edit/delete controls.
- **Conflict-Safe Reservations:** Interactive booking modal with live occupied-slot checks (`GET /api/reservations/slots`), past date/time validation, time-overlap rejection (`409 Conflict`), and a one-click waitlist conflict popup.
- **Priority Waiting Queue & Auto-Promotion:** Waitlist entries weighted by urgency/role (with faculty priority support); cancelling an active reservation automatically checks waiting candidates and books the next conflict-free slot.
- **History, Notifications & Profile:** Active/past reservation and queue history archive, unread notification badge and mark-read actions, profile editing, and password updates.

---

## Repository Structure

```text
Library-Seat-Reservation/
├── CE-1/                     # Earlier vanilla HTML/CSS/JS frontend (incomplete on main)
├── CE-2/                     # Earlier Express + MongoDB backend (incomplete on main)
├── Final-Evaluation/         # Complete React (Vite) + Express MERN application (81 files)
│   ├── client/               # React 18 + Vite 6 + React Router 6 SPA
│   ├── server/               # Express 5 + Mongoose 9 REST API
│   ├── CHANGES-FROM-ORIGINAL.md
│   ├── README.md             # Final-Evaluation setup & deployment guide
│   └── render.yaml           # Render Blueprint template
└── README.md                 # Repository overview (this file)
```

| Folder | Role | Tech Stack | Status & Relationship |
|---|---|---|---|
| `CE-1/` | Earlier HTML/CSS/JS frontend (`32` files) | HTML5, CSS3, Vanilla JS | Earlier version paired with `CE-2/`. Contains `10` `.htm` pages (`index`, `about`, `dashboard`, `help`, `history`, `notifications`, `profile`, `queue`, `reservations`, `resources`), **missing `login.htm`, `register.htm`, and `js/auth.js` on `main`**. |
| `CE-2/` | Earlier Express + MongoDB backend (`20` files) | Node.js, Express 5, Mongoose 9 | Earlier backend designed to serve `../CE-1` statically and expose `/api/*` routes. Scripts (`npm start`, `npm run seed`) exist in `CE-2/package.json`, but **cannot start on `main`** because `CE-2/server.js` and its route files require `routes/authRoutes.js`, `controllers/authController.js`, `models/User.js`, and `middleware/authMiddleware.js`, which are not in `CE-2/` on `main`. |
| `Final-Evaluation/` | Complete React + Node MERN rewrite (`81` files) | React 18, Vite 6, React Router 6, Node.js, Express 5, Mongoose 9, JWT, Bcrypt | **Complete, working, and deployable version** combining a refactored standalone REST API (`server/`) and full React SPA (`client/`). Use this folder to run or deploy the application. |

---

## Tech Stack (`Final-Evaluation/`)

| Layer | Technology |
|---|---|
| **Frontend** | React (`^18.3.1`), Vite (`^6.0.5`), React Router DOM (`^6.28.0`), Scoped CSS3 |
| **Backend** | Node.js (`>=20.0.0`), Express (`^5.2.1`), CORS (`^2.8.6`), Dotenv (`^18.0.9`) |
| **Database** | MongoDB with Mongoose (`^9.11.4`) |
| **Auth & Security** | JSON Web Tokens (`jsonwebtoken`), Bcrypt (`bcryptjs`), Google OAuth (`google-auth-library`) |

---

## Getting Started (`Final-Evaluation/`)

Use `Final-Evaluation/` to run the full application locally (`CE-1/` and `CE-2/` do not start as-is on `main` without restoring the missing auth modules).

### Prerequisites

- **Node.js** `>=20.0.0`
- **MongoDB** (local MongoDB service or a MongoDB Atlas cluster URI)

### Environment Variables

Create `.env` files locally from the templates below — **never commit `.env` files to Git**:

**1. Backend (`Final-Evaluation/server/.env`, copied from `Final-Evaluation/server/.env.example`):**

```env
PORT=5000
MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster-url>/library_reservation?retryWrites=true&w=majority
JWT_SECRET=your_long_random_jwt_secret_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
GOOGLE_CLIENT_ID=
```

*(For local MongoDB, `MONGODB_URI` can point to `mongodb://127.0.0.1:27017/library_reservation`.)*

**2. Frontend (`Final-Evaluation/client/.env`, optional in local dev, copied from `Final-Evaluation/client/.env.example`):**

```env
# Leave empty during local development to use Vite's /api proxy to http://localhost:5000.
# For production builds, set to the deployed backend origin without a trailing slash or /api.
VITE_API_URL=
```

### Running Locally (Two Terminals)

Open **two separate terminals**:

#### Terminal 1 — Backend API (`http://localhost:5000`)

```bash
cd Final-Evaluation/server
npm install
npm run seed   # Run once on a new/empty database to seed demo users and resources
npm start      # Runs node server.js on port 5000 (or use: npm run dev)
```

> Run the seeder only on an empty database. Read `Final-Evaluation/server/utils/seeder.js` first if the database already has data (it skips existing emails and skips seeding resources if any exist, without deleting or overwriting records).

Verify the backend health check at `http://localhost:5000/api/health`.

#### Terminal 2 — React Client (`http://localhost:5173`)

```bash
cd Final-Evaluation/client
npm install
npm run dev    # Starts Vite dev server on port 5173 with /api proxied to http://localhost:5000
```

Open `http://localhost:5173` in your browser. To create a production frontend bundle, set `VITE_API_URL` if calling a remote API and run `npm run build` (or preview with `npm run preview`).

*(Note on `CE-2/`: `CE-2/package.json` defines `npm start`, `npm run dev`, and `npm run seed`, but they are not runnable on `main` until the missing auth files are added.)*

---

## API Overview (`Final-Evaluation/server`)

| Area | Method & Endpoint | Access | Purpose |
|---|---|---|---|
| **Health** | `GET /api/health` | Public | Server health check |
| | `GET /api` | Public | API summary & endpoint list |
| **Auth** | `POST /api/auth/register` | Public | Register a new account and return JWT |
| | `POST /api/auth/login` | Public | Authenticate email/password and return JWT |
| | `POST /api/auth/google` | Public | Google OAuth sign-in / account provisioning |
| | `POST /api/auth/forgot-password` | Public | Generate a 6-digit password-reset OTP |
| | `POST /api/auth/reset-password` | Public | Verify OTP and save new hashed password |
| | `GET /api/auth/me` | JWT | Fetch the authenticated user profile |
| **Users** | `GET /api/users/profile` | JWT | Fetch profile & booking/queue stats |
| | `PUT /api/users/profile` | JWT | Update name, email, or student ID |
| | `PUT /api/users/password` | JWT | Verify current password and change password |
| | `GET /api/users/notifications` | JWT | List user notifications & unread count |
| | `PUT /api/users/notifications/:id/read` | JWT | Mark one notification as read |
| | `PUT /api/users/notifications/read-all` | JWT | Mark all user notifications as read |
| | `GET /api/users` | Admin | List all registered users |
| **Resources** | `GET /api/resources` | Public | List library resources with live `inUse` state |
| | `GET /api/resources/:id` | Public | Get details for one resource |
| | `POST /api/resources` | Admin | Create a new library resource |
| | `PUT /api/resources/:id` | Admin | Update resource fields or status |
| | `DELETE /api/resources/:id` | Admin | Remove a resource |
| **Reservations** | `GET /api/reservations/slots` | Public | Get occupied slots for a resource and date |
| | `GET /api/reservations` | JWT | List user bookings (or all for admin) |
| | `POST /api/reservations` | JWT | Book a time slot (`409` on overlap) |
| | `PUT /api/reservations/:id/cancel` | JWT | Cancel active booking & auto-promote queue |
| **Queue** | `GET /api/queue` | JWT | List priority-sorted waitlist with positions |
| | `POST /api/queue` | JWT | Join waiting queue for a resource/date/slot |
| | `DELETE /api/queue/:id` | JWT | Leave a waiting queue entry |

---

## Demo Accounts

When `npm run seed` is executed in `Final-Evaluation/server`, `server/utils/seeder.js` seeds `6` default resources and `3` demo accounts:

| Role | Email | Password Location |
|---|---|---|
| Student | `student@library.com` | Defined in `Final-Evaluation/server/utils/seeder.js` |
| Faculty | `faculty@library.com` | Defined in `Final-Evaluation/server/utils/seeder.js` |
| Admin | `admin@library.com` | Defined in `Final-Evaluation/server/utils/seeder.js` |

---

## Team & Work Split (`Final-Evaluation/`)

Our team partitioned `Final-Evaluation/` into three feature modules plus shared core infrastructure:

| Module | Client Files (`Final-Evaluation/client/src/`) | Server Files (`Final-Evaluation/server/`) |
|---|---|---|
| **Part 1: Auth & Users** | `pages/`: `LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `NotificationsPage.jsx`<br>`components/`: `ForgotPasswordModal.jsx`, `GoogleAuthModal.jsx`, `EditProfileModal.jsx`, `ChangePasswordModal.jsx`<br>`styles/`: `auth.css`, `profile.css`, `notifications.css` | `routes/`: `authRoutes.js`, `userRoutes.js`<br>`controllers/`: `authController.js`, `userController.js`<br>`models/`: `User.js`, `Notification.js` |
| **Part 2: Resources & Bookings** | `pages/`: `ResourcesPage.jsx`, `ReservationsPage.jsx`<br>`components/`: `ResourceCard.jsx`, `ResourceModal.jsx`, `ReservationCard.jsx`, `ReservationModal.jsx`, `ConflictQueueModal.jsx`<br>`styles/`: `resources.css`, `reservations.css` | `routes/`: `resourceRoutes.js`, `reservationRoutes.js`<br>`controllers/`: `resourceController.js`, `reservationController.js`<br>`models/`: `Resource.js`, `Reservation.js` |
| **Part 3: Queue & Dashboard** | `pages/`: `QueuePage.jsx`, `HistoryPage.jsx`, `DashboardPage.jsx`, `HelpPage.jsx`, `HomePage.jsx`, `AboutPage.jsx`<br>`components/`: `QueueItemCard.jsx`, `JoinQueueModal.jsx`, `StatCard.jsx`<br>`styles/`: `queue.css`, `history.css`, `dashboard.css`, `help.css`, `about.css` | `routes/`: `queueRoutes.js`<br>`controllers/`: `queueController.js`<br>`models/`: `Queue.js` |
| **Shared** *(Owned by Part 1)* | `main.jsx`, `App.jsx`, `services/api.js`, `context/AuthContext.jsx`, `utils/format.js`, `styles/style.css`, `ProtectedRoute.jsx`, `DashboardShell.jsx`, `ProfileShell.jsx`, `TopHeaderShell.jsx`, `PublicNavbar.jsx`, `PublicFooter.jsx`, `StatusFeedback.jsx`, client config (`package.json`, `vite.config.js`, `index.html`, `public/_redirects`, `.env.example`, `.gitignore`) | `server.js`, `config/db.js`, `middleware/authMiddleware.js`, `middleware/errorHandler.js`, `utils/seeder.js`, server config (`package.json`, `.env.example`, `.gitignore`), plus `Final-Evaluation/` docs (`README.md`, `render.yaml`, `CHANGES-FROM-ORIGINAL.md`) |

---

## Project Status

- **`Final-Evaluation/`:** **Complete on `main`** — all 3 parts and shared infrastructure (`81` files total: `32` Shared, `17` Part 1, `15` Part 2, `17` Part 3) are merged and ready to run.
- **`CE-1/` and `CE-2/`:** Incomplete earlier snapshots on `main` (missing auth routes/controllers/models/pages); see the Repository Structure section above.

---

## Deployment

See [Final-Evaluation/README.md](./Final-Evaluation/README.md) for deployment steps — only **Render** (Blueprint/manual setup with MongoDB Atlas) is documented there.

Live demo: (add link after deployment)

> **Render Blueprint Note:** [Final-Evaluation/render.yaml](./Final-Evaluation/render.yaml) is currently configured inside `Final-Evaluation/` with `rootDir: server` and `rootDir: client`. When deploying via Render Blueprint from this repository root, move or copy `render.yaml` to the repository root and update the service root directories to `rootDir: Final-Evaluation/server` and `rootDir: Final-Evaluation/client`.

---

## Notes

- **Never commit secrets or build artifacts:** Keep `.env`, `node_modules/`, and `dist/` out of version control.
- **Branch workflow:** Develop changes on dedicated feature/docs branches and merge into `main` via pull requests rather than committing directly to `main`.
