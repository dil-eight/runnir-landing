// Every address that must keep answering, with the answer expected from the live site.
// `/index.md` and the llms files exist for AI readers; `/og.jpg` is the preview image of every page.
export const URLS = [
  { path: "/", type: "text/html" },
  { path: "/privacy", type: "text/html" },
  { path: "/terms", type: "text/html" },
  { path: "/legal", type: "text/html" },
  { path: "/docs", type: "text/html" },
  { path: "/changelog", type: "text/html" },
  { path: "/blog", type: "text/html" },
  { path: "/press", type: "text/html" },
  { path: "/press/runnir-press-kit.zip", type: "zip" },
  { path: "/blog/rss.xml", type: "xml" },
  { path: "/_pagefind/pagefind.js", type: "javascript" },
  { path: "/legal/current.json", type: "application/json" },
  { path: "/legal/privacy/2026-11-07", type: "text/html" },
  { path: "/legal/privacy/2026-12-03", type: "text/html" },
  { path: "/legal/terms/2026-11-06", type: "text/html" },
  { path: "/index.md", type: "text/markdown" },
  { path: "/llms.txt", type: "text/plain" },
  { path: "/llms-full.txt", type: "text/plain" },
  { path: "/robots.txt", type: "text/plain" },
  { path: "/sitemap.xml", type: "xml" },
  { path: "/og.jpg", type: "image/jpeg" },
  { path: "/og.png", type: "image/png" },
  { path: "/favicon.ico", type: "image" },
];

// Section anchors of the home page: each id must exist in the HTML.
export const ANCHORS = ["launch", "pipelines", "run-locally", "menu-bar", "open-source", "download", "faq"];
