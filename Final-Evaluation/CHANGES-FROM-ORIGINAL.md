# Server Changes From Original (`backend/` -> `Final-Evaluation/server/`)

This file documents every server-side difference between the original `backend/` folder and `Final-Evaluation/server/` so the team can backport relevant fixes and deployment/API improvements cleanly.

> **All batches (A, B, and C) are now included below.**

---

## 1. Entry Point, Environment, Config & Deployment

### `server.js`
- **Removed static frontend serving:** Removed `express.static` and fallback `sendFile` HTML routing because the React client is built/served separately via Vite / Render Static Site.
- **Port & host binding:** Binds Express to `0.0.0.0` on `process.env.PORT || 5000`.
- **Fail-fast env checks:** Fails immediately on startup if `JWT_SECRET` is missing/blank; awaits/catches `connectDB()` failures cleanly.
- **Removed automatic seeding on startup:** Removed `seedDatabase()` from `connectDB().then(...)` so production boots do not mutate data implicitly. Use `npm run seed` when initializing a fresh database.
- **CORS allowlist:** Replaced wildcard `origin: "*"` with an origin callback allowing requests without an `Origin` header (health checks, curl, Postman), plus origins in `CLIENT_URL` (comma-separated) and `http://localhost:5173` when `NODE_ENV !== "production"`.
- **Kept `/api/health`:** Remains active for Render health checks.

### `config/db.js`
- **Strict `MONGODB_URI`:** Removed hardcoded `mongodb://127.0.0.1:27017/...` fallback; exits with a clear error if `MONGODB_URI` is missing/blank.
- **Production failure handling:** Exits in production on connection failure and rethrows in development so `server.js` fails cleanly instead of running disconnected.

### `utils/seeder.js`
- **Standalone CLI support:** Added `if (require.main === module)` block so `node utils/seeder.js` (`npm run seed`) connects via `connectDB()`, runs `seedDatabase()`, and cleanly disconnects. Re-throws errors instead of swallowing them silently.

### `package.json` & `package-lock.json`
- Added `"engines": { "node": ">=20.0.0" }`.
- Added `"seed": "node utils/seeder.js"` script (kept `"start": "node server.js"` and `"dev"`).

### `.gitignore` & `.env.example`
- **`.gitignore`:** Stopped ignoring `package-lock.json` so lockfiles stay trackable; added `dist/`. Kept `.env` and `node_modules/` ignored.
- **`.env.example`:** Updated placeholders for Atlas `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, and `NODE_ENV`.

---

## 2. Middleware

### `middleware/authMiddleware.js`
- **Strict `JWT_SECRET`:** Removed the hardcoded fallback secret (`"library_super_secret_jwt_key_2026"`) and throws an immediate startup error if `process.env.JWT_SECRET` is missing/blank.

### `middleware/errorHandler.js`
- **Duplicate key (`11000`):** Changed HTTP status from `400` to `409` (`Conflict`) and checked both `err.keyValue` and `err.keyPattern` when formatting the duplicate field name.
- **Error status preservation:** Honors `err.statusCode` before falling back to `res.statusCode` / `500`.

---

## 3. Authentication & User Routes / Controllers

### `controllers/authController.js`
- **JWT secret & expiry:** Removed hardcoded fallback `JWT_SECRET` and uses `process.env.JWT_EXPIRES_IN || "7d"`.
- **Duplicate email status:** Returns `409 Conflict` instead of `400` on duplicate email during registration.
- **Production-safe role assignment (`register` & `googleLogin`, #8):** Restricts automatic `"admin"` / `"faculty"` role assignment (via email substring or request body `role`) strictly to `process.env.NODE_ENV !== "production"`; in production every new registration or Google OAuth user receives `"student"`.
- **Google OAuth verification & faculty support (`googleLogin`, #8):** Preserves the existing preset-profile demo fallback when `GOOGLE_CLIENT_ID` is not set, but returns `401` if `GOOGLE_CLIENT_ID` is configured and a provided `credential` fails `verifyIdToken`. Rejects blank/whitespace `email` (`400`).

### `routes/userRoutes.js` & `controllers/userController.js`
- **Added `PUT /api/users/password` (`changePassword`):** JWT-protected endpoint that validates `currentPassword` and `newPassword` (>= 6 chars), verifies `currentPassword` with bcrypt, and saves the new hashed password.
- **`updateProfile` validation & status (#11):**
  - Rejects empty/whitespace-only `name` with `400 Bad Request` (`"Name cannot be empty."`) instead of silently skipping the update.
  - Returns `409 Conflict` (instead of `400`) when changing to an email already used by another account.

---

## 4. Reservations, Waitlist Queue & Resources (Batch B)

### `controllers/reservationController.js` (#2, #11)
- **Strict date/time & ID validation:**
  - Added `parseSlotDateTime(dateStr, timeStr)` validating strict `YYYY-MM-DD` and `HH:MM` formats, valid calendar dates (e.g., rejecting `2026-02-31`), and `24`-hour bounds.
  - Added `buildResourceIdQueries(resource, rawId)` so slot/overlap checks match reservations whether `resourceId` is stored as `legacyId` (number/string) or `_id` (ObjectId/string).
  - Updated `formatMinutesToTime` to wrap past midnight cleanly (`% 1440`).
  - Rejects blank/whitespace-only `resourceId`, invalid `date`/`startTime`, or non-finite/non-positive `duration` with `400`.
- **Prevent double-cancellation (`cancelReservation`):** Rejects cancelling a reservation whose `status !== "active"` with `400 Bad Request` (`"Only active reservations can be cancelled."`) so duplicate queue promotions or notifications cannot be triggered.
- **Safe waitlist auto-promotion (`cancelReservation`):**
  - Restricted auto-promotion query to matching `date` (or legacy empty `date`), sorted by `priority: -1, createdAt: 1`.
  - Iterates waiting candidates and verifies each candidate's requested `[startTime, endTime)` slot does not overlap any remaining `active` reservation before creating their promoted reservation and marking them `"served"`.

### `controllers/queueController.js` (#3, #11)
- **Privacy on `GET /api/queue` (`getQueue`):**
  - Masks `userEmail` and `studentId` on queue items belonging to other users when `req.user.role !== "admin"`.
- **Consistent server-computed `position` (`getQueue`):**
  - Computes live per-resource queue `position` (`1..N` ordered by `priority DESC, createdAt ASC`) from all `"waiting"` entries for those resources, even when `?mine=true` or `?status=all` is passed.
- **Validation & abuse prevention on `POST /api/queue` (`joinQueue`):**
  - Verifies resource exists (`404` if missing) and rejects `"Maintenance"` resources with `400`.
  - Validates `date` (`YYYY-MM-DD`) and `preferredTime` (`HH:MM`) formats and rejects past date/time slots (`400`).
  - Prevents duplicate `"waiting"` queue entries for the same user, resource, and date (`409`).
  - Caps student `priority` at `2` (only `faculty`/`admin` can request priority `3`).
  - Scopes `aheadCount` by the requested `date` so position reflects that resource's queue for that date.
- **Prevent invalid leave (`cancelQueue`):** Rejects leaving/cancelling a queue entry when `status !== "waiting"` (`400`).

### `controllers/resourceController.js` (#4, #11)
- **Consistent `inUse` status (`isResourceInUseNow`, `getResources`, `getResourceById`):**
  - Updated `isResourceInUseNow(doc)` to accept the resource document and query active reservations by both `_id` and `legacyId` (both ObjectId/number and string variants).
  - Marked `inUse = true` whenever `doc.status === "Reserved"` as well as when an active time-window reservation is happening right now.
- **Blank ID guard (`findResourceByParam`):** Immediately returns `null` when `id` is empty or whitespace-only.
- **Collision-free `legacyId` (`createResource`):** Computes the next `legacyId` from the maximum existing `legacyId + 1` instead of `countDocuments() + 1`, avoiding collisions after deletions.
