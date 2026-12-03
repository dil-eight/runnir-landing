import { readEntries, str } from "./mdx";
import { REPO_URL } from "./content";

export type ChangelogEntry = {
  version: string;
  date: string; // YYYY-MM-DD, UTC day of the GitHub release
  tag: string;
  prerelease: boolean;
  url: string;
  body: string;
  file: string;
};

export function longDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
}

/** One MDX file per release in changelog/, newest first. A file that disagrees with its own name stops the build. */
export function loadChangelog(): ChangelogEntry[] {
  return readEntries("changelog")
    .map((e) => {
      const file = `changelog/${e.slug}.mdx`;
      const version = str(e.data, "version", file);
      const date = str(e.data, "date", file);
      const tag = str(e.data, "tag", file);
      if (version !== e.slug) throw new Error(`${file}: version "${version}" must match the file name`);
      if (tag !== `v${version}`) throw new Error(`${file}: tag must be v${version}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`${file}: date must be YYYY-MM-DD`);
      return { version, date, tag, prerelease: e.data.prerelease === true, url: `${REPO_URL}/releases/tag/${tag}`, body: e.body, file };
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.version.localeCompare(a.version, "en", { numeric: true }));
}
