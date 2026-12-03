import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { COMPANY } from "@/lib/content";
import { KIT_URL, LOGOS, PRESS } from "@/lib/press";
import { social } from "@/lib/seo";

const TITLE = "Press";
const DESCRIPTION = `Logos, screenshots, descriptions and facts about Runnir for articles and talks, free to download in one archive. Runnir is developed by ${COMPANY}.`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/press" },
  ...social(`${TITLE} · Runnir`, DESCRIPTION, "/press"),
};

const link = "text-accent hover:underline";

export default function Page() {
  return (
    <SiteShell>
      <div className="mx-auto max-w-[880px] px-6 pb-24 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">Press</p>
        <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">Runnir press kit</h1>
        <p className="mt-5 max-w-[720px] text-[15.5px] leading-relaxed text-fg-2">
          Everything below is free to use when you write about Runnir. Download it all in one archive, or take what you need.
        </p>
        <p className="mt-6">
          <a href={KIT_URL} download className="inline-flex items-center rounded-[10px] bg-accent px-4 py-2.5 text-sm font-semibold text-[#0e1422] hover:opacity-90">
            Download the press kit (.zip)
          </a>
        </p>

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight text-fg">About Runnir</h2>
          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider text-fg-2">In one line</h3>
          <p className="mt-2 text-[15.5px] leading-relaxed text-fg">{PRESS.oneLine}</p>
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-fg-2">In a paragraph</h3>
          <p className="mt-2 max-w-[720px] text-[15.5px] leading-relaxed text-fg">{PRESS.paragraph}</p>
        </section>

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight text-fg">Facts</h2>
          <dl className="mt-4 divide-y divide-line border-y border-line text-[15px]">
            {PRESS.facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-6">
                <dt className="w-52 shrink-0 text-fg-2">{f.label}</dt>
                <dd className="text-fg">{/^https:/.test(f.value) ? <a href={f.value} className={link}>{f.value}</a> : f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight text-fg">Logos</h2>
          <p className="mt-3 max-w-[720px] text-[15px] leading-relaxed text-fg-2">
            Each logo comes for light and for dark backgrounds. Please do not recolor, stretch or add effects.
          </p>
          <div className="mt-6 space-y-8">
            {LOGOS.map((l) => (
              <div key={l.kind}>
                <h3 className="text-sm font-medium text-fg">{l.title}</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {l.variants.map((v) => (
                    <figure key={v.bg} className="overflow-hidden rounded-xl border border-line">
                      <div className={`grid h-40 place-items-center p-6 ${v.bg === "light" ? "bg-white" : "bg-bg"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={v.png} alt={`Runnir ${l.title.toLowerCase()} for ${v.bg} backgrounds`} className="max-h-full max-w-full object-contain" />
                      </div>
                      <figcaption className="flex items-center justify-between gap-3 border-t border-line bg-bg-alt px-4 py-2.5 text-[13px] text-fg-2">
                        <span>On {v.bg} backgrounds</span>
                        <span className="flex gap-3">
                          <a href={v.png} download className={link}>PNG</a>
                          {v.svg && <a href={v.svg} download className={link}>SVG</a>}
                        </span>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {PRESS.screenshots.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold tracking-tight text-fg">Screenshots</h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {PRESS.screenshots.map((s) => (
                <figure key={s.file}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/press/screenshots/${s.file}`} alt={s.caption} className="w-full rounded-xl border border-line" loading="lazy" />
                  <figcaption className="mt-2 flex items-start justify-between gap-3 text-[13px] text-fg-2">
                    <span>{s.caption}</span>
                    <a href={`/press/screenshots/${s.file}`} download className={`shrink-0 ${link}`}>PNG</a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight text-fg">Contact</h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-fg-2">
            Questions, interviews or a different format:{" "}
            <a href={`mailto:${PRESS.contact}`} className={link}>{PRESS.contact}</a>.
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
