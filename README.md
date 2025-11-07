# RoyalNet — React + Vite + TypeScript + Tailwind

A social networking front-end built with Vite 6, React 19, TypeScript, and Tailwind CSS v4. Includes authentication flows (Google OAuth code flow + email/password), protected routes, responsive navbar with profile menu, and is ready to deploy to Google Cloud Run via GitHub Actions.

## Features
- Vite + React + TypeScript
- Tailwind CSS v4
- Public Home page that invites to Sign in / Create account
- Sign In page with Google or Email/Password; redirects to `/`
- Protected routes: `/feed`, `/messages`, `/profile`, `/settings`
- Top-right dropdown menu with Profile, Switch account, and Sign out
- SPA production build with static server (serve) for Cloud Run

## Requirements
- Node.js 18+ (tested with Node 20)
- Backend implementing:
  - `POST /auth/google/code` — exchanges auth code for a session (sets httpOnly cookie)
  - `POST /auth/login` — email/password login
  - `POST /auth/logout` — clears the session
  - `GET /auth/me` — returns current user or 401

## Environment variables
Create a `.env` file (or see `.env.example`):
```
VITE_API_BASE=http://localhost:4000
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

These are consumed at build time by Vite and at runtime by the app.

## Scripts
- `npm run dev` — start Vite dev server
- `npm run build` — build for production
- `npm run preview` — preview the production build locally
- `npm run lint` — run ESLint

## Local development
1. `npm install`
2. Set up `.env` with the variables above
3. `npm run dev`

## Deploy to Google Cloud Run
This repo includes a `Dockerfile` and a GitHub Actions workflow to build and deploy the app.

### Prerequisites
- A Google Cloud project with Cloud Run enabled
- An Artifact Registry repository for container images (e.g. `web`)
- A service account with permissions: Artifact Registry Writer, Cloud Run Admin, and Service Account User
- Create the following GitHub repository secrets:
  - `GCP_PROJECT_ID` — your GCP project id
  - `GCP_REGION` — e.g. `us-central1`
  - `ARTIFACT_REPO` — Artifact Registry repo name (e.g., `web`)
  - `SERVICE_NAME` — Cloud Run service name (e.g., `royalnet-web`)
  - `GCP_SA_KEY` — JSON key for the service account (or switch to Workload Identity)
  - `VITE_API_BASE` — backend base URL for production
  - `VITE_GOOGLE_CLIENT_ID` — Google OAuth client id for production

### How it works
- GitHub Actions workflow: `.github/workflows/deploy-cloud-run.yml`
  - Installs deps, lints, and builds
  - Authenticates to Google Cloud
  - Builds a Docker image with Vite build args for env vars
  - Pushes image to Artifact Registry
  - Deploys to Cloud Run with `--allow-unauthenticated` and `--port=8080`
- Docker image serves the static `dist` using `serve -s`, which includes SPA fallback for client-side routing.

### Triggering a deploy
- Push to `main` or run the workflow manually ("Run workflow")

## Notes
- Update `VITE_API_BASE` in your secrets to point to the correct backend URL reachable from Cloud Run.
- Ensure your backend sets/reads cookies with appropriate domain and `SameSite=None; Secure` if accessed cross-site.
- If you need a dedicated Sign Up page, add a route `/signup` reusing the email/password flow.