import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ParallaxBackground from "@/features/landing/components/ParallaxBg";
import {
  extractShellCms,
  getCachedPublicSiteCMS,
} from "@/services/cms-cache.service";
import {
  buildHomeProductCatalogJsonLd,
  buildOrganizationJsonLd,
  buildRootMetadata,
  buildWebsiteJsonLd,
} from "@/services/seo.service";
import { CMSProvider } from "@/state/cms-context";

// Variable fonts: 1 compact woff2 per family instead of multiple static weight files
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F4F4F2",
};

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCachedPublicSiteCMS();
  return buildRootMetadata(cms);
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const fullCms = await getCachedPublicSiteCMS();
  const initialShell = extractShellCms(fullCms);
  const structuredData = [
    buildOrganizationJsonLd(fullCms),
    buildWebsiteJsonLd(fullCms),
    buildHomeProductCatalogJsonLd(fullCms),
  ];

  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-[#F4F4F2] text-zinc-900 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-950">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData),
          }}
        />
        <CMSProvider initialShell={initialShell}>
          <ParallaxBackground />
          <div className="relative z-10 w-full min-h-dvh">{children}</div>
        </CMSProvider>
      </body>
    </html>
  );
}
