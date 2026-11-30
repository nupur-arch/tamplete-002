import {siteConfig} from "@/content/site.config";
import {ARTICLE_PATH} from "@/lib/api/constants";

/** Swap via NEXT_PUBLIC_SITE_URL when the real domain / Postman collection arrives. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://terralivre.com";
export const SITE_NAME = siteConfig.name;
export const SITE_LANG = "pt-BR";
export const SITE_EMAIL =
  process.env.NEXT_PUBLIC_SITE_EMAIL ?? "contato@terralivre.com";

export function absoluteUrl(path = "/") {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}/icon`,
    },
    email: SITE_EMAIL,
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: SITE_LANG,
    publisher: {"@id": `${SITE_URL}/#organization`},
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/busca?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(
  items: {name: string; path: string}[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  slug: string;
  image?: string;
  author: string;
  published: string;
  modified?: string;
}) {
  const url = absoluteUrl(`${ARTICLE_PATH}/${input.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: input.title,
    description: input.description,
    image: input.image ? [input.image] : undefined,
    datePublished: input.published,
    dateModified: input.modified || input.published,
    inLanguage: SITE_LANG,
    mainEntityOfPage: {"@type": "WebPage", "@id": url},
    author: {"@type": "Person", name: input.author},
    publisher: {"@id": `${SITE_URL}/#organization`},
  };
}
