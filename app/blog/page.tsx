import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { loadPosts } from "@/lib/blog";
import { longDay } from "@/lib/changelog";
import { social } from "@/lib/seo";

const TITLE = "Blog";
const DESCRIPTION = "Notes from the people building Runnir: what we ship, what we learn about GitHub Actions, and why.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
  ...social(`${TITLE} · Runnir`, DESCRIPTION, "/blog"),
};

export default function Page() {
  const posts = loadPosts();
  return (
    <SiteShell>
      <div className="mx-auto max-w-[720px] px-6 pb-24 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">Blog</p>
        <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">Notes from the Runnir team</h1>
        <p className="mt-5 text-[15.5px] leading-relaxed text-fg-2">
          {DESCRIPTION} Follow along with the{" "}
          <a href="/blog/rss.xml" className="text-accent hover:underline">
            RSS feed
          </a>
          .
        </p>

        {posts.length === 0 ? (
          <p className="mt-12 border-y border-line py-10 text-[15.5px] leading-relaxed text-fg-2">
            There are no posts yet. What shipped in each release is in the{" "}
            <a href="/changelog" className="text-accent hover:underline">
              changelog
            </a>
            .
          </p>
        ) : (
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {posts.map((p) => (
              <li key={p.slug} className="py-7">
                <time dateTime={p.date} className="text-[13px] text-fg-2">
                  {longDay(p.date)}
                  {p.draft && <span className="ml-3 rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">Draft (dev only)</span>}
                </time>
                <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-fg">
                  <a href={`/blog/${p.slug}`} className="hover:text-accent">
                    {p.title}
                  </a>
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-fg-2">{p.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteShell>
  );
}
