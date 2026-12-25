import mongoose from "mongoose";
const { Schema, model } = mongoose;

const ref = (name, required = true) => ({
  type: Schema.Types.ObjectId,
  ref: name,
  required,
});
const opts = { timestamps: true, versionKey: false };
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["customer", "dealer", "admin"],
      default: "customer",
    },
    active: { type: Boolean, default: true },
  },
  opts,
);
export const User = model("User", userSchema);

// const vehicleSchema = new Schema(
//   {
//     slug: { type: String, required: true, unique: true },
//     owner: ref("User"),
//     make: { type: String, required: true },
//     model: { type: String, required: true },
//     year: { type: Number, required: true },
//     body: { type: String, required: true },
//     price: { type: Number, required: true, min: 0 },
//     km: { type: Number, required: true, min: 0 },
//     fuel: { type: String, required: true },
//     gear: { type: String, required: true },
//     condition: { type: String, enum: ["New", "Used"], required: true },
//     doors: { type: Number, required: true },
//     photo: { type: String, required: true },
//     images: [String],
//     dealer: { type: String, required: true },
//     description: { type: String, default: "" },
//     listingType: {
//       type: String,
//       enum: ["sale", "rental", "both"],
//       default: "sale",
//     },
//     dailyRate: { type: Number, min: 0, default: 0 },
//     status: {
//       type: String,
//       enum: ["pending", "published", "rejected", "archived"],
//       default: "pending",
//     },
//     featured: { type: Boolean, default: false },
//     currency: { type: String, enum: ["USD"], default: "USD" },
//   },
//   opts,
// );

const vehicleSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
    },

    owner: ref("User"),

    make: {
      type: String,
      required: true,
      trim: true,
    },

    model: {
      type: String,
      required: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
    },

    body: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    km: {
      type: Number,
      required: true,
      min: 0,
    },

    fuel: {
      type: String,
      required: true,
    },

    gear: {
      type: String,
      required: true,
    },

    condition: {
      type: String,
      enum: ["New", "Used"],
      required: true,
    },

    doors: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      validate: Number.isInteger,
    },

    // Electric vehicle specifications

    batteryCapacityKWh: {
      type: Number,
      min: 0,
    },

    batteryType: {
      type: String,
      trim: true,
    },

    motorPowerKW: {
      type: Number,
      min: 0,
    },

    rangeKm: {
      type: Number,
      min: 0,
    },

    topSpeedKmph: {
      type: Number,
      min: 0,
    },

    chargingTimeHours: {
      type: Number,
      min: 0,
    },

    batteryWarranty: {
      type: String,
      trim: true,
    },

    vehicleWarranty: {
      type: String,
      trim: true,
    },

    colors: {
      type: [String],
      default: undefined,
    },

    registrationRequired: {
      type: Boolean,
    },

    emiAvailable: {
      type: Boolean,
    },

    emiMonthly: {
      type: Number,
      min: 0,
    },

    // Vehicle images

    photo: {
      type: String,
      required: true,
    },

    images: [String],

    dealer: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    // Listing information

    listingType: {
      type: String,
      enum: ["sale", "rental", "both"],
      default: "sale",
    },

    dailyRate: {
      type: Number,
      min: 0,
      default: 0,
    },

    status: {
      type: String,
      enum: ["pending", "published", "rejected", "archived"],
      default: "pending",
    },

    featured: {
      type: Boolean,
      default: false,
    },

    currency: {
      type: String,
      enum: ["USD", "INR"],
      default: "USD",
    },
  },
  opts,
);


vehicleSchema.index({ status: 1, make: 1, body: 1, price: 1 });
vehicleSchema.index({ owner: 1, createdAt: -1 });
export const Vehicle = model("Vehicle", vehicleSchema);
// Unique multikey index prevents two active bookings of the same car on the same UTC calendar day, even under concurrent requests.
const bookingSchema = new Schema(
  {
    vehicle: ref("Vehicle"),
    customer: ref("User"),
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    days: { type: [String], required: true },
    active: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "pending",
    },
    dailyRate: { type: Number, required: true },
    total: { type: Number, required: true },
  currency: {
  type: String,
  enum: ["INR", "USD"],
  default: "USD",
},
  },
  opts,
);
bookingSchema.index(
  { vehicle: 1, days: 1 },
  {
    unique: true,
    partialFilterExpression: { active: true },
    name: "unique_active_vehicle_day",
  },
);
bookingSchema.index({ customer: 1, createdAt: -1 });
export const Booking = model("Booking", bookingSchema);


export const Enquiry = model(
  "Enquiry",
  new Schema(
    {
      vehicle: ref("Vehicle", false),
      owner: ref("User", false),
      customer: ref("User", false),
      name: { type: String, required: true },
      email: { type: String, required: true },
      message: { type: String, required: true },
      status: { type: String, enum: ["new", "read", "closed"], default: "new" },
    },
    opts,
  ),
);
const favSchema = new Schema(
  { customer: ref("User"), vehicle: ref("Vehicle") },
  opts,
);
favSchema.index({ customer: 1, vehicle: 1 }, { unique: true });
export const Favorite = model("Favorite", favSchema);
const reviewSchema = new Schema(
  {
    customer: ref("User"),
    vehicle: ref("Vehicle"),
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "published", "rejected"],
      default: "pending",
    },
  },
  opts,
);
reviewSchema.index({ customer: 1, vehicle: 1 }, { unique: true });
export const Review = model("Review", reviewSchema);
const taxonomySchema = () =>
  new Schema(
    {
      name: { type: String, required: true, unique: true },
      slug: { type: String, required: true, unique: true },
    },
    opts,
  );
export const Brand = model("Brand", taxonomySchema());
export const Category = model("Category", taxonomySchema());
export const Blog = model(
  "Blog",
  new Schema(
    {
      slug: { type: String, unique: true, required: true },
      title: { type: String, required: true },
      text: { type: String, required: true },
      photo: String,
      status: { type: String, enum: ["draft", "published"], default: "draft" },
      author: ref("User"),
    },
    opts,
  ),
);



// export const models = [
//   User,
//   Vehicle,
//   Booking,
//   Enquiry,
//   Favorite,
//   Review,
//   Brand,
//   Category,
//   Blog,
// ];





// export function carDTO(v) {
//   const { _id, slug, ...rest } =
//     v.toObject ? v.toObject() : v;

//   delete rest.owner;

//   return {
//     id: slug,
//     ...rest,
//     currency: rest.currency ?? "USD",
//   };
// }


export const models = [
  User,
  Vehicle,
  Booking,
  Enquiry,
  Favorite,
  Review,
  Brand,
  Category,
  Blog,
];

// Vehicle response DTO
export function carDTO(v) {
  const { _id, slug, ...rest } =
    v.toObject ? v.toObject() : v;

  delete rest.owner;

  return {
    id: slug,
    ...rest,
    currency: rest.currency ?? "USD",
  };
}

// User response DTO
export function userDTO(u) {
  return {
    id: String(u._id),
    name: u.name,
    email: u.email,
    role: u.role,
    active: u.active,
    createdAt: u.createdAt,
  };
}
