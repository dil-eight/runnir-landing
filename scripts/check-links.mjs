// Usage: node scripts/check-links.mjs out [--external]
// Reads every HTML page of the export and checks that each internal link opens: the page exists (as Cloudflare
// Pages serves it: `x.html` or `x/index.html`) and, for `#anchor`, that the page has that id.
// With --external it also asks every external address once (HEAD, then GET) and reports the ones that do not answer.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const dir = process.argv[2] ?? "out";
const external = process.argv.includes("--external");

const pages = [];
(function walk(d) {
  for (const name of readdirSync(d)) {
    if (name === "_next" || name === "_pagefind") continue;
    const p = join(d, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith(".html")) pages.push(p);
  }
})(dir);

const fileFor = (path) => {
  const clean = path.replace(/\/$/, "") || "/index";
  return [join(dir, clean), join(dir, `${clean}.html`), join(dir, clean, "index.html")].find((f) => existsSync(f) && statSync(f).isFile());
};
const idsOf = (file) => new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

let failed = 0;
const reported = new Set();
const externals = new Map();
for (const page of pages) {
  if (page.endsWith("404.html")) continue;
  const route = "/" + relative(dir, page).replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
  const html = readFileSync(page, "utf8");
  for (const [, raw] of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) {
    const href = raw.replaceAll("&amp;", "&");
    if (/^(mailto:|tel:|javascript:)/.test(href)) continue;
    if (/^https?:\/\//.test(href)) {
      if (!externals.has(href)) externals.set(href, route);
      continue;
    }
    const [path, hash] = href.split("#");
    const target = path === "" ? page : fileFor(path.startsWith("/") ? path : new URL(path, `http://x${route}/`).pathname);
    if (!target) {
      failed++;
      const line = `FAIL ${route}: ${href} does not open`;
      if (!reported.has(line)) { reported.add(line); console.log(line); }
    } else if (hash && !idsOf(target).has(hash)) {
      failed++;
      console.log(`FAIL ${route}: ${href} has no anchor #${hash}`);
    }
  }
}

if (external) {
  for (const [url, route] of externals) {
    let res = await fetch(url, { method: "HEAD", redirect: "follow" }).catch(() => null);
    if (!res || res.status >= 400) res = await fetch(url, { redirect: "follow" }).catch(() => null);
    if (!res || res.status >= 400) {
      failed++;
      console.log(`FAIL ${route}: ${url} answered ${res?.status ?? "nothing"}`);
    }
  }
}

console.log(`${pages.length} pages, ${externals.size} external links${external ? " checked" : " (not checked: pass --external)"}, ${failed} failed`);
process.exit(failed ? 1 : 0);
