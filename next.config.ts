import type { NextConfig } from "next";
import nextra from "nextra";

// The documentation is MDX in content/, served at /docs; Pagefind indexes the built pages (see package.json "postbuild").
const withNextra = nextra({ contentDirBasePath: "/docs", search: { codeblocks: false } });

// A static export served by Cloudflare Pages: no server runs. Response headers live in public/_headers,
// the analytics relay in functions/ingest, and the release lookup happens at build time (lib/release.ts).
const config: NextConfig = {
  output: "export",
  poweredByHeader: false,
  images: { unoptimized: true },
};

export default withNextra(config);
