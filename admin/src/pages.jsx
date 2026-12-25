
import React, { useState, useEffect } from "react";
import {
  CarFront,
  Users,
  CalendarDays,
  MessageSquare,
  Clock,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  Pencil,
  Archive,
  Eye,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  Star,
  Tag,
  Layers,
  Newspaper,
  ExternalLink,
} from "lucide-react";
import {
  Button,
  Status,
  ErrorBox,
  Photo,
  FormDialog,
  ConfirmDialog,
  Dialog,
  useResource,
  PageTitle,
  RecordTable,
  Pagination,
} from "./ui.jsx";
import { segment, pagePath } from "./api.js";

import {

  isTwoWheeler,
  isThreeWheeler,
  vehicleStates,
  reviewStates,
  enquiryStates,
  bookingStates,
  money,
  pretty,
  dateText,
  bookingActions,
  vehicleForm,
  vehiclePayload,
  taxonomyPayload,
  articlePayload,
} from "./domain.js";

const statusFields = (states) => [
  {
    name: "status",
    label: "Status",
    options: states,
    required: true,
    wide: true,
  },
];
const cell = (label, render) => ({ label, render });
const idText = (id) => (
  <span className="id-text" title={id}>
    {id || "—"}
  </span>
);
const short = (s, n = 85) =>
  String(s || "").length > n ? String(s).slice(0, n) + "…" : s || "—";


// const vehicleFields = [
//   { name: "make", label: "Make / brand", required: true, maxLength: 100 },
//   { name: "model", label: "Model", required: true, maxLength: 100 },
//   {
//     name: "year",
//     label: "Year",
//     type: "number",
//     required: true,
//     min: 1886,
//     max: new Date().getUTCFullYear() + 2,
//     step: 1,
//   },
//   { name: "body", label: "Vehicle Type", required: true, maxLength: 100 },
//   {
//     name: "price",
//     label: "Sale price (USD)",
//     type: "number",
//     required: true,
//     min: 0,
//     max: 100000000,
//     step: 0.01,
//   },
//   {
//     name: "km",
//     label: "Mileage (km)",
//     type: "number",
//     required: true,
//     min: 0,
//     max: 10000000,
//     step: 1,
//   },
//   { name: "fuel", label: "Fuel", required: true, maxLength: 100 },
//   { name: "gear", label: "Transmission", required: true, maxLength: 100 },
//   {
//     name: "condition",
//     label: "Condition",
//     options: ["New", "Used"],
//     required: true,
//   },
//   {
//     name: "doors",
//     label: "Doors",
//     type: "number",
//     required: true,
//     min: 1,
//     max: 10,
//     step: 1,
//   },
//   {
//     name: "listingType",
//     label: "Listing type",
//     options: ["sale", "rental", "both"],
//     required: true,
//   },
//   {
//     name: "dailyRate",
//     label: "Daily rental rate (USD)",
//     type: "number",
//     required: true,
//     min: 0,
//     max: 100000000,
//     step: 0.01,
//   },
//   {
//     name: "photo",
//     label: "Main image URL",
//     type: "url",
//     required: true,
//     wide: true,
//     maxLength: 2048,
//     placeholder: "https://…",
//   },
//   {
//     name: "images",
//     label: "Gallery image URLs",
//     type: "textarea",
//     wide: true,
//     hint: "One HTTP(S) URL per line, maximum 20.",
//     rows: 3,
//   },
//   {
//     name: "description",
//     label: "Description",
//     type: "textarea",
//     wide: true,
//     maxLength: 10000,
//   },
// ];


const vehicleTypes = [
  "Electric Scooter",
  "Electric Motorcycle",
  "Electric Bicycle",
  "E-Rickshaw",
  "Scooter",
  "Motorcycle",
  "SUV",
  "Hatchback",
  "Sedan",
  "Coupe",
  "Pickup Truck",
  "Minivan",
  "Crossover",
  "Other",
];

const yesNoOptions = [
  { value: "", label: "Not specified" },
  { value: "true", label: "Yes" },
  { value: "false", label: "No" },
];

const evNumberField = (name, label) => ({
  name,
  label,
  type: "number",
  min: 0,
  max: 1000000,
  step: "any",
});

const vehicleFields = (f, editing = false) => [
  {
    name: "make",
    label: "Make / Brand",
    required: true,
    maxLength: 100,
  },
  {
    name: "model",
    label: "Model",
    required: true,
    maxLength: 100,
  },
  {
    name: "year",
    label: "Manufacturing year",
    type: "number",
    required: true,
    min: 1886,
    max: new Date().getUTCFullYear() + 2,
    step: 1,
  },
  {
    name: "body",
    label: "Vehicle type",
    options: [
      ...new Set([
        ...vehicleTypes,
        ...(f.body ? [f.body] : []),
      ]),
    ],
    required: true,
  },
  {
    name: "currency",
    label: "Currency",
    options: [
      { value: "INR", label: "INR (₹)" },
      { value: "USD", label: "USD ($)" },
    ],
    required: true,
    disabled: editing,
  },
  {
    name: "price",
    label: `Sale price (${f.currency || "INR"})`,
    type: "number",
    required: true,
    min: 0,
    max: 100000000,
    step: 0.01,
  },
  {
    name: "km",
    label: "Odometer / Distance travelled (km)",
    type: "number",
    required: true,
    min: 0,
    max: 10000000,
    step: 1,
  },
  {
    name: "fuel",
    label: "Fuel type",
    required: true,
    maxLength: 100,
  },
  {
    name: "gear",
    label: "Transmission",
    required: true,
    maxLength: 100,
  },
  {
    name: "condition",
    label: "Condition",
    options: ["New", "Used"],
    required: true,
  },

  ...(!isTwoWheeler(f.body)
    ? [
        {
          name: "doors",
          label: "Doors",
          type: "number",
          required: !isThreeWheeler(f.body),
          min: isThreeWheeler(f.body) ? 0 : 1,
          max: 10,
          step: 1,
        },
      ]
    : []),

  {
    name: "listingType",
    label: "Listing type",
    options: ["sale", "rental", "both"],
    required: true,
  },
  {
    name: "dailyRate",
    label: `Daily rental rate (${f.currency || "INR"})`,
    type: "number",
    required: true,
    min: 0,
    max: 100000000,
    step: 0.01,
  },

  // EV specifications

  {
    name: "_evHeading",
    type: "heading",
    label: "Electric Vehicle Specifications",
    wide: true,
  },

  evNumberField(
    "batteryCapacityKWh",
    "Battery capacity (kWh)",
  ),

  {
    name: "batteryType",
    label: "Battery type",
    maxLength: 100,
    placeholder: "e.g. Lithium-ion",
  },

  evNumberField(
    "motorPowerKW",
    "Motor power (kW)",
  ),

  evNumberField(
    "rangeKm",
    "Range per charge (km)",
  ),

  evNumberField(
    "topSpeedKmph",
    "Top speed (km/h)",
  ),

  evNumberField(
    "chargingTimeHours",
    "Charging time (hours)",
  ),

  {
    name: "batteryWarranty",
    label: "Battery warranty",
    maxLength: 200,
    placeholder: "e.g. 3 years",
  },

  {
    name: "vehicleWarranty",
    label: "Vehicle warranty",
    maxLength: 200,
    placeholder: "e.g. 2 years",
  },

  {
    name: "colors",
    label: "Available colours",
    placeholder: "Black, White, Red",
    hint: "Separate each colour with a comma.",
    wide: true,
  },

  {
    name: "registrationRequired",
    label: "Registration required",
    options: yesNoOptions,
  },

  {
    name: "emiAvailable",
    label: "EMI available",
    options: yesNoOptions,
  },

  {
    name: "emiMonthly",
    label: `Monthly EMI (${f.currency || "INR"})`,
    type: "number",
    min: 0,
    max: 100000000,
    step: 0.01,
  },

  // Image uploads

  {
    name: "_mediaHeading",
    type: "heading",
    label: "Vehicle Images",
    wide: true,
  },

  {
    name: "photo",
    label: "Main vehicle image",
    type: "image",
    required: true,
    wide: true,
  },

  {
    name: "images",
    label: "Gallery images",
    type: "gallery",
    wide: true,
    hint: "Maximum 20 gallery images.",
  },

  {
    name: "description",
    label: "Vehicle description",
    type: "textarea",
    wide: true,
    maxLength: 10000,
    rows: 5,
  },
];

export function Dashboard({ api }) {
  const [rev, setRev] = useState(0),
    stats = useResource(api, "/admin/stats", rev),
    bookings = useResource(api, pagePath("/admin/bookings", 1, 5), rev),
    enquiries = useResource(api, pagePath("/admin/enquiries", 1, 5), rev);
  const data = stats.data?.data;
  const metrics = [
    ["Total vehicles", "vehicles", CarFront, "vehicles", "orange"],
    ["Total users", "users", Users, "users", "blue"],
    ["Total bookings", "bookings", CalendarDays, "bookings", "green"],
    [
      "New enquiries",
      "newEnquiries",
      MessageSquare,
      "enquiries?status=new",
      "purple",
    ],
    [
      "Pending vehicles",
      "pendingVehicles",
      ClipboardList,
      "vehicles?status=pending",
      "amber",
    ],
    [
      "Pending bookings",
      "pendingBookings",
      Clock,
      "bookings?status=pending",
      "blue",
    ],
  ];
  return (
    <>
      <PageTitle
        title="Dashboard"
        description="A live overview of your automotive marketplace."
        actions={
          <Button onClick={() => setRev((x) => x + 1)}>
            <RefreshCw size={17} /> Refresh data
          </Button>
        }
      />
      <ErrorBox message={stats.error} />
      <div className="metrics">
        {metrics.map(([label, key, Icon, link, tone]) => (
          <a href={`#/${link}`} className="metric" key={key}>
            <div className="metric-top">
              <span className={`metric-icon ${tone}`}>
                <Icon size={22} />
              </span>
              <ArrowUpRight size={17} />
            </div>
            <p>{label}</p>
            <strong>{stats.loading ? "…" : (data?.[key] ?? "—")}</strong>
            <span className="metric-caption">View records</span>
          </a>
        ))}
      </div>
      <div className="section-label">
        <h2>Recent activity</h2>
        <p>Latest records returned by your database.</p>
      </div>
      <div className="dashboard-panels">
        <section className="panel">
          <div className="panel-head">
            <h3>Recent bookings</h3>
            <a href="#/bookings">
              View all <ArrowUpRight size={14} />
            </a>
          </div>
          <RecordTable
            columns={[
              cell("Booking", (r) => (
                <>
                  <strong>{idText(r._id)}</strong>
                  <small className="subline">
                    {dateText(r.startDate)} – {dateText(r.endDate)}
                  </small>
                </>
              )),
              cell("Total", (r) => money(r.total, r.currency)),
              cell("Status", (r) => <Status value={r.status} />),
            ]}
            rows={bookings.data?.data || []}
            loading={bookings.loading}
            error={bookings.error}
            reload={() => setRev((x) => x + 1)}
          />
        </section>
        <section className="panel">
          <div className="panel-head">
            <h3>Recent enquiries</h3>
            <a href="#/enquiries">
              View all <ArrowUpRight size={14} />
            </a>
          </div>
          <RecordTable
            columns={[
              cell("Customer", (r) => (
                <>
                  <strong>{r.name}</strong>
                  <small className="subline">{short(r.message, 55)}</small>
                </>
              )),
              cell("Received", (r) => dateText(r.createdAt)),
              cell("Status", (r) => <Status value={r.status} />),
            ]}
            rows={enquiries.data?.data || []}
            loading={enquiries.loading}
            error={enquiries.error}
            reload={() => setRev((x) => x + 1)}
          />
        </section>
      </div>
      <div className="quick-panel">
        <div>
          <h3>Ready to add a new vehicle?</h3>
          <p>Create a listing and publish it after reviewing the details.</p>
        </div>
        <a className="btn primary" href="#/vehicles">
          <Plus size={18} /> Manage vehicles
        </a>
      </div>
    </>
  );
}
const config = {
  vehicles: {
    title: "Vehicles",
    desc: "Manage inventory, listing details and publication status.",
    path: "/admin/vehicles",
    states: vehicleStates,
    add: "Add vehicle",
  },
  users: {
    title: "Users & dealers",
    desc: "Manage customer and dealer accounts and access.",
    path: "/admin/users",
  },
  bookings: {
    title: "Rental bookings",
    desc: "Review reservations and manage their lifecycle.",
    path: "/admin/bookings",
    states: bookingStates,
  },
  enquiries: {
    title: "Enquiries",
    desc: "Review customer messages and track follow-up status.",
    path: "/admin/enquiries",
    states: enquiryStates,
  },
  reviews: {
    title: "Reviews",
    desc: "Moderate vehicle ratings and customer feedback.",
    path: "/admin/reviews",
    states: reviewStates,
  },
  brands: {
    title: "Brands",
    desc: "Manage your marketplace brand directory.",
    path: "/brands",
    add: "Add brand",
  },
  categories: {
    title: "Categories",
    desc: "Manage vehicle Vehicle Types and listing categories.",
    path: "/categories",
    add: "Add category",
  },
  blog: {
    title: "Blog posts",
    desc: "Create, edit and publish automotive articles.",
    path: "/admin/blog",
    add: "New article",
  },
};
export function Management({ api, kind, initialStatus = "", notify }) {
  const c = config[kind];
  const [page, setPage] = useState(1),
    [limit, setLimit] = useState(12),
    [status, setStatus] = useState(
      c.states?.includes(initialStatus) ? initialStatus : "",
    ),
    [search, setSearch] = useState(""),
    [rev, setRev] = useState(0),
    [modal, setModal] = useState(null);
  const resource = useResource(api, pagePath(c.path, page, limit, status), rev);
  const all = resource.data?.data || [],
    p = resource.data?.pagination;
  useEffect(() => {
    if (p && page > Math.max(1, p.pages)) setPage(Math.max(1, p.pages));
  }, [p, page]);
  const rows = all.filter(
    (r) =>
      !search.trim() ||
      Object.values(r)
        .filter((v) => typeof v === "string" || typeof v === "number")
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const close = () => setModal(null);
  const reload = () => setRev((x) => x + 1);
  async function mutate(path, method, body, message = "Changes saved") {
    await api(path, { method, body });
    notify(message);
    reload();
  }
  const form = (props) => setModal({ type: "form", ...props });
  const confirm = (props) => setModal({ type: "confirm", ...props });
  const view = (title, items) => setModal({ type: "view", title, items });
  const action = (label, Icon, fn, variant = "secondary") => (
    <Button variant={variant} onClick={fn}>
      <Icon size={14} />
      {label}
    </Button>
  );
  const group = (...items) => <div className="row-actions">{items}</div>;


  // function vehicleEdit(r) {
  //   form({
  //     title: r ? "Edit vehicle" : "Add vehicle",
  //     description: r
  //       ? "Update the listing’s specifications and images."
  //       : "New listings are created as pending. Publish them after review.",
  //     fields: vehicleFields,
  //     initial: vehicleForm(r),
  //     prepare: vehiclePayload,
  //     submitLabel: r ? "Save vehicle" : "Create vehicle",
  //     onSave: (body) =>
  //       mutate(
  //         r ? `/vehicles/${segment(r.id)}` : "/vehicles",
  //         r ? "PATCH" : "POST",
  //         body,
  //         r ? "Vehicle updated" : "Vehicle created as pending",
  //       ),
  //     extra: (f) =>
  //       f.photo ? (
  //         <div className="preview">
  //           <span>Image preview</span>
  //           <Photo src={f.photo} alt="Vehicle preview" />
  //         </div>
  //       ) : null,
  //   });
  // }

  function vehicleEdit(r) {
  form({
    title: r ? "Edit vehicle" : "Add vehicle",

    description: r
      ? "Update vehicle specifications and images."
      : "Create a new vehicle listing. New listings remain pending until published.",

    fields: (f) => vehicleFields(f, Boolean(r)),

    initial: vehicleForm(r),

    prepare: vehiclePayload,

    mediaApi: api,

    submitLabel: r
      ? "Save vehicle"
      : "Create vehicle",

    onSave: (body) =>
      mutate(
        r
          ? `/vehicles/${segment(r.id)}`
          : "/vehicles",

        r ? "PATCH" : "POST",

        body,

        r
          ? "Vehicle updated"
          : "Vehicle created as pending",
      ),
  });
}


  function vehicleStatus(r) {
    form({
      title: "Listing visibility",
      description:
        "Only published vehicles appear on the public marketplace. Featured is available for published listings.",
      fields: [
        ...statusFields(vehicleStates),
        {
          name: "featured",
          label: "Featured listing",
          options: [
            { value: "false", label: "No" },
            { value: "true", label: "Yes" },
          ],
          wide: true,
        },
      ],
      initial: { status: r.status, featured: String(!!r.featured) },
      prepare: (f) => ({
        status: f.status,
        featured: f.status === "published" && f.featured === "true",
      }),
      onSave: (body) =>
        mutate(
          `/admin/vehicles/${segment(r.id)}/status`,
          "PATCH",
          body,
          "Listing status updated",
        ),
    });
  }
  function userEdit(r) {
    form({
      title: "Manage account",
      description: r.email,
      fields: [
        {
          name: "role",
          label: "Account role",
          options: ["customer", "dealer"],
          required: true,
        },
        {
          name: "active",
          label: "Account access",
          options: [
            { value: "true", label: "Active" },
            { value: "false", label: "Suspended" },
          ],
          required: true,
        },
      ],
      initial: { role: r.role, active: String(r.active) },
      prepare: (f) => ({ role: f.role, active: f.active === "true" }),
      onSave: (body) =>
        mutate(
          `/admin/users/${segment(r.id)}`,
          "PATCH",
          body,
          "Account updated",
        ),
    });
  }
  function changeStatus(r, states) {
    form({
      title: "Update status",
      description: `Current status: ${pretty(r.status)}`,
      fields: statusFields(states),
      initial: { status: states.includes(r.status) ? r.status : states[0] },
      onSave: (body) =>
        mutate(
          `/admin/${kind}/${segment(r._id)}/status`,
          "PATCH",
          body,
          "Status updated",
        ),
    });
  }
  function taxonomyEdit(r) {
    const noun = kind === "brands" ? "brand" : "category";
    form({
      title: `${r ? "Edit" : "Add"} ${noun}`,
      description:
        "Leave the slug blank on creation to generate it from the name.",
      fields: [
        {
          name: "name",
          label: "Name",
          required: true,
          wide: true,
          maxLength: 100,
        },
        {
          name: "slug",
          label: "Slug",
          wide: true,
          maxLength: 140,
          placeholder: "custom-slug",
        },
      ],
      initial: { name: r?.name || "", slug: r?.slug || "" },
      prepare: taxonomyPayload,
      onSave: (body) =>
        mutate(
          `/admin/${kind}${r ? `/${segment(r.slug)}` : ""}`,
          r ? "PATCH" : "POST",
          body,
        ),
    });
  }
  function articleEdit(r) {
    form({
      title: r ? "Edit article" : "New article",
      description: r
        ? "Blank image URL leaves the current image unchanged."
        : "Write an article and save it as draft or publish it.",
      fields: [
        {
          name: "title",
          label: "Title",
          required: true,
          wide: true,
          maxLength: 200,
        },
        { name: "slug", label: "Slug", wide: true, maxLength: 140 },
        {
          name: "status",
          label: "Visibility",
          options: ["draft", "published"],
          required: true,
          wide: true,
        },
        {
          name: "photo",
          label: "Cover image URL",
          type: "url",
          wide: true,
          maxLength: 2048,
        },
        {
          name: "text",
          label: "Article text",
          type: "textarea",
          required: true,
          wide: true,
          maxLength: 30000,
          rows: 12,
        },
      ],
      initial: {
        title: r?.title || "",
        slug: r?.slug || "",
        status: r?.status || "draft",
        photo: r?.photo || "",
        text: r?.text || "",
      },
      prepare: articlePayload,
      onSave: (body) =>
        mutate(
          `/admin/blog${r ? `/${segment(r.slug)}` : ""}`,
          r ? "PATCH" : "POST",
          body,
          "Article saved",
        ),
    });
  }
  function remove(r) {
    confirm({
      title: `Delete ${kind === "blog" ? "article" : kind === "brands" ? "brand" : "category"}?`,
      description: `“${r.title || r.name}” will be permanently removed.`,
      danger: true,
      confirmLabel: "Delete",
      onConfirm: () =>
        mutate(
          `/admin/${kind}/${segment(r.slug)}`,
          "DELETE",
          undefined,
          "Record deleted",
        ),
    });
  }
  let columns = [];
  if (kind === "vehicles")
    columns = [
      cell("Vehicle", (r) => (
        <div className="vehicle-cell">
          <Photo src={r.photo} alt={`${r.make} ${r.model}`} />
          <div>
            <strong>
              {r.year} {r.make} {r.model}
            </strong>
            <small className="subline">
              {r.body} · {r.condition} · {r.km?.toLocaleString()} km
            </small>
            <small className="subline">{r.dealer}</small>
          </div>
        </div>
      )),
      cell("Price", (r) => (
        <>
          <strong>{money(r.price, r.currency)}</strong>
          {r.listingType !== "sale" && (
            <small className="subline">
              {money(r.dailyRate, r.currency)}/day
            </small>
          )}
        </>
      )),
      cell("Type", (r) => pretty(r.listingType)),
      cell("Status", (r) => (
        <>
          <Status value={r.status} />
          {r.featured && (
            <small className="subline featured">
              <Star size={12} /> Featured
            </small>
          )}
        </>
      )),
      cell("Actions", (r) =>
        group(
          action("Status", CheckCircle2, () => vehicleStatus(r)),
          r.status !== "archived" &&
          action("Edit", Pencil, () => vehicleEdit(r)),
          r.status !== "archived" &&
          action("Archive", Archive, () =>
            confirm({
              title: "Archive listing?",
              description: `Hide ${r.make} ${r.model} from the marketplace.`,
              confirmLabel: "Archive",
              danger: true,
              onConfirm: () =>
                mutate(
                  `/vehicles/${segment(r.id)}`,
                  "DELETE",
                  undefined,
                  "Listing archived",
                ),
            }),
          ),
        ),
      ),
    ];
  if (kind === "users")
    columns = [
      cell("User", (r) => (
        <div className="user-cell">
          <span className="avatar">{r.name?.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{r.name}</strong>
            <small className="subline">{r.email}</small>
          </div>
        </div>
      )),
      cell("Role", (r) => pretty(r.role)),
      cell("Access", (r) => (
        <Status value={r.active ? "active" : "suspended"} />
      )),
      cell("Joined", (r) => dateText(r.createdAt)),
      cell("Actions", (r) =>
        r.role === "admin" ? (
          <span className="muted">Protected admin</span>
        ) : (
          action("Manage", Pencil, () => userEdit(r))
        ),
      ),
    ];
  if (kind === "bookings")
    columns = [
      cell("Booking", (r) => (
        <>
          {idText(r._id)}
          <small className="subline">Vehicle: {idText(r.vehicle)}</small>
        </>
      )),
      cell("Rental dates", (r) => (
        <>
          <strong>{dateText(r.startDate)}</strong>
          <small className="subline">
            to {dateText(r.endDate)} (exclusive)
          </small>
        </>
      )),
      cell("Total", (r) => money(r.total, r.currency)),
      cell("Status", (r) => <Status value={r.status} />),
      cell("Actions", (r) =>
        group(
          action("View", Eye, () =>
            view("Booking details", [
              ["Booking ID", r._id],
              ["Vehicle ID", r.vehicle],
              ["Customer ID", r.customer],
              ["Start date", r.startDate],
              ["End date (exclusive)", r.endDate],
              ["Daily rate", money(r.dailyRate, r.currency)],
              ["Total", money(r.total, r.currency)],
              ["Status", pretty(r.status)],
            ]),
          ),
          bookingActions(r).length > 0 &&
          action("Status", CheckCircle2, () =>
            changeStatus(r, bookingActions(r)),
          ),
        ),
      ),
    ];
  if (kind === "enquiries")
    columns = [
      cell("Customer", (r) => (
        <>
          <strong>{r.name}</strong>
          <small className="subline">{r.email}</small>
        </>
      )),
      cell("Message", (r) => (
        <span className="message-cell">{short(r.message)}</span>
      )),
      cell("Received", (r) => dateText(r.createdAt)),
      cell("Status", (r) => <Status value={r.status} />),
      cell("Actions", (r) =>
        group(
          action("View", Eye, () =>
            view("Enquiry details", [
              ["Name", r.name],
              ["Email", r.email],
              ["Vehicle ID", r.vehicle || "General enquiry"],
              ["Message", r.message],
              ["Status", pretty(r.status)],
            ]),
          ),
          action("Status", CheckCircle2, () => changeStatus(r, enquiryStates)),
        ),
      ),
    ];
  if (kind === "reviews")
    columns = [
      cell("Review", (r) => (
        <>
          {idText(r._id)}
          <small className="subline">Vehicle: {idText(r.vehicle)}</small>
        </>
      )),
      cell("Rating", (r) => (
        <span className="rating">
          <Star size={16} fill="currentColor" /> {r.rating}/5
        </span>
      )),
      cell("Comment", (r) => (
        <span className="message-cell">{short(r.comment)}</span>
      )),
      cell("Status", (r) => <Status value={r.status} />),
      cell("Actions", (r) =>
        group(
          action("View", Eye, () =>
            view("Review details", [
              ["Customer ID", r.customer],
              ["Vehicle ID", r.vehicle],
              ["Rating", `${r.rating}/5`],
              ["Comment", r.comment],
              ["Status", pretty(r.status)],
            ]),
          ),
          action("Moderate", CheckCircle2, () => changeStatus(r, reviewStates)),
        ),
      ),
    ];
  if (kind === "brands" || kind === "categories")
    columns = [
      cell("Name", (r) => (
        <div className="user-cell">
          <span className="taxonomy-icon">
            {kind === "brands" ? <Tag size={20} /> : <Layers size={20} />}
          </span>
          <strong>{r.name}</strong>
        </div>
      )),
      cell("Slug", (r) => r.slug),
      cell("Created", (r) => dateText(r.createdAt)),
      cell("Actions", (r) =>
        group(
          action("Edit", Pencil, () => taxonomyEdit(r)),
          action("Delete", Trash2, () => remove(r)),
        ),
      ),
    ];
  if (kind === "blog")
    columns = [
      cell("Article", (r) => (
        <div className="vehicle-cell">
          <Photo src={r.photo} alt="" />
          <div>
            <strong>{short(r.title, 75)}</strong>
            <small className="subline">{r.slug}</small>
          </div>
        </div>
      )),
      cell("Updated", (r) => dateText(r.updatedAt)),
      cell("Status", (r) => <Status value={r.status} />),
      cell("Actions", (r) =>
        group(
          action("Edit", Pencil, () => articleEdit(r)),
          action("Delete", Trash2, () => remove(r)),
        ),
      ),
    ];
  return (
    <>
      <PageTitle
        title={c.title}
        description={c.desc}
        actions={
          <>
            <Button onClick={reload}>
              <RefreshCw size={16} /> Refresh
            </Button>
            {c.add && (
              <Button
                variant="primary"
                onClick={() =>
                  kind === "vehicles"
                    ? vehicleEdit()
                    : kind === "blog"
                      ? articleEdit()
                      : taxonomyEdit()
                }
              >
                <Plus size={18} />
                {c.add}
              </Button>
            )}
          </>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <label className="searchbox">
            <Search size={18} />
            <input
              aria-label="Search current page"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search current page…"
            />
          </label>
          {c.states && (
            <label className="filter">
              Status{" "}
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                {c.states.map((s) => (
                  <option key={s} value={s}>
                    {pretty(s)}
                  </option>
                ))}
              </select>
            </label>
          )}
          <span className="toolbar-count">
            {search
              ? `${rows.length} of ${all.length} on page`
              : `${p?.total ?? "—"} records`}
          </span>
        </div>
        <RecordTable
          columns={columns}
          rows={rows}
          loading={resource.loading}
          error={resource.error}
          reload={reload}
        />
        <Pagination
          pagination={p}
          page={page}
          setPage={setPage}
          limit={limit}
          setLimit={(n) => {
            setLimit(n);
            setPage(1);
          }}
        />
      </section>
      {["bookings", "reviews"].includes(kind) && (
        <p className="footnote">
          The current backend returns vehicle and customer IDs rather than
          populated names.{" "}
          {kind === "bookings" &&
            "Booking completion is available on or after the rental end date (UTC)."}
        </p>
      )}
      {modal?.type === "form" && <FormDialog {...modal} onClose={close} />}{" "}
      {modal?.type === "confirm" && (
        <ConfirmDialog {...modal} onClose={close} />
      )}{" "}
      {modal?.type === "view" && (
        <Dialog title={modal.title} onClose={close}>
          <div className="modal-body detail-list">
            {modal.items.map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <p>{value || "—"}</p>
              </div>
            ))}
          </div>
          <div className="modal-foot">
            <Button onClick={close}>Close</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
