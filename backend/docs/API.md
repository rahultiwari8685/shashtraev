# REST API reference

Base: `http://localhost:5000/api`. JSON requests use `Content-Type: application/json`. Authenticated requests use `Authorization: Bearer <token>`. Successful responses have `success: true` and `data`; paginated responses add `pagination: {page, limit, total, pages}`. Errors use `success: false`, `message`, optional validation `errors`. Standard status codes: 400 validation, 401 auth, 403 permissions, 404 missing, 409 conflict, 429 rate limits, 500 server errors.

| Method | Path | Access | Input / notes |
|---|---|---|---|
| GET | /health | Public | DB readiness |
| POST | /auth/register | Public | name, email, password (12–128 chars); customer only |
| POST | /auth/login | Public | email, password |
| GET | /auth/me | Auth | Current user |
| GET | /vehicles | Public | page, limit, make, model, body, fuel, gear, condition, dealer, doors, min, max, year, km, q, listingType, featured, sort |
| GET | /vehicles/:slug | Public | Published listing |
| GET | /vehicles/mine | Dealer/Admin | Own listings, pagination |
| POST | /vehicles | Dealer/Admin | Vehicle body below |
| PATCH | /vehicles/:slug | Owner/Admin | Partial vehicle body |
| DELETE | /vehicles/:slug | Owner/Admin | Archive listing |
| GET | /bookings/availability/:slug | Public | startDate, endDate (YYYY-MM-DD) |
| POST | /bookings | Customer | vehicleId (slug), startDate, endDate |
| GET | /bookings/mine | Auth | Own bookings, pagination |
| GET | /bookings/dealer | Dealer/Admin | Bookings for owned vehicles |
| PATCH | /bookings/:id/cancel | Customer owner | Future booking only; empty body |
| POST | /enquiries | Public/optional auth | vehicleId optional, name, email, message |
| GET | /enquiries/mine | Auth | Own authenticated enquiries |
| GET | /enquiries/dealer | Dealer/Admin | Owned vehicle enquiries |
| PATCH | /enquiries/:id/status | Owner/Admin | status: new/read/closed |
| GET | /favorites | Auth | Saved published vehicles |
| PUT | /favorites/:slug | Auth | Save |
| DELETE | /favorites/:slug | Auth | Unsave |
| GET | /reviews/:slug | Public | Published reviews |
| PUT | /reviews/:slug | Customer | rating 1–5, comment; pending moderation |
| GET | /brands, /categories | Public | Paginated taxonomy |
| GET | /blog, /blog/:slug | Public | Published content |
| GET | /dealers, /dealers/:id | Public | Active dealer accounts; no private emails |
| GET | /admin/stats | Admin | Dashboard totals |
| GET | /admin/users | Admin | Paginated user list |
| PATCH | /admin/users/:id | Admin | role customer/dealer, active boolean; no admin edits |
| GET | /admin/vehicles | Admin | Optional status filter |
| PATCH | /admin/vehicles/:slug/status | Admin | status pending/published/rejected/archived, optional featured |
| GET | /admin/bookings, /admin/enquiries, /admin/reviews | Admin | Pagination and optional status |
| PATCH | /admin/bookings/:id/status | Admin | confirmed/cancelled/completed; valid state transitions only |
| PATCH | /admin/enquiries/:id/status | Admin | new/read/closed |
| PATCH | /admin/reviews/:id/status | Admin | pending/published/rejected |
| POST | /admin/brands, /admin/categories | Admin | name, optional slug |
| PATCH | /admin/brands/:slug, /admin/categories/:slug | Admin | name and/or slug |
| DELETE | /admin/brands/:slug, /admin/categories/:slug | Admin | Delete taxonomy item |
| GET | /admin/blog | Admin | All articles |
| POST | /admin/blog | Admin | title, text, optional slug, photo, status draft/published |
| PATCH | /admin/blog/:slug | Admin | Partial article fields |
| DELETE | /admin/blog/:slug | Admin | Delete article |

All `:id` values above are MongoDB ObjectIds unless explicitly marked `:slug`. The vehicle API returns `id` as the slug; do not use a database ObjectId for vehicle detail URLs. Default page size 12, max 100. `sort`: recommended, price_asc, price_desc, year_desc, newest. `year` is minimum model year; `km` is max mileage. `featured` is `true` or `false`. `listingType=sale` includes both sale and rental+sale listings. Strip frontend-only URL params like `view` before API calls.

## Create a vehicle

```json
{"make":"BMW","model":"X1","year":2022,"body":"SUV","price":32800,"km":42800,"fuel":"Diesel","gear":"Automatic","condition":"Used","doors":5,"photo":"https://example.com/car.jpg","images":[],"description":"Example vehicle","listingType":"both","dailyRate":75}
```

Required: make/model/year/body/price/km/fuel/gear/condition/doors/photo. Optional: images, description, listingType, dailyRate. Rental/both requires a positive dailyRate. Owner, dealer name, slug, status, featured and currency are controlled by server. Use actual authorized image URLs in real listings.

## Booking example

Choose future dates dynamically. Start date is inclusive and end date exclusive, maximum 30 days. Total is dailyRate × number of days. Availability is not a guarantee until creation succeeds. On HTTP 409 ask the user to choose different dates.
