# Jiji Foods

Jiji Foods is a mobile-first food-commerce foundation with a React/TypeScript frontend and an independent Express/TypeScript API. Customer, vendor, and rider workspaces have separate route namespaces and layouts. Feature workspaces remain explicit placeholders until their database models and workflows are defined.

## Requirements and setup

- Node.js 22.12 or newer
- PostgreSQL 14 or newer

From the repository root:

```sh
npm install
npm --prefix frontend install
npm --prefix backend install
cp .env.example backend/.env
```

Set a real PostgreSQL `DATABASE_URL` and a cryptographically random `JWT_ACCESS_SECRET` of at least 32 characters in `backend/.env`. The example secret is intentionally invalid. Generate Prisma Client and create the initial database migration after PostgreSQL is available:

```sh
npm run db:generate
npm run db:migrate
```

Start each application independently in separate terminals:

```sh
npm run dev:backend
npm run dev:frontend
```

The API listens on port 4000 by default; Vite serves the frontend on port 5173 and proxies `/api` to the API. `GET /api/health` is a liveness endpoint and does not require a database connection. For phone testing over a local network, add the frontend's exact origin to `CORS_ORIGINS` and configure Vite to listen on the development machine's network interface.

## Project layout

- `frontend/src/app` contains routing and the in-memory authentication provider.
- `frontend/src/features` owns authentication and separate customer, vendor, and rider pages/layouts/styles.
- `frontend/src/styles/global.css` remains the single source of truth for the established Jiji Foods color tokens.
- `frontend/src/assets/images` contains the existing food imagery.
- `backend/src` contains Express configuration, middleware, authentication, restaurant discovery, vendor profile, and route modules.
- `backend/prisma/schema.prisma` defines PostgreSQL users, role profiles, restaurants, and refresh-token persistence.
- `scripts/auto-push.js` and `.vscode/tasks.json` retain the repository's existing auto-push workflow.

## Authentication and security

- Passwords are hashed with bcrypt; request bodies are validated with Zod.
- Access JWTs are short-lived and held in frontend memory only. They are never stored in `localStorage`.
- Opaque refresh tokens are stored hashed in PostgreSQL, rotated on use, revoked on logout, and sent only in an HTTP-only `SameSite=Lax` cookie. The cookie is `Secure` in production; replay revokes only the affected session family.
- Auth mutation routes verify the browser `Origin`; CORS uses an explicit origin allowlist. Helmet and API/auth rate limits are enabled.
- Express authenticates access tokens and applies server-side role checks to vendor profile writes. Frontend route guards are UX only.

## Commands

| Command                | Purpose                        |
| ---------------------- | ------------------------------ |
| `npm run dev:frontend` | Start Vite                     |
| `npm run dev:backend`  | Start the API with `tsx` watch |
| `npm run typecheck`    | Type-check both projects       |
| `npm run build`        | Build frontend and backend     |
| `npm test`             | Run both Vitest suites         |
| `npm run lint`         | Run ESLint                     |
| `npm run format:check` | Verify Prettier formatting     |
| `npm run db:validate`  | Validate Prisma schema         |

## Scope and outstanding work

The old JavaScript API's vendor/order routes were not migrated: they had no server-side authentication or ownership checks, and their database schema was not available. The new API deliberately does not retain those insecure routes. Product inventory, order processing, rider dispatch/availability, payment, analytics, profile/address management, and password reset remain unavailable rather than returning mock data. Password recovery requires an email provider and persisted one-time reset tokens before it can be enabled.

No database migration has been applied and no live PostgreSQL credentials are included. Configure `DATABASE_URL`, run `npm run db:migrate`, and verify deployment-specific cookie/CORS settings before production. Rotate credentials previously committed to Git history; removing them from the current source does not remove them from history.
