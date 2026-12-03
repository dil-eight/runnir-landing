// What the press page promises: SVG and PNG logos for light and dark backgrounds, 4 to 5 screenshots,
// every listed file present, and the archive holding all of it. `--strict` makes missing material fail.
// Usage: node scripts/check-press.mjs out [--strict]
import fs from "node:fs";
import { unzipSync } from "fflate";

const dir = process.argv.find((a, i) => i > 1 && !a.startsWith("--")) ?? "out";
const strict = process.argv.includes("--strict");
const press = JSON.parse(fs.readFileSync("lib/press.json", "utf8"));
const problems = [];
const missing = [];

for (const kind of ["horizontal", "mark", "wordmark"])
  for (const bg of ["light", "dark"])
    for (const ext of ["png", "svg"]) {
      const f = `public/press/logos/runnir-${kind}-on-${bg}.${ext}`;
      if (!fs.existsSync(f)) (ext === "png" ? problems : missing).push(`missing ${f}`);
    }
for (const s of press.screenshots) if (!fs.existsSync(`public/press/screenshots/${s.file}`)) problems.push(`missing screenshot ${s.file}`);
if (press.screenshots.length < 4 || press.screenshots.length > 5) missing.push(`${press.screenshots.length} screenshots, 4 to 5 needed`);

const zip = `${dir}/press/runnir-press-kit.zip`;
if (!fs.existsSync(zip)) problems.push(`no archive at ${zip}`);
else {
  const names = Object.keys(unzipSync(fs.readFileSync(zip)));
  for (const f of ["README.txt", ...fs.readdirSync("public/press/logos").map((f) => `logos/${f}`), ...press.screenshots.map((s) => `screenshots/${s.file}`)])
    if (!names.includes(`runnir-press-kit/${f}`)) problems.push(`archive lacks ${f}`);
}

if (missing.length) console.warn(`${strict ? "FAIL" : "not yet"}: ${missing.join("; ")}`);
if (strict) problems.push(...missing);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("press kit OK");
