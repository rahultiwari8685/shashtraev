# Integration checklist (use a disposable development database)

- Start Phase 2 backend with MongoDB; verify health and use a seeded admin. Check browser Network tab for requests to port 5000. Admin UI starts on 5173.
- Incorrect credentials: error. Valid customer/dealer: rejected. Admin: dashboard displays real counts. Refresh browser: login required. Expired JWT: next authenticated call returns 401 and returns to login.
- Vehicles: create with a valid HTTP(S) photo, save pending, edit, publish and feature. Verify via GET /api/vehicles. Archive, verify public listing disappears, restore via status if needed. Test page size and status filter. Ensure invalid rental rate is rejected.
- Users: use a test customer; change to dealer and back, suspend/activate. Admin row has no edit action. Check backend rejects non-admin API access directly.
- Bookings: create a future rental using a separate customer token via Phase 2 API/Postman. Confirm in admin, test cancellation. For a test booking with an end date on or before UTC today verify completion on confirmed booking; pending -> completed is not permitted. Check conflicts from overlapping reservations in backend integration tests.
- Enquiries: submit via API, view full message, mark read and closed. Review: submit customer review, moderate to published or rejected.
- Taxonomy: create test brand/category, edit slug/name, delete. Blog: create a draft, publish, verify public `/api/blog`, edit and delete. Test duplicate slugs.
- Check screen widths 375, 768, 1024, 1440 pixels; use keyboard navigation, modal Escape, focus, pagination and horizontal table scrolling.
- Check network failures and invalid CORS origin, then retry. Run `npm run build` and preview production build. Do not use production data for destructive tests.
