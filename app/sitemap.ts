import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content";
import fs from "node:fs";
import { loadPosts } from "@/lib/blog";
import { loadChangelog } from "@/lib/changelog";
import { current } from "@/lib/legal";

/** Documentation pages: every content/*.mdx, the overview being /docs. */
function docPages() {
  return fs
    .readdirSync("content")
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""))
    .map((slug) => (slug === "index" ? "/docs" : `/docs/${slug}`));
}

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const posts = loadPosts();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/index.md`, lastModified, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/llms.txt`, lastModified, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/llms-full.txt`, lastModified, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: new Date(current("privacy").version), changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: new Date(current("terms").version), changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/legal`, lastModified, changeFrequency: "yearly", priority: 0.2 },
    ...docPages().map((p) => ({ url: `${SITE_URL}${p}`, lastModified, changeFrequency: "weekly" as const, priority: p === "/docs" ? 0.8 : 0.7 })),
    { url: `${SITE_URL}/changelog`, lastModified: new Date(loadChangelog()[0].date), changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/press`, lastModified, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/blog`, lastModified: posts[0] ? new Date(posts[0].date) : lastModified, changeFrequency: "weekly", priority: 0.5 },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: new Date(p.date), changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}

export const dynamic = "force-static";
