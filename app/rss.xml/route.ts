import {ARTICLE_PATH} from "@/lib/api/constants";
import {SITE_NAME, SITE_URL} from "@/lib/seo";
import {getArticles} from "@/services/news";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const articles = (await getArticles({withBannerHero: false})).slice(0, 30);
  const items = articles
    .map((a) => {
      const link = `${SITE_URL}${ARTICLE_PATH}/${a.slug}`;
      return `<item>
<title>${escapeXml(a.title)}</title>
<link>${link}</link>
<guid>${link}</guid>
<pubDate>${new Date(a.published).toUTCString()}</pubDate>
<description>${escapeXml(a.dek)}</description>
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title>${escapeXml(SITE_NAME)}</title>
<link>${SITE_URL}</link>
<description>Guias e notícias de esporte — ${escapeXml(SITE_NAME)}</description>
<language>pt-BR</language>
${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
    },
  });
}
