import { Breadcrumb } from '@/components/listing';
import { ArticleGrid } from '@/components/home';
export default function Page() {
    return <div className="container page">
        <Breadcrumb title="Blog" />
        <h1>
            Automotive news & buying guides</h1>
        <ArticleGrid />
    </div>
}
