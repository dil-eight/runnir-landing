// Usage: node scripts/check-export.mjs out
// Checks the static export before deploying: every address of scripts/urls.mjs has a file,
// `_headers` and the analytics function are in place, and the page does not point to Vercel.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { URLS } from "./urls.mjs";

const dir = process.argv[2] ?? "out";
let failed = 0;
const check = (ok, what) => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};

for (const { path } of URLS) {
  const p = path === "/" ? "index.html" : path.slice(1);
  check([p, `${p}.html`, join(p, "index.html")].some((f) => existsSync(join(dir, f))), `file for ${path}`);
}
check(existsSync(join(dir, "404.html")), "404.html");
check(existsSync(join(dir, "_headers")), "_headers");
check(existsSync("functions/ingest/[[path]].js"), "analytics function");

const sitemap = readFileSync(join(dir, "sitemap.xml"), "utf8");
check(sitemap.includes("https://www.runnir.com/") && !sitemap.includes("vercel.app"), "sitemap on www.runnir.com");
const home = readFileSync(join(dir, "index.html"), "utf8");
check(!home.includes("vercel.app"), "no vercel.app in the home page");
check(home.includes('rel="canonical" href="https://www.runnir.com'), "canonical on www.runnir.com");

// Every page: a title, a description, a canonical on www.runnir.com that matches its own address, a preview image,
// and a line in the sitemap. The 404 page is the one page that must not be indexed.
const SITE = "https://www.runnir.com";
const pages = [];
const walk = (d) => {
  for (const e of readdirSync(join(dir, d), { withFileTypes: true })) {
    const rel = join(d, e.name);
    if (e.isDirectory()) {
      if (!["_next", "_pagefind"].includes(e.name)) walk(rel);
    } else if (e.name.endsWith(".html")) pages.push(rel);
  }
};
walk("");
for (const f of pages) {
  const html = readFileSync(join(dir, f), "utf8");
  if (f === "404.html") {
    check(/<meta name="robots" content="noindex/.test(html) && !html.includes('rel="canonical"'), "404.html is noindex without a canonical");
    continue;
  }
  const path = f === "index.html" ? "/" : "/" + f.replace(/\.html$/, "").replace(/\/index$/, "");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const want = path === "/" ? SITE : SITE + path;
  check(/<title>[^<]{3,}/.test(html), `${path}: title`);
  check(/<meta name="description" content="[^"]{20,}/.test(html), `${path}: description`);
  // Versions of the legal documents are permanent links kept out of the sitemap; the version in force points to /privacy or /terms.
  const legalVersion = path.startsWith("/legal/");
  check(legalVersion ? canonical?.startsWith(SITE + "/") : canonical === want, `${path}: canonical ${canonical ?? "(none)"}`);
  check(/<meta property="og:image" content="https:\/\/www\.runnir\.com\//.test(html), `${path}: og:image`);
  const inMap = sitemap.includes(`<loc>${want}</loc>`) || sitemap.includes(`<loc>${want}/</loc>`);
  if (!legalVersion) check(inMap, `${path}: in the sitemap`);
}

// What AI search and assistants read: robots.txt points to the sitemap, llms.txt lists every documentation page and the
// sections of the site, llms-full.txt carries the text of the documentation and the changelog, and documentation pages
// and posts carry structured data.
const robots = readFileSync(join(dir, "robots.txt"), "utf8");
check(robots.includes(`Sitemap: ${SITE}/sitemap.xml`), "robots.txt names the sitemap");
const llms = readFileSync(join(dir, "llms.txt"), "utf8");
const full = readFileSync(join(dir, "llms-full.txt"), "utf8");
const docUrls = [...sitemap.matchAll(/<loc>(https:\/\/www\.runnir\.com\/docs[^<]*)<\/loc>/g)].map((m) => m[1]);
check(docUrls.length >= 2, `${docUrls.length} documentation pages in the sitemap`);
for (const u of docUrls) {
  check(llms.includes(`](${u})`), `llms.txt lists ${u}`);
  check(full.includes(`Source: ${u}`), `llms-full.txt has the text of ${u}`);
}
for (const u of ["/changelog", "/blog", "/blog/rss.xml", "/press"]) check(llms.includes(`](${SITE}${u})`), `llms.txt lists ${u}`);
check(full.includes("# Runnir changelog") && full.includes("# Press"), "llms-full.txt has the changelog and the press facts");
check(!/<Callout|<CheckedAgainst/.test(full), "llms-full.txt has no unrendered MDX components");
check(sitemap.includes(`<loc>${SITE}/llms-full.txt</loc>`), "llms-full.txt in the sitemap");
for (const f of pages.filter((f) => f === "docs.html" || f.startsWith("docs/") || /^blog\/[a-z0-9-]+\.html$/.test(f)))
  check(readFileSync(join(dir, f), "utf8").includes('application/ld+json'), `/${f.replace(/\.html$/, "")}: structured data`);

process.exit(failed ? 1 : 0);
