import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { loadChangelog, longDay } from "@/lib/changelog";
import { Mdx } from "@/lib/mdx";
import { social } from "@/lib/seo";
import { RELEASES_URL } from "@/lib/content";

const TITLE = "Changelog";
const DESCRIPTION = "What changed in each Runnir release, written for the people who use it. Newest first.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/changelog" },
  ...social(`${TITLE} · Runnir`, DESCRIPTION, "/changelog"),
};

export default function Page() {
  const entries = loadChangelog();
  return (
    <SiteShell>
      <div className="mx-auto max-w-[720px] px-6 pb-24 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">Changelog</p>
        <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">What changed in Runnir</h1>
        <p className="mt-5 text-[15.5px] leading-relaxed text-fg-2">
          Every release, newest first. Downloads and the full list of files are on{" "}
          <a href={RELEASES_URL} target="_blank" rel="noopener" className="text-accent hover:underline">
            GitHub Releases
          </a>
          .
        </p>

        <div className="mt-12 divide-y divide-line border-y border-line">
          {entries.map((e) => (
            <article key={e.version} id={`v${e.version}`} className="py-10">
              <header className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <h2 className="text-2xl font-semibold tracking-tight text-fg">
                  <a href={`#v${e.version}`} className="hover:text-accent">
                    {e.version}
                  </a>
                </h2>
                {e.prerelease && <span className="rounded-full bg-warning/10 px-2.5 py-0.5 text-xs text-warning">Pre-release</span>}
                <time dateTime={e.date} className="text-[13px] text-fg-2">
                  {longDay(e.date)}
                </time>
                <a href={e.url} target="_blank" rel="noopener" className="text-[13px] text-accent hover:underline">
                  GitHub release
                </a>
              </header>
              <div className="mt-5 space-y-4 text-[15.5px] leading-relaxed text-fg-2">
                <Mdx source={e.body} file={e.file} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
