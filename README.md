# Runnir landing

Next.js 15 (App Router, static export) + Tailwind v4 landing for [Runnir](https://github.com/dil-eight/runnir). Design source: `runnir/docs/design/runnir-landing.pen`.

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build && pnpm start
```

## Environment (set in Cloudflare Pages → Settings → Variables and Secrets; `NEXT_PUBLIC_*` are read at build time)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production URL: canonical, sitemap, `llms.txt`, JSON-LD |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project key. Analytics is off when unset |
| `NEXT_PUBLIC_POSTHOG_HOST` | `https://us.i.posthog.com` (default) or `https://eu.i.posthog.com` |
| `GITHUB_TOKEN` | Optional, raises the GitHub API rate limit for the release lookup at build time |
| `POSTHOG_HOST` | Runtime variable of the `/ingest` Pages Function; set only for the EU host |
| `RELEASE_LOOKUP_OPTIONAL` | `1` lets a local build without network show the "In development" button instead of failing |

## Download button

`lib/release.ts` reads the latest GitHub release **when the site is built**. With a `.dmg`/`.zip` asset the buttons link to it; otherwise they show an "In development" placeholder. If GitHub cannot be reached the build fails, so a published release never flips back to the placeholder and the previous deployment stays up. The site is rebuilt every hour (`.github/workflows/rebuild.yml`, which calls the Cloudflare Pages deploy hook stored in the secret `CLOUDFLARE_DEPLOY_HOOK`) and on a `repository_dispatch` of type `release-published`.

## Documentation

The documentation is Nextra 4 (docs theme) at `/docs`: MDX files in `content/` (`content/_meta.js` sets the order and the navbar items, `docs.css` the colors), rendered by `app/docs/`. Search is Pagefind: `pnpm build` runs `pagefind` on the exported `out/` and writes `out/_pagefind`, so search works only in a built site (`pnpm build`, then serve `out/`), not in `pnpm dev`. Every page has an "Edit this page" link to its file in this repository. `zod` is pinned in `package.json` because Nextra 4.6 does not work with zod 4.6.

## AI / SEO

`/llms.txt`, `/llms-full.txt`, `/index.md` (the file `app/index.md/route.ts`), `robots.txt` (AI crawlers allowed), `sitemap.xml`, JSON-LD (WebSite, Organization, SoftwareApplication, FAQPage), OG image, security headers. Content lives in `lib/content.ts` and feeds the page, the markdown files and the structured data.

## Legal

Runnir is developed and promoted by DIL EIGHT LLC. Legal documents follow the munrir.com scheme:

- `/privacy`, `/terms`: the versions in force; `/legal`: every version with its SHA-256 fingerprint; `/legal/{doc}/{YYYY-MM-DD}`: permanent links; `/legal/current.json`: machine-readable index.
- Texts live in `lib/legal/<doc>-<date>.ts`. A published version is never edited: add a new dated file and put it first in `LEGAL` in `lib/legal/index.ts`.
- The cookie banner (Accept all / Only necessary) and the footer "Cookie settings" appear only when `NEXT_PUBLIC_POSTHOG_KEY` is set. Without consent PostHog stays cookieless (`persistence: "memory"`).

## Link preview

`public/og.jpg` (1200×630) is the Open Graph / Twitter image on every page. It is rendered by the `/og.png` route (`app/og.png/route.tsx`, assets in `lib/og/`); after changing the design, open `/og.png` locally and save it as JPEG to `public/og.jpg`, keeping it under ~300 KB.

## Deploy

Cloudflare Pages builds the repository: build command `pnpm build`, output directory `out`, Node 22. `public/_headers` holds the response headers, `functions/ingest/[[path]].js` relays the analytics requests to PostHog, and the apex `runnir.com` redirects to `www.runnir.com` with a Cloudflare redirect rule. Before switching the domain, run `node scripts/check-urls.mjs https://<project>.pages.dev` and attach the output. `node scripts/check-export.mjs out` runs in CI.

The Vercel project is kept for rollback until the owner deletes it.
