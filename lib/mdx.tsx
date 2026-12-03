import fs from "node:fs";
import path from "node:path";
import type { ComponentProps, ReactNode } from "react";
import { compileMdx } from "nextra/compile";
import { evaluate } from "nextra/evaluate";

export type Frontmatter = Record<string, string | boolean>;

/** `---` block of `key: value` lines (strings, `true`, `false`), then the MDX body. */
export function splitFrontmatter(raw: string, file = "file"): { data: Frontmatter; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${file}: missing frontmatter`);
  const data: Frontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`${file}: cannot read frontmatter line "${line}"`);
    let v = kv[2].trim();
    if (/^(".*"|'.*')$/.test(v)) v = v.slice(1, -1);
    data[kv[1]] = v === "true" ? true : v === "false" ? false : v;
  }
  return { data, body: m[2] };
}

export function readEntries(dir: string): { slug: string; data: Frontmatter; body: string }[] {
  const root = path.join(process.cwd(), dir);
  return fs
    .readdirSync(root)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => ({ slug: f.replace(/\.mdx$/, ""), ...splitFrontmatter(fs.readFileSync(path.join(root, f), "utf8"), `${dir}/${f}`) }));
}

export function str(data: Frontmatter, key: string, file: string): string {
  const v = data[key];
  if (typeof v !== "string" || !v) throw new Error(`${file}: frontmatter "${key}" is required`);
  return v;
}

function A({ href = "", children, ...rest }: ComponentProps<"a">) {
  const external = /^https?:/.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})} className="text-accent hover:underline" {...rest}>
      {children}
    </a>
  );
}

/** Styles for MDX outside the docs theme: the same type as the legal pages. */
export const proseComponents = {
  a: A,
  p: (p: ComponentProps<"p">) => <p {...p} />,
  h2: (p: ComponentProps<"h2">) => <h2 className="mt-8 text-lg font-semibold tracking-tight text-fg" {...p} />,
  h3: (p: ComponentProps<"h3">) => <h3 className="mt-6 text-base font-semibold text-fg" {...p} />,
  ul: (p: ComponentProps<"ul">) => <ul className="list-disc space-y-1.5 pl-5 marker:text-fg-2/60" {...p} />,
  ol: (p: ComponentProps<"ol">) => <ol className="list-decimal space-y-1.5 pl-5 marker:text-fg-2/60" {...p} />,
  strong: (p: ComponentProps<"strong">) => <strong className="font-semibold text-fg" {...p} />,
  code: (p: ComponentProps<"code">) => <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[0.9em] text-fg" {...p} />,
  blockquote: (p: ComponentProps<"blockquote">) => <blockquote className="border-l-2 border-line pl-4 italic" {...p} />,
  hr: () => <hr className="my-8 border-line" />,
};

export async function Mdx({ source, file }: { source: string; file: string }): Promise<ReactNode> {
  const js = await compileMdx(source, { filePath: file });
  const Content = evaluate(js, proseComponents as never).default as () => ReactNode;
  return <Content />;
}
