import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { loadPosts } from "@/lib/blog";
import { longDay } from "@/lib/changelog";
import { Mdx } from "@/lib/mdx";
import { OG_IMAGE } from "@/lib/seo";
import { NAME } from "@/lib/content";
import { JsonLd, postLd } from "@/lib/jsonld";

export const dynamicParams = false;

// A static export needs at least one parameter. With no published post, "_" is built as a 404 page and
// removed from the export by scripts/check-export.mjs; it is never linked, listed or in the sitemap.
const EMPTY_BLOG_SLUG = "_";

export function generateStaticParams() {
  const slugs = loadPosts().map((p) => ({ slug: p.slug }));
  return slugs.length ? slugs : [{ slug: EMPTY_BLOG_SLUG }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = loadPosts().find((p) => p.slug === slug);
  if (!post) return {};
  const url = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: NAME, locale: "en_US", url, title: post.title, description: post.description, publishedTime: post.date, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [OG_IMAGE.url] },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = loadPosts().find((p) => p.slug === slug);
  if (!post) notFound();
  return (
    <SiteShell>
      <JsonLd data={postLd(post.title, post.description, post.slug, post.date)} />
      <article className="mx-auto max-w-[720px] px-6 pb-24 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          <a href="/blog" className="hover:underline">
            Blog
          </a>
        </p>
        <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">{post.title}</h1>
        <p className="mt-4 text-[13px] text-fg-2">
          <time dateTime={post.date}>{longDay(post.date)}</time>
          {post.draft && <span className="ml-3 rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">Draft (dev only)</span>}
        </p>
        <div className="mt-10 space-y-4 text-[15.5px] leading-relaxed text-fg-2">
          <Mdx source={post.body} file={post.file} />
        </div>
      </article>
    </SiteShell>
  );
}
