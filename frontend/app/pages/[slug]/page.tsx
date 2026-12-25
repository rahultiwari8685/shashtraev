import { notFound } from "next/navigation";
import { getCms, pageMetadata } from "@/lib/cms-server";
import { CmsPageContent } from "@/components/cms-page";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const c = await getCms();
  const p = c.pages.find((x) => x.slug === slug);
  return p ? pageMetadata(p) : { title: "Page not found" };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const c = await getCms();
  const p = c.pages.find((x) => x.slug === slug);
  if (!p) notFound();
  return <CmsPageContent page={p} />;
}
