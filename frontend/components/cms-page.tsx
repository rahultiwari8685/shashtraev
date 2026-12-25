import Link from "next/link";
import type { Page } from "@/lib/cms-types";
export function CmsPageContent({ page }: { page: Page }) {
  return (
    <section className="container section cms-page-content">
      <h1>{page.title}</h1>
      {page.image && <img src={page.image} alt={page.title} loading="lazy" />}
      <div className="cms-plain-text">{page.text}</div>
      <Link className="text-link" href="/">
        Back to home
      </Link>
    </section>
  );
}
