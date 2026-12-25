
export const vehicleStates = ["pending", "published", "rejected", "archived"];
export const reviewStates = ["pending", "published", "rejected"];
export const enquiryStates = ["new", "read", "closed"];
export const bookingStates = ["pending", "confirmed", "cancelled", "completed"];

export const money = (n, c = "USD") => {
  const currency = c === "INR" ? "INR" : "USD";

  return new Intl.NumberFormat(
    currency === "INR" ? "en-IN" : "en-US",
    {
      style: "currency",
      currency,
    },
  ).format(Number(n) || 0);
};

export const pretty = (s) =>
    String(s ?? "")
        .replaceAll("_", " ")
        .replace(/^./, (c) => c.toUpperCase());
export const dateText = (s) =>
    s
        ? new Date(s).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            ...(String(s).length === 10 ? { timeZone: "UTC" } : {}),
        })
        : "—";
export const bookingActions = (
    r,
    today = new Date().toISOString().slice(0, 10),
) =>
    r.status === "pending"
        ? ["confirmed", "cancelled"]
        : r.status === "confirmed"
            ? r.endDate <= today
                ? ["completed", "cancelled"]
                : ["cancelled"]
            : [];
// export const initialVehicle = {
//     make: "",
//     model: "",
//     year: new Date().getFullYear(),
//     body: "SUV",
//     price: "",
//     km: 0,
//     fuel: "Petrol",
//     gear: "Automatic",
//     condition: "Used",
//     doors: 4,
//     photo: "",
//     images: "",
//     description: "",
//     listingType: "sale",
//     dailyRate: 0,
// };


const normalizedBody = (body) =>
  String(body || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

export const isTwoWheeler = (body) =>
  [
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
  ].includes(normalizedBody(body));

export const isThreeWheeler = (body) =>
  [
    "erickshaw",
    "electricrickshaw",
    "rickshaw",
    "threewheeler",
    "3wheeler",
  ].includes(normalizedBody(body));

export const initialVehicle = {
  make: "",
  model: "",
  year: new Date().getFullYear(),

  body: "Electric Scooter",
  price: "",
  currency: "INR",

  km: 0,
  fuel: "Electric",
  gear: "Automatic",
  condition: "New",
  doors: 0,

  batteryCapacityKWh: "",
  batteryType: "",
  motorPowerKW: "",
  rangeKm: "",
  topSpeedKmph: "",
  chargingTimeHours: "",
  batteryWarranty: "",
  vehicleWarranty: "",
  colors: "",
  registrationRequired: "",
  emiAvailable: "",
  emiMonthly: "",

  photo: "",
  images: "",
  description: "",
  listingType: "sale",
  dailyRate: 0,
};

export function vehicleForm(v) {
  const record = v || {};

  return {
    ...initialVehicle,

    ...Object.fromEntries(
      Object.keys(initialVehicle)
        .filter((k) => record[k] !== undefined)
        .map((k) => [k, record[k]]),
    ),

    currency: v
      ? (record.currency ?? "USD")
      : "INR",

    doors: isTwoWheeler(record.body)
      ? 0
      : (record.doors ?? 0),

    images: Array.isArray(record.images)
      ? record.images.join("\n")
      : "",

    colors: Array.isArray(record.colors)
      ? record.colors.join(", ")
      : "",

    registrationRequired:
      record.registrationRequired == null
        ? ""
        : String(record.registrationRequired),

    emiAvailable:
      record.emiAvailable == null
        ? ""
        : String(record.emiAvailable),
  };
}

function number(
  v,
  key,
  {
    integer = false,
    min = 0,
    max = 100000000,
  } = {},
) {
  if (
    v == null ||
    String(v).trim() === "" ||
    !Number.isFinite(Number(v)) ||
    Number(v) < min ||
    Number(v) > max ||
    (integer && !Number.isInteger(Number(v)))
  ) {
    throw new Error(
      `${key} must be ${
        integer ? "a whole number" : "a number"
      } between ${min} and ${max}.`,
    );
  }

  return Number(v);
}

function optionalNumber(v, key, options = {}) {
  if (v == null || String(v).trim() === "") {
    return null;
  }

  return number(v, key, options);
}

function optionalText(v, key, max = 200) {
  const value = String(v ?? "").trim();

  if (value.length > max) {
    throw new Error(
      `${key} must not exceed ${max} characters.`,
    );
  }

  return value || null;
}

function optionalBoolean(v, key) {
  if (v === true || v === "true") return true;
  if (v === false || v === "false") return false;
  if (v == null || v === "") return null;

  throw new Error(`${key} must be Yes or No.`);
}

function imageUrl(s) {
  s = String(s ?? "").trim();

  let u;

  try {
    u = new URL(s);
  } catch {
    throw new Error("Enter a valid HTTP(S) image URL.");
  }

  if (
    !["https:", "http:"].includes(u.protocol) ||
    u.username ||
    u.password ||
    s.length > 2048
  ) {
    throw new Error("Enter a valid HTTP(S) image URL.");
  }

  return s;
}

export function vehiclePayload(f) {
  const p = {};

  // Basic vehicle information

  for (const k of [
    "make",
    "model",
    "body",
    "fuel",
    "gear",
  ]) {
    p[k] = String(f[k] || "").trim();

    if (!p[k] || p[k].length > 100) {
      throw new Error(
        `${pretty(k)} must have 1–100 characters.`,
      );
    }
  }

  p.year = number(f.year, "Year", {
    integer: true,
    min: 1886,
    max: new Date().getUTCFullYear() + 2,
  });

  p.currency = f.currency;

  if (!["INR", "USD"].includes(p.currency)) {
    throw new Error("Invalid currency.");
  }

  p.price = number(f.price, "Price");

  p.km = number(f.km, "Mileage", {
    integer: true,
    max: 10000000,
  });

  if (isTwoWheeler(p.body)) {
    p.doors = 0;
  } else if (isThreeWheeler(p.body)) {
    p.doors = number(f.doors || 0, "Doors", {
      integer: true,
      min: 0,
      max: 10,
    });
  } else {
    p.doors = number(f.doors, "Doors", {
      integer: true,
      min: 1,
      max: 10,
    });
  }

  p.dailyRate = number(f.dailyRate, "Daily rate");

  p.condition = f.condition;
  p.listingType = f.listingType;

  if (
    !["New", "Used"].includes(p.condition) ||
    !["sale", "rental", "both"].includes(p.listingType)
  ) {
    throw new Error("Invalid condition or listing type.");
  }

  if (p.listingType !== "sale" && p.dailyRate <= 0) {
    throw new Error(
      "Rental listings require a positive daily rate.",
    );
  }

  // EV specifications

  for (const [key, label] of [
    ["batteryCapacityKWh", "Battery capacity"],
    ["motorPowerKW", "Motor power"],
    ["rangeKm", "Range per charge"],
    ["topSpeedKmph", "Top speed"],
    ["chargingTimeHours", "Charging time"],
  ]) {
    p[key] = optionalNumber(f[key], label, {
      max: 1000000,
    });
  }

  p.batteryType = optionalText(
    f.batteryType,
    "Battery type",
    100,
  );

  p.batteryWarranty = optionalText(
    f.batteryWarranty,
    "Battery warranty",
  );

  p.vehicleWarranty = optionalText(
    f.vehicleWarranty,
    "Vehicle warranty",
  );

  p.colors = String(f.colors || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  p.colors = [...new Set(p.colors)];

  if (
    p.colors.length > 30 ||
    p.colors.some((s) => s.length > 50)
  ) {
    throw new Error(
      "Maximum 30 colours, with 50 characters per colour.",
    );
  }

  p.registrationRequired = optionalBoolean(
    f.registrationRequired,
    "Registration required",
  );

  p.emiAvailable = optionalBoolean(
    f.emiAvailable,
    "EMI availability",
  );

  p.emiMonthly = optionalNumber(
    f.emiMonthly,
    "Monthly EMI",
  );

  for (const k of ["price", "dailyRate", "emiMonthly"]) {
    if (
      p[k] != null &&
      Math.abs(
        p[k] * 100 - Math.round(p[k] * 100),
      ) > 0.00001
    ) {
      throw new Error(
        "Prices support up to two decimal places.",
      );
    }
  }

  // Image validation

  if (!String(f.photo || "").trim()) {
    throw new Error(
      "Please upload a main vehicle image.",
    );
  }

  p.photo = imageUrl(f.photo);

  p.images = [
    ...new Set(
      String(f.images || "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(imageUrl),
    ),
  ];

  if (p.images.length > 20) {
    throw new Error("Maximum 20 gallery images.");
  }

  p.description = String(f.description || "").trim();

  if (p.description.length > 10000) {
    throw new Error("Description too long.");
  }

  return p;
}


export function vehicleForm(v = {}) {
    return {
        ...initialVehicle,
        ...Object.fromEntries(
            Object.keys(initialVehicle)
                .filter((k) => v[k] !== undefined)
                .map((k) => [k, v[k]]),
        ),
        images: (v.images || []).join("\n"),
    };
}
function number(v, key, { integer = false, min = 0, max = 100000000 } = {}) {
    if (
        String(v).trim() === "" ||
        !Number.isFinite(Number(v)) ||
        Number(v) < min ||
        Number(v) > max ||
        (integer && !Number.isInteger(Number(v)))
    )
        throw new Error(
            `${key} must be ${integer ? "a whole number" : "a number"} between ${min} and ${max}.`,
        );
    return Number(v);
}
function imageUrl(s) {
    s = String(s).trim();
    let u;
    try {
        u = new URL(s);
    } catch {
        throw new Error("Enter a valid HTTP(S) image URL.");
    }
    if (
        !["https:", "http:"].includes(u.protocol) ||
        u.username ||
        u.password ||
        s.length > 2048
    )
        throw new Error("Enter a valid HTTP(S) image URL.");
    return s;
}
export function vehiclePayload(f) {
    const p = {};
    for (const k of ["make", "model", "body", "fuel", "gear"]) {
        p[k] = String(f[k] || "").trim();
        if (!p[k] || p[k].length > 100)
            throw new Error(`${pretty(k)} must have 1–100 characters.`);
    }
    p.year = number(f.year, "Year", {
        integer: true,
        min: 1886,
        max: new Date().getUTCFullYear() + 2,
    });
    p.price = number(f.price, "Price");
    p.km = number(f.km, "Mileage", { integer: true, max: 10000000 });
    p.doors = number(f.doors, "Doors", { integer: true, min: 1, max: 10 });
    p.dailyRate = number(f.dailyRate, "Daily rate");
    for (const k of ["price", "dailyRate"])
        if (Math.abs(p[k] * 100 - Math.round(p[k] * 100)) > 0.00001)
            throw new Error("Prices support up to two decimal places.");
    p.condition = f.condition;
    p.listingType = f.listingType;
    if (
        !["New", "Used"].includes(p.condition) ||
        !["sale", "rental", "both"].includes(p.listingType)
    )
        throw new Error("Invalid condition or listing type.");
    if (p.listingType !== "sale" && p.dailyRate <= 0)
        throw new Error("Rental listings require a positive daily rate.");
    p.photo = imageUrl(f.photo);
    p.images = String(f.images || "")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map(imageUrl);
    if (p.images.length > 20) throw new Error("Maximum 20 gallery images.");
    p.description = String(f.description || "").trim();
    if (p.description.length > 10000) throw new Error("Description too long.");
    return p;
}
export function taxonomyPayload(f) {
    const name = f.name.trim(),
        slug = f.slug.trim();
    if (!name || name.length > 100)
        throw new Error("Name must have 1–100 characters.");
    if (slug && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 140))
        throw new Error(
            "Use lowercase letters, numbers and single hyphens for the slug.",
        );
    return { name, ...(slug ? { slug } : {}) };
}
export function articlePayload(f) {
    const title = f.title.trim(),
        text = f.text.trim(),
        slug = f.slug.trim();
    if (!title || title.length > 200 || !text || text.length > 30000)
        throw new Error(
            "Title and article text are required (max 200 and 30,000 characters).",
        );
    if (slug && (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 140))
        throw new Error("Invalid slug.");
    return {
        title,
        text,
        status: f.status,
        ...(slug ? { slug } : {}),
        ...(f.photo.trim() ? { photo: imageUrl(f.photo) } : {}),
    };
}
