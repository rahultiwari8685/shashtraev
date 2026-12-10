# shashraEV-inspired Next.js frontend V2

A new version of the existing V1 project, independently implemented using the public Home 01 layout at https://shashraEVnextjs.vercel.app/ as a design reference. This is not the purchased ThemeForest template, a pixel-perfect clone, or a copy of its source. It includes one homepage and the core marketplace pages, not all ten original homepages, map layouts or five detail variants.

## Run locally

Requires Node.js 20.9+; Node 22 LTS recommended. Extract into a separate directory to keep V1 as a backup. From the folder containing package.json:

```bash
npm install
npm run dev
```

Open http://localhost:3000 (stop the V1 dev server first if port 3000 is occupied). The project retains V1's localStorage keys and listing IDs so your local saved cars are compatible when using the same origin. V2 adds a Camaro listing with its original image, and replaces other vehicle photo mappings with model-family reference photos from Wikimedia Commons. Years, trims, prices, mileage and dealer identities are fictional and may not correspond to the actual photographed vehicle.

## V2 changes

- Responsive Home 01 layout, hero title/photo mapping correction, slideshow pause control, mobile navigation and search improvements.
- Search by make, model, doors, body, condition, fuel, transmission, minimum/maximum price, minimum year and maximum mileage. Listing filters persist in the URL.
- Grid/list views, sorting, vehicle detail, comparison (three-car limit), favorites and local dashboard.
- Brand discovery, loan calculator, body categories, article grid/list/detail, contact, FAQ, about and add-listing pages.
- Dealer and sales agent directory/profile routes and pricing page; all profiles and plans are demo content.
- Image credit page and local SVG fallback. Photographs and Google Fonts are remotely loaded; they are not bundled as original photo files. Network restrictions or source changes may prevent photos/fonts loading.

## Routes

`/`, `/listings`, `/listings?view=list`, `/listings/[id]`, `/favorites`, `/compare`, `/dashboard`, `/add-listing`, `/dealers`, `/dealers/[id]`, `/agents`, `/agents/[id]`, `/pricing`, `/about`, `/faq`, `/contact`, `/blog`, `/blog/list`, `/blog/[id]`, `/image-credits`.

## Local verification before deployment

```bash
npm run typecheck
npm run build
npm start
```

For typecheck, run `npm run dev` or `npm run build` first if Next.js has not generated next-env.d.ts. Run `npm run lint` for additional code quality checks. Existing V1 React lint warnings may remain; do not assume a clean lint run. Install generates package-lock.json; commit it for reproducible installs. See TEST-CHECKLIST.md for manual tests. Syntax-only checks were run on all TS/TSX source files using TypeScript transpilation; dependency installation, full type checking, Next build and browser testing were unavailable in this environment. No claim of production readiness is made.

## Customize

- `app/globals.css`: design tokens, breakpoints and V2 CSS overrides.
- `lib/data.ts`: inventory, prices, article data, USD currency.
- `lib/photos.ts`: model-family reference image URLs, authors and source licenses.
- `components/home.tsx`: homepage, hero slider, loan calculator.
- `components/chrome.tsx`: header/navigation/footer.
- `components/vehicles.tsx`: vehicle cards and home search.
- `components/listing.tsx`: listings, details, comparison, dashboard and local add-listing form.
- `components/directory.tsx`: dealers, agents, pricing.
- `components/store.tsx`: demo local storage; replace with backend APIs.
- `public/images/car.svg`: local fallback artwork.

## Production limitations

Frontend only. No MongoDB, authentication, account system, real dealer contact, email, payments, file uploads, rental bookings, map integration or live pricing. Forms show local confirmation; they do not send messages or transact. Replace demo inventory and remote photos with your own authorized assets, review image licenses, connect real APIs, perform accessibility/security and device testing before publishing. Original template assets are not included.
