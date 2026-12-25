
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}


export function createApi(
  base,
  { token = "", onUnauthorized = () => {}, fetcher = globalThis.fetch } = {},
) {
  const url = new URL(base);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw new Error("Invalid API URL");
  const root = url.href.replace(/\/$/, "");


  async function request(path, { 
    method = "GET", body, signal
   } = {}) {
    if (!path.startsWith("/") || path.startsWith("//"))
      throw new Error("API path must be relative");
    let response;
    const rawBody = typeof Blob !== "undefined" && body instanceof Blob;
    try {
      response = await fetcher(root + path, {
        method,
        headers: {
          Accept: "application/json",
          ...(body !== undefined
            ? { "Content-Type": rawBody ? body.type : "application/json" }
            : {}),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        ...(body !== undefined
          ? { body: rawBody ? body : JSON.stringify(body) }
          : {}),
        signal,
        cache: "no-store",
        credentials: "omit",
      });
    } catch (e) {
      if (e.name === "AbortError") throw e;
      throw new ApiError(
        "Cannot connect to the API. Check that the backend is running and its CORS configuration allows this admin origin.",
      );
    }
    let json;
    try {
      json = await response.json();
    } catch {
      json = null;
    }
    if (response.status === 401 && token) onUnauthorized();
    if (!response.ok || !json?.success) {
      const details = Array.isArray(json?.errors)
        ? json.errors
            .map((e) => `${e.field || "Request"}: ${e.message}`)
            .join("; ")
        : "";
      throw new ApiError(
        [json?.message || `Request failed (${response.status})`, details]
          .filter(Boolean)
          .join(" — "),
        response.status,
      );
    }
    return json;
  }

  request.mediaUrl = (path) => {
    if (
      typeof path !== "string" ||
      !/^\/cms\/media\/[a-f0-9]{24}$/i.test(path)
    ) {
      throw new ApiError("Invalid media URL received.");
    }

    return root + path;
  };

  request.uploadImage = async (file) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      typeof Blob === "undefined" ||
      !(file instanceof Blob) ||
      !allowedTypes.includes(file.type) ||
      file.size === 0 ||
      file.size > 5 * 1024 * 1024
    ) {
      throw new ApiError(
        "Choose a JPEG, PNG or WebP image up to 5 MB.",
      );
    }

    const name = (file.name || "image").slice(0, 200);

    const result = await request(
      "/admin/cms/media?name=" + encodeURIComponent(name),
      {
        method: "POST",
        body: file,
      },
    );

    return request.mediaUrl(result.data?.path);
  };

  return request;
}

export const segment = (x) => encodeURIComponent(String(x));
export function pagePath(path, page = 1, limit = 12, status = "") {
  const q = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) q.set("status", status);
  return `${path}?${q}`;
}
