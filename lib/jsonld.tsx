import { SITE_URL } from "./content";

/** A JSON-LD block. `<` is escaped so a title can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const ORG = { "@id": `${SITE_URL}/#org` };

/** A documentation page: what it is part of, where it sits in the site and who publishes it. */
export function docsLd(title: string, description: string, path: string) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: title,
        description,
        url,
        inLanguage: "en",
        about: { "@id": `${SITE_URL}/#app` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: ORG,
        author: ORG,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Runnir", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Documentation", item: `${SITE_URL}/docs` },
          ...(path === "/docs" ? [] : [{ "@type": "ListItem", position: 3, name: title, item: url }]),
        ],
      },
    ],
  };
}

export function postLd(title: string, description: string, slug: string, date: string) {
  const url = `${SITE_URL}/blog/${slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#post`,
    headline: title,
    description,
    url,
    datePublished: date,
    inLanguage: "en",
    image: `${SITE_URL}/og.jpg`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: ORG,
    author: ORG,
  };
}
