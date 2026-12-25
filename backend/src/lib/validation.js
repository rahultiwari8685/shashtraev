
import { z } from "zod";
import { HttpError } from "./core.js";
export const str = (max = 100) => z.string().trim().min(1).max(max);
export const email = z.string().trim().email().max(254).toLowerCase();
export const password = z.string().min(12).max(128);
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(140);
export const objectId = z.string().regex(/^[a-f0-9]{24}$/i);
export const url = z
  .string()
  .max(2048)
  .url()
  .refine((s) => {
    const u = new URL(s);
    return (
      ["https:", "http:"].includes(u.protocol) && !u.username && !u.password
    );
  }, "HTTP(S) image URL required");
export const amount = z
  .number()
  .finite()
  .min(0)
  .max(100000000)
  .refine(
    (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001,
    "Maximum two decimal places",
  );
export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
});


const evNumber = z
  .number()
  .finite()
  .min(0)
  .max(1000000)
  .nullable()
  .optional();

export const vehicleFields = z.object({
  make: str(),
  model: str(),

  year: z
    .number()
    .int()
    .min(1886)
    .max(new Date().getUTCFullYear() + 2),

  body: str(),

  price: amount,

  currency: z.enum(["INR", "USD"]).optional(),

  km: z.number().int().min(0).max(10000000),

  fuel: str(),

  gear: str(),

  condition: z.enum(["New", "Used"]),

  doors: z.number().int().min(0).max(10).optional(),

  // Electric vehicle specifications

  batteryCapacityKWh: evNumber,

  batteryType: str(100).nullable().optional(),

  motorPowerKW: evNumber,

  rangeKm: evNumber,

  topSpeedKmph: evNumber,

  chargingTimeHours: evNumber,

  batteryWarranty: str(200).nullable().optional(),

  vehicleWarranty: str(200).nullable().optional(),

  colors: z.array(str(50)).max(30).optional(),

  registrationRequired: z.boolean().nullable().optional(),

  emiAvailable: z.boolean().nullable().optional(),

  emiMonthly: amount.nullable().optional(),

  // Vehicle media

  photo: url,

  images: z.array(url).max(20).optional(),

  description: z.string().trim().max(10000).optional(),

  listingType: z.enum(["sale", "rental", "both"]).optional(),

  dailyRate: amount.optional(),
});

export function normalizeVehicleDoors(v) {
  const body = String(v.body || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

  const twoWheelers = [
    "scooter",
    "electricscooter",
    "escooter",
    "scooty",
    "electricscooty",
    "motorcycle",
    "electricmotorcycle",
    "emotorcycle",
    "bike",
    "electricbike",
    "ebike",
    "bicycle",
    "electricbicycle",
    "ebicycle",
    "twowheeler",
    "2wheeler",
  ];

  if (twoWheelers.includes(body)) {
    return 0;
  }

  const threeWheelers = [
    "erickshaw",
    "electricrickshaw",
    "rickshaw",
    "threewheeler",
    "3wheeler",
  ];

  if (threeWheelers.includes(body)) {
    return v.doors ?? 0;
  }

  if (
    !Number.isInteger(v.doors) ||
    v.doors < 1 ||
    v.doors > 10
  ) {
    throw new HttpError(
      400,
      "A valid number of doors is required for this vehicle type",
    );
  }

  return v.doors;
}


export function validateRental(v) {
  if (["rental", "both"].includes(v.listingType) && !(v.dailyRate > 0))
    throw new HttpError(
      400,
      "A positive dailyRate is required for rental vehicles",
    );
}
export async function paginate(
  model,
  filter,
  { page, limit },
  sort = { createdAt: -1 },
  transform = (x) => x,
) {
  const [items, total] = await Promise.all([
    model
      .find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    model.countDocuments(filter),
  ]);
  return {
    data: items.map(transform),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
