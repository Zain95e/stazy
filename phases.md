# Stazy — Implementation Phases

Tracks delivery of the in-scope features from SRS §1.3.1 against what actually
exists in this repo. Status reflects the real code, not intent — re-verify
before trusting a "Done" if a lot of time has passed.

## Phase 1 — Auth (registration & login via JWT)
**Status: Done**

- Backend: `backend/src/auth/` — `POST /api/auth/register`, `POST /api/auth/login`,
  bcrypt password hashing (cost 12), JWT issued on both, 7-day expiry.
- Frontend: `frontend/src/pages/Login.tsx`, `Register.tsx`, `context/AuthContext.tsx`.
- Per instruction (2026-07-09): no email verification step exists (students are
  auto-verified; managers are held `pending` until an admin verifies them in-app —
  no email is ever sent). No password complexity rule — `MinLength(8)` removed
  from `RegisterDto` and the Register form; only "not empty" is enforced.
- Not built (out of scope unless requested): forgot-password flow, email/phone
  verification codes, OAuth/social login.

## Phase 2 — Public hostel browsing (no login required)
**Status: Done**

- `GET /api/hostels` is unauthenticated and only returns `status = active` listings.
- Frontend `Home.tsx` renders the public grid via `HostelCard`.

## Phase 3 — Advanced search & filtering (price, location, university proximity)
**Status: Done**

- `hostels.service.ts#browse()` filters by city (exact, case-insensitive),
  university (partial match), `maxDistanceKm`, `maxPrice` (joined against rooms),
  sorted by distance ascending.
- Frontend `FilterBar.tsx` drives all four filters from `Home.tsx`.

## Phase 4 — Detailed hostel listing pages
**Status: Done**

- `GET /api/hostels/:id` (public, active-only) returns rooms + reviews + reviewer name.
- Frontend `HostelDetails.tsx` shows photos, description, amenities, address,
  distance, room list with live availability.

## Phase 5 — Room booking with pending-approval workflow
**Status: Done**

- `POST /api/bookings` creates a `pending_approval` booking; manager approves/rejects
  via `PATCH /bookings/:id/approve|reject`; 48h `respondByDate` auto-expiry rule
  documented in `booking.entity.ts`.
- Frontend booking form lives in `HostelDetails.tsx` (student-only, shown when logged in).

## Phase 6 — Booking history & management for students
**Status: Done**

- `GET /api/bookings/mine`, rendered in `StudentDashboard.tsx` with status badges
  (pending/approved/rejected/cancelled/expired).

## Phase 7 — Hostel manager dashboard (listings & availability)
**Status: Done**

- Manager CRUD: `POST /hostels/manager` (new listing, always starts `pending_verification`),
  `PATCH /hostels/manager/rooms/:id/availability`.
- Incoming bookings + approve/reject actions.
- Frontend: `ManagerDashboard.tsx`.

## Adjacent work already in place (not in the 7 bullets, but required to support them)
- Admin verification queue for pending managers and pending listings (`AdminDashboard.tsx`,
  `admin` module) — needed because Phase 1/7 explicitly gate managers/listings on admin review.
- Reviews (rating + comment) on hostels, restricted to students — `reviews` module.
- Full UI pass: shared primitives (`components/ui/*`), Navbar/Footer/AuthLayout,
  loading/empty/error states, 404 page — done 2026-07-09, builds clean
  (`npm run build` in both `backend` and `frontend`).

## Open items / suggested next phases
Nothing in §1.3.1 is outstanding. Candidates if you want to keep going:
- Forgot-password / account recovery
- Image upload (currently `imageUrls` is a plain comma-separated string field)
- Pagination on `/hostels` browse endpoint
- Automated tests (none exist yet in either package)
