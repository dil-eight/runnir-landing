// Usage: node scripts/check-export.mjs out
// Checks the static export before deploying: every address of scripts/urls.mjs has a file,
// `_headers` and the analytics function are in place, and the page does not point to Vercel.
import { existsSync, readFileSync } from "node:fs";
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

process.exit(failed ? 1 : 0);
