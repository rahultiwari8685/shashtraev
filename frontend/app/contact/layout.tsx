import type { ReactNode } from "react";
import { getCms, pageMetadata } from "@/lib/cms-server";
import { CmsPageContent } from "@/components/cms-page";
export async function generateMetadata() {
  const c = await getCms();
  const p = c.pages.find((x) => x.slug === "contact");
  return p ? pageMetadata(p) : {};
}
export default async function Layout({ children }: { children: ReactNode }) {
  const c = await getCms();
  const p = c.pages.find((x) => x.slug === "contact");
  return (
    <>
      {p && <CmsPageContent page={p} />} {children}
    </>
  );
}
