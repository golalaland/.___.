import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Dev-only placeholder source used by src/lib/mock/media.ts and
      // scripts/seed.ts. Remove once real Firebase Storage URLs are live,
      // and add your Storage bucket's hostname here instead.
      { protocol: "https", hostname: "picsum.photos" },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
    ],
  },
};

export default nextConfig;
