# Architecture notes

## Runtime boundaries

`frontend/` and `backend/` have independent package manifests and runtime scripts. The frontend calls the API through Vite's `/api` proxy in development. The backend does not serve the frontend build, so each application can be deployed independently.

The shared brand stylesheet is `frontend/src/styles/global.css`. Feature styles consume its existing color variables; `tokens.css` was removed to prevent a second, conflicting palette.

## Authentication lifecycle

Registration and login create database-backed users, hash passwords with bcrypt, and return a short-lived access JWT. The browser keeps that JWT in module memory and sends it in the `Authorization` header. The refresh token is an opaque random value; only its SHA-256 hash is stored in PostgreSQL. The raw value is sent in an HTTP-only cookie scoped to `/api/auth`.

Refresh atomically revokes the presented token and stores a replacement in the same session family. A replay or expired token invalidates active refresh tokens for that family without logging out other devices. Logout revokes the presented refresh token. Mutating cookie-authenticated routes require an allowlisted `Origin`; the cookie uses `SameSite=Lax` and is `Secure` in production.

## Authorization and feature boundary

The API derives identity and role from a verified JWT. Vendor profile writes require the `VENDOR` role and use the authenticated user ID rather than a caller-supplied ID. Frontend role guards only improve navigation and are not an authorization boundary.

Only the initial profile/restaurant models and the vendor profile write are implemented. Product/order/payment/delivery models and endpoints require explicit business rules and migrations; unfinished screens state that these features are unavailable instead of using mock data.
