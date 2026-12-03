import fs from "node:fs";
import path from "node:path";
import data from "./press.json";

export const PRESS = data as {
  oneLine: string;
  paragraph: string;
  facts: { label: string; value: string }[];
  contact: string;
  /** Real screenshots of the app in public/press/screenshots, with what each one shows. */
  screenshots: { file: string; caption: string }[];
};

export const KIT_URL = "/press/runnir-press-kit.zip";

export const LOGOS = ["horizontal", "mark", "wordmark"].map((kind) => ({
  kind,
  title: { horizontal: "Mark with wordmark", mark: "Mark", wordmark: "Wordmark" }[kind]!,
  variants: (["light", "dark"] as const).map((bg) => {
    const base = `runnir-${kind}-on-${bg}`;
    const svg = fs.existsSync(path.join(process.cwd(), "public/press/logos", `${base}.svg`));
    return { bg, png: `/press/logos/${base}.png`, svg: svg ? `/press/logos/${base}.svg` : null };
  }),
}));
