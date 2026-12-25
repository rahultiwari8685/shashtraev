"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  Camera,
  Heart,
  GitCompareArrows,
  Gauge,
  Fuel,
  Settings2,
  Search,
  SlidersHorizontal,
  CarFront,
  UserRound,
} from "lucide-react";
import { type Car, money } from "@/lib/data";
import { useStore } from "./store";
export function Photo({
  src,
  alt,
  className = "",
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <img
      key={src}
      className={className}
      src={src || "/images/car.svg"}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith("/images/car.svg"))
          e.currentTarget.src = "/images/car.svg";
      }}
    />
  );
}
export function CarCard({ car }: { car: Car }) {
  const { saved, compare, toggleSaved, toggleCompare } = useStore();
  return (
    <article className="car-card">
      <div className="car-media">
        <Link href={"/listings/" + car.id}>
          <Photo src={car.photo} alt={`${car.make} ${car.model}`} />
        </Link>
        {"featured" in car && car.featured === true && (
          <span className="featured">Featured</span>
        )}
        <span className="year">{car.year}</span>
        <div className="card-actions">
          <button
            className={saved.includes(car.id) ? "selected" : ""}
            aria-label={`Save ${car.make} ${car.model}`}
            aria-pressed={saved.includes(car.id)}
            onClick={() => toggleSaved(car.id)}
          >
            <Heart size={17} />
          </button>
          <button
            className={compare.includes(car.id) ? "selected" : ""}
            aria-label={`Compare ${car.make} ${car.model} (maximum three cars)`}
            aria-pressed={compare.includes(car.id)}
            disabled={compare.length >= 3 && !compare.includes(car.id)}
            title={
              compare.length >= 3 && !compare.includes(car.id)
                ? "Remove a vehicle from comparison first"
                : "Compare vehicle"
            }
            onClick={() => toggleCompare(car.id)}
          >
            <GitCompareArrows size={17} />
          </button>
        </div>
        <span className="photo-count">
          <Camera size={13} /> 1
        </span>
      </div>
      <div className="car-content">
        <span className="muted small">{car.body}</span>
        <Link className="car-title" href={"/listings/" + car.id}>
          {car.year} {car.make} {car.model}
        </Link>
        <div className="specs">
          <span>
            <Gauge />
            {car.km.toLocaleString()} km
          </span>
          <span>
            <Fuel />
            {car.fuel}
          </span>
          <span>
            <Settings2 />
            {car.gear}
          </span>
        </div>
        <strong className="price">{money(car.price)}</strong>
        <div className="card-bottom">
          <span className="dealer">
            <span className="avatar">
              <UserRound size={15} />
            </span>
            {car.dealer}
          </span>
          <Link href={"/listings/" + car.id}>
            View car <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function CarGrid({ cars }: { cars: Car[] }) {
  return cars.length ? (
    <div className="car-grid">
      {cars.map((car) => (
        <CarCard key={car.id} car={car} />
      ))}
    </div>
  ) : (
    <div className="empty">
      <CarFront size={40} />
      <h3>No matching vehicles</h3>
      <p>Try changing your filters or browse all cars.</p>
      <Link className="btn primary" href="/listings">
        Browse inventory
      </Link>
    </div>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Select({
  value,
  onChange,
  options,
  placeholder = "Any",
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{placeholder}</option>
      {options.map((x) => (
        <option key={x}>{x}</option>
      ))}
    </select>
  );
}
export function SearchPanel() {
  const { publishedInventory: inventory, categories, brands } = useStore();
  const router = useRouter();
  const [condition, setCondition] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [body, setBody] = useState("");
  const [doors, setDoors] = useState("");
  const [fuel, setFuel] = useState("");
  const [max, setMax] = useState("");
  const [min, setMin] = useState("");
  const [gear, setGear] = useState("");
  const [year, setYear] = useState("");
  const [km, setKm] = useState("");
  const [advanced, setAdvanced] = useState(false);
  return (
    <div className="search-wrap container">
      <div className="search-tabs">
        {[
          ["", "All Car"],
          ["New", "New Car"],
          ["Used", "Used Car"],
        ].map(([v, l]) => (
          <button
            key={l}
            className={condition === v ? "active" : ""}
            aria-pressed={condition === v}
            onClick={() => setCondition(v)}
          >
            {l}
          </button>
        ))}
      </div>
      <form
        className="search-panel"
        onSubmit={(e) => {
          e.preventDefault();
          const q = new URLSearchParams();
          Object.entries({
            condition,
            make,
            model,
            body,
            doors,
            fuel,
            max,
            min,
            gear,
            year,
            km,
          }).forEach(([k, v]) => {
            if (v) q.set(k, v);
          });
          router.push("/listings?" + q.toString());
        }}
      >
        <div className="search-fields">
          <Field label="Make">
            <Select
              value={make}
              onChange={(v) => {
                setMake(v);
                setModel("");
              }}
              options={[
                ...new Set([
                  ...brands.map((b) => b.name),
                  ...inventory.map((c) => c.make),
                ]),
              ].sort()}
              placeholder="Any make"
            />
          </Field>
          <Field label="Model">
            <Select
              value={model}
              onChange={setModel}
              options={[
                ...new Set(
                  inventory
                    .filter((c) => !make || c.make === make)
                    .map((c) => c.model),
                ),
              ]}
              placeholder="Any model"
            />
          </Field>
          <Field label="Door">
            <Select
              value={doors}
              onChange={setDoors}
              options={["2", "4", "5"]}
              placeholder="Any doors"
            />
          </Field>
          <Field label="Body">
            <Select
              value={body}
              onChange={setBody}
              options={[
                ...new Set([
                  ...categories.map((c) => c.name),
                  ...inventory.map((c) => c.body),
                ]),
              ]}
              placeholder="Any body"
            />
          </Field>
          <button
            type="button"
            className="advanced-btn"
            aria-label="Advanced filters"
            aria-expanded={advanced}
            onClick={() => setAdvanced(!advanced)}
          >
            <SlidersHorizontal size={23} />
          </button>
          <button className="btn primary search-submit">
            <Search size={19} /> Find cars
          </button>
        </div>
        {advanced && (
          <div className="advanced-fields">
            <Field label="Fuel">
              <Select
                value={fuel}
                onChange={setFuel}
                options={["Petrol", "Diesel", "Hybrid", "Electric"]}
              />
            </Field>
            <Field label="Maximum price ($)">
              <input
                type="number"
                min="0"
                placeholder="No maximum"
                value={max}
                onChange={(e) => setMax(e.target.value)}
              />
            </Field>
            <Field label="Minimum price ($)">
              <input
                type="number"
                min="0"
                value={min}
                onChange={(e) => setMin(e.target.value)}
              />
            </Field>
            <Field label="Transmission">
              <Select
                value={gear}
                onChange={setGear}
                options={["Automatic", "Manual"]}
              />
            </Field>
            <Field label="Minimum year">
              <input
                type="number"
                min="1900"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </Field>
            <Field label="Maximum mileage (km)">
              <input
                type="number"
                min="0"
                value={km}
                onChange={(e) => setKm(e.target.value)}
              />
            </Field>
            <button
              type="button"
              className="btn outline"
              onClick={() => {
                setCondition("");
                setMake("");
                setModel("");
                setBody("");
                setDoors("");
                setFuel("");
                setMax("");
                setMin("");
                setGear("");
                setYear("");
                setKm("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
