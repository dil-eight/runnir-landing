import { readEntries, str } from "./mdx";

export type Post = { slug: string; title: string; description: string; date: string; draft: boolean; body: string; file: string };

/**
 * Posts are blog/<slug>.mdx with title, description, date (YYYY-MM-DD) and optionally draft: true.
 * A draft exists only in `next dev`: the production build, the list, the feed and the sitemap never see it.
 */
export function loadPosts(): Post[] {
  const showDrafts = process.env.NODE_ENV !== "production";
  return readEntries("blog")
    .map((e) => {
      const file = `blog/${e.slug}.mdx`;
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.slug)) throw new Error(`${file}: the file name becomes the address; use lowercase words and dashes`);
      const date = str(e.data, "date", file);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
      return {
        slug: e.slug,
        title: str(e.data, "title", file),
        description: str(e.data, "description", file),
        date,
        draft: e.data.draft === true,
        body: e.body,
        file,
      };
    })
    .filter((p) => showDrafts || !p.draft)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}
