import {ARTICLE_PATH} from "@/lib/api/constants";
import {siteConfig} from "@/content/site.config";
import {getArticles} from "@/services/news";
import {SITE_URL} from "@/lib/seo";

const SITE = SITE_URL;
const TWO_DAYS_MS = 2 * 24 * 60 * 60 * 1000;

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const articles = await getArticles({withBannerHero: false});
  const cutoff = Date.now() - TWO_DAYS_MS;
  const recent = articles.filter((a) => {
    const t = Date.parse(a.published);
    return Number.isFinite(t) && t >= cutoff;
  });

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${recent
  .map((a) => {
    const published = new Date(a.published).toISOString();
    return `  <url>
    <loc>${SITE}${ARTICLE_PATH}/${xmlEscape(a.slug)}</loc>
    <news:news>
      <news:publication>
        <news:name>${xmlEscape(siteConfig.name)}</news:name>
        <news:language>pt</news:language>
      </news:publication>
      <news:publication_date>${published}</news:publication_date>
      <news:title>${xmlEscape(a.title)}</news:title>
    </news:news>
  </url>`;
  })
  .join("\n")}
</urlset>`;

  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
    },
  });
}
