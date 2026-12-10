import { notFound } from 'next/navigation';
import { articles } from '@/lib/data';
import { Photo } from '@/components/vehicles';
import { Breadcrumb } from '@/components/listing';
export default async function Page({ params }: {
    params: Promise<{ id: string }>
}) {
    const id = (await params).id; const a = articles.find(a => a.id === id); if (!a) notFound();
    return <article className="container page blog-detail">
        <Breadcrumb title="Buying guide" />
        <h1>{a.title}</h1>
        <Photo src={a.photo} alt="Automotive illustration" /><p>{a.text}
        </p>
    </article>
}
