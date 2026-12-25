import test from "node:test";
import assert from "node:assert/strict";
import { createApi } from "./src/api.js";
test("media request transmits raw Blob and JWT, not JSON", async () => {
  const body = new Blob(["test image"], { type: "image/png" });
  const api = createApi("https://example.test/api", {
    token: "example",
    fetcher: async (url, opts) => {
      assert.equal(
        url,
        "https://example.test/api/admin/cms/media?name=test.png",
      );
      assert.equal(opts.headers["Content-Type"], "image/png");
      assert.equal(opts.headers.Authorization, "Bearer example");
      assert.equal(opts.body, body);
      return new Response(JSON.stringify({ success: true, data: { id: "1" } }));
    },
  });
  assert.equal(
    (await api("/admin/cms/media?name=test.png", { method: "POST", body })).data
      .id,
    "1",
  );
});
