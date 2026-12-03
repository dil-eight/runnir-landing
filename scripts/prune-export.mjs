// A static export cannot have an empty list of blog posts, so the build makes a placeholder page (/blog/_)
// while no post is published. Drop it before the search index and the deployment see it.
import fs from "node:fs";

const dir = process.argv[2] ?? "out";
for (const f of ["_.html", "_.txt"]) fs.rmSync(`${dir}/blog/${f}`, { force: true });
