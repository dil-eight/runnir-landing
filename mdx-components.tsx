import { Callout } from "nextra/components";
import { useMDXComponents as getDocsComponents } from "nextra-theme-docs";
import { CheckedAgainst } from "@/components/docs/CheckedAgainst";

const docsComponents = getDocsComponents();

export function useMDXComponents(components?: Record<string, unknown>) {
  return { ...docsComponents, CheckedAgainst, Callout, ...components };
}
