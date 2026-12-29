import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ParallaxBackground from "@/features/landing/components/ParallaxBg";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import { CMSProvider } from "@/state/cms-context";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "900"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Helvetecha | Berhenti Mencari Sistem yang Tepat. Mulailah Membuatnya.",
  description:
    "Setiap bisnis punya cara kerja yang unik. Kami merancang sistem digital khusus yang mengikuti alur operasional Anda, bukan memaksa Anda menerima sesuatu yang setengah sempurna.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialCms = await getCachedPublicSiteCMS();

  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-[#F4F4F2] text-zinc-900 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-950">
        <CMSProvider initialCms={initialCms}>
          <ParallaxBackground />
          <div className="relative z-10 w-full min-h-dvh">{children}</div>
        </CMSProvider>
      </body>
    </html>
  );
}
