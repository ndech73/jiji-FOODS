# Jiji Foods

Jiji Foods is a food-commerce frontend built with React, strict TypeScript, and Vite. Its public pages and customer, vendor, and rider workspaces are organised by feature, with separate layouts and route trees for each role.

## Run locally

Use Node.js 22.12 or newer.

1. Copy `.env.example` to `.env` and set your local PostgreSQL connection values. Configure SMTP values if password reset email should be enabled.
2. Install dependencies with `npm install`.
3. Start the API with `npm run start:api`.
4. In another terminal, start the frontend with `npm run dev`.

Vite proxies `/api` requests to `http://localhost:4000`. The Express server serves the Vite production build from `dist` after `npm run build`; direct links to application routes are also served by the SPA entry point.

## Project structure

- `src/app` contains application routing, providers, and frontend route guards.
- `src/components/shared` contains shared presentation components.
- `src/features/auth`, `customer`, `vendor`, and `rider` own their pages, layouts, styles, and relevant services/types.
- `src/services` and `src/types` contain shared API and identity contracts.
- `src/styles` contains shared design tokens and global styles.
- The legacy static HTML, CSS, and page scripts have been removed; the auto-push watcher remains in `scripts/`.
- `server.js` retains the existing Express API.

## Checks and integration status

- `npm run typecheck` runs the strict TypeScript project checks.
- `npm run build` type-checks and builds the frontend.
- There is no automated component or end-to-end test suite yet.
- `npm audit` currently reports one high-severity Nodemailer issue; the available fix requires a major-version upgrade and has not been applied.

Authentication screens call the existing API. The API now accepts customer, vendor, and rider roles when registering accounts and supports role selection during login. The database role column must allow those values; no schema migration is included. Vendor menu, order, and store-name screens use the existing endpoints.

Restaurant discovery, customer-scoped order history, checkout/payments, saved addresses, product create/update/delete, order processing, vendor analytics, and rider dispatch/availability/earnings need backend endpoints and are shown as unavailable rather than filled with mock data.

Frontend route guards are for navigation and user experience only. The existing API does not issue or verify authenticated sessions and does not enforce role ownership on its role-specific endpoints. Those endpoints must be secured server-side before production use; local storage and frontend role checks are not an authorization boundary.

Database and mail settings are read from environment variables instead of source code. Rotate any credentials that were previously committed: changing the current source does not remove a credential from Git history.
