"use client";
import Link from "next/link";
import { useCms } from "./cms-provider";
import type { Section, Service } from "@/lib/cms-types";
import { useState, useEffect } from "react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  CarFront,
  Car,
  ShieldCheck,
  Wallet,
  Handshake,
  Wrench,
  Search,
  ChevronRight,
  UserRound,
  MapPin,
  CalendarDays,
  MessageCircle,
} from "lucide-react";
import { photo, money } from "@/lib/data";
import { useStore } from "./store";
import { CarGrid, Photo, SearchPanel, Field } from "./vehicles";
export function SectionHead({
  title,
  href = "/listings",
  children,
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {children}
      <Link href={href}>
        View all <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
export function Hero({ section }: { section?: Section } = {}) {
  const { publishedInventory: inventory, loading, errors } = useStore();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const featured = inventory.filter((c) => c.featured);
  const slides = (featured.length ? featured : inventory).slice(0, 5);
  const car = slides.length ? slides[index % slides.length] : undefined;
  useEffect(() => {
    if (
      slides.length < 2 ||
      paused ||
      hovered ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = setInterval(
      () => setIndex((v) => (v + 1) % slides.length),
      6500,
    );
    return () => clearInterval(timer);
  }, [slides.length, paused, hovered]);
  if (!car)
    return (
      <section className="hero" aria-label="Vehicle marketplace">
        <div className="hero-overlay" />
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker">
              <span /> {section?.title || "THE ROAD STARTS HERE"}
            </div>
            <h1>Find your next drive</h1>
            {section?.subtitle && <p>{section.subtitle}</p>}
            <p>
              {loading
                ? "Loading vehicles…"
                : errors.vehicles
                  ? "Vehicle inventory is temporarily unavailable."
                  : "New vehicles will appear here when published."}
            </p>
            <Link href="/listings" className="btn primary">
              Browse vehicles <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>
      </section>
    );
  return (
    <section
      className="hero"
      aria-label="Featured vehicles"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <Photo
        key={car.id}
        src={car.photo}
        alt={`${car.make} ${car.model}`}
        className="hero-image"
        eager
      />
      <div className="hero-overlay" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span /> {section?.title || "THE ROAD STARTS HERE"}
          </div>
          <h1>
            {car.year} {car.make}
            <br />
            {car.model}
          </h1>
          {section?.subtitle && (
            <p className="cms-hero-description">{section.subtitle}</p>
          )}
          <div className="hero-spec">
            <span>{car.condition} car</span>
            <span>{car.km.toLocaleString()} km</span>
            <span>{money(car.price)}</span>
          </div>
          <Link href={"/listings/" + car.id} className="btn primary">
            <MessageCircle size={19} /> View vehicle <ArrowUpRight size={17} />
          </Link>
          <div className="hero-dealer">
            <span className="avatar">
              <UserRound size={21} />
            </span>
            <div>
              {car.dealer}
              <small>
                {car.featured ? "Featured dealer" : "Listed by dealer"}
              </small>
            </div>
          </div>
        </div>
        <div className="hero-controls">
          <button
            aria-label="Previous slide"
            onClick={() =>
              setIndex((v) => (v + slides.length - 1) % slides.length)
            }
          >
            <ArrowLeft />
          </button>
          <button
            aria-label="Next slide"
            onClick={() => setIndex((v) => (v + 1) % slides.length)}
          >
            <ArrowRight />
          </button>
        </div>
        <div className="hero-dots">
          <button
            className="pause-slide"
            onClick={() => setPaused((v) => !v)}
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          {slides.map((c, i) => (
            <button
              key={c.id}
              className={i === index % slides.length ? "active" : ""}
              onClick={() => setIndex(i)}
              aria-label={"Slide " + (i + 1)}
              aria-current={i === index % slides.length}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
export function LoanCalculator({ section }: { section?: Section } = {}) {
  const [price, setPrice] = useState(35000);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(6);
  const [term, setTerm] = useState(60);
  const financed = Math.max(0, price * (1 - down / 100));
  const r = rate / 1200;
  const payment = r
    ? (financed * r) / (1 - Math.pow(1 + r, -term))
    : financed / term;
  return (
    <section className="loan-section">
      <div className="container loan-grid">
        <div>
          <div className="eyebrow">FINANCE YOUR NEXT DRIVE</div>
          <h2>{section?.title || "Auto Loan Calculator"}</h2>
          <p>
            {section?.subtitle ||
              "Estimate your monthly payments before you choose your next vehicle."}
          </p>
          <div className="loan-inputs">
            <Field label="Total price ($)">
              <input
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
              />
            </Field>
            <Field label="Down payment (%)">
              <input
                type="number"
                min="0"
                max="100"
                value={down}
                onChange={(e) =>
                  setDown(Math.min(100, Math.max(0, Number(e.target.value))))
                }
              />
            </Field>
            <Field label="Interest rate (% APR)">
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={rate}
                onChange={(e) =>
                  setRate(Math.min(100, Math.max(0, Number(e.target.value))))
                }
              />
            </Field>
            <Field label="Loan term">
              <select
                value={term}
                onChange={(e) => setTerm(Number(e.target.value))}
              >
                {[12, 24, 36, 48, 60, 72, 84].map((n) => (
                  <option key={n} value={n}>
                    {n} months
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="loan-results">
            <div>
              <small>Down payment</small>
              <b>{money(price - financed)}</b>
            </div>
            <div>
              <small>Amount financed</small>
              <b>{money(financed)}</b>
            </div>
            <div>
              <small>Monthly payment</small>
              <b className="accent">{money(payment)}</b>
            </div>
          </div>
          <Link href="/contact?subject=Financing" className="btn primary">
            Apply for a loan <ArrowUpRight size={17} />
          </Link>
          <p className="small muted">
            Illustrative estimate, excluding fees and taxes.
          </p>
        </div>
        <Photo src={photo(1)} alt="Sports car" className="loan-image" />
      </div>
    </section>
  );
}
export function BrandGrid() {
  const { publishedInventory: inventory, brands, loading, errors } = useStore();
  if (!brands.length)
    return (
      <p className="muted">
        {loading
          ? "Loading brands…"
          : errors.brands
            ? "Brands are temporarily unavailable."
            : "No brands added yet."}
      </p>
    );
  return (
    <div className="brand-grid">
      {brands.map(({ name: make, slug }, i) => (
        <Link
          className="brand"
          href={"/listings?make=" + encodeURIComponent(make)}
          key={slug}
        >
          <span className={"brand-symbol brand-" + (i % 8)}>
            {make.slice(0, 3).toUpperCase()}
          </span>
          <b>{make}</b>
          <small>
            {errors.vehicles
              ? "Count unavailable"
              : loading && !inventory.length
                ? "Loading…"
                : inventory.filter((c) => c.make === make).length + " cars"}
          </small>
        </Link>
      ))}
    </div>
  );
}
export function ArticleGrid({ limit }: { limit?: number } = {}) {
  const { articles, loading, errors } = useStore();
  if (!articles.length)
    return (
      <p className="muted">
        {loading
          ? "Loading articles…"
          : errors.blog
            ? "Articles are temporarily unavailable."
            : "No published articles yet."}
      </p>
    );
  return (
    <div className="article-grid">
      {articles.slice(0, limit ?? articles.length).map((a) => (
        <article className="article" key={a.id}>
          <Link href={"/blog/" + a.id}>
            <Photo src={a.photo || "/images/car.svg"} alt={a.title} />
          </Link>
          <div>
            <span className="muted small">
              <CalendarDays size={14} /> Buying guide
            </span>
            <h3>
              <Link href={"/blog/" + a.id}>{a.title}</Link>
            </h3>
            <p>{a.text.length > 115 ? a.text.slice(0, 115) + "…" : a.text}</p>
            <Link className="text-link" href={"/blog/" + a.id}>
              Read more <ArrowUpRight size={16} />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
const icons = {
  search: Search,
  handshake: Handshake,
  wallet: Wallet,
  wrench: Wrench,
  shield: ShieldCheck,
  car: CarFront,
  pin: MapPin,
  arrow: ChevronRight,
};
function ServiceIcon({ item }: { item: Service }) {
  const Icon = icons[item.icon as keyof typeof icons] || Search;
  return item.image ? (
    <img className="cms-tile-image" src={item.image} alt="" loading="lazy" />
  ) : (
    <Icon size={40} />
  );
}
function CustomHero({ section }: { section: Section }) {
  const { sliders } = useCms();
  const [index, setIndex] = useState(0),
    [paused, setPaused] = useState(false),
    [hover, setHover] = useState(false);
  const slide = sliders[index % sliders.length];
  useEffect(() => {
    if (
      sliders.length < 2 ||
      paused ||
      hover ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % sliders.length),
      6500,
    );
    return () => clearInterval(t);
  }, [sliders.length, paused, hover]);
  if (!slide) return <Hero section={section} />;
  return (
    <section
      className="hero"
      aria-label="Homepage banners"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {slide.image && (
        <Photo
          key={slide.id}
          src={slide.image}
          alt={slide.title}
          className="hero-image"
          eager
        />
      )}
      <div className="hero-overlay" />
      <div className="container hero-inner">
        <div className="hero-copy cms-hero-copy">
          <div className="hero-kicker">
            <span />
            {section.title || "THE ROAD STARTS HERE"}
          </div>
          <h1>{slide.title}</h1>
          {(slide.text || section.subtitle) && (
            <p className="cms-hero-description">
              {slide.text || section.subtitle}
            </p>
          )}
          {slide.href && (
            <Link href={slide.href} className="btn primary">
              {slide.button || "Learn more"} <ArrowUpRight size={17} />
            </Link>
          )}
        </div>
        {sliders.length > 1 && (
          <>
            <div className="hero-controls">
              <button
                aria-label="Previous slide"
                onClick={() =>
                  setIndex((i) => (i + sliders.length - 1) % sliders.length)
                }
              >
                <ArrowLeft />
              </button>
              <button
                aria-label="Next slide"
                onClick={() => setIndex((i) => (i + 1) % sliders.length)}
              >
                <ArrowRight />
              </button>
            </div>
            <div className="hero-dots">
              <button
                className="pause-slide"
                onClick={() => setPaused((v) => !v)}
                aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              >
                {paused ? "▶" : "Ⅱ"}
              </button>
              {sliders.map((x, i) => (
                <button
                  key={x.id}
                  className={i === index % sliders.length ? "active" : ""}
                  onClick={() => setIndex(i)}
                  aria-label={"Slide " + (i + 1)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
function Caption({ section }: { section: Section }) {
  return section.subtitle ? (
    <p className="cms-section-caption">{section.subtitle}</p>
  ) : null;
}
export default function Home() {
  const {
    publishedInventory: inventory,
    categories,
    loading,
    errors,
    refresh,
  } = useStore();
  const cms = useCms();
  const [body, setBody] = useState("All");
  const bodies = Array.from(
    new Set([
      ...categories.map((c) => c.name),
      ...inventory.map((c) => c.body),
    ]),
  );
  const sections = cms.sections.filter((s) => s.active);
  return (
    <>
      {Object.keys(errors).length > 0 && (
        <div className="container section compact" role="status">
          <p>
            Some marketplace content could not be refreshed.{" "}
            {Object.values(errors).join(" ")}
          </p>
          <button className="btn outline" onClick={refresh}>
            Retry
          </button>
        </div>
      )}
      {sections.map((s, i) => {
        switch (s.id) {
          case "hero":
            return <CustomHero key={s.id} section={s} />;
          case "search":
            return (
              <div
                key={s.id}
                className={
                  sections[i - 1]?.id === "hero" ? "" : "cms-no-overlap"
                }
              >
                {(s.title || s.subtitle) && (
                  <div className="container section compact">
                    {s.title && <h2>{s.title}</h2>}
                    <Caption section={s} />
                  </div>
                )}
                <SearchPanel />
              </div>
            );
          case "used":
            return (
              <section key={s.id} className="container section first-section">
                <SectionHead title={s.title} />
                <Caption section={s} />
                <div className="pills">
                  {["All", ...bodies].map((b) => (
                    <button
                      key={b}
                      className={body === b ? "active" : ""}
                      onClick={() => setBody(b)}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                {loading && !inventory.length ? (
                  <p role="status">Loading vehicles…</p>
                ) : (
                  <CarGrid
                    cars={inventory
                      .filter(
                        (c) =>
                          c.condition === "Used" &&
                          (body === "All" || body === c.body),
                      )
                      .slice(0, 8)}
                  />
                )}
              </section>
            );
          case "brands":
            return (
              <section key={s.id} className="container section compact">
                <SectionHead title={s.title} />
                <Caption section={s} />
                <BrandGrid />
              </section>
            );
          case "loan":
            return <LoanCalculator key={s.id} section={s} />;
          case "services":
            return (
              <section key={s.id} className="container section center">
                <div className="eyebrow">HOW WE CAN HELP</div>
                <h2>{s.title}</h2>
                <Caption section={s} />
                <div className="service-grid">
                  {cms.services.map((x) => {
                    const inner = (
                      <>
                        <ServiceIcon item={x} />
                        <h3>{x.title}</h3>
                        <p>{x.text}</p>
                        {x.href && (
                          <span>
                            {x.button || "Learn more"}{" "}
                            <ArrowUpRight size={15} />
                          </span>
                        )}
                      </>
                    );
                    return x.href ? (
                      <Link className="service" key={x.id} href={x.href}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="service" key={x.id}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          case "recommended":
            return (
              <section key={s.id} className="soft">
                <div className="container section">
                  <SectionHead title={s.title} />
                  <Caption section={s} />
                  {loading && !inventory.length ? (
                    <p role="status">Loading vehicles…</p>
                  ) : (
                    <CarGrid
                      cars={inventory
                        .filter((c) => c.condition === "Used")
                        .slice(0, 4)}
                    />
                  )}
                </div>
              </section>
            );
          case "categories":
            return (
              <section key={s.id} className="container section">
                <SectionHead title={s.title} />
                <Caption section={s} />
                <div className="body-grid">
                  {bodies.map((b, i) => (
                    <Link
                      key={b}
                      href={"/listings?body=" + encodeURIComponent(b)}
                    >
                      <Car
                        size={46}
                        strokeWidth={1.2}
                        style={{ transform: i % 2 ? "scaleX(-1)" : undefined }}
                      />
                      <b>{b}</b>
                      <small>
                        {inventory.filter((c) => c.body === b).length} cars
                      </small>
                    </Link>
                  ))}
                </div>
              </section>
            );
          case "blog":
            return (
              <section key={s.id} className="container section compact">
                <SectionHead title={s.title} href="/blog" />
                <Caption section={s} />
                <ArticleGrid limit={3} />
              </section>
            );
          case "benefits":
            return (
              <section key={s.id} className="benefits">
                <div className="container">
                  {s.title && <h2>{s.title}</h2>}
                  <Caption section={s} />
                </div>
                <div className="container benefits-grid">
                  {cms.benefits.map((x) => {
                    const Icon =
                      icons[x.icon as keyof typeof icons] || ShieldCheck;
                    return (
                      <div key={x.id} className="cms-custom-benefit">
                        {x.image ? (
                          <img src={x.image} alt="" />
                        ) : (
                          <Icon size={35} />
                        )}
                        <span>
                          <b>{x.title}</b>
                          <small>{x.text}</small>
                          {x.href && (
                            <Link href={x.href}>
                              {x.button || "Learn more"}
                            </Link>
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          case "testimonials":
            return (
              <section key={s.id} className="container section">
                <h2>{s.title}</h2>
                <Caption section={s} />
                <div className="cms-testimonials">
                  {cms.testimonials.map((x) => (
                    <article className="cms-tile" key={x.id}>
                      {x.image && (
                        <img
                          className="cms-testimonial-photo"
                          src={x.image}
                          alt=""
                        />
                      )}
                      <h3>{x.name}</h3>
                      <small>{x.role}</small>
                      <p>{x.text}</p>
                    </article>
                  ))}
                </div>
              </section>
            );
          case "advertisements":
            return (
              <section key={s.id} className="container section">
                <h2>{s.title}</h2>
                <Caption section={s} />
                <div className="cms-offers">
                  {cms.advertisements.map((x) => (
                    <article className="cms-tile" key={x.id}>
                      <small>Promotion</small>
                      {x.image && (
                        <img
                          className="cms-tile-image"
                          src={x.image}
                          alt={x.title}
                        />
                      )}
                      <h3>{x.title}</h3>
                      <p>{x.text}</p>
                      {x.href && (
                        <Link className="btn primary" href={x.href}>
                          {x.button || "Learn more"}
                        </Link>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
