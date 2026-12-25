"use client";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  Heart,
  GitCompareArrows,
  Phone,
  Check,
  ArrowUpRight,
  CarFront,
} from "lucide-react";
import { bodies, money, type Car } from "@/lib/data";
import { useStore } from "./store";
import { CarGrid, Photo, Field, Select } from "./vehicles";
export function Breadcrumb({ title }: { title: string }) {
  return (
    <div className="breadcrumb">
      <Link href="/">Home</Link>
      <span>/</span>
      <span>{title}</span>
    </div>
  );
}
export function Listings() {
  const query = useSearchParams();
  const router = useRouter();
  const { inventory, categories, brands, loading, errors, refresh } =
    useStore();
  const [sort, setSort] = useState("Recommended");
  const list = query.get("view") === "list";
  const [filters, setFilters] = useState(false);
  const get = (k: string) => query.get(k) || "";
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(query.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    router.replace("/listings?" + p.toString(), { scroll: false });
  };
  const filtered = inventory
    .filter(
      (c) =>
        ["make", "model", "body", "condition", "fuel", "gear", "doors"].every(
          (k) => !get(k) || String(c[k as keyof Car]) === get(k),
        ) &&
        (!get("max") || c.price <= Number(get("max"))) &&
        (!get("min") || c.price >= Number(get("min"))) &&
        (!get("year") || c.year >= Number(get("year"))) &&
        (!get("km") || c.km <= Number(get("km"))) &&
        (!get("dealer") || c.dealer === get("dealer")) &&
        (!get("q") ||
          `${c.make} ${c.model} ${c.year}`
            .toLowerCase()
            .includes(get("q").toLowerCase())),
    )
    .sort((a, b) =>
      sort === "Price: low to high"
        ? a.price - b.price
        : sort === "Price: high to low"
          ? b.price - a.price
          : sort === "Newest year"
            ? b.year - a.year
            : 0,
    );
  return (
    <div className="container page">
      <Breadcrumb title="Car listings" />
      <h1>Find your next car</h1>
      <div className="listing-layout">
        <aside className={"filter-panel " + (filters ? "show" : "")}>
          <div className="filter-title">
            <h3>Search filters</h3>
            <Link href="/listings">Reset</Link>
          </div>
          <Field label="Keyword">
            <input
              value={get("q")}
              onChange={(e) => set("q", e.target.value)}
              placeholder="Make or model"
            />
          </Field>
          {[
            { k: "condition", label: "Condition", options: ["New", "Used"] },
            {
              k: "make",
              label: "Make",
              options: [
                ...new Set([
                  ...brands.map((b) => b.name),
                  ...inventory.map((c) => c.make),
                ]),
              ].sort(),
            },
            {
              k: "model",
              label: "Model",
              options: [
                ...new Set(
                  inventory
                    .filter((c) => !get("make") || c.make === get("make"))
                    .map((c) => c.model),
                ),
              ],
            },
            {
              k: "body",
              label: "Body type",
              options: [
                ...new Set([
                  ...categories.map((c) => c.name),
                  ...inventory.map((c) => c.body),
                ]),
              ],
            },
            { k: "doors", label: "Doors", options: ["2", "4", "5"] },
            {
              k: "fuel",
              label: "Fuel type",
              options: ["Petrol", "Diesel", "Hybrid", "Electric"],
            },
            {
              k: "gear",
              label: "Transmission",
              options: ["Automatic", "Manual"],
            },
          ].map((f) => (
            <Field key={f.k} label={f.label}>
              <Select
                value={get(f.k)}
                options={f.options}
                onChange={(v) => {
                  if (f.k === "make") {
                    const p = new URLSearchParams(query.toString());
                    p.delete("model");
                    if (v) p.set("make", v);
                    else p.delete("make");
                    router.replace("/listings?" + p.toString(), {
                      scroll: false,
                    });
                  } else set(f.k, v);
                }}
              />
            </Field>
          ))}
          <Field label="Maximum price ($)">
            <input
              type="number"
              min="0"
              value={get("max")}
              onChange={(e) => set("max", e.target.value)}
              placeholder="Any price"
            />
          </Field>
          {[
            { k: "min", label: "Minimum price ($)" },
            { k: "year", label: "Minimum year" },
            { k: "km", label: "Maximum mileage (km)" },
          ].map((f) => (
            <Field key={f.k} label={f.label}>
              <input
                type="number"
                min="0"
                value={get(f.k)}
                onChange={(e) => set(f.k, e.target.value)}
              />
            </Field>
          ))}
          {get("dealer") && (
            <button className="btn outline" onClick={() => set("dealer", "")}>
              Clear dealer filter
            </button>
          )}
        </aside>
        <div className="listing-results">
          <div className="results-bar">
            <b>{filtered.length} cars found</b>
            <button
              className="btn outline mobile-filter"
              onClick={() => setFilters(!filters)}
            >
              <SlidersHorizontal size={17} /> Filters
            </button>
            <select
              aria-label="Sort cars"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              {[
                "Recommended",
                "Price: low to high",
                "Price: high to low",
                "Newest year",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              className={"icon " + (!list ? "accent" : "")}
              aria-pressed={!list}
              onClick={() => {
                set("view", "grid");
              }}
              aria-label="Grid view"
            >
              <LayoutGrid />
            </button>
            <button
              className={"icon " + (list ? "accent" : "")}
              aria-pressed={list}
              onClick={() => {
                set("view", "list");
              }}
              aria-label="List view"
            >
              <List />
            </button>
          </div>
          <div className={list ? "list-view" : ""}>
            {errors.vehicles && (
              <p role="status">
                Unable to refresh vehicles.{" "}
                <button onClick={refresh}>Retry</button>
              </p>
            )}
            {loading && !inventory.length ? (
              <p>Loading vehicles…</p>
            ) : (
              <CarGrid cars={filtered} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
export function Detail({ id }: { id: string }) {
  const {
    inventory,
    publishedInventory,
    saved,
    compare,
    toggleSaved,
    toggleCompare,
    loading,
    errors,
    refresh,
  } = useStore();
  const c = inventory.find((x) => x.id === id);
  const [sent, setSent] = useState(false);
  if (!c && loading)
    return (
      <div className="container page" role="status">
        Loading vehicle…
      </div>
    );
  if (!c && errors.vehicles)
    return (
      <div className="container page empty">
        <p>Unable to load vehicle.</p>
        <button className="btn outline" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  if (!c)
    return (
      <div className="container page empty">
        <h1>Vehicle not found</h1>
        <Link className="btn primary" href="/listings">
          All vehicles
        </Link>
      </div>
    );
  return (
    <div className="container page">
      <Breadcrumb title={c.make + " " + c.model} />
      <div className="detail-heading">
        <div>
          <span className="eyebrow">
            {c.condition} VEHICLE · {c.body}
          </span>
          <h1>
            {c.year} {c.make} {c.model}
          </h1>
          <p className="muted">
            Listed by {c.dealer} · {c.km.toLocaleString()} km
          </p>
        </div>
        <div>
          <strong className="detail-price">{money(c.price)}</strong>
          <div className="detail-actions">
            <button className="btn outline" onClick={() => toggleSaved(id)}>
              <Heart
                size={18}
                fill={saved.includes(id) ? "currentColor" : "none"}
              />
              {saved.includes(id) ? "Saved" : "Save"}
            </button>
            <button
              className="btn outline"
              disabled={compare.length >= 3 && !compare.includes(id)}
              onClick={() => toggleCompare(id)}
            >
              <GitCompareArrows size={18} />
              {compare.includes(id) ? "Compared" : "Compare"}
            </button>
          </div>
        </div>
      </div>
      <div className="detail-layout">
        <div>
          <Photo
            className="detail-photo"
            src={c.photo}
            alt={`${c.make} ${c.model}`}
            eager
          />
          {c.id.startsWith("custom-") && (
            <p className="small muted">Local demo listing — not published.</p>
          )}
          <div className="detail-box">
            <h2>Car overview</h2>
            <div className="overview">
              {Object.entries({
                Make: c.make,
                Model: c.model,
                Year: c.year,
                Body: c.body,
                Mileage: c.km.toLocaleString() + " km",
                Fuel: c.fuel,
                Transmission: c.gear,
                Doors: c.doors,
                Condition: c.condition,
              }).map(([k, v]) => (
                <div key={k}>
                  <span>{k}</span>
                  <b>{v}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="detail-box">
            <h2>Description</h2>
            <p>
              {publishedInventory.find((v) => v.id === c.id)?.description ||
                "Contact the dealer to confirm condition, availability and equipment."}
            </p>
            <h3>Example inspection checklist</h3>
            <div className="feature-list">
              {[
                "Service records",
                "Tyre condition",
                "Air conditioning",
                "Safety equipment",
                "Test drive",
                "Vehicle history",
              ].map((f) => (
                <span key={f}>
                  <Check size={17} />
                  {f}
                </span>
              ))}
            </div>
          </div>
        </div>
        <aside className="detail-box dealer-box">
          <span className="eyebrow">CONTACT DEALER</span>
          <h2>{c.dealer}</h2>
          <p className="muted">Contact the dealer for more information</p>
          <Link className="btn outline" href="/contact">
            <Phone size={18} /> Contact options
          </Link>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <Field label="Your name">
              <input required placeholder="Full name" />
            </Field>
            <Field label="Email">
              <input type="email" required placeholder="Email address" />
            </Field>
            <Field label="Message">
              <textarea
                required
                defaultValue={`I'm interested in the ${c.make} ${c.model}.`}
              />
            </Field>
            <button className="btn primary">
              Send inquiry <ArrowUpRight size={17} />
            </button>
            {sent && (
              <p role="status" className="success">
                Demo inquiry recorded on this page. No email was sent.
              </p>
            )}
          </form>
        </aside>
      </div>
      <h2 className="related-title">You may also like</h2>
      <CarGrid cars={inventory.filter((x) => x.id !== id).slice(0, 4)} />
    </div>
  );
}
export function SavedPage() {
  const { inventory, saved } = useStore();
  return (
    <div className="container page">
      <Breadcrumb title="Favorites" />
      <h1>Saved vehicles</h1>
      <CarGrid cars={inventory.filter((c) => saved.includes(c.id))} />
    </div>
  );
}
export function ComparePage() {
  const { inventory, compare, toggleCompare } = useStore();
  const cars = inventory.filter((c) => compare.includes(c.id));
  return (
    <div className="container page">
      <Breadcrumb title="Compare" />
      <h1>Compare cars</h1>
      <p className="muted">Select up to three vehicles from the listings.</p>
      {cars.length ? (
        <div className="table-scroll">
          <table className="comparison">
            <thead>
              <tr>
                <th>Vehicle</th>
                {cars.map((c) => (
                  <th key={c.id}>
                    <Photo src={c.photo} alt="Illustrative car" />
                    <Link href={"/listings/" + c.id}>
                      {c.make} {c.model}
                    </Link>
                    <button
                      className="text-link"
                      onClick={() => toggleCompare(c.id)}
                    >
                      Remove
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                "price",
                "year",
                "body",
                "fuel",
                "gear",
                "km",
                "condition",
                "doors",
              ].map((k) => (
                <tr key={k}>
                  <th>{k}</th>
                  {cars.map((c) => (
                    <td key={c.id}>
                      {k === "price" ? money(c.price) : c[k as keyof Car]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          <CarFront size={40} />
          <h3>No cars selected</h3>
        </div>
      )}
      <Link className="btn primary" href="/listings">
        Browse cars
      </Link>
    </div>
  );
}
export function AddListing() {
  const { addCar } = useStore();
  const router = useRouter();
  return (
    <div className="container page">
      <Breadcrumb title="Add listing" />
      <h1>Add your vehicle</h1>
      <p className="muted">
        Demo listings are stored in this browser, not published to a server.
      </p>
      <form
        className="detail-box add-form"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const s = (k: string) => String(f.get(k) || "");
          const id = "custom-" + crypto.randomUUID();
          addCar({
            id,
            make: s("make"),
            model: s("model"),
            year: Number(s("year")),
            price: Number(s("price")),
            km: Number(s("km")),
            body: s("body"),
            fuel: s("fuel"),
            gear: s("gear"),
            condition: s("condition"),
            doors: Number(s("doors")),
            dealer: s("dealer"),
            photo: s("photo") || "/images/car.svg",
          });
          router.push("/listings/" + id);
        }}
      >
        <div className="form-grid">
          {[
            ["make", "Make", "text"],
            ["model", "Model", "text"],
            ["year", "Year", "number"],
            ["price", "Price ($)", "number"],
            ["km", "Mileage (km)", "number"],
            ["dealer", "Seller name", "text"],
          ].map(([key, label, type]) => (
            <Field key={key} label={label}>
              <input
                name={key}
                type={type}
                required
                min={key === "year" ? 1900 : type === "number" ? 0 : undefined}
                max={key === "year" ? new Date().getFullYear() + 1 : undefined}
              />
            </Field>
          ))}
          {[
            { key: "body", options: bodies },
            {
              key: "fuel",
              options: ["Petrol", "Diesel", "Hybrid", "Electric"],
            },
            { key: "gear", options: ["Automatic", "Manual"] },
            { key: "condition", options: ["Used", "New"] },
            { key: "doors", options: ["2", "4", "5"] },
          ].map((f) => (
            <Field key={f.key} label={f.key}>
              <select name={f.key}>
                {f.options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
          ))}
          <Field label="Image URL (optional)">
            <input name="photo" type="url" placeholder="https://..." />
          </Field>
        </div>
        <button className="btn primary">Create listing</button>
      </form>
    </div>
  );
}
export function Dashboard() {
  const { inventory, saved, compare, removeCar } = useStore();
  const custom = inventory.filter((c) => c.id.startsWith("custom-"));
  return (
    <div className="container page">
      <Breadcrumb title="Dashboard" />
      <h1>My dashboard</h1>
      <p className="muted">
        Local demo dashboard — no authentication required or connected.
      </p>
      <div className="dashboard-stats">
        {[
          ["My listings", custom.length],
          ["Favorites", saved.length],
          ["Compare", compare.length],
        ].map(([l, v]) => (
          <div className="detail-box" key={l}>
            <small>{l}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <div className="section-head">
        <h2>My listings</h2>
        <Link className="btn primary" href="/add-listing">
          Add listing
        </Link>
      </div>
      {custom.length ? (
        custom.map((c) => (
          <div className="my-listing" key={c.id}>
            <Photo src={c.photo} alt="Car" />
            <Link href={"/listings/" + c.id}>
              {c.make} {c.model}
            </Link>
            <b>{money(c.price)}</b>
            <button
              className="btn outline"
              onClick={() => {
                if (window.confirm("Remove this local listing?"))
                  removeCar(c.id);
              }}
            >
              Delete
            </button>
          </div>
        ))
      ) : (
        <div className="empty">You have not added a vehicle yet.</div>
      )}
    </div>
  );
}
