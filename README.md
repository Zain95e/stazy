# Stazy — A Smart Student Accommodation Platform

Full-stack implementation of the FYP proposal & SRS: a platform where students
browse and book verified hostels, hostel managers list and manage rooms, and
admins verify users and listings before anything goes public.

- **Frontend:** React + TypeScript + Tailwind CSS (Vite)
- **Backend:** Nest.js (Node.js) REST API
- **Database:** PostgreSQL via TypeORM
- **Auth:** JWT (Bearer tokens) + bcrypt password hashing

## Project layout

```
stazy/
├── backend/          Nest.js API (auth, hostels, bookings, reviews, admin)
│   └── Dockerfile
├── frontend/         React web app (Vite + Tailwind)
│   └── Dockerfile
├── database/         Raw SQL schema + seed data (mirrors TypeORM entities)
└── docker-compose.yml  Full stack: Postgres + backend + frontend + seed
```

## Quickest way to run it: one command

```bash
docker compose up -d
```

That's it. This builds and starts everything — Postgres, the backend API, and
the frontend — and loads `database/seed.sql` automatically on first boot:

- Frontend: **http://localhost:5173**
- Backend API: **http://localhost:3000/api**
- All seeded accounts (students, managers, the admin) use password
  **`Password123!`** — see `database/seed.sql` for the email list, e.g.
  `admin@stazy.app`, `bilal.manager@example.com`, `ayesha.student@example.com`.

Notes:
- The seed step is idempotent (`ON CONFLICT DO NOTHING`), so re-running
  `docker compose up -d` won't duplicate data or error.
- `docker compose down -v` wipes the database volume for a truly clean slate;
  `docker compose down` (no `-v`) keeps your data across restarts.
- Ports can be overridden via env vars if 3000/5173/5432 are already taken on
  your machine: `POSTGRES_PORT`, `BACKEND_PORT`, `FRONTEND_PORT` (and
  `VITE_API_BASE_URL` if you change `BACKEND_PORT`, since the frontend needs
  to know where to reach the API from the browser).
- This setup runs the backend with `NODE_ENV=development` so TypeORM's
  `synchronize` auto-creates tables — convenient for a seeded demo, but for a
  real production deployment you'd want proper migrations instead (see
  `database/schema.sql` as a starting reference) with `synchronize` off.

## Developing locally without Docker (hot-reload)

If you're actively changing code and want hot-reload instead of rebuilding
images, run each piece natively. **Don't run both this and `docker compose up -d`
at the same time** — they'll fight over ports 3000/5173/5432.

**Database:**
```bash
docker compose up -d postgres   # just the database container
```
or point `backend/.env` at your own local PostgreSQL install instead.

**Backend:**
```bash
cd backend
cp .env.example .env     # edit DB credentials / JWT secret as needed
npm install
npm run start:dev
```
The API listens on `http://localhost:3000/api`. TypeORM's `synchronize: true`
auto-creates tables from the entities in development, so you can load
`database/seed.sql` with `psql` (or docker exec) once the backend has booted
at least once.

**Frontend:**
```bash
cd frontend
cp .env.example .env     # points at the backend API
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` calls to the backend during
development (see `vite.config.ts`), so `VITE_API_BASE_URL` can usually be left
as-is.

## Roles & flow

- **Guest:** browses/filters listings with no login (`GET /hostels`).
- **Student:** registers, searches with filters (price, city, university
  proximity), requests bookings, views booking history, and can review a
  hostel once they have a confirmed (`approved`) booking there.
- **Hostel Manager:** registers (starts `pending` until admin verifies the
  account), creates listings (always start `pending_verification`), manages
  room availability, and approves/rejects incoming booking requests. Editing
  an already-approved listing automatically sends it back to the verification
  queue (SRS 5.2).
- **Admin:** verifies manager accounts, approves/rejects hostel listings
  before they appear publicly, and sees a small activity dashboard.

## Business rules implemented (see SRS §4–5)

- FR-1/FR-4: unauthenticated browsing only ever shows `active` (admin-approved)
  listings.
- FR-2: typo-tolerant free-text search (name/city/university/address, via
  Postgres `pg_trgm`) plus price and distance-to-university filters.
- FR-5: room `availableCount` decrements automatically when a manager approves
  a booking.
- 48-hour booking SLA: `BookingsService.expireOverdueBookings()` marks
  overdue pending bookings as `expired` — wire this into a cron job (e.g.
  `@nestjs/schedule`) to run it automatically.
- Review rule: a student can only review a hostel where they have an
  `approved` booking.
- Passwords are hashed with bcrypt (cost factor 12); JWTs expire after 7 days
  by default (`JWT_EXPIRES_IN`).

## What you'll likely want to add next

- Swap local-disk image uploads (`backend/src/uploads`) for S3/Cloudinary if
  you deploy across multiple backend instances or need uploads to survive a
  container rebuild without a persistent volume.
- A scheduled job for `expireOverdueBookings()`.
- Email/SMS notifications for booking status changes.
- Pagination on `GET /hostels` for larger datasets.
- The Kodular mobile client described in the SRS (out of scope for this
  codebase, which covers the web stack).
