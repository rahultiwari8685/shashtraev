import { ArticleGrid } from "@/components/home";
import { Breadcrumb } from "@/components/listing";
export default function Page() {
  return (
    <div className="container page">
      <Breadcrumb title="Blog list" />
      <h1>Automotive news and guides</h1>
      <div className="article-list">
        <ArticleGrid />
      </div>
    </div>
  );
}
