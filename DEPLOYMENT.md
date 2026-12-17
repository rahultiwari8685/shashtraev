# ShashtraEV — Phase 5 CMS update

## Read this first
This is an additive source update for `rahultiwari8685/shashtraev` (admin React/Vite, backend Express 5/Mongoose, frontend Next.js 16). It includes all new CMS source, the eight previously delivered Phase 4 files, and a guarded updater. The repository was inspected through its public file views, but a full Git clone could not be performed from the packaging environment. Use your real Git checkout as the base; do not replace your existing project with an old archive. No GitHub or VPS changes have been made by this package.

**Ports:** Next.js 3007; API 5007; existing MongoDB 27017 (private). Admin is a static Vite build served by Nginx. Existing domain `https://shashtraev.com`, admin `https://admin.shashtraev.com`. The example public API is `https://shashtraev.com/api`; use your actual working API base if it differs.

### Modules
- Homepage overview; 12 sections with heading, description, visibility and up/down ordering.
- Custom hero banners (image, title, description, button, link, active state, order). When none are active the Phase 4 published/featured vehicles appear instead.
- Services and benefits, testimonials, promotional advertisements.
- Manage pages (plain-text content, optional photo, slug, publication and page-specific SEO). `/pages/<slug>`; built-in `about`, `contact`, `faq` get an additional managed content block without removing existing features.
- General settings: name, tagline, logo, favicon, contact details.
- Header/footer navigation, footer copy, social links, default SEO title/description and social sharing image. Custom navigation can supplement or replace core menu links; account and Home links remain. Existing footer newsletter and popular-car sections remain.
- Media library: 5 MB JPEG/PNG/WebP uploads, copy image URLs, archive/restore. The images are stored in MongoDB, not the app checkout; archived images remain publicly accessible so existing links never break. No hard-delete UI. A nominal limit of 200 records prevents unlimited ordinary uploads (not a transactional quota under concurrent upload requests). Signature validation is not a full image decode or malware scan. Only authorized administrators should upload trusted images.

CMS writes require existing administrator JWT and role verification. Public reads filter inactive records. Optimistic revision checking rejects stale saves. All CMS fields are plain text; no executable HTML or SVG uploads. Existing marketplace routes and collections are unchanged. New collections: `cms_content_v5`, `cms_media_v5`. No demo seeding or migrations are required; defaults are returned until the first save. MongoDB users/vehicles/brands/bookings are not modified by the updater.

## 1. Apply to the local project (recommended)
Use Node.js 22 or newer for the project. Use a trusted computer for GitHub/VPS access. Extract this archive outside the Git checkout, e.g. `D:\shashtraev-phase5`.

PowerShell:
```powershell
cd D:\shashtraev
 git status
 git switch -c phase5-cms
node D:\shashtraev-phase5\apply-phase5.mjs D:\shashtraev
```
If the preview says Phase 4 is missing (the original public repository still had the static store when inspected), preview with:
```powershell
node D:\shashtraev-phase5\apply-phase5.mjs D:\shashtraev --with-phase4
```
Read the list of changed files. Commit or separately back up local customizations first. Run the same command with `--apply` (and `--with-phase4` if required):
```powershell
node D:\shashtraev-phase5\apply-phase5.mjs D:\shashtraev --with-phase4 --apply
```
If Phase 4 is already installed the flag is unnecessary and its files are not recopied. The updater replaces `components/home.tsx` with the CMS-aware version based on the prior Phase 4 design. For the old static frontend, `--with-phase4` also replaces the seven other previously delivered integration files. These files are backed up but review any local design edits and reapply them manually. The updater patches the existing admin main, API client, backend app, frontend layout and header/footer in place, preserving existing branding markup and other routes. It refuses unmatched integration anchors and conflicting new files before writing. The backup location is printed, outside the Git checkout. Keep it private. Running the same update again is a no-op on an unchanged project.

**Do not overwrite `.env`, `package-lock.json`, CSS or deployment configs with older versions.** This update adds no npm dependency. The existing backend Zod/Mongoose/Express dependencies are used. Your existing Vite/Rollup setup is preserved.

## 2. Local build/test or staged VPS build
Use each project's current lockfile. Run `npm ci` if dependencies need installing (or `npm install` when no lockfile exists). No MongoDB installation on Windows is required to typecheck/build this update.
```powershell
cd D:\shashtraev\backend
npm run check
npm test
node --test tests/cms.integration.test.js
cd ..\admin
npm test
node --test tests-cms-upload.test.mjs
npm run build
cd ..\frontend
npm run typecheck
npm run build
```
The CMS HTTP test skips without `TEST_MONGODB_URI`. See the isolated database instructions below. For local preview, the backend is expected to be reachable at the configured URL. Do not expose MongoDB to the public internet.

## 3. GitHub
Review `git diff`, `git status` and the new files. Stage only the source files, not any secret or build output. A safe approach:
```powershell
cd D:\shashtraev
git add backend/src/app.js backend/src/cms backend/tests/cms.integration.test.js
git add admin/src/main.jsx admin/src/api.js admin/src/cms.jsx admin/src/cms.css admin/tests-cms-upload.test.mjs
git add frontend/app frontend/components frontend/lib
git diff --cached --stat
git diff --cached --name-only
git commit -m "Phase 5: ShashtraEV CMS and dynamic homepage"
git push -u origin phase5-cms
```
Review and merge the branch into `main` only when ready. If you are intentionally deploying the branch before merging, substitute the branch in the VPS deployment procedure. Do not commit `.env` or `.env.local`.

## 4. VPS deployment (existing checkout)
Use your existing authorized application account and PM2 instance (not a newly created duplicate). If it is still running as root, migrate it to a dedicated application user as a separate maintenance task. Verify the prior VPS security incident has been remediated before production use. Do not restart other PM2 processes or the shared MongoDB service.

### Before deployment
```bash
cd /var/www/shashtraev
git status --short
git rev-parse HEAD
node -v
npm -v
pm2 list
free -h
ss -lntp | grep -E ':3007|:5007|:27017'
curl -fsS http://127.0.0.1:5007/api/health
curl -fsS https://shashtraev.com/api/health
```
Save the current commit hash. Resolve local changes (especially `server.js` and `.env`-related changes) rather than force-resetting. Keep the authenticated MongoDB URI, private JWT secret, admin credentials and port settings unchanged. Ensure `.env` is not served publicly. If possible, make a private database backup using MongoDB Database Tools, specifying the ShashtraEV database only; prompt for the password (do not place it in shell history). Example, assuming the dedicated user's name and authSource are correct:
```bash
umask 077
mkdir -p "$HOME/shashtraev-db-backups"
mongodump --host 127.0.0.1 --port 27017 --username shashtraev_user --authenticationDatabase shashtraev --db shashtraev --archive="$HOME/shashtraev-db-backups/pre-phase5-$(date +%Y%m%d-%H%M%S).archive.gz" --gzip
```
If mongodump is not installed or the backup account lacks access, have the authorized database administrator take a backup. Do not change shared MongoDB auth settings. The CMS adds collections; it does not recreate any marketplace collections.

### Pull and configure
```bash
cd /var/www/shashtraev
git pull --ff-only origin main
```
`backend/.env`: keep existing authenticated URI and JWT; `PORT=5007`, `NODE_ENV=production`, existing CORS allowed origins must include `https://admin.shashtraev.com` and `https://shashtraev.com` (and www if used). The backend must be bound to loopback behind Nginx. Keep existing proxy trust configuration appropriate to your actual proxy chain.

`frontend/.env.local` (merge these lines, not other secrets):
```dotenv
NEXT_PUBLIC_API_URL=https://shashtraev.com/api
CMS_INTERNAL_API_URL=http://127.0.0.1:5007/api
SITE_URL=https://shashtraev.com
```
`admin/.env` (keep the existing working API base if different):
```dotenv
VITE_API_URL=https://shashtraev.com/api
VITE_WEBSITE_URL=https://shashtraev.com
```
The browser API URL is embedded at frontend/admin build time. If your actual API runs at a different public host, use it in both browser configurations and verify CORS. The server-only CMS API can remain loopback.

### Nginx upload limit
Find the existing API reverse proxy without changing its URI mapping:
```bash
nginx -T 2>/dev/null | grep -n -C 8 '127.0.0.1:5007'
```
In the **existing** `/api/` proxy location (or the corresponding API subdomain server), add `client_max_body_size 6m;` if the current limit is smaller. This is only for upload support. Keep proxy headers, `proxy_pass`, SSL, other sites, and admin document root unchanged. Back up the site config, test then reload as root:
```bash
nginx -t && systemctl reload nginx
```
Admin document root must be `/var/www/shashtraev/admin/dist`, never the parent project. If a CDN/proxy caches `/api/cms`, exclude it from caching; API response is `Cache-Control: no-store`. Immutable image URLs may be cached.

### Build and deploy sequentially
```bash
cd /var/www/shashtraev/backend
npm ci # use npm install if no lockfile
npm run check && npm test && node --test tests/cms.integration.test.js
```
Only if tests pass:
```bash
pm2 restart shashtraev-backend --update-env
pm2 logs shashtraev-backend --lines 30 --nostream
curl -fsS http://127.0.0.1:5007/api/health
curl -fsS http://127.0.0.1:5007/api/cms
curl -fsS https://shashtraev.com/api/cms
```
A successful CMS response has `success:true`, `data.version`, and `data.content`. Existing vehicle/brand APIs should still respond. Then:
```bash
cd /var/www/shashtraev/frontend
npm ci # or npm install without lockfile
npm run typecheck && npm run build
```
Only if the build succeeds:
```bash
pm2 restart shashtraev-frontend --update-env
curl -fsSI http://127.0.0.1:3007
pm2 logs shashtraev-frontend --lines 20 --nostream
```
If the frontend was not yet registered, start with the existing application user and correct Node.js version: `pm2 start npm --name shashtraev-frontend -- start -p 3007 -H 127.0.0.1`. Never create a second process on the same port.

Build admin last (static Nginx hosting, no PM2 restart needed):
```bash
cd /var/www/shashtraev/admin
npm ci # or npm install without lockfile
npm test && node --test tests-cms-upload.test.mjs && npm run build
```
For minimal admin downtime, build into a staging directory, then replace the live dist after success; preserve the previous dist if needed. Example: `npm run build -- --outDir dist-phase5 --emptyOutDir` followed by a controlled rename of existing `dist` to `dist-prev` and `dist-phase5` to `dist`. Keep the previous dist outside the public root and verify ownership/read permissions. Reload Nginx only if its configuration changed.

## 5. Acceptance checklist
1. Login to existing admin. Confirm existing records and navigation remain available.
2. Open Content Management → Homepage. Default revision is 0 until first publication.
3. Media library → upload a JPEG/PNG/WebP under 5 MB; copy its URL; open the URL in a browser. Archive/restore test should not break the public URL.
4. Hero sliders → Add → title/description/image/link/button → Published → Save & publish. Homepage refresh should show custom banner. Hide all custom banners to return to featured inventory. Test with no published vehicles.
5. Home sections → move a section, change heading, toggle visibility, publish. For advertisements/testimonials also enable their sections (initially hidden).
6. Services/testimonials/ads → add and publish an item; confirm order and inactive content hidden.
7. Manage pages → add `privacy-policy` and publish; open `https://shashtraev.com/pages/privacy-policy`. Add navigation link if desired. Built-in slugs about/contact/faq augment those existing pages.
8. General settings, header/footer, social links, SEO → save; refresh website and inspect page source for metadata. Verify mobile menu, logo, and existing search/favorites/comparison.
9. Existing brands/vehicles/blogs remain visible. Test customer pages on mobile and desktop. Changes appear on the next page request (client settings also refresh on window focus). If CMS is unreachable, frontend falls back to built-in defaults; metadata/page changes may not appear until service returns. No frontend rebuild is necessary for normal content edits.
10. Open two admin windows, edit CMS in both, publish in one then other. Stale revision should return HTTP 409; reload and reapply desired edit.
11. Verify unauthenticated admin CMS returns 401, and customer token returns 403. Check API, Nginx and PM2 logs.

## 6. API contract
| Endpoint | Access | Notes |
|---|---|---|
| GET /api/cms | Public | Active records and website settings |
| GET /api/admin/cms | Admin | Full editable content, revision |
| PUT /api/admin/cms | Admin | `{version,content}`, complete validated document; 409 if stale |
| GET /api/admin/cms/media?page=1 | Admin | 30 records per page |
| POST /api/admin/cms/media?name=... | Admin | Raw image body, image MIME type, <= 5 MB |
| PATCH /api/admin/cms/media/:id | Admin | `{archived:true/false}` |
| GET /api/cms/media/:id | Public | Immutable image bytes |

CMS body maximum 100 KB (existing JSON middleware 128 KB). Maximum item counts validated by Zod. No HTML editor, scheduled publication, multilingual CMS, audit history or one-click content revision restoration. Media archive is reversible; permanent purge is not implemented. Price currency remains unchanged; customer auth, booking and enquiry submission, payments and dealer portal still have the earlier integration limitations. CMS content updates do not turn those into fully integrated operations. Existing user access rules remain unchanged.

## 7. Tests and rollback
Packaging tests: 4 dependency-free CMS helper tests; 12 existing admin tests and 1 new raw upload client test; 71 source files parsed/checked in the assembled earlier-project fixture; updater and rollback exercised on both static and dynamic frontend bases (earlier dynamic base tested before final enhancements; final static+Phase4 path tested). No live production changes. Full npm dependency install, Zod/schema execution, TypeScript typecheck, browser build and live MongoDB tests were not available in packaging environment. The supplied tests and acceptance checklist are required before deployment.

Local helper test: `node --test tests/content.test.mjs` from the extracted update folder. For HTTP integration use a disposable development MongoDB instance and test-only account allowed to create/drop randomly named test databases. Set `TEST_MONGODB_URI` privately; the test constructs a random `shashtraev_cms_test_...` database and drops only that database. Do **not** use live production database credentials for this test. Then run `node --test tests/cms.integration.test.js` from backend.

Local updater rollback (before changing those files further):
```powershell
node D:\shashtraev-phase5\rollback-phase5.mjs "D:\shashtraev-phase5-backup-PRINTED-TIMESTAMP"
node D:\shashtraev-phase5\rollback-phase5.mjs "D:\shashtraev-phase5-backup-PRINTED-TIMESTAMP" --apply
```
The rollback checks post-update file hashes and refuses to overwrite later edits. For VPS rollback, revert the Phase 5 Git commit on a reviewed branch, pull, rebuild frontend/admin and restart only ShashtraEV processes. Restore previous build or commit if necessary. Do not drop database collections as a routine rollback; previous code ignores new CMS collections. Preserve media and CMS data for later recovery.
