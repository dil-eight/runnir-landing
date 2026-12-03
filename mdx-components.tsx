import { useMDXComponents as getDocsComponents } from "nextra-theme-docs";

const docsComponents = getDocsComponents();

export function useMDXComponents(components?: Record<string, unknown>) {
  return { ...docsComponents, ...components };
}
