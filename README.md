# grippy frontend

The web frontend for **Grippy**, a calm, color-coded todo app. It is a separate
repository from the Go backend:

- Frontend: `https://github.com/m0nt1g3m/GrippyWebsite` (this repo)
- Backend: `https://github.com/m0nt1g3m/Grippy`
- Target public URL: `https://grippy.work.gd`

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- No UI framework — the design system lives in `src/app/globals.css`
- `@fontsource-variable/manrope` (bundled locally, no runtime font requests)

## Local development

Requirements:

- Node.js 22+
- The Go backend running on `http://localhost:8080` (or set `API_PROXY_TARGET`)

```bash
cd GrippyWebsite
npm ci
cp .env.example .env.local   # optional, defaults already target localhost:8080
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The quickest way to run the real backend (PostgreSQL, Redis, migrations, and
the Go API) is from the backend repository:

```bash
cd Grippy
docker compose -f docker-compose.yml -f docker-compose.local.yml --env-file .env.prod up -d --build
```

The local overlay publishes the API on `http://127.0.0.1:8080`, enables debug
mode so the refresh cookie works over plain HTTP, and allows
`http://localhost:3000`. Data lives in the `grippy_pgdata` Docker volume and
survives container restarts. The database starts empty; create the first
account on `/register`.

The browser only talks to the frontend origin. Next.js rewrites `/api/v1/*` to
the Go backend, which keeps the httpOnly `refresh_token` cookie first-party and
avoids CORS entirely during normal use.

The frontend uses `GET /api/v1/todo/list` to load the user's tasks. That endpoint
is part of the backend repository.

### Configuration

| Variable               | Default                 | Purpose                                      |
| ---------------------- | ----------------------- | -------------------------------------------- |
| `API_PROXY_TARGET`     | `http://localhost:8080` | Backend used by the Next.js rewrite proxy    |
| `NEXT_PUBLIC_API_BASE` | _(empty)_               | Optional direct backend URL, bypasses proxy  |

`API_PROXY_TARGET` is read when the app is built, because Next.js serializes
rewrite destinations into the production output. Restart the dev server or
rebuild the image after changing it.

If `NEXT_PUBLIC_API_BASE` is set, the backend must allow the frontend origin in
`CORS_ALLOWED_ORIGINS`, and the refresh cookie is sent cross-origin.

### CORS

For the normal setup (local Next.js proxy or same-domain EdgeProxy routing) the
API calls are same-origin, so no CORS configuration is required.

For external browser clients, set the backend environment variable to a
comma-separated list of allowed origins:

```env
CORS_ALLOWED_ORIGINS=http://localhost:3000,https://grippy.work.gd
```

Non-browser clients such as curl, Postman, or a mobile app do not need CORS.

## Docker

### Local Docker

The base compose file runs the frontend on `http://localhost:3000` and expects
the backend on the Docker host at `http://localhost:8080`:

```bash
docker compose up -d --build
```

The backend is reached through `host.docker.internal:8080`. The proxy target is
a build argument, so rebuild after changing it:

```bash
API_PROXY_TARGET=http://host.docker.internal:8080 docker compose up -d --build
```

### EdgeProxy / production overlay

`docker-compose.edge.yml` is the production overlay for a host behind
[EdgeProxy](https://github.com/m0nt1g3m/EdgeProxy). It removes the published host
port and attaches the container to the shared `proxy_net` and `grippy_app`
networks:

```bash
docker compose -f docker-compose.yml -f docker-compose.edge.yml up -d --build
```

Prerequisites on the server:

- Docker network `proxy_net` exists and is shared with EdgeProxy.
- The backend compose project has created the external network `grippy_app`.
- EdgeProxy routes `grippy.work.gd` to `grippy_frontend:3000`.
- The API can be routed separately on the same domain, for example
  `location /api/ { proxy_pass http://grippy_backend:8080; }`, so external
  clients can use the API without the frontend UI.

The frontend container is not involved in API requests when EdgeProxy routes
`/api/` directly to the backend.

## Scripts

```bash
npm run dev        # development server
npm run build      # production build (standalone output)
npm run start      # serve the production build
npm run typecheck  # tsc --noEmit
```

Convenience tasks are also available through `Taskfile.yml`:

```bash
task dev
task typecheck
task build
task up          # local Docker
task up-edge     # EdgeProxy overlay
task logs
```

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests:

- installs from `package-lock.json`
- runs `npm run typecheck`
- runs `npm run build`
- builds the Docker image
- publishes `ghcr.io/m0nt1g3m/grippywebsite:latest` and a SHA tag on `main`

## Structure

```
src/
  app/
    (app)/          # authenticated shell: Today, Calendar, Profile
    (auth)/         # sign in / sign up
    globals.css     # design tokens and every component style
  components/       # shell, cards, forms, modal, week rail
  lib/
    api.ts          # fetch layer, single-flight refresh, proxy-relative URLs
    auth.tsx        # session restore + auth actions
    auth-validation.ts # form validation and friendly auth error mapping
    todos.tsx       # optimistic CRUD state and deterministic card colors
    dates.ts        # local-date helpers (no timezone surprises)
    palette.ts      # six pastel card themes
```

## Notes

- The backend has no due-date field. Tasks are grouped and placed on the calendar
  by the day they were **created**; the UI says so explicitly.
- Card colors are assigned to keep the six pastel themes evenly distributed and
  persisted in `localStorage`, so a task keeps its color between visits.
- The access token is kept in memory only. A page load restores the session with
  the httpOnly refresh cookie; concurrent 401s share one refresh request.
