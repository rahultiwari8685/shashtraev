"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Breadcrumb } from "@/components/listing";
import { Field } from "@/components/vehicles";
function Contact() {
  const [sent, setSent] = useState(false);
  const params = useSearchParams();
  return (
    <div className="container page">
      <Breadcrumb title="Contact" />
      <h1>Contact us</h1>
      <div className="about-grid">
        <div>
          <h2>How can we help?</h2>
          <p>Ask about a vehicle, financing, or selling your car.</p>
          <p className="muted">
            This is a demonstration site. Messages are not sent to a live
            dealership.
          </p>
        </div>
        <form
          className="detail-box"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <Field label="Name">
            <input required />
          </Field>
          <Field label="Email">
            <input type="email" required />
          </Field>
          <Field label="Subject">
            <input required defaultValue={params.get("subject") || ""} />
          </Field>
          <Field label="Message">
            <textarea required rows={5} />
          </Field>
          <button className="btn primary">Send message</button>
          {sent && (
            <p className="success" role="status">
              Demo form submitted. No message was sent.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<div className="container page">Loading…</div>}>
      <Contact />
    </Suspense>
  );
}
