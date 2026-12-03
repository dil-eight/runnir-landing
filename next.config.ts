import type { NextConfig } from "next";

// A static export served by Cloudflare Pages: no server runs. Response headers live in public/_headers,
// the analytics relay in functions/ingest, and the release lookup happens at build time (lib/release.ts).
const config: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default config;
