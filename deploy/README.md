# Stazy — run the app

Everything you need is in this folder. You don't need Node.js, PostgreSQL, or
the source code installed — only Docker.

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/Mac)
  or Docker Engine + the Compose plugin (Linux). Make sure it's running.

## 1. Start everything

Open a terminal in this folder and run:

```bash
docker compose up -d
```

The first run downloads the images and takes a minute or two. It sets up:
- A PostgreSQL database
- The Stazy backend API
- The Stazy web app
- Sample ("seed") data — hostels, students, managers, an admin — so there's
  something to look at immediately

## 2. Open the app

Go to **http://localhost:5173** in your browser.

## 3. Log in

Every seeded account uses the password **`Password123!`**. A few to try:

| Role    | Email                          |
|---------|---------------------------------|
| Admin   | `admin@stazy.app`               |
| Manager | `bilal.manager@example.com`     |
| Student | `ayesha.student@example.com`    |

(Full list in `database/seed.sql` if you want to see every seeded account.)

You can also register a brand-new account from the app itself — student
accounts are usable immediately; manager accounts need the admin to verify
them first (log in as the admin above to do that).

## Stopping / resetting

Stop everything (keeps your data for next time):
```bash
docker compose down
```

Start it again later:
```bash
docker compose up -d
```

Wipe everything and start completely fresh (deletes all data, re-seeds from
scratch next time you run `up`):
```bash
docker compose down -v
```

## If port 3000, 5173, or 5432 is already used on your machine

Set a different port before starting, e.g.:
```bash
FRONTEND_PORT=5180 BACKEND_PORT=3050 POSTGRES_PORT=5450 docker compose up -d
```
Then open `http://localhost:5180` instead. (If you change `BACKEND_PORT`,
the app's built-in copy is still pointed at `localhost:3000` internally, so
leave `BACKEND_PORT` alone unless you also know you need to change it.)

## Troubleshooting

- **"port is already allocated"** — something else on your machine is using
  that port. Use the port override above, or stop the other program.
- **Frontend loads but shows a network/login error** — the backend may still
  be starting up. Wait ~15 seconds after `docker compose up -d` and refresh.
- **Nothing works and you want to start over** — run `docker compose down -v`
  then `docker compose up -d` again.
