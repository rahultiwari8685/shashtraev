

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { ZodError } from "zod";
import { HttpError } from "./lib/core.js";
import { authRoutes } from "./routes/auth.js";
import { vehicleRoutes } from "./routes/vehicles.js";
import {
  bookingRoutes,
  enquiryRoutes,
  favoriteRoutes,
  reviewRoutes,
} from "./routes/customer.js";
import { contentRoutes } from "./routes/content.js";
import { adminRoutes } from "./routes/admin.js";
import { cmsRoutes } from "./cms/routes.js";
export function createApp(config) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy);
  app.set("query parser", "simple");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || config.origins.includes(origin)) return cb(null, true);
        return cb(new HttpError(403, "Origin not allowed"));
      },
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    }),
  );
  app.use(express.json({ limit: "128kb" }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { success: false, message: "Too many requests" },
    }),
  );
  app.get("/api/health", (req, res) => {
    const ready = mongoose.connection.readyState === 1;
    res
      .status(ready ? 200 : 503)
      .json({
        success: ready,
        data: {
          service: "autodeal-api",
          database: ready ? "connected" : "disconnected",
        },
      });
  });
  app.use("/api/auth", authRoutes(config));
  app.use("/api/vehicles", vehicleRoutes(config));
  app.use("/api/bookings", bookingRoutes(config));
  app.use("/api/enquiries", enquiryRoutes(config));
  app.use("/api/favorites", favoriteRoutes(config));
  app.use("/api/reviews", reviewRoutes(config));
  app.use("/api", cmsRoutes(config));
  app.use("/api/admin", adminRoutes(config));
  app.use("/api", contentRoutes());
  app.use((req, res) =>
    res.status(404).json({ success: false, message: "Endpoint not found" }),
  );
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ZodError)
      return res
        .status(400)
        .json({
          success: false,
          message: "Validation failed",
          errors: err.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        });
    if (err.code === 11000)
      return res
        .status(409)
        .json({
          success: false,
          message: "A record with this unique value already exists",
        });
    if (err.name === "ValidationError" || err.name === "CastError")
      return res
        .status(400)
        .json({ success: false, message: "Invalid record data" });
    const status =
      Number.isInteger(err.status) && err.status >= 400 && err.status < 500
        ? err.status
        : 500;
    if (status === 500) console.error("Request failed:", err.name);
    res
      .status(status)
      .json({
        success: false,
        message:
          status === 500
            ? "Internal server error"
            : err.type === "entity.parse.failed"
              ? "Invalid JSON"
              : err.message,
      });
  });
  return app;
}
