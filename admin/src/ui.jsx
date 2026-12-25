
import React, { useState, useEffect, useRef, useId } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  X,
  LoaderCircle,
  RefreshCw,
  Search,
  ImageOff,
} from "lucide-react";
import { pretty } from "./domain.js";

export function Button({
  children,
  variant = "secondary",
  busy = false,
  disabled = false,
  ...props
}) {
  return (
    <button
      type="button"
      className={`btn ${variant}`}
      disabled={busy || disabled}
      {...props}
    >
      {busy && <LoaderCircle size={16} className="spin" />}
      {children}
    </button>
  );
}

export function Status({ value }) {
  return (
    <span className={`status status-${value}`}>
      <span />
      {pretty(value)}
    </span>
  );
}

export function ErrorBox({ message }) {
  return message ? (
    <div className="error" role="alert">
      <AlertCircle size={18} />
      <span>{message}</span>
    </div>
  ) : null;
}


export function Photo({ src, alt = "", className = "" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? (
    <img
      className={`photo ${className}`}
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className={`photo placeholder ${className}`}>
      <ImageOff size={19} />
    </span>
  );
}


export function Dialog({
  title,
  description,
  onClose,
  busy = false,
  children,
}) {
  const ref = useRef(null),
    titleId = useId();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => {
      if (d.open) d.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="modal-head">
        <div>
          <h2 id={titleId}>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        <Button
          aria-label="Close dialog"
          variant="icon"
          onClick={onClose}
          disabled={busy}
        >
          <X size={21} />
        </Button>
      </div>
      {children}
    </dialog>
  );
}


function galleryUrls(value) {
  return String(value ?? "")
    .split(/\r?\n/)
    .map((url) => url.trim())
    .filter(Boolean);
}

function MediaPicker({ api, disabled, onSelect }) {
  const [page, setPage] = useState(1);

  const resource = useResource(
    api,
    `/admin/cms/media?page=${page}`,
  );

  const images = (resource.data?.data || [])
    .filter((row) => !row.archived);

  const pages = resource.data?.pagination?.pages || 1;

  return (
    <div className="vehicle-media-picker">
      <ErrorBox message={resource.error} />

      {resource.loading ? (
        <p className="muted">Loading media library...</p>
      ) : (
        <>
          {!images.length && (
            <p className="muted">
              No active images on this page.
            </p>
          )}

          <div className="vehicle-media-grid">
            {images.map((row) => {
              const url = api.mediaUrl(row.path);

              return (
                <button
                  key={row.id}
                  type="button"
                  className="vehicle-media-choice"
                  disabled={disabled}
                  onClick={() => onSelect(url)}
                >
                  <Photo
                    src={url}
                    alt={row.name}
                    className="vehicle-upload-photo"
                  />

                  <span>{row.name}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="vehicle-upload-actions">
        <Button
          disabled={disabled || page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </Button>

        <small>
          Page {page} of {pages}
        </small>

        <Button
          disabled={disabled || page >= pages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

function VehicleMediaField({
  field,
  value,
  api,
  disabled,
  onChange,
  onUpload,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const gallery = field.type === "gallery";

  const urls = gallery
    ? galleryUrls(value)
    : value
      ? [value]
      : [];

  const full = gallery && urls.length >= 20;

  function chooseExisting(url) {
    if (gallery) {
      if (full || urls.includes(url)) return;

      onChange([...urls, url].join("\n"));
    } else {
      onChange(url);
      setPickerOpen(false);
    }
  }

  function removeImage(index) {
    onChange(
      gallery
        ? urls
            .filter((_, i) => i !== index)
            .join("\n")
        : "",
    );
  }

  return (
    <div className="vehicle-media-field">
      <div
        className="vehicle-upload-zone"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();

          if (!disabled && !full) {
            onUpload(
              Array.from(e.dataTransfer.files || []),
            );
          }
        }}
      >
        <strong>
          {gallery
            ? "Upload gallery images"
            : "Upload main image"}
        </strong>

        <small>Drag and drop or select files below.</small>

        <input
          id={`field-${field.name}`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={gallery}
          disabled={disabled || full}
          onChange={(e) => {
            const files = Array.from(
              e.target.files || [],
            );

            e.target.value = "";

            onUpload(files);
          }}
        />

        <small className="muted">
          JPEG, PNG or WebP. Maximum 5 MB per image.
        </small>
      </div>

      <div className="vehicle-upload-actions">
        <Button
          disabled={disabled || full}
          onClick={() =>
            setPickerOpen((previous) => !previous)
          }
        >
          {pickerOpen
            ? "Close media library"
            : "Select from Media Library"}
        </Button>

        {gallery && (
          <small>{urls.length}/20 images</small>
        )}
      </div>

      {pickerOpen && api && (
        <MediaPicker
          api={api}
          disabled={disabled || full}
          onSelect={chooseExisting}
        />
      )}

      {!!urls.length && (
        <div
          className={
            gallery
              ? "vehicle-media-grid"
              : "vehicle-main-preview"
          }
        >
          {urls.map((url, i) => (
            <div
              className="vehicle-image-preview"
              key={`${url}-${i}`}
            >
              <Photo
                src={url}
                alt={
                  gallery
                    ? `Gallery image ${i + 1}`
                    : "Main vehicle image"
                }
                className="vehicle-upload-photo"
              />

              <Button
                variant="danger"
                disabled={disabled}
                onClick={() => removeImage(i)}
              >
                <X size={14} /> Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      <details className="vehicle-url-option">
        <summary>Use existing image URL</summary>

        {gallery ? (
          <textarea
            aria-label="Gallery image URLs"
            rows={3}
            value={value ?? ""}
            disabled={disabled}
            placeholder="One HTTP(S) URL per line"
            onChange={(e) =>
              onChange(e.target.value)
            }
          />
        ) : (
          <input
            aria-label="Main image URL"
            type="text"
            value={value ?? ""}
            disabled={disabled}
            placeholder="https://..."
            onChange={(e) =>
              onChange(e.target.value)
            }
          />
        )}
      </details>
    </div>
  );
}

// export function FormDialog({
//   title,
//   description,
//   fields,
//   initial,
//   onSave,
//   onClose,
//   submitLabel = "Save changes",
//   prepare,
//   extra,
// }) {
//   const [form, setForm] = useState(initial),
//     [busy, setBusy] = useState(false),
//     [error, setError] = useState("");
//   async function submit(e) {
//     e.preventDefault();
//     if (busy) return;
//     setBusy(true);
//     setError("");
//     try {
//       await onSave(prepare ? prepare(form) : form);
//       onClose();
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setBusy(false);
//     }
//   }
//   return (
//     <Dialog
//       title={title}
//       description={description}
//       onClose={onClose}
//       busy={busy}
//     >
//       <form onSubmit={submit}>
//         <div className="modal-body">
//           <ErrorBox message={error} />
//           <div className="form-grid">
//             {fields.map((f) => {
//               const id = `field-${f.name}`,
//                 value = form[f.name] ?? "",
//                 change = (e) =>
//                   setForm((old) => ({ ...old, [f.name]: e.target.value }));
//               return (
//                 <div className={`field ${f.wide ? "wide" : ""}`} key={f.name}>
//                   <label htmlFor={id}>
//                     {f.label}
//                     {f.required && <span className="required"> *</span>}
//                   </label>
//                   {f.options ? (
//                     <select
//                       id={id}
//                       value={value}
//                       onChange={change}
//                       disabled={busy}
//                       required={f.required}
//                     >
//                       {f.options.map((o) => {
//                         const item =
//                           typeof o === "string"
//                             ? { value: o, label: pretty(o) }
//                             : o;
//                         return (
//                           <option key={item.value} value={item.value}>
//                             {item.label}
//                           </option>
//                         );
//                       })}
//                     </select>
//                   ) : f.type === "textarea" ? (
//                     <textarea
//                       id={id}
//                       value={value}
//                       onChange={change}
//                       disabled={busy}
//                       required={f.required}
//                       maxLength={f.maxLength}
//                       rows={f.rows || 4}
//                       placeholder={f.placeholder}
//                     />
//                   ) : (
//                     <input
//                       id={id}
//                       value={value}
//                       onChange={change}
//                       disabled={busy}
//                       type={f.type || "text"}
//                       required={f.required}
//                       min={f.min}
//                       max={f.max}
//                       step={f.step}
//                       maxLength={f.maxLength}
//                       placeholder={f.placeholder}
//                     />
//                   )}
//                   {f.hint && <small>{f.hint}</small>}
//                 </div>
//               );
//             })}
//           </div>
//           {extra?.(form)}
//         </div>
//         <div className="modal-foot">
//           <Button onClick={onClose} disabled={busy}>
//             Cancel
//           </Button>
//           <Button type="submit" variant="primary" busy={busy}>
//             {submitLabel}
//           </Button>
//         </div>
//       </form>
//     </Dialog>
//   );
// }

export function FormDialog({
  title,
  description,
  fields,
  initial,
  onSave,
  onClose,
  submitLabel = "Save changes",
  prepare,
  extra,
  mediaApi,
}) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const locked = busy || uploading;

  const activeFields =
    typeof fields === "function"
      ? fields(form)
      : fields;

  function changeField(name, value) {
    setForm((old) => ({
      ...old,
      [name]: value,
    }));
  }

  async function uploadSelected(field, files) {
    if (
      locked ||
      field.disabled ||
      !files.length
    ) {
      return;
    }

    if (!mediaApi?.uploadImage) {
      setError("Image upload is not configured.");
      return;
    }

    const gallery = field.type === "gallery";

    if (!gallery && files.length !== 1) {
      setError("Choose one main vehicle image.");
      return;
    }

    const selected = files;

    if (
      gallery &&
      galleryUrls(form[field.name]).length +
        selected.length >
        20
    ) {
      setError("Maximum 20 gallery images.");
      return;
    }

    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      selected.some(
        (file) =>
          !allowed.includes(file.type) ||
          file.size === 0 ||
          file.size > 5 * 1024 * 1024,
      )
    ) {
      setError(
        "Select JPEG, PNG or WebP images up to 5 MB each.",
      );
      return;
    }

    setUploading(true);
    setError("");

    try {
      // Upload one image at a time.
      for (const file of selected) {
        const url = await mediaApi.uploadImage(file);

        setForm((old) => ({
          ...old,

          [field.name]: gallery
            ? [
                ...galleryUrls(old[field.name]),
                url,
              ].join("\n")
            : url,
        }));
      }
    } catch (e) {
      setError(
        `${e.message} Successfully uploaded images are retained.`,
      );
    } finally {
      setUploading(false);
    }
  }

  async function submit(e) {
    e.preventDefault();

    if (locked) return;

    setBusy(true);
    setError("");

    try {
      await onSave(
        prepare ? prepare(form) : form,
      );

      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      busy={locked}
    >
      <form onSubmit={submit}>
        <div className="modal-body">
          <ErrorBox message={error} />

          <div className="form-grid">
            {activeFields.map((f) => {
              const id = `field-${f.name}`;

              const value = form[f.name] ?? "";

              const disabled = locked || f.disabled;

              const change = (e) =>
                changeField(
                  f.name,
                  e.target.value,
                );

              if (f.type === "heading") {
                return (
                  <h3
                    key={f.name}
                    className="field wide vehicle-form-heading"
                  >
                    {f.label}
                  </h3>
                );
              }

              return (
                <div
                  className={`field ${
                    f.wide ? "wide" : ""
                  }`}
                  key={f.name}
                >
                  <label htmlFor={id}>
                    {f.label}

                    {f.required && (
                      <span className="required">
                        {" "}*
                      </span>
                    )}
                  </label>

                  {["image", "gallery"].includes(f.type) ? (
                    <VehicleMediaField
                      field={f}
                      value={value}
                      api={mediaApi}
                      disabled={disabled}
                      onChange={(v) =>
                        changeField(f.name, v)
                      }
                      onUpload={(files) =>
                        uploadSelected(f, files)
                      }
                    />
                  ) : f.options ? (
                    <select
                      id={id}
                      value={value}
                      onChange={change}
                      disabled={disabled}
                      required={f.required}
                    >
                      {f.options.map((o) => {
                        const item =
                          typeof o === "string"
                            ? {
                                value: o,
                                label: pretty(o),
                              }
                            : o;

                        return (
                          <option
                            key={item.value}
                            value={item.value}
                          >
                            {item.label}
                          </option>
                        );
                      })}
                    </select>
                  ) : f.type === "textarea" ? (
                    <textarea
                      id={id}
                      value={value}
                      onChange={change}
                      disabled={disabled}
                      required={f.required}
                      maxLength={f.maxLength}
                      rows={f.rows || 4}
                      placeholder={f.placeholder}
                    />
                  ) : (
                    <input
                      id={id}
                      value={value}
                      onChange={change}
                      disabled={disabled}
                      type={f.type || "text"}
                      required={f.required}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      maxLength={f.maxLength}
                      placeholder={f.placeholder}
                    />
                  )}

                  {f.hint && (
                    <small>{f.hint}</small>
                  )}
                </div>
              );
            })}
          </div>

          {extra?.(form)}
        </div>

        <div className="modal-foot">
          {uploading && (
            <span role="status">
              Uploading images...
            </span>
          )}

          <Button
            onClick={onClose}
            disabled={locked}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="primary"
            busy={busy}
            disabled={uploading}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}


export function ConfirmDialog({
  title,
  description,
  onConfirm,
  onClose,
  danger = false,
  confirmLabel = "Confirm",
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function run() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog
      title={title}
      description={description}
      onClose={onClose}
      busy={busy}
    >
      <div className="modal-body">
        <ErrorBox message={error} />
        <p className="muted">
          This change will be saved to the backend immediately.
        </p>
      </div>
      <div className="modal-foot">
        <Button disabled={busy} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant={danger ? "danger" : "primary"}
          busy={busy}
          onClick={run}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}


export function useResource(api, path, revision = 0) {
  const [state, setState] = useState({ loading: true, data: null, error: "" });
  useEffect(() => {
    const controller = new AbortController();
    let live = true;
    setState({ loading: true, data: null, error: "" });
    api(path, { signal: controller.signal })
      .then((data) => {
        if (live) setState({ loading: false, data, error: "" });
      })
      .catch((e) => {
        if (live && e.name !== "AbortError")
          setState({ loading: false, data: null, error: e.message });
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, [api, path, revision]);
  return state;
}

export function PageTitle({ title, description, actions }) {
  return (
    <div className="page-title">
      <div>
        <span className="eyebrow">MANAGEMENT CONSOLE</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </div>
  );
}

export function RecordTable({
  columns,
  rows,
  loading,
  error,
  empty = "No records found.",
  reload,
}) {
  return (
    <div className="table-wrap">
      {error ? (
        <div className="empty">
          <ErrorBox message={error} />
          <Button onClick={reload}>
            <RefreshCw size={15} /> Retry
          </Button>
        </div>
      ) : loading ? (
        <div className="empty" role="status">
          <LoaderCircle className="spin" size={25} /> Loading records…
        </div>
      ) : !rows.length ? (
        <div className="empty">
          <Search size={26} />
          <strong>{empty}</strong>
          <span>Try changing the filters or adding a record.</span>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.label} scope="col">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id || r._id || r.slug}>
                {columns.map((c) => (
                  <td key={c.label}>{c.render(r)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}


export function Pagination({ pagination, page, setPage, limit, setLimit }) {
  return (
    <div className="pagination">
      <span>
        {pagination
          ? `${pagination.total} total records · Page ${pagination.page} of ${Math.max(1, pagination.pages)}`
          : "Loading…"}
      </span>
      <div>
        <label>
          Rows{" "}
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            {[12, 24, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <Button
          variant="icon"
          aria-label="Previous page"
          onClick={() => setPage(page - 1)}
          disabled={page <= 1 || !pagination}
        >
          <ChevronLeft size={18} />
        </Button>
        <Button
          variant="icon"
          aria-label="Next page"
          onClick={() => setPage(page + 1)}
          disabled={!pagination || page >= pagination.pages}
        >
          <ChevronRight size={18} />
        </Button>
      </div>
    </div>
  );
}
