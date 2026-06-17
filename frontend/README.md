# MedSync frontend

MedSync is a responsive React 19 + Vite healthcare workspace built around calm, practical everyday care. It uses typed mock services, TanStack Query, local persistence, and a FastAPI-ready API boundary.

## Run locally

From the repository root:

```bash
npm install
npm run dev
```

The Vite app is rooted at `frontend/`. Use `npm run build` for the strict TypeScript and production build check.

To enable the future FastAPI integration, create `frontend/.env.local` with `VITE_API_URL=http://localhost:8000`. When the value is absent, feature services use the local mock repository and no network request is made.

Run the focused test suite with `npm test`, or use `npm run test:watch` while developing.

## Structure

- `src/app`: router, providers, auth context, and protected role guards
- `src/components`: layout, UI primitives, and shared health components
- `src/pages`: routed patient, seller, auth, marketplace, and care experiences
- `src/services`: typed API client, local mock repository, feature services, and TanStack Query hooks
- `src/types`: strict shared domain types
- `tests`: Vitest and React Testing Library coverage for protected routing and core mock mutations

## Main routes

Public routes are `/`, `/login`, and `/signup`. Protected patient routes include `/dashboard`, `/medications`, `/vaccinations`, `/marketplace`, `/medicine/:productId`, `/cart`, `/checkout`, `/order-confirmation`, `/orders`, `/nutrition`, `/community`, `/hospitals`, `/healthbot`, `/care-circle`, `/health-passport`, and `/settings`. Role routes are `/seller`, `/care-circle`, and `/admin`. Mock signup/login redirects patient, seller, caregiver, and admin users to their role home.

## Mock behavior

Mock records start from `src/services/mockData.ts` and are copied into a small local repository. Writes are persisted under `localStorage` keys prefixed with `medsync:` and query caches are updated or invalidated through `src/services/hooks.ts`. This makes medication actions, cart/order flows, meal logs, posts, saved hospitals, care permissions, passport sharing, notifications, and theme preferences survive a refresh without a backend.

Seller users can update order status across Pending, Packing, Out for delivery, Delivered, Cancelled, and Awaiting prescription, and edit inventory quantities with low-stock thresholds. Admin users can approve or reject prescription reviews and resolve community reports; both queues persist locally. Health Passport download creates a browser-generated plain-text emergency profile file containing the current emergency details. Theme controls cycle through light, dark, and system mode; system mode follows `prefers-color-scheme` and the selection persists locally. The topbar bell shows mock medication, vaccine, order, and Care Circle notifications.

Backend-dependent work still pending includes real identity/session security, PostgreSQL persistence, prescription verification, payment processing, delivery tracking, hospital geocoding/maps, production notifications, and any clinical/AI decision support. The frontend API client is ready for those FastAPI endpoints when they are available.
# Design and launch requirements

Project-wide rules are recorded in ../AGENTS.md. The release gate is ../LAUNCH_CHECKLIST.md.
The frontend is still a local demo, not a production health service.

- Public routes: /privacy and /terms. Both are development drafts describing actual browser storage
  and simulated workflows, not legal approval or compliance claims.
- Replace the drafts with reviewed policies containing real operator/contact/hosting details before launch.
- Custom domain and HTTPS remain unverified. Do not publish until the launch checklist is satisfied.
- The landing page uses factual feature descriptions and no fabricated social proof.
- Product ratings, hard-coded dashboard scores, decorative metric charts and fake service-health metrics
  are no longer displayed. Local sample records are explicitly labeled.
- Solid backgrounds and modest button corners replace decorative gradients and rounded capsule controls.
- Fonts use local fallbacks rather than third-party font requests. The favicon is a simple MedSync mark.
- Product-rule tests run with npm test from the repository root. Build with npm run build.
- No deployment or DNS changes were made during this cleanup.
