import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Helvetecha — Systems Engineering & Office",
    short_name: "Helvetecha",
    description:
      "PT Helvetecha Digital Solusi — Perancangan ekosistem sistem digital khusus, lini produk bisnis, dan ruang kendali Helvetecha Office.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F4F4F2",
    theme_color: "#F4F4F2",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
