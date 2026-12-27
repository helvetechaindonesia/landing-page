import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "office.localhost",
    "safron.localhost",
    "anise.localhost",
    "clove.localhost",
    "kardamom.localhost",
    "cinnamon.localhost",
    "*.localhost",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
