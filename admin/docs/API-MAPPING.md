# API contract used by the admin UI

All URLs are relative to VITE_API_URL, default http://localhost:5000/api. Authentication via Bearer JWT. Paginated responses: {success,data,pagination:{page,limit,total,pages}}. Existing backend Phase 2 routes are used unchanged.

| Screen | Read | Write |
|---|---|---|
| Login | GET /auth/me | POST /auth/login |
| Dashboard | GET /admin/stats, /admin/bookings, /admin/enquiries | None |
| Vehicles | GET /admin/vehicles | POST /vehicles; PATCH /vehicles/:slug; DELETE /vehicles/:slug; PATCH /admin/vehicles/:slug/status |
| Users/dealers | GET /admin/users | PATCH /admin/users/:id |
| Bookings | GET /admin/bookings | PATCH /admin/bookings/:id/status |
| Enquiries | GET /admin/enquiries | PATCH /admin/enquiries/:id/status |
| Reviews | GET /admin/reviews | PATCH /admin/reviews/:id/status |
| Brands | GET /brands | POST /admin/brands; PATCH/DELETE /admin/brands/:slug |
| Categories | GET /categories | POST /admin/categories; PATCH/DELETE /admin/categories/:slug |
| Blog | GET /admin/blog | POST /admin/blog; PATCH/DELETE /admin/blog/:slug |

Vehicle DTO `id` is the slug. User DTO `id` is MongoDB ObjectId. Booking, enquiry and review records use `_id`. Brand/category/blog records use `slug` in mutation routes. Vehicle state payload accepts `status` and optional `featured`. User mutation accepts `role` (customer/dealer) and `active` boolean only. The backend—not the admin UI—is the authority on permissions and status transitions.
