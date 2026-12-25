"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CarFront,
  ChevronDown,
  Heart,
  Menu,
  X,
  Search,
  UserRound,
  Plus,
  GitCompareArrows,
  Facebook,
  Instagram,
  Mail,
  ArrowUpRight,
} from "lucide-react";
import { useState } from "react";
import { useStore } from "./store";
import { useCms } from "./cms-provider";
export function Logo() {
  const settings = useCms().settings;
  if (settings.logo)
    return (
      <Link href="/" className="logo">
        <img
          className="cms-logo-image"
          src={settings.logo}
          alt={settings.name}
        />
      </Link>
    );
  if (settings.name !== "ShashtraEV" || settings.tagline !== "YOUR NEXT DRIVE")
    return (
      <Link href="/" className="logo">
        {/* <CarFront size={38} strokeWidth={2.2} /> */}
        <span>
          {settings.name}
          <small>{settings.tagline}</small>
        </span>
      </Link>
    );
  return (
    <Link href="/" className="logo">
      {/* <CarFront size={38} strokeWidth={2.2} /> */}
      <span>
        shashtra<span>EV</span>
        <small>YOUR NEXT DRIVE</small>
      </span>
    </Link>
  );
}
const navGroups = [
  {
    label: "Listing EV",
    items: [
      ["Listing grid", "/listings"],
      ["Listing list", "/listings?view=list"],
      ["New EVss", "/listings?condition=New"],
      ["Used EVss", "/listings?condition=Used"],
      ["Compare EV", "/compare"],
    ],
  },
  // {
  //   label: "Page",
  //   items: [
  //     ["About us", "/about"],
  //     ["FAQs", "/faq"],
  //     ["Pricing", "/pricing"],
  //     ["Dealer listing", "/dealers"],
  //     ["Sale agents", "/agents"],
  //     ["Dashboard", "/dashboard"],
  //   ],
  // },
  {
    label: "Blog",
    items: [
      ["Blog grid", "/blog"],
      ["Blog list", "/blog/list"],
    ],
  },
];
export function Header() {
  const settings = useCms().settings;
  const path = usePathname();
  const router = useRouter();
  const { saved, compare } = useStore();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState("");
  const close = () => {
    setMenu(false);
    setOpen("");
  };
  return (
    <header
      className="header"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          close();
          setSearch(false);
        }
      }}
    >
      <div className="nav-shell">
        <Logo />
        <button
          className="icon mobile-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          aria-controls="main-nav"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <nav
          id="main-nav"
          aria-label="Main navigation"
          className={menu ? "nav open" : "nav"}
        >
          <Link
            href="/"
            className={path === "/" ? "active" : ""}
            onClick={close}
          >
            Home
          </Link>
          {!settings.replaceHeaderLinks &&
            navGroups.map((g) => (
              <div className="nav-group" key={g.label}>
                <button
                  aria-expanded={open === g.label}
                  className={
                    "nav-label " +
                    (g.items.some(([, href]) => path === href.split("?")[0])
                      ? "active"
                      : "")
                  }
                  onClick={() => setOpen(open === g.label ? "" : g.label)}
                >
                  {g.label}
                  <ChevronDown size={14} />
                </button>
                {open === g.label && (
                  <div className="nav-dropdown">
                    {g.items.map(([label, href]) => (
                      <Link href={href} key={href} onClick={close}>
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          {!settings.replaceHeaderLinks && (
            <Link
              href="/contact"
              className={path === "/contact" ? "active" : ""}
              onClick={close}
            >
              Contact
            </Link>
          )}
          {settings.headerLinks.map((x) => (
            <Link key={x.id} href={x.href} onClick={close}>
              {x.label}
            </Link>
          ))}
          {/* <div className="mobile-extra">
            <Link href="/dashboard" onClick={close}>
              My account
            </Link>
            <Link href="/add-listing" onClick={close}>
              Add listing
            </Link>
          </div> */}
        </nav>
        <div className="nav-actions">
          <button
            className="icon"
            aria-label="Search"
            aria-expanded={search}
            onClick={() => {
              setSearch(!search);
              close();
            }}
          >
            <Search size={20} />
          </button>
          <Link
            className="icon count-icon"
            href="/favorites"
            aria-label="Saved EVs"
            onClick={close}
          >
            <Heart size={20} />
            {saved.length > 0 && <b>{saved.length}</b>}
          </Link>
          <Link
            className="icon count-icon"
            href="/compare"
            aria-label="Compare EV"
            onClick={close}
          >
            <GitCompareArrows size={20} />
            {compare.length > 0 && <b>{compare.length}</b>}
          </Link>
          {/* <Link className="login-link" href="/dashboard" onClick={close}>
            <UserRound size={19} /> My account
          </Link>
          <Link
            className="btn primary add-nav"
            href="/add-listing"
            onClick={close}
          >
            <Plus size={18} /> Add listing
          </Link> */}
        </div>
      </div>
      {search && (
        <form
          className="nav-search container"
          onSubmit={(e) => {
            e.preventDefault();
            router.push("/listings?q=" + encodeURIComponent(q));
            setSearch(false);
          }}
        >
          <input
            autoFocus
            aria-label="Search make or model"
            placeholder="Search make or model"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button className="btn primary">Search</button>
        </form>
      )}
    </header>
  );
}
export function Footer() {
  const settings = useCms().settings;
  const [sub, setSub] = useState(false);
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo />
          <p>{settings.footerText}</p>
          {(settings.email || settings.phone || settings.address) && (
            <div className="cms-contact">
              {settings.email && (
                <p>
                  <a href={"mailto:" + settings.email}>{settings.email}</a>
                </p>
              )}
              {settings.phone && <p>{settings.phone}</p>}
              {settings.address && <p>{settings.address}</p>}
            </div>
          )}
          <div className="social cms-extra-links">
            {settings.social.map((x) => (
              <a
                key={x.id}
                href={x.href}
                rel="noopener noreferrer"
                aria-label={x.platform}
              >
                {x.platform}
              </a>
            ))}
            <Link href="/contact" aria-label="Contact">
              <Mail size={18} />
            </Link>
          </div>
        </div>
        <div>
          <h3>{settings.footerHeading || `About ${settings.name}`}</h3>
          {!settings.replaceFooterLinks && (
            <>
              <Link href="/about">About us</Link>
              <Link href="/contact">Contact us</Link>
              <Link href="/faq">FAQs</Link>
              <Link href="/blog">EV news</Link>
              {/* <Link href="/dealers">Dealers</Link>
              <Link href="/image-credits">Image credits</Link> */}
            </>
          )}
          {settings.footerLinks.map((x) => (
            <Link key={x.id} href={x.href}>
              {x.label}
            </Link>
          ))}
        </div>
        <div>
          <h3>Explore Electric Vehicles</h3>

          {["Electric Scooter", "E-Rickshaw"].map((type) => (
            <Link
              key={type}
              href={"/listings?body=" + encodeURIComponent(type)}
            >
              {type}
            </Link>
          ))}

          <Link href="/listings?condition=New">
            New Electric Vehicles
          </Link>

          <Link href="/listings">
            View All Vehicles
          </Link>
        </div>
        <div>
          <h3>Newsletter</h3>
          <p>Get the latest automotive news.</p>
          <form
            className="newsletter"
            onSubmit={(e) => {
              e.preventDefault();
              setSub(true);
            }}
          >
            <input
              type="email"
              required
              placeholder="Email address"
              aria-label="Email address"
            />
            <button aria-label="Subscribe">
              <ArrowUpRight size={22} />
            </button>
          </form>
          {sub && <small>Demo subscription received locally.</small>}
        </div>
      </div>
      <div className="container footer-bottom">
        {settings.copyright ||
          `© ${new Date().getFullYear()} ${settings.name}. All rights reserved.`}
        <span>{settings.footerTagline}</span>
      </div>
    </footer>
  );
}
