import { generateStaticParamsFor, importPage } from "nextra/pages";
import { useMDXComponents as getMDXComponents } from "../../../mdx-components";
import { social } from "@/lib/seo";

export const generateStaticParams = generateStaticParamsFor("mdxPath");

type Props = { params: Promise<{ mdxPath?: string[] }> };

export async function generateMetadata(props: Props) {
  const { mdxPath } = await props.params;
  const { metadata } = await importPage(mdxPath);
  const path = `/docs${mdxPath?.length ? `/${mdxPath.join("/")}` : ""}`;
  const title = String(metadata.title ?? "Documentation");
  const description = String(metadata.description ?? "");
  return { title, description, alternates: { canonical: path }, ...social(`${title} · Runnir`, description, path) };
}

const Wrapper = getMDXComponents().wrapper;

export default async function Page(props: Props) {
  const params = await props.params;
  const { default: MDXContent, toc, metadata, sourceCode } = await importPage(params.mdxPath);
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
}
