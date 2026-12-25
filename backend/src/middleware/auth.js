
import jwt from "jsonwebtoken";
import { User } from "../models/index.js";
import { HttpError } from "../lib/core.js";
const options = { issuer: "autodeal-api", audience: "autodeal-web" };
export const signToken = (user, config) =>
  jwt.sign({}, config.jwtSecret, {
    ...options,
    algorithm: "HS256",
    subject: String(user._id),
    expiresIn: "1h",
  });
export function authenticate(config, optional = false) {
  return async (req, res, next) => {
    const header = req.get("authorization");
    if (!header && optional) return next();
    if (!header?.startsWith("Bearer "))
      throw new HttpError(401, "Authentication required");
    let payload;
    try {
      payload = jwt.verify(header.slice(7), config.jwtSecret, {
        ...options,
        algorithms: ["HS256"],
      });
    } catch {
      throw new HttpError(401, "Invalid or expired token");
    }
    if (typeof payload.sub !== "string" || !/^[a-f0-9]{24}$/i.test(payload.sub))
      throw new HttpError(401, "Invalid token subject");
    const user = await User.findById(payload.sub);
    if (!user?.active) throw new HttpError(401, "Account unavailable");
    req.user = user;
    next();
  };
}
export const roles =
  (...allowed) =>
  (req, res, next) => {
    if (!req.user || !allowed.includes(req.user.role))
      throw new HttpError(403, "Insufficient permissions");
    next();
  };
