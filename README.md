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
├── frontend/         React web app (Vite + Tailwind)
├── database/         Raw SQL schema + seed data (mirrors TypeORM entities)
└── docker-compose.yml  Optional local PostgreSQL container
```

## 1. Set up the database

Option A — Docker (fastest):
```bash
docker compose up -d
```
This starts PostgreSQL on `localhost:5432` with the credentials already used
in `backend/.env.example`.

Option B — Your own PostgreSQL install:
```bash
createdb stazy_db
psql -d stazy_db -f database/schema.sql
psql -d stazy_db -f database/seed.sql   # optional sample data
```

## 2. Run the backend

```bash
cd backend
cp .env.example .env     # edit DB credentials / JWT secret as needed
npm install
npm run start:dev
```
The API listens on `http://localhost:3000/api`.
In development, TypeORM's `synchronize: true` will auto-create tables from
the entities, so running `schema.sql` manually is optional unless you turn
synchronize off (recommended for production — use TypeORM migrations instead).

## 3. Run the frontend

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
- FR-2: filtering by city, university name, price, and distance-to-university.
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

- Image upload handling (currently listings take plain image URLs — wire up
  S3/Cloudinary/multer for real uploads).
- A scheduled job for `expireOverdueBookings()`.
- Email/SMS notifications for booking status changes.
- Pagination on `GET /hostels` for larger datasets.
- The Kodular mobile client described in the SRS (out of scope for this
  codebase, which covers the web stack).
