import type { Release } from "./release";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.runnir.com").replace(/\/$/, "");
export const REPO = "dil-eight/runnir";
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;

export const COMPANY = "DIL EIGHT LLC";
export const COMPANY_FULL = "DIL EIGHT LLC, a Florida limited liability company";
export const COMPANY_EMAIL = "support@dil8.io";
export const COMPANY_GITHUB = "https://github.com/dil-eight";

export const NAME = "Runnir";
export const TITLE = "Runnir — a faster way to run GitHub Actions on your Mac";
export const TAGLINE = "A faster way to run GitHub Actions.";
export const DESCRIPTION =
  "Runnir is an open-source native macOS app to launch GitHub Actions workflows, test them locally and watch every pipeline from one window and the menu bar. Free and licensed under Apache 2.0.";

export const NAV = [
  { href: "/#launch", label: "Features" },
  { href: "/docs", label: "Docs" },
  { href: "/changelog", label: "Changelog" },
  { href: "/blog", label: "Blog" },
  { href: "/#open-source", label: "Open source" },
];

export type Feature = {
  id: "launch" | "run-locally" | "pipelines" | "menu-bar";
  index: string;
  label: string;
  status: { text: string; tone: "planned" | "built" };
  title: string;
  body: string;
  points: string[];
};

// Built and tested, not released: the first signed build from a tag is still to come.
const BUILT = { text: "Built for v0.1", tone: "built" } as const;

/** A feature's badge follows what GitHub Releases offers: built, in an alpha or beta, or available. */
export function featureStatus(release: Release): Feature["status"] {
  if (!release) return BUILT;
  return { text: release.prerelease ? `In the ${channel(release.tag)}` : "Available", tone: "built" };
}

export const FEATURES: Feature[] = [
  {
    id: "launch",
    index: "01",
    label: "Launch",
    status: BUILT,
    title: "Launch any workflow without opening GitHub.",
    body: "Stop hunting through the Actions tab and retyping inputs. Pick a branch, fill in typed inputs, or start a saved launch in one click.",
    points: [
      "Typed inputs, checked before anything is sent",
      "Launches shared in .runnir/launches or kept on your Mac",
      "Manual jobs start right from the pipeline",
    ],
  },
  {
    id: "run-locally",
    index: "02",
    label: "Run locally",
    status: BUILT,
    title: "Catch the typo before the pipeline does.",
    body: "Every “fix ci” commit costs a push, a queue and a failed run. Check the workflow offline and run its jobs on your Mac first. Runnir counts the Actions minutes each local run saved.",
    points: [
      "Offline actionlint diagnostics with file and line",
      "Jobs run with act on OrbStack, Docker Desktop or Colima",
      "Secrets and variables from your Keychain, per environment",
    ],
  },
  {
    id: "pipelines",
    index: "03",
    label: "Pipelines",
    status: BUILT,
    title: "Every pipeline. One window.",
    body: "See which workflows a pull request will start, what runs after them and what waits for you. When a run fails, Runnir shows the step and opens its log.",
    points: [
      "Triggers, chains and manual stages in one scenario",
      "The failed step and its log one click away",
      "Cancel and re-run failed jobs, with a confirmation",
    ],
  },
  {
    id: "menu-bar",
    index: "04",
    label: "Menu bar",
    status: BUILT,
    title: "Your CI, one click away.",
    body: "Your pull requests with their checks, and the failed and running runs of your workspaces and starred repositories, wait in the menu bar. Notifications come from your Mac, not from a server.",
    points: [
      "Pull requests with their GitHub Actions checks",
      "Failed and running runs across your workspaces and stars",
      "⌥⌘R opens the list from any app",
    ],
  },
];

export const TRUST = [
  { icon: "shield", title: "Keychain only", body: "Tokens never touch files or logs." },
  { icon: "eyeOff", title: "Anonymous counts only", body: "No id, off in Settings › Privacy. Usage data only if you agree." },
  { icon: "code", title: "Open source, Apache 2.0", body: "Native SwiftUI app with a portable Go Core." },
] as const;

/** Installs the cask from the tap `dil-eight/homebrew-tap`; it follows the latest GitHub release. */
export const BREW_COMMAND = "brew install --cask dil-eight/tap/runnir";

const BASE_FAQ = [
  {
    q: "What is Runnir?",
    a: "Runnir is an open-source native macOS app for GitHub Actions. It launches workflows with typed inputs, checks and runs them locally with act, shows what a pull request will start and where a run failed, and keeps your pull requests and runs in the menu bar.",
  },
  {
    q: "Who develops Runnir?",
    a: "Runnir is developed and promoted by DIL EIGHT LLC, a Florida limited liability company. The source code is open under the Apache License 2.0 and welcomes outside contributions on GitHub.",
  },
  {
    q: "Can I download Runnir today?",
    a: "Not yet. The first release is in development and no signed and notarized build has been published. The source code is public on GitHub, and this page switches the Download button to a real link as soon as a release is published.",
  },
  {
    q: "Can I install Runnir with Homebrew?",
    a: `Once a release is published, yes: ${BREW_COMMAND}. The cask comes from Runnir's own tap, dil-eight/homebrew-tap, and downloads the same signed and notarized disk image as GitHub Releases. Update it with brew upgrade --cask runnir, remove it with brew uninstall --cask runnir.`,
  },
  {
    q: "Which Macs does Runnir support?",
    a: "Runnir targets macOS 15 or newer. It is a native SwiftUI and AppKit app with a portable Go Core, not an Electron app.",
  },
  {
    q: "Is Runnir free and open source?",
    a: "Yes. Runnir is free and licensed under the Apache License 2.0. The code lives at github.com/dil-eight/runnir.",
  },
  {
    q: "Does Runnir collect analytics?",
    a: "Only anonymous counts without any id: that Runnir was installed, and how many GitHub Actions minutes local runs and cancelled runs saved. You can turn them off in Settings › Privacy. Counts of the screens and actions you use, with a random id, are sent only if you agree. Never your code, repository or workflow names, logs or tokens. This website uses cookieless analytics unless you allow more, and respects Do Not Track.",
  },
  {
    q: "Where does Runnir store my GitHub token?",
    a: "Only in the macOS Keychain. Tokens are never written to files or logs.",
  },
  {
    q: "What works today and what is planned?",
    a: "Built for the first release: running workflows with typed inputs and saved launches, offline actionlint validation, local runs with act, runs with their jobs and logs, cancel and re-run, the Overview of what a pull request starts, the menu bar with pull requests and runs across repositories, notifications, GitHub Enterprise servers, and the `runnir` command line on a Mac, with or without the app. Still to come: automatic updates, a Homebrew formula for the command line and local runs checked with the full GitHub runner images.",
  },
  {
    q: "Do I need Docker to use Runnir?",
    a: "Only for local runs. Runnir bundles act and uses your own container engine: OrbStack, Docker Desktop or Colima. Browsing workflows, running them on GitHub and reading logs do not need it.",
  },
];

/** "alpha", "beta" or "pre-release", from a pre-release's tag such as v0.1.0-alpha.1. */
export function channel(tag: string) {
  return /-alpha/i.test(tag) ? "alpha" : /-beta/i.test(tag) ? "beta" : "pre-release";
}

const article = (word: string) => (/^[aeiou]/.test(word) ? "an" : "a");

/** The line under the Download section's buttons, and the download line of the Markdown pages. */
export function downloadNote(release: Release) {
  if (!release) return "Signed and notarized builds are not available yet.";
  const signed = "for macOS 15 or newer, signed with Developer ID and notarized by Apple.";
  return release.prerelease
    ? `Pre-release ${release.tag} ${signed} Early builds can have rough edges.`
    : `Runnir ${release.tag} ${signed}`;
}

function downloadAnswer(release: Release) {
  if (!release)
    return "Not yet. The first release is in development and no signed and notarized build has been published. The source code is public on GitHub, and this page switches the Download button to a real link as soon as a release is published.";
  const signed = `for macOS 15 or newer, signed with Developer ID and notarized by Apple. Download it above or from GitHub Releases, or install it with Homebrew: ${BREW_COMMAND}`;
  if (release.prerelease) {
    const c = channel(release.tag);
    return `Yes, as ${article(c)} ${c}: Runnir ${release.tag} is an early build ${signed}, and report problems on GitHub.`;
  }
  return `Yes. Runnir ${release.tag} is available ${signed}.`;
}

/** "a, b and c": the entries of a status list as a phrase. */
function phrase(items: string[]) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** Used until a release carries its own `docs/product/landing-status.json`. */
const BUILT_STATUS = {
  works: [
    "running workflows with typed inputs and saved launches",
    "offline actionlint validation",
    "local runs with act",
    "runs with their jobs and logs",
    "cancel and re-run",
    "the Overview of what a pull request starts",
    "the menu bar with pull requests and runs across repositories",
    "notifications",
    "GitHub Enterprise servers",
    "the runnir command line on a Mac, with or without the app",
  ],
  planned: ["automatic updates", "a Homebrew formula for the command line", "local runs checked with the full GitHub runner images"],
};

function statusAnswer(release: Release) {
  const status = release?.status ?? BUILT_STATUS;
  const built = `${phrase(status.works)}.`;
  const planned = phrase(status.planned);
  if (!release)
    return `Built for the first release: ${built} Still to come: the first signed build from a release tag${planned ? `, ${planned}` : ""}.`;
  const lead = release.prerelease ? `In ${release.tag}` : "Available today";
  return planned ? `${lead}: ${built} Still to come: ${planned}.` : `${lead}: ${built}`;
}

/** The FAQ, with the answers that depend on what GitHub Releases offers. */
export function faq(release: Release) {
  return BASE_FAQ.map((f) =>
    f.q === "Can I download Runnir today?"
      ? { q: f.q, a: downloadAnswer(release) }
      : f.q === "What works today and what is planned?"
        ? { q: f.q, a: statusAnswer(release) }
        : f,
  );
}
