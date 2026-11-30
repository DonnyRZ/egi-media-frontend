import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  distDir: process.env.EGI_NEXT_DIST_DIR || ".next",
  devIndicators: false,
  // Bound build workers so production builds can coexist with Crawl on the VPS.
  experimental: { cpus: 1 },
  images: {
    // The read-only VPS snapshot can display original public assets directly.
    unoptimized: process.env.EGI_LOCAL_SNAPSHOT === "1",
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "localhost" },
    ],
  },
  async rewrites() {
    const api = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5002";
    return [
      {
        source: "/api/v1/:path*",
        destination: `${api}/api/v1/:path*`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
