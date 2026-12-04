import fs from "node:fs";
import path from "node:path";
import { getPageMap } from "nextra/page-map";
import { DOCS_CHECKED, DOCS_VERSION } from "./docs-version";
import { loadChangelog, longDay } from "./changelog";
import { loadPosts } from "./blog";
import { splitFrontmatter } from "./mdx";
import { PRESS } from "./press";
import { SITE_URL } from "./content";

export type DocPage = { slug: string; url: string; title: string; description: string; body: string };

/** The documentation pages in the order of the sidebar (content/_meta.js), with their Markdown source. */
export async function loadDocs(): Promise<DocPage[]> {
  const map = (await getPageMap("/docs")) as { name?: string; route?: string; frontMatter?: Record<string, unknown> }[];
  return map
    .filter((item) => item.frontMatter && item.name)
    .map((item) => {
      const slug = item.name!;
      const file = `content/${slug}.mdx`;
      const { data, body } = splitFrontmatter(fs.readFileSync(path.join(process.cwd(), file), "utf8"), file);
      return {
        slug,
        url: `${SITE_URL}${slug === "index" ? "/docs" : `/docs/${slug}`}`,
        title: String(data.title ?? slug),
        description: String(data.description ?? ""),
        body: mdxToMarkdown(body),
      };
    });
}

/** The few components the documentation uses, written out as plain Markdown. */
export function mdxToMarkdown(body: string): string {
  return body
    .replace(/\]\(\/(?!\/)/g, `](${SITE_URL}/`)
    .replace(/<CheckedAgainst\s*\/>/g, `Checked against Runnir ${DOCS_VERSION} on ${DOCS_CHECKED}.`)
    .replace(/<Callout(?:\s+type="(\w+)")?\s*>\s*([\s\S]*?)\s*<\/Callout>/g, (_m, type: string | undefined, text: string) => {
      const label = type === "warning" ? "Warning" : type === "error" ? "Important" : "Note";
      return text
        .split("\n")
        .map((line, i) => (i === 0 ? `> **${label}:** ${line}` : `> ${line}`))
        .join("\n");
    })
    .trim();
}

/** Moves every heading down one level, outside code fences, so a page nests under its own title in the combined file. */
export function demoteHeadings(md: string): string {
  let fenced = false;
  return md
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) fenced = !fenced;
      return !fenced && /^#{1,5}\s/.test(line) ? `#${line}` : line;
    })
    .join("\n");
}

export function changelogMarkdown(): string {
  return loadChangelog()
    .map((e) => `## ${e.tag}${e.prerelease ? " (pre-release)" : ""}, ${longDay(e.date)}\n\n${demoteHeadings(mdxToMarkdown(e.body))}\n\nRelease: ${e.url}`)
    .join("\n\n");
}

export function blogMarkdown(): string {
  return loadPosts()
    .map((p) => `## ${p.title}\n\n${p.description}\n\nPublished ${longDay(p.date)}. ${SITE_URL}/blog/${p.slug}\n\n${demoteHeadings(mdxToMarkdown(p.body))}`)
    .join("\n\n");
}

export function pressMarkdown(): string {
  return `${PRESS.oneLine}\n\n${PRESS.paragraph}\n\n${PRESS.facts.map((f) => `- **${f.label}**: ${f.value}`).join("\n")}\n\nPress contact: ${PRESS.contact}. Logos and screenshots: ${SITE_URL}/press`;
}
