# V2 manual verification checklist (not yet executed)

1. Install dependencies, run dev server, visit / and check the title matches the Camaro photo. Wait for the slide transition and verify arrows, dots and pause. Check images and fallback rendering.
2. Test header dropdowns, mobile menu, search, escape dismissal and all linked pages.
3. At 320, 375, 768, 1024 and 1440 CSS pixels, check overflow, hero overlap, search controls and car grid.
4. Filter Used + BMW, then change make and check the model resets; try min/max price, transmission, year and mileage. Verify URL and result counts, sort and switch views.
5. Save a car and compare three vehicles. A fourth comparison should be disabled on cards/detail. Remove a comparison, then add another. Refresh to check persistence.
6. Add a demo listing, visit its detail, reload, and delete it from the dashboard.
7. Verify dealer and agent profile inventory, pricing links, contact form, blog list/grid/detail and FAQ. Forms must not imply messages were delivered or money collected.
8. Set loan price 10000, down 20%, APR 0%, duration 12: financed 8000 and estimated monthly payment rounds to $667.
9. Run npm run typecheck and npm run build, check the terminal for errors, then npm start.
