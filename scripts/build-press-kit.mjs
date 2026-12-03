// Packs everything of the press page into out/press/runnir-press-kit.zip:
// logos, screenshots, the texts and the facts. Run after `next build`.
// Usage: node scripts/build-press-kit.mjs out
import fs from "node:fs";
import path from "node:path";
import { zipSync, strToU8 } from "fflate";

const dir = process.argv[2] ?? "out";
const press = JSON.parse(fs.readFileSync("lib/press.json", "utf8"));
const files = {};

for (const sub of ["logos", "screenshots"]) {
  const root = `public/press/${sub}`;
  if (!fs.existsSync(root)) continue; // git does not keep an empty folder
  for (const f of fs.readdirSync(root).filter((f) => /\.(png|svg)$/.test(f))) {
    if (sub === "screenshots" && !press.screenshots.some((s) => s.file === f)) continue;
    files[`runnir-press-kit/${sub}/${f}`] = fs.readFileSync(path.join(root, f));
  }
}

const readme = `Runnir press kit
================

${press.oneLine}

${press.paragraph}

Facts
-----
${press.facts.map((f) => `${f.label}: ${f.value}`).join("\n")}

Screenshots
-----------
${press.screenshots.map((s) => `${s.file}: ${s.caption}`).join("\n") || "(none)"}

Logos
-----
"on-light" files are dark and go on light backgrounds; "on-dark" files are light and go on dark backgrounds.
Please do not recolor, stretch or add effects.

Contact: ${press.contact}
https://www.runnir.com/press
`;
files["runnir-press-kit/README.txt"] = strToU8(readme);

fs.mkdirSync(`${dir}/press`, { recursive: true });
fs.writeFileSync(`${dir}/press/runnir-press-kit.zip`, zipSync(files, { level: 9 }));
console.log(`press kit: ${Object.keys(files).length} files`);
