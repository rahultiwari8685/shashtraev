import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}
export async function checkPassword(password, hash) {
  if (typeof hash !== "string" || !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash))
    return false;
  const [salt, hex] = hash.split(":");
  return timingSafeEqual(
    await derive(password, salt, 64),
    Buffer.from(hex, "hex"),
  );
}
export function slugify(s) {
  return (
    s
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 120)
      .replace(/-$/, "") || "vehicle"
  );
}
export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function rentalDays(
  start,
  end,
  today = new Date().toISOString().slice(0, 10),
) {
  const parse = (s) => {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s))
      throw new HttpError(400, "Dates must be YYYY-MM-DD");
    const d = new Date(s + "T00:00:00.000Z");
    if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== s)
      throw new HttpError(400, "Invalid calendar date");
    return +d;
  };
  const a = parse(start),
    b = parse(end),
    n = (b - a) / 86400000;
  if (start < today || n < 1 || n > 30)
    throw new HttpError(
      400,
      "Rental must start today or later and last 1–30 days; end date is exclusive",
    );
  return Array.from({ length: n }, (_, i) =>
    new Date(a + i * 86400000).toISOString().slice(0, 10),
  );
}
export function rentalTotal(rate, days) {
  return (Math.round(rate * 100) * days) / 100;
}
