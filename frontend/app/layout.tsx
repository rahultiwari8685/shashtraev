import { getCms, siteMetadata } from "@/lib/cms-server";
import { CmsProvider } from "@/components/cms-provider";
import "@/components/cms-home.css";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Header, Footer } from "@/components/chrome";
export async function generateMetadata() {
  return siteMetadata(await getCms());
}
export const dynamic = "force-dynamic";
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <CmsProvider initial={await getCms()}>
          <StoreProvider>
            <Header />
            <main>{children}</main>
            <Footer />
          </StoreProvider>
        </CmsProvider>
      </body>
    </html>
  );
}
