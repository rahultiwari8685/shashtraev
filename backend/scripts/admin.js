// import { z } from 'zod'; import { User } from '../src/models/index.js'; import { email, password, str } from '../src/lib/validation.js'; import { hashPassword } from '../src/lib/core.js';
// export async function ensureAdmin() { const p = z.object({ email, password, name: str() }).parse({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD, name: process.env.ADMIN_NAME || 'AutoDeal Admin' }); const existing = await User.findOne({ email: p.email }); if (existing) { if (existing.role !== 'admin' || !existing.active) throw new Error('Email belongs to a non-admin or disabled account; use another email'); return existing; } return User.create({ email: p.email, name: p.name, passwordHash: await hashPassword(p.password), role: 'admin' }); }


import { z } from "zod";
import { User } from "../src/models/index.js";
import { email, password, str } from "../src/lib/validation.js";
import { hashPassword } from "../src/lib/core.js";
export async function ensureAdmin() {
  const p = z
    .object({ email, password, name: str() })
    .parse({
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
      name: process.env.ADMIN_NAME || "AutoDeal Admin",
    });
  const existing = await User.findOne({ email: p.email });
  if (existing) {
    if (existing.role !== "admin" || !existing.active)
      throw new Error(
        "Email belongs to a non-admin or disabled account; use another email",
      );
    return existing;
  }
  return User.create({
    email: p.email,
    name: p.name,
    passwordHash: await hashPassword(p.password),
    role: "admin",
  });
}
