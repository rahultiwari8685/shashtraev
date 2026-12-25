"use client";
import Link from "next/link";
import { useStore } from "./store";
import { Photo } from "./vehicles";
import { Breadcrumb } from "./listing";
export function BlogDetail({ id }: { id: string }) {
  const { articles, loading, errors, refresh } = useStore();
  const article = articles.find((a) => a.id === id);
  if (!article && loading)
    return (
      <div className="container page" role="status">
        Loading article…
      </div>
    );
  if (!article && errors.blog)
    return (
      <div className="container page">
        <p>Unable to load article.</p>
        <button className="btn outline" onClick={refresh}>
          Retry
        </button>
      </div>
    );
  if (!article)
    return (
      <div className="container page empty">
        <h1>Article not found</h1>
        <Link href="/blog">All articles</Link>
      </div>
    );
  return (
    <article className="container page blog-detail">
      <Breadcrumb title="Buying guide" />
      <h1>{article.title}</h1>
      <Photo src={article.photo || "/images/car.svg"} alt={article.title} />
      <p style={{ whiteSpace: "pre-wrap" }}>{article.text}</p>
    </article>
  );
}
