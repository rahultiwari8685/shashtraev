# shashraEV — Phase 2 API

Separate Node.js 22+, Express 5 and MongoDB backend for the shashraEV V2 Next.js frontend. This package is backend-only; the frontend ZIP remains unchanged. Vehicle response fields and nine seeded vehicle slugs come from V2's `lib/data.ts`. Demo prices remain USD, mileage is km, and rentals are UTC calendar days with an exclusive return date. The seed is illustrative and is not real inventory.

## 1. Run locally (Windows / PowerShell)

Install Node.js 22+ and MongoDB Community Server and start the MongoDB service. Alternatively, if Docker Desktop is installed, run `docker compose up -d` in this folder for a local development-only MongoDB. Do not use the supplied unauthenticated MongoDB container in production.

```powershell
cd shashraEV-backend
npm install
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copy the generated random string into `JWT_SECRET` in `.env`. Set the database URI and allowed frontend origin. For seeding/admin creation, also set your own admin email and strong password (minimum 12 characters). Do not commit `.env`.

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/shashraEV
FRONTEND_ORIGINS=http://localhost:3000
# Fill JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD with your own values.
```

Run `npm run seed` to create the admin and nine demo vehicles, brands/categories and one article. Re-running the seed does not overwrite existing records. To create only an admin, use `npm run create-admin`. The script does not reset an existing password or promote an existing non-admin account. Remove ADMIN_PASSWORD from `.env` once done. Then:

```powershell
npm run dev
```

Open http://localhost:5000/api/health and http://localhost:5000/api/vehicles in your browser. Your frontend still runs separately at http://localhost:3000. `npm start` runs without watch mode.

## 2. Test the API

Import `docs/shashraEV.postman_collection.json` into Postman. Login with the admin credentials you created. The collection stores admin/customer access tokens as collection variables; do not share exported tokens or set secrets as shared values. The collection includes sample registration, listing retrieval, booking, enquiry, favorite and moderation requests.

```powershell
npm run check
npm test
$env:TEST_MONGODB_URI='mongodb://127.0.0.1:27017'
npm run test:integration
```

Integration test creates and drops a uniquely named temporary database; use a disposable local MongoDB instance and a user allowed to create/drop test databases. The test is skipped if the environment variable is missing. It exercises authorization, publish moderation, filtering, concurrent booking conflicts and cancellation. Run `npm audit` after installing dependencies and address findings before deployment.

## 3. Roles and workflow

- Public: browse published vehicles, dealers, brands, categories, blog and approved reviews; submit enquiries; check rental availability.
- Customer: register/login, favorite vehicles, submit reviews, create rental bookings, view own bookings/enquiries, cancel future bookings.
- Dealer: admin promotes a registered account; dealer can create/edit/archive owned listings and see enquiries and bookings for owned inventory. Listing edits return the listing to pending moderation. Dealer cannot publish or change roles.
- Admin: view dashboard counts, manage non-admin users, approve or reject listings, moderate reviews and enquiries, update bookings and manage taxonomy and blog records. New listings are pending even if created by an admin until published explicitly. Admin creation is CLI-only.

Authentication: `Authorization: Bearer <token>`, access token expires in one hour. No refresh-token or password-reset flow yet. The role and active status are checked from the database on every authenticated request. Passwords are salted with scrypt; JWT key is environment-only. JSON input validation, per-IP rate limits, CORS allowlist, Helmet and restricted fields are included. Rate limits are in-memory and apply per process, not cluster-wide.

## 4. Design choices and limitations

- API base is `/api`; no admin UI or automatic frontend wiring is included. See `docs/FRONTEND-INTEGRATION.md` for the contract. V2 localStorage and static demo data remain unchanged until Phase 3/integration.
- Public vehicle IDs are string slugs compatible with V2; booking/enquiry/user/admin record IDs use MongoDB ObjectIds. Dealer directory is account-based, not V2's static dealer/agent directory. Seed vehicles are owned by the bootstrap admin, while display names match V2's demo dealer labels. Real dealer onboarding requires registration and admin promotion.
- Pictures are external HTTP(S) URLs only. V2 image attribution metadata is retained in `docs/image-credits.json` as supplied, not independently reverified. No binary image upload, image moderation or storage integration. Verify actual model/year and licensing before publishing.
- Currency stays USD to match V2. No taxes, deposits, discounts, payment gateway, refunds or payment records. Sale is an enquiry workflow only. Booking totals are server-calculated in cents; dates are UTC, not per-dealer local time. Pending reservations hold inventory until an admin/customer cancels or admin processes them; there is no automatic expiration or reminder. Same-day cancellation requires support. Availability checks are advisory; a unique partial multikey MongoDB index enforces active day conflicts on creation. Vehicle moderation and booking are separate writes, not a cross-document transaction. Existing bookings are not automatically cancelled when a car is archived or a dealer is deactivated; operators must reconcile them.
- Brands/categories are display taxonomy strings rather than foreign keys. Renaming/deleting taxonomy does not migrate existing vehicles. Reviews are moderated customer submissions, not verified purchases. Enquiry API stores messages but sends no email or SMS.
- Production hardening still required: dependency audit, full integration and load testing, TLS, authenticated private MongoDB, backups, account verification/recovery, log monitoring, shared rate limit store for multiple instances, proper secrets manager, booking lifecycle policies and privacy/legal review. Set `TRUST_PROXY=1` only when exactly one trusted proxy sits in front of the API and direct access is blocked. Restrict network access and keep ports 27017/5000 private behind the reverse proxy. No credentials are bundled.

## Verification at delivery

19 JavaScript files syntax-checked; 5 dependency-free unit tests passed. `npm install --package-lock-only` could not reach npm registry (DNS EAI_AGAIN), so no lockfile was generated and live Express/MongoDB integration could not be executed here. Generate and commit `package-lock.json` locally after a successful install. This is an implementation starter, not a verified production deployment.
