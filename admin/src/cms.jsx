import React, { useEffect, useState } from "react";
import {
  House,
  Images,
  LayoutTemplate,
  Handshake,
  MessageSquareQuote,
  Megaphone,
  Files,
  Image,
  Settings,
  PanelTop,
  Share2,
  Search,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Save,
  RefreshCw,
} from "lucide-react";
import { PageTitle, Button, ErrorBox } from "./ui.jsx";
import "./cms.css";
export const cmsSections = [
  {
    label: "Content Management",
    items: [
      ["cms-home", "Homepage", House],
      ["cms-sliders", "Hero sliders", Images],
      ["cms-sections", "Home sections", LayoutTemplate],
      ["cms-services", "Services & benefits", Handshake],
      ["cms-testimonials", "Testimonials", MessageSquareQuote],
      ["cms-advertisements", "Advertisements", Megaphone],
      ["cms-pages", "Manage pages", Files],
      ["cms-media", "Media library", Image],
    ],
  },
  {
    label: "Website Settings",
    items: [
      ["cms-general", "General settings", Settings],
      ["cms-navigation", "Header & footer", PanelTop],
      ["cms-social", "Social media", Share2],
      ["cms-seo", "SEO settings", Search],
    ],
  },
];
const titles = Object.fromEntries(
  cmsSections.flatMap((s) => s.items.map(([id, label]) => [id, label])),
);
const sectionNames = {
  hero: "Hero slider",
  search: "Vehicle search",
  used: "Used vehicles",
  brands: "Popular brands",
  loan: "Loan calculator",
  services: "Services",
  recommended: "Recommended vehicles",
  categories: "Vehicle Types",
  blog: "Blog posts",
  benefits: "Benefits",
  testimonials: "Testimonials",
  advertisements: "Advertisements",
};
const icons = [
  "search",
  "handshake",
  "wallet",
  "wrench",
  "shield",
  "car",
  "pin",
  "arrow",
];
const field = (key, label, type = "text") => ({ key, label, type });
const contentFields = [
  field("title", "Title"),
  field("text", "Description", "textarea"),
  field("image", "Image URL", "image"),
  field("href", "Link URL"),
  field("button", "Button text"),
  field("active", "Published", "checkbox"),
];
const serviceFields = [...contentFields, field("icon", "Icon", "icon")];
const pageFields = [
  field("slug", "Slug (e.g. privacy-policy)"),
  field("title", "Page title"),
  field("text", "Page content (plain text)", "textarea"),
  field("image", "Image URL", "image"),
  field("seoTitle", "SEO title"),
  field("seoDescription", "SEO description", "textarea"),
  field("active", "Published", "checkbox"),
];
const navFields = [
  field("label", "Link label"),
  field("href", "Link URL"),
  field("active", "Visible", "checkbox"),
];
const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  `item-${Date.now()}-${Math.random().toString(36).slice(2)}`;
function Input({ f, value, onChange, disabled }) {
  return (
    <label className={"cms-field " + (f.type === "textarea" ? "cms-wide" : "")}>
      <span>{f.label}</span>
      {f.type === "checkbox" ? (
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
        />
      ) : f.type === "textarea" ? (
        <textarea
          rows={f.key === "text" ? 6 : 3}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        />
      ) : f.type === "icon" ? (
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        >
          {icons.map((i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      ) : (
        <input
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={
            f.type === "image" ? "Paste URL from Media library" : undefined
          }
        />
      )}
    </label>
  );
}
function Fields({ fields, value, onChange, busy }) {
  return (
    <div className="cms-fields">
      {fields.map((f) => (
        <Input
          key={f.key}
          f={f}
          value={value[f.key]}
          onChange={(v) => onChange({ ...value, [f.key]: v })}
          disabled={busy}
        />
      ))}
    </div>
  );
}
function Rows({
  label,
  rows,
  onChange,
  fields,
  make,
  busy,
  fixed = false,
  max = 20,
}) {
  function move(i, d) {
    const next = [...rows];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  }
  return (
    <section className="cms-panel">
      <div className="cms-bar">
        <h2>{label}</h2>
        {!fixed && (
          <Button
            disabled={busy || rows.length >= max}
            onClick={() => onChange([...rows, make()])}
          >
            <Plus size={16} /> Add
          </Button>
        )}
      </div>
      {rows.length === 0 && (
        <p className="muted">No entries yet. Add an item to begin.</p>
      )}
      {rows.map((row, i) => (
        <details className="cms-record" key={row.id}>
          <summary>
            <span>
              {fixed
                ? sectionNames[row.id]
                : row.title ||
                  row.name ||
                  row.label ||
                  row.platform ||
                  "Untitled"}{" "}
              {row.active ? "" : " · Hidden"}
            </span>
            <span className="muted">#{i + 1}</span>
          </summary>
          <div className="cms-actions">
            <Button
              disabled={busy || i === 0}
              onClick={() => move(i, -1)}
              aria-label="Move up"
            >
              <ArrowUp size={16} />
            </Button>
            <Button
              disabled={busy || i === rows.length - 1}
              onClick={() => move(i, 1)}
              aria-label="Move down"
            >
              <ArrowDown size={16} />
            </Button>
            {!fixed && (
              <Button
                variant="danger"
                disabled={busy}
                onClick={() => {
                  if (confirm("Remove this item? Save to publish the change."))
                    onChange(rows.filter((_, j) => j !== i));
                }}
              >
                <Trash2 size={16} /> Remove
              </Button>
            )}
          </div>
          <Fields
            fields={fields}
            value={row}
            busy={busy}
            onChange={(v) => onChange(rows.map((r, j) => (j === i ? v : r)))}
          />
        </details>
      ))}
    </section>
  );
}
const newContent = () => ({
  id: uid(),
  title: "New item",
  text: "",
  image: "",
  href: "",
  button: "",
  active: false,
});
const newNav = () => ({
  id: uid(),
  label: "New link",
  href: "/",
  active: true,
});
function Media({ api, apiBase, notify }) {
  const [page, setPage] = useState(1),
    [data, setData] = useState(null),
    [file, setFile] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load(p = page) {
    setError("");
    try {
      setData(await api("/admin/cms/media?page=" + p));
    } catch (e) {
      setError(e.message);
    }
  }
  useEffect(() => {
    void load(page);
  }, [api, page]);
  const url = (row) => apiBase.replace(/\/$/, "") + row.path;
  async function upload(e) {
    e.preventDefault();
    if (!file) return;
    if (
      file.size > 5 * 1024 * 1024 ||
      !["image/jpeg", "image/png", "image/webp"].includes(file.type)
    ) {
      setError("Choose a JPEG, PNG or WebP image up to 5 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/admin/cms/media?name=" + encodeURIComponent(file.name), {
        method: "POST",
        body: file,
      });
      setFile(null);
      e.target.reset();
      notify("Image uploaded");
      if (page === 1) await load(1);
      else setPage(1);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function archive(row) {
    setBusy(true);
    try {
      await api("/admin/cms/media/" + row.id, {
        method: "PATCH",
        body: { archived: !row.archived },
      });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageTitle
        title="Media library"
        description="Upload images and copy their public URLs into banners, pages or existing vehicle forms."
      />
      <ErrorBox message={error} />
      <form className="cms-panel cms-bar" onSubmit={upload}>
        <input
          aria-label="Select image"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          disabled={busy}
        />
        <Button type="submit" variant="primary" busy={busy} disabled={!file}>
          Upload image
        </Button>
      </form>
      <p className="muted">
        Archive marks an image as retired; existing public links remain valid.
        Maximum 200 images, 5 MB each.
      </p>
      <div className="cms-media">
        {data?.data?.map((row) => (
          <article className="cms-panel" key={row.id}>
            <img src={url(row)} alt={row.name} loading="lazy" />
            <strong>{row.name}</strong>
            <small>
              {Math.round(row.size / 1024)} KB{" "}
              {row.archived ? " · Archived" : ""}
            </small>
            <input
              aria-label="Public image URL"
              readOnly
              value={url(row)}
              onFocus={(e) => e.target.select()}
            />
            <div className="cms-actions">
              <Button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url(row));
                    notify("URL copied");
                  } catch {
                    setError("Select and copy the URL manually.");
                  }
                }}
              >
                Copy URL
              </Button>
              <Button disabled={busy} onClick={() => archive(row)}>
                {row.archived ? "Restore" : "Archive"}
              </Button>
            </div>
          </article>
        ))}
      </div>
      <div className="cms-actions">
        <Button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Previous
        </Button>
        <span>
          Page {page} of {data?.pagination?.pages || 1}
        </span>
        <Button
          disabled={!data || page >= data.pagination.pages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </>
  );
}
export function CMS({ api, apiBase, kind, notify }) {
  if (kind === "cms-media")
    return <Media api={api} apiBase={apiBase} notify={notify} />;
  return <Editor key={kind} api={api} kind={kind} notify={notify} />;
}
function Editor({ api, kind, notify }) {
  const [doc, setDoc] = useState(null),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function load() {
    setBusy(true);
    setError("");
    try {
      const r = await api("/admin/cms");
      setDoc(r.data);
      setDirty(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void load();
  }, [api]);
  useEffect(() => {
    if (!dirty) return;
    const unload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    const nav = (e) => {
      if (
        e.target.closest?.(".sidebar nav a") &&
        !confirm("Discard unsaved CMS edits?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", nav, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", nav, true);
    };
  }, [dirty]);
  async function save() {
    setBusy(true);
    setError("");
    try {
      const r = await api("/admin/cms", { method: "PUT", body: doc });
      setDoc(r.data);
      setDirty(false);
      notify("CMS changes published");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const update = (key, value) => {
    setDoc((d) => ({ ...d, content: { ...d.content, [key]: value } }));
    setDirty(true);
  };
  const settings = (key, value) => {
    setDoc((d) => ({
      ...d,
      content: {
        ...d.content,
        settings: { ...d.content.settings, [key]: value },
      },
    }));
    setDirty(true);
  };
  const c = doc?.content;
  const rows = (key, label, fields, make, max) => (
    <Rows
      label={label}
      rows={c[key]}
      fields={fields}
      make={make}
      onChange={(v) => update(key, v)}
      busy={busy}
      max={max}
    />
  );
  const sf = (fields) => (
    <section className="cms-panel">
      <Fields
        fields={fields}
        value={c.settings}
        onChange={(v) => update("settings", v)}
        busy={busy}
      />
    </section>
  );
  return (
    <>
      <PageTitle
        title={titles[kind]}
        description="Edit content, then save and publish to the public website."
        actions={
          <>
            <Button
              busy={busy}
              onClick={() => {
                if (!dirty || confirm("Discard unsaved changes?")) void load();
              }}
            >
              <RefreshCw size={16} /> Reload
            </Button>
            <Button
              variant="primary"
              busy={busy}
              disabled={!doc || !dirty}
              onClick={save}
            >
              <Save size={17} /> Save & publish
            </Button>
          </>
        }
      />
      <ErrorBox message={error} />
      {!c ? (
        <p>{busy ? "Loading CMS…" : "CMS unavailable. Reload to retry."}</p>
      ) : (
        <>
          <p className="cms-note">
            Revision {doc.version} · {dirty ? "Unsaved changes" : "Saved"} ·
            Public updates appear on next page request. Fields render as text,
            not executable HTML.
          </p>
          {kind === "cms-home" && (
            <section className="cms-panel">
              <h2>Homepage overview</h2>
              <p>
                Manage headings, descriptions, visibility and layout under Home
                sections. Banners override featured vehicles only when
                published. Empty custom banners fall back to published
                marketplace inventory.
              </p>
              <div className="cms-overview">
                {cmsSections[0].items
                  .filter(([id]) => id !== "cms-home")
                  .map(([id, label, Icon]) => (
                    <a key={id} href={"#/" + id}>
                      <Icon size={22} />
                      {label}
                    </a>
                  ))}
              </div>
              <p>
                {c.sections.filter((s) => s.active).length} visible sections ·{" "}
                {c.sliders.filter((s) => s.active).length} published sliders ·{" "}
                {c.pages.filter((s) => s.active).length} published pages
              </p>
            </section>
          )}
          {kind === "cms-sections" && (
            <Rows
              label="Homepage order (top to bottom)"
              rows={c.sections}
              fields={[
                field("title", "Section heading"),
                field("subtitle", "Section description", "textarea"),
                field("active", "Visible", "checkbox"),
              ]}
              onChange={(v) => update("sections", v)}
              busy={busy}
              fixed
            />
          )}
          {kind === "cms-sliders" &&
            rows("sliders", "Hero banners", contentFields, newContent, 15)}
          {kind === "cms-services" && (
            <>
              {rows("services", "Services", serviceFields, () => ({
                ...newContent(),
                icon: "search",
              }))}
              {rows("benefits", "Benefits", serviceFields, () => ({
                ...newContent(),
                icon: "shield",
              }))}
            </>
          )}
          {kind === "cms-testimonials" &&
            rows(
              "testimonials",
              "Customer testimonials",
              [
                field("name", "Customer name"),
                field("role", "Role or location"),
                field("text", "Review", "textarea"),
                field("image", "Photo URL", "image"),
                field("active", "Published", "checkbox"),
              ],
              () => ({
                id: uid(),
                name: "New customer",
                role: "",
                text: "",
                image: "",
                active: false,
              }),
            )}
          {kind === "cms-advertisements" &&
            rows(
              "advertisements",
              "Promotional banners",
              contentFields,
              newContent,
            )}
          {kind === "cms-pages" && (
            <>
              <p className="muted">
                Use slugs about, contact or faq to add content to existing pages
                (existing features remain). Other pages appear at /pages/slug;
                link them in Header & footer.
              </p>
              {rows("pages", "Website pages", pageFields, () => ({
                id: uid(),
                slug: "new-page-" + Date.now(),
                title: "New page",
                text: "",
                image: "",
                seoTitle: "",
                seoDescription: "",
                active: false,
              }))}
            </>
          )}
          {kind === "cms-general" &&
            sf([
              field("name", "Website name"),
              field("tagline", "Tagline"),
              field("logo", "Logo URL", "image"),
              field("favicon", "Favicon URL", "image"),
              field("email", "Contact email"),
              field("phone", "Contact phone"),
              field("address", "Address", "textarea"),
            ])}
          {kind === "cms-navigation" && (
            <>
              {sf([
                field("footerText", "Footer introduction", "textarea"),
                field("copyright", "Copyright text"),
                field("footerHeading", "Footer navigation heading"),
                field("footerTagline", "Footer bottom tagline"),
                field(
                  "replaceHeaderLinks",
                  "Replace default header menus",
                  "checkbox",
                ),
                field(
                  "replaceFooterLinks",
                  "Replace default footer navigation",
                  "checkbox",
                ),
              ])}
              <p className="muted">
                By default custom links supplement existing navigation. Enable
                replacement to use your own links; Home and account shortcuts
                remain available.
              </p>
              {["headerLinks", "footerLinks"].map((key) => (
                <Rows
                  key={key}
                  label={
                    key === "headerLinks" ? "Header links" : "Footer links"
                  }
                  rows={c.settings[key]}
                  fields={navFields}
                  onChange={(v) => settings(key, v)}
                  make={newNav}
                  busy={busy}
                  max={key === "headerLinks" ? 20 : 30}
                />
              ))}
            </>
          )}
          {kind === "cms-social" && (
            <Rows
              label="Social links"
              rows={c.settings.social}
              fields={[
                field("platform", "Platform"),
                field("href", "Profile URL"),
                field("active", "Visible", "checkbox"),
              ]}
              onChange={(v) => settings("social", v)}
              make={() => ({
                id: uid(),
                platform: "Instagram",
                href: "https://www.instagram.com/",
                active: false,
              })}
              busy={busy}
              max={15}
            />
          )}
          {kind === "cms-seo" &&
            sf([
              field("seoTitle", "Default SEO title"),
              field("seoDescription", "Meta description", "textarea"),
              field("seoImage", "Social sharing image URL", "image"),
            ])}
        </>
      )}
    </>
  );
}
