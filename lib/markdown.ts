import { COMPANY, COMPANY_EMAIL, DESCRIPTION, FEATURES, REPO_URL, RELEASES_URL, SITE_URL, TRUST, BREW_COMMAND, downloadNote, faq, featureStatus } from "./content";
import { getLatestRelease, type Release } from "./release";
import { blogMarkdown, changelogMarkdown, demoteHeadings, loadDocs, pressMarkdown } from "./site-content";
import { loadChangelog, longDay } from "./changelog";
import { loadPosts } from "./blog";

export function downloadLine(r: Release) {
  return r
    ? `Download: ${downloadNote(r)} ${r.downloadUrl}\nHomebrew: ${BREW_COMMAND}`
    : "Download: the first release is in development and not available yet. Signed and notarized builds do not exist yet.";
}

export async function pageMarkdown() {
  const release = await getLatestRelease();
  const dl = downloadLine(release);
  const status = featureStatus(release);
  return `# Runnir

> ${DESCRIPTION}

Website: ${SITE_URL}
Source code: ${REPO_URL}
Releases: ${RELEASES_URL}
Requirements: macOS 15 or newer. License: Apache 2.0.
Developer: Runnir is developed and promoted by ${COMPANY} (Florida, United States). Contact: ${COMPANY_EMAIL}

${dl}

## What Runnir does

${FEATURES.map((f) => `### ${f.index} ${f.label} (${status.text})\n\n**${f.title}** ${f.body}\n\n${f.points.map((p) => `- ${p}`).join("\n")}`).join("\n\n")}

## Open source and privacy

${TRUST.map((t) => `- **${t.title}**: ${t.body}`).join("\n")}

## FAQ

${faq(release).map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

## Documentation, changelog and blog

- Documentation: ${SITE_URL}/docs
- Changelog: ${SITE_URL}/changelog
- Blog: ${SITE_URL}/blog (feed: ${SITE_URL}/blog/rss.xml)
- Press kit: ${SITE_URL}/press
- Everything in one file: ${SITE_URL}/llms-full.txt

## Legal

- Privacy Policy: ${SITE_URL}/privacy
- Terms of Use: ${SITE_URL}/terms
- All versions: ${SITE_URL}/legal
`;
}

/** llms-full.txt: the home page, every documentation page, the changelog, the blog and the press facts. */
export async function fullText() {
  const docs = await loadDocs();
  const posts = blogMarkdown();
  return `${await pageMarkdown()}
---

# Runnir documentation

${docs.map((d) => `## ${d.title}\n\nSource: ${d.url}\n\n${demoteHeadings(d.body.replace(/^# .*\n+/, ""))}`).join("\n\n---\n\n")}

---

# Runnir changelog

Every release, newest first. ${SITE_URL}/changelog

${changelogMarkdown()}
${posts ? `\n---\n\n# Runnir blog\n\n${posts}\n` : ""}
---

# Press

${pressMarkdown()}
`;
}

export async function llmsTxt() {
  const release = await getLatestRelease();
  return `# Runnir

> ${DESCRIPTION}

Runnir is a native SwiftUI macOS app with a portable Go Core, developed and promoted by ${COMPANY} (Florida, United States). It is free, licensed under the Apache License 2.0 and requires macOS 15 or newer. ${release ? `${downloadNote(release)} Install with Homebrew: ${BREW_COMMAND}` : "The first release is in development; the source is public."}

## Website

- [Runnir home page](${SITE_URL}/): product overview, features and FAQ
- [Home page as Markdown](${SITE_URL}/index.md): the same content in plain Markdown
- [Full text for LLMs](${SITE_URL}/llms-full.txt): home page, documentation, changelog and blog in one file

## Documentation

${(await loadDocs()).map((d) => `- [${d.title}](${d.url}): ${d.description}`).join("\n")}

## Changelog and blog

- [Changelog](${SITE_URL}/changelog): ${loadChangelog().length} releases, latest ${loadChangelog()[0].tag} (${longDay(loadChangelog()[0].date)})
- [Blog](${SITE_URL}/blog): announcements and notes${loadPosts().length ? `, ${loadPosts().length} posts` : ""}
- [Blog feed](${SITE_URL}/blog/rss.xml): RSS 2.0
- [Press kit](${SITE_URL}/press): descriptions, facts, logos and screenshots

## Project

- [Source code on GitHub](${REPO_URL}): repository, issues and discussions
- [Releases](${RELEASES_URL}): downloadable builds, once published
- [Repository documentation](${REPO_URL}/tree/main/docs): architecture, product specification and design notes
- [README](${REPO_URL}#readme): current status and development instructions
- [Contributing](${REPO_URL}/blob/main/CONTRIBUTING.md): how to contribute
- [Security policy](${REPO_URL}/blob/main/SECURITY.md): how to report vulnerabilities

## Legal

- [Privacy Policy](${SITE_URL}/privacy): data handled by the website and the app
- [Terms of Use](${SITE_URL}/terms): terms for the website and services
- [All versions](${SITE_URL}/legal): every published version with SHA-256 fingerprints

## Optional

- [License (Apache 2.0)](${REPO_URL}/blob/main/LICENSE)
- Contact ${COMPANY}: ${COMPANY_EMAIL}
`;
}
