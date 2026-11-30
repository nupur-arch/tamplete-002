import type {MetadataRoute} from "next";
import {ARTICLE_PATH} from "@/lib/api/constants";
import {sections} from "@/content/site.config";
import {getArticles} from "@/services/news";
import {SITE_URL} from "@/lib/seo";

const base = SITE_URL;

/** Next.js does not XML-escape image URLs; bare `&` in query strings breaks the sitemap. */
function xmlSafeUrl(url: string) {
  return url.replace(/&/g, "&amp;");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getArticles({withBannerHero: false});

  const staticRoutes: MetadataRoute.Sitemap = [
    {url: base, lastModified: new Date(), changeFrequency: "hourly", priority: 1},
    {url: `${base}/esportes`, lastModified: new Date(), changeFrequency: "hourly", priority: 0.9},
    {url: `${base}/sobre`, changeFrequency: "monthly", priority: 0.5},
    {url: `${base}/privacidade`, changeFrequency: "yearly", priority: 0.3},
    ...sections.map((s) => ({
      url: `${base}/secoes/${s.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    })),
  ];

  const articleRoutes: MetadataRoute.Sitemap = articles.map((a) => ({
    url: `${base}${ARTICLE_PATH}/${a.slug}`,
    lastModified: new Date(a.published),
    changeFrequency: "weekly",
    priority: 0.7,
    ...(a.image ? {images: [xmlSafeUrl(a.image)]} : {}),
  }));

  return [...staticRoutes, ...articleRoutes];
}
