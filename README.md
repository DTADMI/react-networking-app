# RoyalNet — Full‑Stack App (React + Node/Express + Firestore)

This repository hosts both the web client and the API server for a social networking application with multiple messaging experiences, including a Marco‑Polo–style asynchronous video messaging feature (“Video Polos”) that is gated for subscribers.

The documentation below will help a complete beginner set up the project from scratch, run it locally, test it, and deploy the parts either together or independently. It also explains the architecture, technology choices, and possible future improvements. This README is designed to be exportable to PDF and presentable to others.

Contents
- Quick start (TL;DR)
- Project structure
- Running locally (integrated and standalone)
- Testing
- Building and deploying (options: single service or separate frontend/backend)
- Configuration (env variables)
- Features overview (with subscriber gating and safety)
- Architecture and rationale (pros/cons and alternatives)
- Technology stack (pros/cons and alternatives)
- Accessibility, security, safety, and cost controls
- Troubleshooting
- Roadmap and future improvements

---

## Quick start (TL;DR)

Prerequisites:
- Node.js 20 LTS installed
- A Google Cloud project (optional for production) or local Firestore Emulator (optional for development)

Steps:
1) Clone and install
```
git clone <this-repo>
cd react-networking-app
npm install
cd server && npm install && cd ..
cd client && npm install && cd ..
```
2) Configure minimal environment
- Client: create `client/.env` with:
```
VITE_API_BASE=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=dummy-google-client-id
```
- Server: create `server/.env` with at least:
```
PORT=4000
JWT_SECRET=dev-secret-please-change
FRONTEND_ORIGIN=http://localhost:5173
COOKIE_NAME=royalnet_session
COOKIE_SECURE=false

# Optional (if using real Firestore service account). For local dev you can skip and use the emulator.
SERVER_FIREBASE_CREDS_PRIVATE_KEY=
SERVER_FIREBASE_CREDS_TYPE=
SERVER_FIREBASE_CREDS_PROJECT_ID=
SERVER_FIREBASE_CREDS_PRIVATE_KEY_ID=
SERVER_FIREBASE_CREDS_CLIENT_EMAIL=
SERVER_FIREBASE_CREDS_CLIENT_ID=
SERVER_FIREBASE_CREDS_AUTH_URI=
SERVER_FIREBASE_CREDS_TOKEN_URI=
SERVER_FIREBASE_CREDS_AUTH_PROVIDER_X509_CERT_URL=
SERVER_FIREBASE_CREDS_CLIENT_X509_CERT_URL=
SERVER_FIREBASE_CREDS_UNIVERSE_DOMAIN=
```

3) Start the API server
```
cd server
npm run dev
```

4) Start the web client in a second terminal
```
cd client
npm run dev
```

5) Sign in and try features
- Open `http://localhost:5173`
- Create or sign in (email/password or Google, depending on your environment)
- Go to Settings → set Content Preferences
- Go to Messages → Video Polos tab
- For subscriber features, mark your user as subscribed (see “Subscriber gating” below)

---

## Project structure

```
react-networking-app/
├─ client/                     # Vite + React (TS) web app
│  ├─ src/
│  │  ├─ components/          # Layout, navbar, UI building blocks
│  │  ├─ pages/               # Route pages (Feed, Messages, Profile, Settings, Subscribe)
│  │  ├─ lib/                 # API wrapper, React Query helpers, uploader, etc.
│  │  └─ ...
│  ├─ index.html
│  └─ ...
├─ server/                     # Node/Express (TS) API server
│  ├─ src/
│  │  ├─ routes/              # Express routers (auth, users, rooms/messages, reports, uploads, subscriptions)
│  │  ├─ services/            # Firestore data services (messages, users, etc.)
│  │  ├─ middleware/          # Auth, rate limiting, subscription gating, validation
│  │  ├─ realtime/            # Socket.io server (optional)
│  │  ├─ app.ts               # Express app initialization
│  │  ├─ server.ts            # HTTP server bootstrap
│  │  └─ firebase.ts          # Firestore Admin initialization
│  ├─ package.json
│  └─ ...
├─ Dockerfile                  # Container for serving the built client
├─ README.md                   # This document
└─ ...
```

---

## Running locally

You can run the client and server either together (integrated) or separately (standalone) depending on your workflow.

### 1) Integrated dev setup (recommended)
- Start server on port 4000: `cd server && npm run dev`
- Start client on port 5173: `cd client && npm run dev`
- Client forwards API calls to `VITE_API_BASE` (see `client/.env`).

### 2) Server‑only (API) standalone
```
cd server
npm install
npm run dev
```
- Verify health: `GET http://localhost:4000/healthz`
- API base: `http://localhost:4000/api`

### 3) Client‑only (web) standalone
```
cd client
npm install
echo "VITE_API_BASE=http://localhost:4000" > .env
npm run dev
```
- Open `http://localhost:5173`

### 4) Firestore (data) options
- Production/remote: set the server `SERVER_FIREBASE_CREDS_*` variables with a service account.
- Local emulator: you can run Firebase emulators (not strictly required for basic flows already implemented). If you use the emulator, point Admin SDK to it via standard Firebase env variables.

---

## Configuration (environment variables)

Client (`client/.env`):
```
VITE_API_BASE=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=<your-google-oauth-client-id-or-dummy>
```

Server (`server/.env` minimal):
```
PORT=4000
JWT_SECRET=change-me
FRONTEND_ORIGIN=http://localhost:5173
COOKIE_NAME=royalnet_session
COOKIE_SECURE=false

# Optional: Service account for Firestore in production
SERVER_FIREBASE_CREDS_PRIVATE_KEY=
SERVER_FIREBASE_CREDS_TYPE=
SERVER_FIREBASE_CREDS_PROJECT_ID=
SERVER_FIREBASE_CREDS_PRIVATE_KEY_ID=
SERVER_FIREBASE_CREDS_CLIENT_EMAIL=
SERVER_FIREBASE_CREDS_CLIENT_ID=
SERVER_FIREBASE_CREDS_AUTH_URI=
SERVER_FIREBASE_CREDS_TOKEN_URI=
SERVER_FIREBASE_CREDS_AUTH_PROVIDER_X509_CERT_URL=
SERVER_FIREBASE_CREDS_CLIENT_X509_CERT_URL=
SERVER_FIREBASE_CREDS_UNIVERSE_DOMAIN=
```

Optional flags and settings are defined throughout `server/src/config.ts` and feature flags (`server/src/flags.ts`) if present.

---

## Features overview

Key user‑facing features:
- Auth: Google OAuth code flow and email/password (server routes under `/api/auth` and `/api/auth/*`).
- Messaging: traditional text messages in rooms, plus a separate “Video Polos” experience.
- Video Polos (subscriber‑only):
  - `POST /api/uploads` — upload a video file (50 MB cap; MIME whitelist)
  - `POST /api/rooms/:roomId/messages/video` — create a video message (requires `consent: true`)
  - `GET /api/rooms/:roomId/messages/video` — list videos; respects user SFW/NSFW preference (NSFW redacted in SFW mode)
- Safety and reporting:
  - `POST /api/reports` — report a message (spam/harassment/illegal/non‑consensual/copyright/other; `consentViolation` flag)
- Preferences:
  - `GET/PUT /api/users/me/preferences` — control content mode (`sfw`/`nsfw`) and NSFW thumbnail blur
- Subscription (mock flow for development):
  - `GET /api/subscriptions/me` — current subscription status and plan
  - `POST /api/subscriptions/checkout { plan }` — starts checkout (mock: marks user subscribed)
- Client UI:
  - Messages page has tabs: Chats | Chat Rooms | Dating | Video Polos
  - Top‑right dropdown and Profile page include Subscribe/Manage actions
  - Settings includes Content Preferences and media tips

Subscriber gating:
- Server‑side enforced via middleware `requireSubscription` on video endpoints.
- To try subscriber features locally, set your Firestore user document: `subscribed: true` or call `POST /api/subscriptions/checkout` from the Subscribe page.

---

## Testing

Server (from `server/`):
- Unit/integration tests (Vitest):
```
npm run test
```
- Continuous (with coverage):
```
npm run test:ci
```
- Lint:
```
npm run lint
```

Client (from `client/`):
- Linting is handled via ESLint/TypeScript in the Vite pipeline. Add Vitest/RTL tests as needed.

Manual QA scenarios to try:
- Non‑subscriber vs subscriber in the Video Polos tab (upload gated)
- Preferences `sfw` vs `nsfw` affecting list redaction
- Reporting a message
- Auth flows (sign in/out, switch account)

---

## Building & deploying

You can deploy the client and server as separate services, or bundle behind one origin depending on your platform.

### Option A — Deploy client (static) to Cloud Run
This repository includes a root‑level `Dockerfile` that serves the built client with SPA fallback.

Steps:
1) Configure GitHub Actions secrets (example):
   - `GCP_PROJECT_ID`, `GCP_REGION`, `ARTIFACT_REPO`, `SERVICE_NAME`, `GCP_SA_KEY`
   - `VITE_API_BASE` (the server URL) and `VITE_GOOGLE_CLIENT_ID`
2) Build and deploy via the provided workflow (if present) or run locally:
```
cd client
npm ci
npm run build
npx serve -s dist -l 8080
```

### Option B — Deploy server (API) to Cloud Run or similar
From `server/`:
```
npm ci
npm run build
node dist/server.js
```
Containerize using your platform’s buildpacks or a Dockerfile (not provided here for server; simple Node base image works). Set env variables listed above. Ensure cookies are set with `SameSite=None; Secure` when cross‑site.

### Option C — Single origin proxy
Host client and place the API under the same domain using a reverse proxy or gateway; set `VITE_API_BASE` to a relative path or same origin.

---

## Architecture & rationale

High‑level design:
- Client: React 19 + Vite + TypeScript + Tailwind v4
- Server: Express 5 + TypeScript; Firestore (Firebase Admin) for data; Zod for validation; Helmet, Rate‑Limiters, Cookie sessions (JWT)
- Realtime (optional): Socket.io with Redis adapter (can be disabled)

Why this architecture:
- Simplicity and velocity: Vite + React for fast DX and HMR; Express + Firestore for quick iteration without heavy migrations.
- Cost‑effective: Firestore scales down to 0; static client hosting is cheap; uploads are served statically with cache headers.
- Security and safety first: server‑side gating, zod validation, rate limits, CSP, content preferences, reporting.

Pros:
- Rapid development, easy onboarding, strong typing end‑to‑end.
- Minimal ops for small teams; straightforward to move to managed hosting.

Cons:
- Firestore pricing patterns require care (reads/writes); consider indexes.
- Express is unopinionated (you own structure and conventions).

Alternatives considered:
- Next.js full‑stack: great DX/SSR/ISR, but ties client/server lifecycles and increases bundle complexity for this use case.
- NestJS server: strong architecture and DI, but more boilerplate and steeper learning curve.
- SQL (Postgres) + Prisma: excellent relational modeling and migrations; requires DB ops; overkill for simple collections early on.
- Storage/CDN for uploads (S3/GCS) instead of local: recommended for production; local disk used for quick dev.

---

## Technology stack (details, pros/cons)

Client
- React 19 + TypeScript — predictable UI, strong typing; huge ecosystem.
- Vite — lightning‑fast dev server; simple config; ES modules; great DX.
- Tailwind CSS v4 — rapid, consistent styling; small runtime cost; design tokens.
- React Query — robust async state and caching; retries/stale times built‑in.

Server
- Express 5 — battle‑tested; flexible middleware; minimal overhead.
- TypeScript — safer refactors; better API contracts.
- Firebase Admin (Firestore) — managed NoSQL; easy to start; server‑side security assumes trusted environment.
- Zod — runtime validation and type inference; safer endpoints.
- Helmet/CORS/Rate‑limit — essential security hardening.
- Multer — controlled uploads with size/MIME checks; can be swapped for direct‑to‑cloud.
- Socket.io (+ Redis adapter) — optional realtime; scalable with Redis if needed.

Alternatives and trade‑offs
- UI libs (Radix/UI, MUI, shadcn/ui) — can speed up; Tailwind chosen for control and small deps.
- Auth providers (Auth0/Supabase/Firebase Auth) — reduce custom auth code but add platform coupling/cost.
- ORMs (Prisma/Drizzle) — only relevant with SQL; Firestore chosen for simplicity initially.

---

## Accessibility, security, safety, and cost

Accessibility (A11y)
- Semantic HTML, label/aria on tabbed interfaces, keyboard navigable controls, focus styles.
- Future: captions upload (VTT) for videos; high‑contrast themes.

Security
- JWT in httpOnly cookies; `requireAuth` middleware; CSRF risk minimized by same‑site dev and CORS rules.
- Helmet (CSP, frameguard, nosniff, etc.); rate limits; error sanitization.

Safety
- Consent flag for video posting; reporting endpoint with structured categories; SFW/NSFW filtering with user controls and redactions.

Cost controls
- Upload size caps; MIME whitelist; static caching; redaction prevents unnecessary bandwidth for NSFW when SFW mode.

---

## Troubleshooting

- 401 Not authenticated: ensure cookies are set, correct `FRONTEND_ORIGIN`, and browser not blocking third‑party cookies.
- 402 Subscription required: mark your user as subscribed or use the Subscribe page (mock checkout) to toggle subscription.
- CORS issues in dev: ensure `FRONTEND_ORIGIN` in server `.env` matches Vite URL.
- Firestore credentials: for local dev, you can omit service account and use emulator; for production, set all `SERVER_FIREBASE_CREDS_*` fields.

---

## Roadmap and future improvements

- Video processing worker:
  - Generate thumbnails and duration (FFmpeg) server‑side.
  - Optional NSFW detection and automated redaction tags.
- Realtime updates:
  - `video:new` socket event and room subscriptions for instant updates.
- Device & media settings:
  - Camera/mic selection, max upload resolution, Wi‑Fi only toggle; persist in `users/{uid}.preferences.media`.
- Per‑room policies:
  - Room owners mark SFW‑only; server enforces `nsfw=false` in that room.
- Payments provider integration:
  - Replace mock checkout with Stripe/Paddle/App Store Billing; add webhooks to update `subscription`.
- Storage
  - Swap local disk uploads with S3/GCS + CDN; signed URLs; lifecycle policies for cost control.
- E2E tests
  - Playwright/Cypress coverage for auth, messaging, upload gating, and subscriptions.

---

## Exporting this document to PDF

- Use your code host’s “Download as PDF” or a Markdown‑to‑PDF tool (e.g., `md-to-pdf` or VS Code’s Markdown PDF extension).
- Ensure “Print background graphics” is enabled to preserve code blocks and emphasis.
- This README avoids overly wide tables and uses standard Markdown for clean PDF export.

---

## Appendix: Useful scripts

Client (`client/`)
- `npm run dev` — Vite dev
- `npm run build` — build for production
- `npm run preview` — preview built client

Server (`server/`)
- `npm run dev` — tsx dev server with nodemon
- `npm run build` — compile TypeScript
- `npm start` — run compiled server
- `npm run test` — run vitest
- `npm run lint` — ESLint across TS files

Deployment
- Dockerfile at repo root serves built client on port 8080 (SPA fallback enabled). Point `VITE_API_BASE` to your API.