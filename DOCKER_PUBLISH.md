# Publishing Stazy images to Docker Hub

This is for you (the maintainer) to build and push the backend/frontend images
whenever the code changes. Clients don't need this file or the source code —
they only need the `deploy/` folder (see `deploy/README.md`).

Docker Hub namespace used below: **`zynalex9`**
- `zynalex9/stazy-backend`
- `zynalex9/stazy-frontend`

## 1. Log in to Docker Hub

```bash
docker login -u zynalex9
```
(Prompts for your password or an [access token](https://hub.docker.com/settings/security) — a token is safer than your account password and can be revoked independently.)

## 2. Build and push the backend

```bash
cd backend
docker build -t zynalex9/stazy-backend:latest .
docker push zynalex9/stazy-backend:latest
```

## 3. Build and push the frontend

The frontend bakes the backend URL into the JS bundle **at build time**
(Vite env vars aren't a runtime thing — see `frontend/Dockerfile`). Since
clients only run `docker compose up -d` and never rebuild the image
themselves, you must decide this URL now, at push time:

- **Default (recommended for "runs on the client's own machine" handoff):**
  `http://localhost:3000/api` — this works because whoever runs
  `docker compose up -d` will have the backend's port published to their own
  `localhost`, so their browser reaches it correctly regardless of whose
  machine built the image.
- **If you're hosting this on a server for others to reach over a network**
  (not local-machine handoff), use that server's real hostname/IP instead,
  e.g. `http://your-server-ip:3000/api`.

```bash
cd frontend
docker build \
  --build-arg VITE_API_BASE_URL=http://localhost:3000/api \
  -t zynalex9/stazy-frontend:latest .
docker push zynalex9/stazy-frontend:latest
```

## 4. (Recommended) Build for multiple CPU architectures

A plain `docker build` only produces an image for your own machine's
architecture (e.g. arm64 if you're on Apple Silicon). If you don't know what
architecture your clients run, build multi-arch with `buildx` instead so it
works everywhere:

```bash
docker buildx create --use --name stazy-builder 2>/dev/null || docker buildx use stazy-builder

cd backend
docker buildx build --platform linux/amd64,linux/arm64 \
  -t zynalex9/stazy-backend:latest --push .

cd ../frontend
docker buildx build --platform linux/amd64,linux/arm64 \
  --build-arg VITE_API_BASE_URL=http://localhost:3000/api \
  -t zynalex9/stazy-frontend:latest --push .
```

## 5. Versioning (optional but recommended)

`:latest` can silently change under a client's feet on their next
`docker compose pull`. Consider tagging a version alongside `latest` so you
can pin a known-good release:

```bash
docker build -t zynalex9/stazy-backend:1.0.0 -t zynalex9/stazy-backend:latest ./backend
docker push zynalex9/stazy-backend:1.0.0
docker push zynalex9/stazy-backend:latest
# same pattern for frontend
```

Then in `deploy/docker-compose.yml`, pin `image: zynalex9/stazy-backend:1.0.0`
instead of `:latest` for a reproducible handoff.

## 6. What to actually hand the client

Give them the **`deploy/` folder only** (zip it or share it directly) — not
the source code. It contains its own `docker-compose.yml` (pulls the images
above instead of building), `database/seed.sql`, and a client-facing
`README.md`. See `deploy/README.md` for exactly what they need to do.

## Updating a running client after a new push

If you push a new `:latest` after a client already has the stack running,
they update with:
```bash
docker compose pull
docker compose up -d
```
Their Postgres data volume is untouched by this — only the backend/frontend
images are refreshed.
