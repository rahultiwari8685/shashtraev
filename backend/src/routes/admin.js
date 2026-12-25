

import { Router } from "express";
import { z } from "zod";
import {
  User,
  Vehicle,
  Booking,
  Enquiry,
  Review,
  Brand,
  Category,
  Blog,
  carDTO,
  userDTO,
} from "../models/index.js";
import { authenticate, roles } from "../middleware/auth.js";
import {
  str,
  slug,
  objectId,
  url,
  pageQuery,
  paginate,
} from "../lib/validation.js";
import { HttpError, slugify } from "../lib/core.js";
export function adminRoutes(config) {
  const r = Router();
  r.use(authenticate(config), roles("admin"));
  r.get("/stats", async (req, res) => {
    const [
      users,
      vehicles,
      pendingVehicles,
      bookings,
      pendingBookings,
      enquiries,
    ] = await Promise.all([
      User.countDocuments(),
      Vehicle.countDocuments(),
      Vehicle.countDocuments({ status: "pending" }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "pending" }),
      Enquiry.countDocuments({ status: "new" }),
    ]);
    res.json({
      success: true,
      data: {
        users,
        vehicles,
        pendingVehicles,
        bookings,
        pendingBookings,
        newEnquiries: enquiries,
      },
    });
  });
  r.get("/users", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(
        User,
        {},
        pageQuery.parse(req.query),
        undefined,
        userDTO,
      )),
    }),
  );
  r.patch("/users/:id", async (req, res) => {
    const p = z
      .object({
        role: z.enum(["customer", "dealer"]).optional(),
        active: z.boolean().optional(),
      })
      .strict()
      .refine((x) => Object.keys(x).length > 0)
      .parse(req.body);
    const u = await User.findOneAndUpdate(
      { _id: objectId.parse(req.params.id), role: { $ne: "admin" } },
      { $set: p },
      { new: true },
    );
    if (!u) throw new HttpError(404, "Non-admin user not found");
    res.json({ success: true, data: userDTO(u) });
  });
  r.get("/vehicles", async (req, res) => {
    const p = pageQuery
      .extend({
        status: z
          .enum(["pending", "published", "rejected", "archived"])
          .optional(),
      })
      .parse(req.query);
    res.json({
      success: true,
      ...(await paginate(
        Vehicle,
        p.status ? { status: p.status } : {},
        p,
        undefined,
        carDTO,
      )),
    });
  });
  r.patch("/vehicles/:id/status", async (req, res) => {
    const p = z
      .object({
        status: z.enum(["pending", "published", "rejected", "archived"]),
        featured: z.boolean().optional(),
      })
      .strict()
      .parse(req.body);
    const v = await Vehicle.findOneAndUpdate(
      { slug: slug.parse(req.params.id) },
      {
        $set: {
          ...p,
          ...(p.status !== "published" ? { featured: false } : {}),
        },
      },
      { new: true },
    );
    if (!v) throw new HttpError(404, "Vehicle not found");
    res.json({ success: true, data: carDTO(v) });
  });
  for (const [path, model, states] of [
    ["bookings", Booking, ["pending", "confirmed", "cancelled", "completed"]],
    ["enquiries", Enquiry, ["new", "read", "closed"]],
    ["reviews", Review, ["pending", "published", "rejected"]],
  ]) {
    r.get("/" + path, async (req, res) => {
      const p = pageQuery
        .extend({ status: z.enum(states).optional() })
        .parse(req.query);
      res.json({
        success: true,
        ...(await paginate(model, p.status ? { status: p.status } : {}, p)),
      });
    });
    r.patch("/" + path + "/:id/status", async (req, res) => {
      const p = z
        .object({
          status: z.enum(
            path === "bookings"
              ? ["confirmed", "cancelled", "completed"]
              : states,
          ),
        })
        .strict()
        .parse(req.body);
      const f = { _id: objectId.parse(req.params.id) },
        update = { status: p.status };
      if (path === "bookings") {
        f.status =
          p.status === "confirmed"
            ? "pending"
            : p.status === "completed"
              ? "confirmed"
              : { $in: ["pending", "confirmed"] };
        if (p.status === "completed")
          f.endDate = { $lte: new Date().toISOString().slice(0, 10) };
        update.active = p.status === "confirmed";
      }
      const v = await model.findOneAndUpdate(
        f,
        { $set: update },
        { new: true },
      );
      if (!v)
        throw new HttpError(
          409,
          "Record not found or status transition not allowed",
        );
      res.json({ success: true, data: v });
    });
  }
  for (const [path, model] of [
    ["brands", Brand],
    ["categories", Category],
  ]) {
    r.post("/" + path, async (req, res) => {
      const p = z
        .object({ name: str(), slug: slug.optional() })
        .strict()
        .parse(req.body);
      const v = await model.create({
        name: p.name,
        slug: p.slug || slugify(p.name),
      });
      res.status(201).json({ success: true, data: v });
    });
    r.patch("/" + path + "/:id", async (req, res) => {
      const p = z
        .object({ name: str(), slug: slug })
        .partial()
        .strict()
        .parse(req.body);
      const v = await model.findOneAndUpdate(
        { slug: slug.parse(req.params.id) },
        { $set: p },
        { new: true, runValidators: true },
      );
      if (!v) throw new HttpError(404, "Record not found");
      res.json({ success: true, data: v });
    });
    r.delete("/" + path + "/:id", async (req, res) => {
      const v = await model.findOneAndDelete({
        slug: slug.parse(req.params.id),
      });
      if (!v) throw new HttpError(404, "Record not found");
      res.json({ success: true, data: { deleted: true } });
    });
  }
  const article = z.object({
    title: str(200),
    slug: slug.optional(),
    text: str(30000),
    photo: url.optional(),
    status: z.enum(["draft", "published"]).optional(),
  });
  r.get("/blog", async (req, res) =>
    res.json({
      success: true,
      ...(await paginate(Blog, {}, pageQuery.parse(req.query))),
    }),
  );
  r.post("/blog", async (req, res) => {
    const p = article.strict().parse(req.body);
    const a = await Blog.create({
      ...p,
      slug: p.slug || slugify(p.title),
      author: req.user._id,
    });
    res.status(201).json({ success: true, data: a });
  });
  r.patch("/blog/:id", async (req, res) => {
    const p = article.partial().strict().parse(req.body);
    const a = await Blog.findOneAndUpdate(
      { slug: slug.parse(req.params.id) },
      { $set: p },
      { new: true, runValidators: true },
    );
    if (!a) throw new HttpError(404, "Article not found");
    res.json({ success: true, data: a });
  });
  r.delete("/blog/:id", async (req, res) => {
    const a = await Blog.findOneAndDelete({ slug: slug.parse(req.params.id) });
    if (!a) throw new HttpError(404, "Article not found");
    res.json({ success: true, data: { deleted: true } });
  });
  return r;
}

