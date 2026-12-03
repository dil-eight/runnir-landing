import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist on runnir.com.",
  alternates: { canonical: null },
  robots: { index: false, follow: false },
};

export default function NotFound() {
  const links = [
    { href: "/docs", label: "Documentation" },
    { href: "/changelog", label: "Changelog" },
    { href: "/blog", label: "Blog" },
    { href: "/", label: "Home page" },
  ];
  return (
    <SiteShell>
      <div className="mx-auto max-w-[720px] px-6 pb-24 pt-32 md:pt-40">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">404</p>
        <h1 className="mt-3 text-[34px] font-bold leading-tight tracking-tight text-fg md:text-[44px]">This page does not exist</h1>
        <p className="mt-5 text-[15.5px] leading-relaxed text-fg-2">The address may be mistyped, or the page may have moved. Try one of these instead:</p>
        <ul className="mt-6 list-disc space-y-1.5 pl-5 text-[15.5px] marker:text-fg-2/60">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="text-accent hover:underline">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </SiteShell>
  );
}
