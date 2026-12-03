import { REPO } from "./content";

/** What the app does at a release and what is still planned: `docs/product/landing-status.json` at the release's tag. */
export type ReleaseStatus = { works: string[]; planned: string[] };

export type Release = { tag: string; downloadUrl: string; prerelease: boolean; status: ReleaseStatus | null } | null;

type GhAsset = { name: string; browser_download_url: string };
type GhRelease = { tag_name: string; draft: boolean; prerelease: boolean; assets: GhAsset[] };

/**
 * The site is built from this lookup, so a failed lookup must not publish a page without the download:
 * the build fails, Cloudflare keeps serving the previous deployment, and the next scheduled build retries.
 * For a local build with no network, set RELEASE_LOOKUP_OPTIONAL=1 to get the "In development" placeholder.
 */
function lookupFailed(reason: string): Release {
  if (process.env.RELEASE_LOOKUP_OPTIONAL !== "1") throw new Error(`Latest release lookup failed: ${reason}`);
  console.warn(`Latest release lookup failed (${reason}); showing the download placeholder`);
  return null;
}

function macDownload(r: GhRelease) {
  return (
    r.assets.find((a) => a.name.toLowerCase().endsWith(".dmg")) ?? r.assets.find((a) => a.name.toLowerCase().endsWith(".zip"))
  );
}

/**
 * The build the site offers: the newest published release with a macOS download, or, while there is none,
 * the newest pre-release (alpha, beta) with one. Drafts never. GitHub lists the newest first.
 */
export function pickRelease(releases: GhRelease[]): Release {
  const published = releases.filter((r) => !r.draft && macDownload(r));
  const chosen = published.find((r) => !r.prerelease) ?? published.find((r) => r.prerelease);
  if (!chosen) return null;
  return { tag: chosen.tag_name, downloadUrl: macDownload(chosen)!.browser_download_url, prerelease: chosen.prerelease, status: null };
}

const isTexts = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string" && x.trim() !== "");

/**
 * The status file of the release's own tag, so the text always matches the build offered. A tag without
 * the file, a failed request or a file of another shape gives null and the site's built-in text applies:
 * this never fails the page.
 */
export async function getReleaseStatus(tag: string): Promise<ReleaseStatus | null> {
  try {
    const url = `https://raw.githubusercontent.com/${REPO}/${encodeURIComponent(tag)}/docs/product/landing-status.json`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as { works?: unknown; planned?: unknown };
    if (!isTexts(data.works) || data.works.length === 0 || !isTexts(data.planned)) return null;
    return { works: data.works, planned: data.planned };
  } catch {
    return null;
  }
}

/** What the site offers to download, as of this build; null when nothing is published yet. */
export async function getLatestRelease(): Promise<Release> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  let res: Response;
  try {
    // `releases/latest` leaves out pre-releases, and the first builds are alphas.
    res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=30`, { headers });
  } catch (e) {
    return lookupFailed(e instanceof Error ? e.message : String(e));
  }
  if (!res.ok) return lookupFailed(`GitHub responded ${res.status}`);

  let data: GhRelease[];
  try {
    data = (await res.json()) as GhRelease[];
  } catch {
    return lookupFailed("invalid JSON from GitHub");
  }
  if (!Array.isArray(data)) return lookupFailed("GitHub did not answer with a list of releases");
  const release = pickRelease(data);
  return release ? { ...release, status: await getReleaseStatus(release.tag) } : null;
}
