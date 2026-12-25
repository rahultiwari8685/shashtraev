// import test from 'node:test'; import assert from 'node:assert/strict'; import { createApi, pagePath, segment, ApiError } from '../src/api.js';
// const ok = (data) => new Response(JSON.stringify({ success: true, data }), { status: 200 });
// test('uses existing Phase 2 URL, bearer token and JSON request body', async () => { const api = createApi('http://localhost:5000/api/', { token: 'example-token', fetcher: async (url, opts) => { assert.equal(url, 'http://localhost:5000/api/admin/vehicles/bmw-x1/status'); assert.equal(opts.method, 'PATCH'); assert.equal(opts.headers.Authorization, 'Bearer example-token'); assert.equal(opts.headers['Content-Type'], 'application/json'); assert.deepEqual(JSON.parse(opts.body), { status: 'published' }); return ok({ id: 'bmw-x1' }); } }); assert.equal((await api('/admin/vehicles/bmw-x1/status', { method: 'PATCH', body: { status: 'published' } })).data.id, 'bmw-x1'); });
// test('unauthenticated login sends no bearer token', async () => { const api = createApi('http://localhost:5000/api', { fetcher: async (u, o) => { assert.equal(o.headers.Authorization, undefined); return ok({ token: 'abc' }); } }); await api('/auth/login', { method: 'POST', body: { email: 'a@example.com', password: 'example' } }); });
// test('validation errors preserve field messages', async () => { const api = createApi('http://localhost:5000/api', { fetcher: async () => new Response(JSON.stringify({ success: false, message: 'Validation failed', errors: [{ field: 'price', message: 'Invalid price' }] }), { status: 400 }) }); await assert.rejects(() => api('/vehicles'), e => e instanceof ApiError && e.status === 400 && e.message.includes('price: Invalid price')); });
// test('expired authenticated session invokes sign-out callback', async () => { let called = 0; const api = createApi('http://localhost:5000/api', { token: 'expired', onUnauthorized: () => called++, fetcher: async () => new Response(JSON.stringify({ success: false, message: 'Invalid or expired token' }), { status: 401 }) }); await assert.rejects(() => api('/admin/stats'), e => e.status === 401); assert.equal(called, 1); });
// test('pagination and status parameters match API contract', () => { assert.equal(pagePath('/admin/vehicles', 2, 24, 'pending'), '/admin/vehicles?page=2&limit=24&status=pending'); assert.equal(pagePath('/brands', 1, 12), '/brands?page=1&limit=12'); assert.equal(segment('a/b'), 'a%2Fb'); });
// test('network failure has a useful diagnostic', async () => { const api = createApi('http://localhost:5000/api', { fetcher: async () => { throw new TypeError('network failed'); } }); await assert.rejects(() => api('/admin/stats'), /Check that the backend is running/); });


import test from "node:test";
import assert from "node:assert/strict";
import { createApi, pagePath, segment, ApiError } from "../src/api.js";
const ok = (data) =>
  new Response(JSON.stringify({ success: true, data }), { status: 200 });
test("uses existing Phase 2 URL, bearer token and JSON request body", async () => {
  const api = createApi("http://localhost:5000/api/", {
    token: "example-token",
    fetcher: async (url, opts) => {
      assert.equal(
        url,
        "http://localhost:5000/api/admin/vehicles/bmw-x1/status",
      );
      assert.equal(opts.method, "PATCH");
      assert.equal(opts.headers.Authorization, "Bearer example-token");
      assert.equal(opts.headers["Content-Type"], "application/json");
      assert.deepEqual(JSON.parse(opts.body), { status: "published" });
      return ok({ id: "bmw-x1" });
    },
  });
  assert.equal(
    (
      await api("/admin/vehicles/bmw-x1/status", {
        method: "PATCH",
        body: { status: "published" },
      })
    ).data.id,
    "bmw-x1",
  );
});
test("unauthenticated login sends no bearer token", async () => {
  const api = createApi("http://localhost:5000/api", {
    fetcher: async (u, o) => {
      assert.equal(o.headers.Authorization, undefined);
      return ok({ token: "abc" });
    },
  });
  await api("/auth/login", {
    method: "POST",
    body: { email: "a@example.com", password: "example" },
  });
});
test("validation errors preserve field messages", async () => {
  const api = createApi("http://localhost:5000/api", {
    fetcher: async () =>
      new Response(
        JSON.stringify({
          success: false,
          message: "Validation failed",
          errors: [{ field: "price", message: "Invalid price" }],
        }),
        { status: 400 },
      ),
  });
  await assert.rejects(
    () => api("/vehicles"),
    (e) =>
      e instanceof ApiError &&
      e.status === 400 &&
      e.message.includes("price: Invalid price"),
  );
});
test("expired authenticated session invokes sign-out callback", async () => {
  let called = 0;
  const api = createApi("http://localhost:5000/api", {
    token: "expired",
    onUnauthorized: () => called++,
    fetcher: async () =>
      new Response(
        JSON.stringify({ success: false, message: "Invalid or expired token" }),
        { status: 401 },
      ),
  });
  await assert.rejects(
    () => api("/admin/stats"),
    (e) => e.status === 401,
  );
  assert.equal(called, 1);
});
test("pagination and status parameters match API contract", () => {
  assert.equal(
    pagePath("/admin/vehicles", 2, 24, "pending"),
    "/admin/vehicles?page=2&limit=24&status=pending",
  );
  assert.equal(pagePath("/brands", 1, 12), "/brands?page=1&limit=12");
  assert.equal(segment("a/b"), "a%2Fb");
});
test("network failure has a useful diagnostic", async () => {
  const api = createApi("http://localhost:5000/api", {
    fetcher: async () => {
      throw new TypeError("network failed");
    },
  });
  await assert.rejects(
    () => api("/admin/stats"),
    /Check that the backend is running/,
  );
});
