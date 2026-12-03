// Checks the blog feed in the export: well-formed XML, the RSS 2.0 elements readers need, and no draft.
// Usage: node scripts/check-rss.mjs out
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const dir = process.argv[2] ?? "out";
const file = `${dir}/blog/rss.xml`;
const xml = fs.readFileSync(file, "utf8");
const problems = [];

try {
  execFileSync("xmllint", ["--noout", file], { stdio: "pipe" });
} catch (e) {
  if (e.code === "ENOENT") console.warn("xmllint not found: well-formedness was not checked");
  else problems.push(`not well-formed XML: ${e.stderr?.toString().trim()}`);
}

if (!/<rss version="2\.0"/.test(xml)) problems.push('missing <rss version="2.0">');
for (const tag of ["title", "link", "description"]) {
  if (!new RegExp(`<channel>[\\s\\S]*?<${tag}>[^<]+</${tag}>`).test(xml)) problems.push(`channel has no <${tag}>`);
}
if (!/<atom:link [^>]*rel="self"/.test(xml)) problems.push("missing atom:link rel=self");

const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
const rfc822 = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4} \d{2}:\d{2}:\d{2} GMT$/;
for (const [i, item] of items.entries()) {
  const get = (t) => item.match(new RegExp(`<${t}[^>]*>([^<]*)</${t}>`))?.[1];
  for (const t of ["title", "link", "guid", "pubDate", "description"]) if (!get(t)) problems.push(`item ${i + 1}: no <${t}>`);
  if (get("pubDate") && !rfc822.test(get("pubDate"))) problems.push(`item ${i + 1}: pubDate is not RFC 822`);
  if (get("link") && !/^https:\/\/www\.runnir\.com\/blog\/[a-z0-9-]+$/.test(get("link")) && !process.env.NEXT_PUBLIC_SITE_URL) {
    problems.push(`item ${i + 1}: link ${get("link")} is not on www.runnir.com`);
  }
}

// A draft's file name must be in neither the feed nor the export.
for (const f of fs.readdirSync("blog").filter((f) => f.endsWith(".mdx"))) {
  const slug = f.replace(/\.mdx$/, "");
  if (!/^draft:\s*true\s*$/m.test(fs.readFileSync(`blog/${f}`, "utf8"))) continue;
  if (xml.includes(`/blog/${slug}`)) problems.push(`draft ${slug} is in the feed`);
  if (fs.existsSync(`${dir}/blog/${slug}.html`)) problems.push(`draft ${slug} was built`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`feed OK: ${items.length} item(s)`);
