# Connecting Next.js V2 in the next integration phase

The backend does not modify V2. Keep both folders side by side. Add `NEXT_PUBLIC_API_URL=http://localhost:5000/api` to frontend `.env.local` and restart Next.js. Never put the JWT secret or database connection string in Next.js public env variables.

A minimal typed fetch wrapper for `frontend/lib/api.ts`:

```ts
const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export async function api<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(`${BASE}${path}`, { ...options, headers, cache: 'no-store' });
  const body = await response.json();
  if (!response.ok || !body.success) throw new Error(body.message || 'API request failed');
  return body as T;
}
```

V2 `lib/data.ts` Car type is compatible with API vehicle output. Start with `api<{data: Car[]; pagination: {page:number;limit:number;total:number;pages:number}}>('/vehicles?page=1&limit=12')`. Fetch `GET /vehicles/:id` directly for the detail page rather than searching the first page of inventory. Home featured cards can call `/vehicles?featured=true&limit=6`.

Integration order:
1. Replace `components/store.tsx` static inventory with paginated API loading; show loading/error/empty states. Don't silently fall back to demo data. Remove local-only creation of cars.
2. In `components/listing.tsx` use server filters/pagination, map UI sort labels to API enum values, omit `view`, and reset page when filters change. Fetch each detail page by slug.
3. Build login/register and role-gated listing/dashboard UI. Bearer token is returned by login/register; keep access token in memory for a prototype; prefer a same-origin server-side session / HttpOnly secure cookie BFF for production. Do not store admin credentials in browser code. Handle token expiry (401) and permission denial (403).
4. Replace local favorites with PUT/DELETE `/favorites/:id`; keep compare client-side if desired. Submit real enquiry requests and show success only after a successful response.
5. Build rental UI with date inputs and availability request, then booking creation and own booking history. Dealer and admin dashboards consume scoped APIs. Add dedicated dealer identifiers; don't assume V2 demo directory identifiers match API ObjectIds.
6. Keep existing image credits and add real image upload/storage in a later phase. Integrate real email/payment separately.

Example: `await api('/enquiries', {method:'POST', body:JSON.stringify({vehicleId:id,name,email,message})}, token)`.

This guide is a contract and migration outline, not a drop-in tested replacement of the existing frontend store or pages.
