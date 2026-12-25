import express from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate, roles } from "../middleware/auth.js";
import { HttpError } from "../lib/core.js";
import { cmsSchema, defaults, publicContent, imageType } from "./schema.js";


const contentModel = new mongoose.Schema(
  {
    _id: String,
    version: { type: Number, required: true },
    content: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true, collection: "cms_content_v5" },
);


const mediaModel = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    size: Number,
    bytes: { type: Buffer, required: true, select: false },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "cms_media_v5" },
);


const Content =
  mongoose.models.ShashtraCmsV5 ||
  mongoose.model("ShashtraCmsV5", contentModel);
const Media =
  mongoose.models.ShashtraMediaV5 ||
  mongoose.model("ShashtraMediaV5", mediaModel);
const objectId = z.string().regex(/^[a-f0-9]{24}$/i);
const maxBytes = 5 * 1024 * 1024;


const mediaDTO = (m) => ({
  id: String(m._id),
  name: m.name,
  type: m.type,
  size: m.size,
  archived: m.archived,
  createdAt: m.createdAt,
  path: `/cms/media/${m._id}`,
});


async function load() {
  const found = await Content.findById("website").lean();
  return found
    ? { version: found.version, content: found.content }
    : { version: 0, content: defaults };
}


export function cmsRoutes(config) {
  const r = express.Router(),
    admin = [authenticate(config), roles("admin")];


  r.get("/cms", async (req, res) => {
    const { version, content } = await load();
    res
      .set("Cache-Control", "no-store")
      .json({
        success: true,
        data: { version, content: publicContent(content) },
      });
  });


  r.get("/admin/cms", ...admin, async (req, res) =>
    res
      .set("Cache-Control", "no-store")
      .json({ success: true, data: await load() }),
  );


  r.put("/admin/cms", ...admin, async (req, res) => {
    const p = z
      .object({ version: z.number().int().nonnegative(), content: cmsSchema })
      .strict()
      .parse(req.body);
    if (Buffer.byteLength(JSON.stringify(p.content)) > 100000)
      throw new HttpError(
        413,
        "CMS content exceeds 100 KB. Shorten page content.",
      );
    let updated;
    if (p.version === 0) {
      try {
        updated = await Content.create({
          _id: "website",
          version: 1,
          content: p.content,
        });
      } catch (e) {
        if (e.code === 11000)
          throw new HttpError(409, "CMS changed. Reload before publishing.");
        throw e;
      }
    } else
      updated = await Content.findOneAndUpdate(
        { _id: "website", version: p.version },
        { $set: { content: p.content }, $inc: { version: 1 } },
        { new: true },
      );
    if (!updated)
      throw new HttpError(409, "CMS changed. Reload before publishing.");
    res.json({
      success: true,
      data: { version: updated.version, content: updated.content },
    });
  });


  r.get("/admin/cms/media", ...admin, async (req, res) => {
    const p = z.coerce
      .number()
      .int()
      .min(1)
      .max(10000)
      .default(1)
      .parse(req.query.page);
    const rows = await Media.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((p - 1) * 30)
      .limit(30)
      .lean();
    const total = await Media.countDocuments();
    res.json({
      success: true,
      data: rows.map(mediaDTO),
      pagination: { page: p, pages: Math.max(1, Math.ceil(total / 30)), total },
    });
  });

  r.post(
    "/admin/cms/media",
    ...admin,
    express.raw({
      type: ["image/jpeg", "image/png", "image/webp"],
      limit: maxBytes,
    }),

async (req, res) => {
  if (
    !Buffer.isBuffer(req.body) ||
    req.body.length === 0
  ) {
    throw new HttpError(
      400,
      "Please select a valid image file.",
    );
  }

  const type = imageType(req.body);

  const contentType = req
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();

  if (
    !type ||
    type !== contentType ||
    req.body.length > maxBytes
  )
        throw new HttpError(
          415,
          "Upload a JPEG, PNG or WebP image (maximum 5 MB).",
        );
      if ((await Media.countDocuments()) >= 200)
        throw new HttpError(
          409,
          "Media library limit reached (200 images). Contact the server administrator.",
        );
      const name = z
        .string()
        .trim()
        .min(1)
        .max(200)
        .parse(req.query.name || "image");
      const m = await Media.create({
        name,
        type,
        size: req.body.length,
        bytes: req.body,
      });
      res.status(201).json({ success: true, data: mediaDTO(m) });
    },

  );


  r.patch("/admin/cms/media/:id", ...admin, async (req, res) => {
    const { archived } = z
      .object({ archived: z.boolean() })
      .strict()
      .parse(req.body);
    const m = await Media.findByIdAndUpdate(
      objectId.parse(req.params.id),
      { $set: { archived } },
      { new: true },
    );
    if (!m) throw new HttpError(404, "Media not found");
    res.json({ success: true, data: mediaDTO(m) });
  });

  r.get("/cms/media/:id", async (req, res) => {
    const m = await Media.findById(objectId.parse(req.params.id)).select(
      "+bytes",
    );
    if (!m) throw new HttpError(404, "Image not found");
    res
      .set({
        "Content-Type": m.type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "Content-Disposition": "inline",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      })
      .send(m.bytes);
  });

  return r;
}

