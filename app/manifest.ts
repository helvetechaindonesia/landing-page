import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Helvetecha — Konsultan Sistem Bisnis & Pembuatan Sistem Digital Khusus",
    short_name: "Helvetecha",
    description:
      "PT Helvetecha Digital Solusi merancang sistem digital khusus (Safron, Anise, Clove, Kardamom, Cinnamon) yang mengikuti alur operasional unik bisnis Anda.",
    start_url: "/",
    display: "browser",
    background_color: "#F4F4F2",
    theme_color: "#F4F4F2",
    lang: "id",
    categories: ["business", "productivity", "technology"],
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
