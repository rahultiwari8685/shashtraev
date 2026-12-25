
import { Router } from "express";
import { z } from "zod";
import { rateLimit } from "express-rate-limit";
import {
  Booking,
  Vehicle,
  Enquiry,
  Favorite,
  Review,
  carDTO,
} from "../models/index.js";
import { authenticate, roles } from "../middleware/auth.js";
import { HttpError, rentalDays, rentalTotal } from "../lib/core.js";
import {
  str,
  email,
  slug,
  objectId,
  pageQuery,
  paginate,
} from "../lib/validation.js";
import { publicVehicle } from "./vehicles.js";
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const rental = z.object({ startDate: date, endDate: date }).strict();


// async function rentalVehicle(id) {
//   const v = await publicVehicle(id);
//   if (!["both", "rental"].includes(v.listingType) || v.dailyRate <= 0)
//     throw new HttpError(409, "Vehicle is not offered for rental");
//   return v;
// }

async function rentalVehicle(id) {
  const v = await publicVehicle(id);

  if (
    !["both", "rental"].includes(v.listingType) ||
    !Number.isFinite(v.dailyRate) ||
    v.dailyRate <= 0
  ) {
    throw new HttpError(
      409,
      "Vehicle is not offered for rental",
    );
  }

  return v;
}

export function bookingRoutes(config) {
  const r = Router(),
    auth = authenticate(config);
  r.get("/availability/:id", async (req, res) => {
    const p = rental.parse(req.query),
      v = await rentalVehicle(req.params.id),
      days = rentalDays(p.startDate, p.endDate);
    const occupied = await Booking.exists({
      vehicle: v._id,
      active: true,
      days: { $in: days },
    });
    res.json({
      success: true,
      data: {
        available: !occupied,
        days: days.length,
        dailyRate: v.dailyRate,
        total: rentalTotal(v.dailyRate, days.length),
       currency: v.currency ?? "USD",
      },
    });
  });


  r.post("/", auth, roles("customer"), async (req, res) => {
    const p = rental.extend({ vehicleId: slug }).strict().parse(req.body),
      v = await rentalVehicle(p.vehicleId),
      days = rentalDays(p.startDate, p.endDate);
    try {
      const b = await Booking.create({
        vehicle: v._id,
        customer: req.user._id,
        startDate: p.startDate,
        endDate: p.endDate,
        days,
        dailyRate: v.dailyRate,
        total: rentalTotal(v.dailyRate, days.length),
      currency: v.currency ?? "USD",
      });
      res.status(201).json({ success: true, data: b });
    } catch (e) {
      if (e.code === 11000)
        throw new HttpError(
          409,
          "Vehicle is already reserved for one or more selected days",
        );
      throw e;
    }
  });


  r.get("/mine", auth, async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        Booking,
        { customer: req.user._id },
        pageQuery.parse(req.query),
      )),
    }),
  );


  r.get("/dealer", auth, roles("dealer", "admin"), async (req, res) => {
    const ids = await Vehicle.find({ owner: req.user._id }).distinct("_id");
    res.json({
      success: true,
      ...(await paginate(
        Booking,
        { vehicle: { $in: ids } },
        pageQuery.parse(req.query),
      )),
    });
  });


  r.patch("/:id/cancel", auth, async (req, res) => {
    const b = await Booking.findOneAndUpdate(
      {
        _id: objectId.parse(req.params.id),
        customer: req.user._id,
        status: { $in: ["pending", "confirmed"] },
        startDate: { $gt: new Date().toISOString().slice(0, 10) },
      },
      { $set: { status: "cancelled", active: false } },
      { new: true },
    );
    if (!b)
      throw new HttpError(
        409,
        "Booking cannot be cancelled; contact support if rental has started",
      );
    res.json({ success: true, data: b });
  });
  return r;
}

export function enquiryRoutes(config) {
  const r = Router(),
    auth = authenticate(config);
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "Too many enquiries" },
  });
  r.post("/", limit, authenticate(config, true), async (req, res) => {
    const p = z
      .object({
        vehicleId: slug.optional(),
        name: str(),
        email,
        message: str(4000),
      })
      .strict()
      .parse(req.body);
    const v = p.vehicleId ? await publicVehicle(p.vehicleId) : null;
    const e = await Enquiry.create({
      vehicle: v?._id,
      owner: v?.owner,
      customer: req.user?._id,
      name: p.name,
      email: p.email,
      message: p.message,
    });
    res
      .status(201)
      .json({ success: true, data: { id: e.id, status: e.status } });
  });
  r.get("/mine", auth, async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        Enquiry,
        { customer: req.user._id },
        pageQuery.parse(req.query),
      )),
    }),
  );
  r.get("/dealer", auth, roles("dealer", "admin"), async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        Enquiry,
        { owner: req.user._id },
        pageQuery.parse(req.query),
      )),
    }),
  );

  r.patch("/:id/status", auth, roles("dealer", "admin"), async (req, res) => {
    const p = z
      .object({ status: z.enum(["new", "read", "closed"]) })
      .strict()
      .parse(req.body);
    const e = await Enquiry.findOneAndUpdate(
      {
        _id: objectId.parse(req.params.id),
        ...(req.user.role === "admin" ? {} : { owner: req.user._id }),
      },
      { $set: p },
      { new: true },
    );
    if (!e) throw new HttpError(404, "Enquiry not found");
    res.json({ success: true, data: e });
  });
  return r;
}

export function favoriteRoutes(config) {
  const r = Router();
  r.use(authenticate(config));
  r.get("/", async (req, res) => {
    const p = pageQuery.parse(req.query),
      ids = await Favorite.find({ customer: req.user._id }).distinct("vehicle");
    res.json({
      success: true,
      ...(await paginate(
        Vehicle,
        { _id: { $in: ids }, status: "published" },
        p,
        undefined,
        carDTO,
      )),
    });
  });
  r.put("/:id", async (req, res) => {
    const v = await publicVehicle(req.params.id);
    try {
      await Favorite.updateOne(
        { customer: req.user._id, vehicle: v._id },
        { $setOnInsert: { customer: req.user._id, vehicle: v._id } },
        { upsert: true },
      );
    } catch (e) {
      if (e.code !== 11000) throw e;
    }
    res.json({ success: true, data: { id: v.slug, saved: true } });
  });
  r.delete("/:id", async (req, res) => {
    const v = await Vehicle.findOne({ slug: slug.parse(req.params.id) });
    if (v) await Favorite.deleteOne({ customer: req.user._id, vehicle: v._id });
    res.json({ success: true, data: { saved: false } });
  });
  return r;
}

export function reviewRoutes(config) {
  const r = Router();
  r.get("/:id", async (req, res) => {
    const v = await publicVehicle(req.params.id);
    res.json({
      success: true,
      ...(await paginate(
        Review,
        { vehicle: v._id, status: "published" },
        pageQuery.parse(req.query),
        undefined,
        ({ customer, ...rest }) => rest,
      )),
    });
  });
  r.put("/:id", authenticate(config), roles("customer"), async (req, res) => {
    const v = await publicVehicle(req.params.id),
      p = z
        .object({ rating: z.number().int().min(1).max(5), comment: str(2000) })
        .strict()
        .parse(req.body);
    const review = await Review.findOneAndUpdate(
      { customer: req.user._id, vehicle: v._id },
      { $set: { ...p, status: "pending" } },
      { new: true, upsert: true, runValidators: true },
    );
    res.json({ success: true, data: review });
  });
  return r;
}
