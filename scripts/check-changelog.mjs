// Every published GitHub release has a changelog/ entry with the same version and day (UTC), and no entry is invented.
// Usage: node scripts/check-changelog.mjs   (GITHUB_TOKEN raises the API rate limit)
import fs from "node:fs";

const REPO = "dil-eight/runnir";
const headers = { accept: "application/vnd.github+json", "user-agent": "runnir-landing-check" };
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100`, { headers });
if (!res.ok) throw new Error(`GitHub Releases: ${res.status}`);
const releases = (await res.json()).filter((r) => !r.draft);

const entries = new Map();
for (const f of fs.readdirSync("changelog").filter((f) => f.endsWith(".mdx"))) {
  const fm = fs.readFileSync(`changelog/${f}`, "utf8").match(/^---\n([\s\S]*?)\n---/)[1];
  const get = (k) => fm.match(new RegExp(`^${k}:\\s*(.*)$`, "m"))?.[1].trim();
  entries.set(get("tag"), { date: get("date"), file: f });
}

const problems = [];
for (const r of releases) {
  const e = entries.get(r.tag_name);
  if (!e) problems.push(`${r.tag_name}: published on GitHub but not in changelog/`);
  else if (e.date !== r.published_at.slice(0, 10)) problems.push(`${r.tag_name}: changelog says ${e.date}, GitHub says ${r.published_at.slice(0, 10)}`);
}
const tags = new Set(releases.map((r) => r.tag_name));
for (const [tag, e] of entries) if (!tags.has(tag)) problems.push(`${e.file}: no published GitHub release ${tag}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`changelog matches ${releases.length} GitHub releases`);
