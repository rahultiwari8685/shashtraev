import { Router } from "express";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { Vehicle, carDTO } from "../models/index.js";
import { authenticate, roles } from "../middleware/auth.js";
import { HttpError, slugify, escapeRegex } from "../lib/core.js";
import {
  str,
  slug,
  pageQuery,
vehicleFields,
normalizeVehicleDoors,
validateRental,
paginate,
} from "../lib/validation.js";
const number = z.coerce.number().finite().min(0);
const filters = pageQuery
  .extend({
    make: str().optional(),
    model: str().optional(),
    body: str().optional(),
    fuel: str().optional(),
    gear: str().optional(),
    condition: z.enum(["New", "Used"]).optional(),
    dealer: str().optional(),
    doors: z.coerce.number().int().min(0).max(10).optional(),
    min: number.optional(),
    max: number.optional(),
    year: number.optional(),
    km: number.optional(),
    q: str().optional(),
    listingType: z.enum(["sale", "rental", "both"]).optional(),
    featured: z.enum(["true", "false"]).optional(),
    sort: z
      .enum(["recommended", "price_asc", "price_desc", "year_desc", "newest"])
      .default("recommended"),
  })
  .strict();
export async function publicVehicle(id) {
  const v = await Vehicle.findOne({
    slug: slug.parse(id),
    status: "published",
  });
  if (!v) throw new HttpError(404, "Vehicle not found");
  return v;
}
export function vehicleRoutes(config) {
  const r = Router(),
    auth = authenticate(config),
    staff = roles("dealer", "admin");
  r.get("/", async (req, res) => {
    const p = filters.parse(req.query),
      f = { status: "published" };
    for (const k of [
      "make",
      "model",
      "body",
      "fuel",
      "gear",
      "condition",
      "dealer",
      "doors",
    ])
      if (p[k] !== undefined) f[k] = p[k];


      const usesPriceFilter =
  p.min !== undefined ||
  p.max !== undefined ||
  ["price_asc", "price_desc"].includes(p.sort);

const selectedCurrency =
  p.currency || (usesPriceFilter ? "INR" : undefined);

if (selectedCurrency) {
  f.currency =
    selectedCurrency === "USD"
      ? { $in: ["USD", null] }
      : "INR";
}

    if (p.min !== undefined && p.max !== undefined && p.min > p.max)
      throw new HttpError(400, "min must not exceed max");
    if (p.min !== undefined || p.max !== undefined)
      f.price = {
        ...(p.min !== undefined ? { $gte: p.min } : {}),
        ...(p.max !== undefined ? { $lte: p.max } : {}),
      };
    if (p.year !== undefined) f.year = { $gte: p.year };
    if (p.km !== undefined) f.km = { $lte: p.km };
    if (p.featured !== undefined) f.featured = p.featured === "true";
    if (p.listingType)
      f.listingType =
        p.listingType === "both" ? "both" : { $in: [p.listingType, "both"] };
    if (p.q) {
      const re = new RegExp(escapeRegex(p.q), "i");
      f.$or = [{ make: re }, { model: re }, { description: re }, { slug: re }];
    }
    const sort = {
      recommended: { featured: -1, createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      year_desc: { year: -1 },
      newest: { createdAt: -1 },
    }[p.sort];
    res.json({
      success: true,
      ...(await paginate(Vehicle, f, p, { ...sort, _id: 1 }, carDTO)),
    });
  });
  r.get("/mine", auth, staff, async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        Vehicle,
        { owner: req.user._id },
        pageQuery.parse(req.query),
        undefined,
        carDTO,
      )),
    }),
  );
  r.get("/:id", async (req, res) =>
    res.json({
      success: true,
      data: carDTO(await publicVehicle(req.params.id)),
    }),
  );


  // r.post("/", auth, staff, async (req, res) => {
  //   const p = vehicleFields.strict().parse(req.body);
  //   validateRental(p);
  //   const v = await Vehicle.create({
  //     ...p,
  //     slug:
  //       slugify(`${p.make}-${p.model}-${p.year}`) +
  //       "-" +
  //       randomBytes(5).toString("hex"),
  //     owner: req.user._id,
  //     dealer: req.user.name,
  //     status: "pending",
  //   });
  //   res.status(201).json({ success: true, data: carDTO(v) });
  // });

r.post("/", auth, staff, async (req, res) => {
  const p = vehicleFields.strict().parse(req.body);

  const payload = {
    ...p,
    currency: p.currency ?? "INR",
    doors: normalizeVehicleDoors(p),
  };

  validateRental(payload);

  const v = await Vehicle.create({
    ...payload,

    slug:
      slugify(`${p.make}-${p.model}-${p.year}`) +
      "-" +
      randomBytes(5).toString("hex"),

    owner: req.user._id,

    dealer: req.user.name,

    status: "pending",
  });

  res.status(201).json({
    success: true,
    data: carDTO(v),
  });
});


  // r.patch("/:id", auth, staff, async (req, res) => {
  //   const p = vehicleFields.partial().strict().parse(req.body);
  //   const f = {
  //     slug: slug.parse(req.params.id),
  //     ...(req.user.role === "admin" ? {} : { owner: req.user._id }),
  //   };
  //   const v = await Vehicle.findOne(f);
  //   if (!v) throw new HttpError(404, "Vehicle not found");
  //   if (v.status === "archived")
  //     throw new HttpError(409, "Archived vehicles cannot be edited");
  //   validateRental({ ...v.toObject(), ...p });
  //   v.set(p);
  //   if (req.user.role !== "admin") v.status = "pending";
  //   await v.save();
  //   res.json({ success: true, data: carDTO(v) });
  // });

r.patch("/:id", auth, staff, async (req, res) => {
  const p = vehicleFields
    .partial()
    .strict()
    .parse(req.body);

  const f = {
    slug: slug.parse(req.params.id),

    ...(req.user.role === "admin"
      ? {}
      : { owner: req.user._id }),
  };

  const v = await Vehicle.findOne(f);

  if (!v) {
    throw new HttpError(404, "Vehicle not found");
  }

  if (v.status === "archived") {
    throw new HttpError(
      409,
      "Archived vehicles cannot be edited",
    );
  }

  const currentCurrency = v.currency ?? "USD";

  if (
    p.currency !== undefined &&
    p.currency !== currentCurrency
  ) {
    if (
      p.price === undefined ||
      p.dailyRate === undefined ||
      (v.emiMonthly != null &&
        p.emiMonthly === undefined)
    ) {
      throw new HttpError(
        400,
        "Enter updated monetary amounts when changing currency",
      );
    }
  }

  const merged = {
    ...v.toObject(),
    ...p,
  };

  const doors = normalizeVehicleDoors(merged);

  validateRental(merged);

  v.set({
    ...p,
    doors,
  });

  if (req.user.role !== "admin") {
    v.status = "pending";
  }

  await v.save();

  res.json({
    success: true,
    data: carDTO(v),
  });
});


  r.delete("/:id", auth, staff, async (req, res) => {
    const v = await Vehicle.findOneAndUpdate(
      {
        slug: slug.parse(req.params.id),
        ...(req.user.role === "admin" ? {} : { owner: req.user._id }),
      },
      { $set: { status: "archived", featured: false } },
      { new: true },
    );
    if (!v) throw new HttpError(404, "Vehicle not found");
    res.json({ success: true, data: carDTO(v) });
  });
  return r;
}
