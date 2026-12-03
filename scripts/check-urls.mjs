// Usage: node scripts/check-urls.mjs https://runnir-landing.pages.dev
// Fetches every address of scripts/urls.mjs, checks status and content type, the home page anchors and
// the download link, and prints the table (attach it to the migration pull request).
import { ANCHORS, URLS } from "./urls.mjs";

const base = (process.argv[2] ?? "").replace(/\/$/, "");
if (!base) {
  console.error("Pass the site address, for example https://runnir-landing.pages.dev");
  process.exit(2);
}

let failed = 0;
const row = (ok, status, path, note = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${String(status).padEnd(4)} ${path} ${note}`);
};

for (const { path, type } of URLS) {
  const res = await fetch(base + path, { redirect: "manual" });
  const ct = res.headers.get("content-type") ?? "";
  row(res.status === 200 && ct.includes(type), res.status, path, ct);
}

const home = await (await fetch(base + "/")).text();
for (const id of ANCHORS) row(home.includes(`id="${id}"`), "html", `/#${id}`);

const download = home.match(/href="(https:\/\/github\.com\/[^"]+\.(?:dmg|zip))"/)?.[1];
if (download) {
  const res = await fetch(download, { method: "HEAD", redirect: "follow" });
  row(res.ok, res.status, "download", download);
} else {
  console.log("note        no download link on the home page (placeholder: nothing released with a macOS asset yet)");
}

process.exit(failed ? 1 : 0);
