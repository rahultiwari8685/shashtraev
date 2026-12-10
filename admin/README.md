# shashraEV Admin — Phase 3

A standalone React + Vite administration frontend for the existing shashraEV Phase 2 Express/MongoDB API. No mock dashboard data. The existing backend enforces admin permissions, and the frontend uses the actual admin endpoints and data structures. Original orange/white dashboard design, not a licensed template.

## Local setup (Windows PowerShell)

Use Node.js 22 or newer. Keep these as separate sibling folders: `shashraEV-nextjs` (customer website), `shashraEV-backend` (Phase 2), `shashraEV-admin` (this ZIP).

1. Start MongoDB or the backend's Docker Compose configuration. Open the backend folder and confirm its `.env` has a valid MongoDB URI, a generated JWT secret, and `FRONTEND_ORIGINS=http://localhost:3000,http://localhost:5173`. Keep existing values for other variables. Restart the backend after modifying `.env`.
2. If no admin exists, set `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 12 characters) in the backend `.env`, then run `npm run create-admin` in that folder. If you already seeded the backend, use your existing admin account. `npm run seed` is optional for demo data. Never put the admin password or JWT secret into the admin project's `.env`.
3. Run `npm run dev` in the backend folder. Check `http://localhost:5000/api/health` returns `success: true` and database connected.
4. Open this folder (`shashraEV-admin`) in another VS Code terminal:

   ```powershell
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

   Linux/macOS: `cp .env.example .env` instead. The `.env` defaults are `VITE_API_URL=http://localhost:5000/api` and `VITE_WEBSITE_URL=http://localhost:3000`. Open **http://localhost:5173** (not 127.0.0.1 unless you also add that exact origin to backend CORS). Strict port avoids accidental CORS mismatch.
5. Sign in using your Phase 2 administrator email and password. No public admin registration or default credentials are provided.

## Included

- Admin-only login, role check via `/auth/me`, sign-out and automatic logout on authenticated HTTP 401. Bearer token is held in memory only; reload or tab close requires signing in again. The Phase 2 JWT expires after one hour. Logout clears the browser's in-memory token but does not revoke already issued tokens on the server.
- Live dashboard: six real totals, recent bookings and enquiries, refresh, navigation shortcuts.
- Vehicles: server-side status filters, paging, create/edit specs, URL-based main/gallery images, rental pricing, status moderation, featured toggle and archive. Create always produces a pending record; publish via Status. Archived listings must be restored to another status before editing. The admin can restore archived records using the existing backend endpoint.
- Users and dealers: list, change customer/dealer role, suspend/activate non-admin accounts. Existing backend forbids editing admin accounts.
- Bookings: review details, confirm/cancel/complete according to backend transition rules. Completion requires UTC date >= end date. IDs are shown as provided by backend, not guessed names.
- Enquiries: read full messages, update status. Reviews: read full comment, rating, moderation status.
- Brands/categories: create, edit names and custom slugs, delete with confirmation. These are taxonomy records; vehicle make and body fields are strings in Phase 2, not referenced IDs. Renaming a taxonomy record does not rewrite vehicle records.
- Blog: create/edit title, text, slug, image URL and draft/published status; delete confirmation. Blank image on edit leaves it unchanged (backend does not accept clearing photo). Content treated as plain text.
- Responsive sidebar, mobile navigation, accessible native modal dialogs, loading/empty/error states, local search of the current server page, paginated API requests, and validation messages. Search is deliberately labelled current-page search; backend admin endpoints do not expose global search.

## Build and tests

```bash
npm test
npm run build
npm run preview
```

`npm test` uses Node built-in tests for API formatting, authorization error handling, vehicle payload validation and booking state transitions. It does not require MongoDB or npm dependencies. `npm run build` requires installing dependencies. The bundled `docs/TEST-CHECKLIST.md` describes real integration testing. Registry DNS was unavailable during creation; actual Vite build/browser rendering and live MongoDB testing have not been performed. Source JSX syntax and unit tests were checked, not full integration.

## Production

Set production `VITE_API_URL` (HTTPS, e.g. `https://api.example.com/api`) and `VITE_WEBSITE_URL` before running `npm run build`. Add your exact admin HTTPS origin to backend `FRONTEND_ORIGINS`, serve `dist/` using Nginx, and keep the backend separate. Hash navigation does not need SPA rewrite rules beyond serving index at the app root. Do not expose MongoDB publicly. Use HTTPS for both admin and API, apply security updates, and set a restrictive Content Security Policy appropriate to your API and approved image hosts. The Vite variables are public at build time. Use a trusted image host: entering an image URL requests it from the browser. Review Phase 2 security and booking lifecycle before launch.

## Scope limits

No payment/refund management, image upload service, email notifications, password reset, settings API, admin account CRUD or server-side token revocation exists in Phase 2. These are intentionally not simulated. Frontend V2 customer pages remain separate and are not connected to live APIs by this ZIP (Phase 4). USD pricing matches the existing backend; no currency conversion. No automatic booking expiry is implemented by Phase 2. No backend changes are required for this dashboard provided CORS is set correctly.
