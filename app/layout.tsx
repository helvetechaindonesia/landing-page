import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ParallaxBackground from "@/features/landing/components/ParallaxBg";
import { CMSProvider } from "@/state/cms-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#F4F4F2",
};

export const metadata: Metadata = {
  applicationName: "Helvetecha",
  title: "Helvetecha | Berhenti Mencari Sistem yang Tepat. Mulailah Membuatnya.",
  description:
    "Setiap bisnis punya cara kerja yang unik. Kami merancang sistem digital khusus yang mengikuti alur operasional Anda, bukan memaksa Anda menerima sesuatu yang setengah sempurna.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Helvetecha",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="bg-[#F4F4F2] text-zinc-900 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-950 overflow-x-hidden">
        <CMSProvider>
          <ParallaxBackground />
          <div className="relative z-10 w-full min-h-dvh">{children}</div>
        </CMSProvider>
      </body>
    </html>
  );
}
