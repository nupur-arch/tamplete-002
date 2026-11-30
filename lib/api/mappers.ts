import { ARTICLE_PATH } from "@/lib/api/constants";
import { sections } from "@/content/site.config";
import { SITE_URL } from "@/lib/seo";
import type {
  Article,
  Category,
  FaqItem,
  RelatedArticle,
  YoutubeVideo,
} from "@/lib/types";

export type CmsArticleListItem = {
  _id: string;
  slug: string;
  title: string;
  category?: string[];
  description?: string;
  summary?: string;
  scheduledTime?: string;
  createdAt?: string;
  updatedAt?: string;
  seo?: { meta_description?: string };
  seoScore?: number;
  imageUrls?: string[];
  authorNames?: string[];
  countryName?: string[];
};

export type CmsArticleDetail = CmsArticleListItem & {
  content?: string;
  views?: number;
  videoUrls?: string[];
  faq?: { question?: string; answer?: string; _id?: string }[];
  internalLinks?: {
    articleId?: string;
    url?: string;
    title?: string;
    anchorText?: string;
  }[];
};

export type ParsedBannerSlide = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image: string;
  categoryName: string;
  href: string;
};

const CATEGORIES = sections.map((s) => s.name) as Category[];

function resolveCategory(names?: string[]): Category {
  const name = names?.[0];
  if (name && (CATEGORIES as string[]).includes(name)) return name as Category;
  return "Cultura";
}

function topicFor(category: Category): string {
  const section = sections.find((s) => s.name === category);
  return section?.topics[0] ?? "geral";
}

function pickImage(urls?: string[]): string | undefined {
  const url = urls?.[0];
  if (url?.startsWith("https://") || url?.startsWith("http://")) return url;
  return undefined;
}

function publishedAt(raw: CmsArticleListItem): string {
  const value = raw.scheduledTime ?? raw.createdAt ?? raw.updatedAt;
  if (value && Number.isFinite(Date.parse(value))) return value;
  return new Date().toISOString();
}

function readingLabel(text: string): string {
  const mins = Math.max(2, Math.round(text.split(/\s+/).length / 180) || 3);
  return `${mins} min de leitura`;
}

export function articleHref(slug: string): string {
  return `${ARTICLE_PATH}/${slug}`;
}

export function mapCmsArticle(
  raw: CmsArticleListItem,
  opts?: { image?: string },
): Article {
  if (!raw.slug || !raw.title) throw new Error("Invalid article from CMS");
  const category = resolveCategory(raw.category);
  const dek =
    raw.summary?.trim() ||
    raw.description?.trim() ||
    raw.seo?.meta_description?.trim() ||
    "";
  const score = raw.seoScore;
  return {
    id: String(raw._id),
    slug: raw.slug,
    title: raw.title,
    dek,
    category,
    topic: topicFor(category),
    image: opts?.image ?? pickImage(raw.imageUrls),
    time: readingLabel(dek),
    author: raw.authorNames?.[0] ?? "Redação Terra Livre",
    published: publishedAt(raw),
    body: "",
    trending:
      typeof score === "number" && Number.isFinite(score)
        ? Math.min(100, Math.max(0, Math.round(score)))
        : undefined,
  };
}

function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return u.pathname.slice(1) || null;
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const embed = u.pathname.match(/\/embed\/([^/]+)/);
    return embed?.[1] ?? null;
  } catch {
    return null;
  }
}

export function mapCmsVideos(urls?: string[]): YoutubeVideo[] {
  if (!urls?.length) return [];
  const seen = new Set<string>();
  const out: YoutubeVideo[] = [];
  for (const url of urls) {
    const id = youtubeId(url);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      url: `https://www.youtube.com/watch?v=${id}`,
      title: "Vídeo relacionado",
    });
    if (out.length >= 6) break;
  }
  return out;
}

export function mapCmsRelated(
  links?: CmsArticleDetail["internalLinks"],
): RelatedArticle[] {
  if (!links?.length) return [];
  return links
    .map((link, i) => {
      const rawUrl = link.url ?? "";
      const slug =
        rawUrl.match(/\/artigo\/([^"?#/]+)/i)?.[1] ??
        rawUrl.match(/\/artigos\/([^"?#/]+)/i)?.[1];
      if (!slug) return null;
      return {
        id: String(link.articleId ?? i),
        slug,
        title: link.title || link.anchorText || slug,
        href: articleHref(slug),
      } satisfies RelatedArticle;
    })
    .filter((x): x is RelatedArticle => Boolean(x));
}

export function mapCmsFaq(
  items?: CmsArticleDetail["faq"],
): FaqItem[] {
  if (!items?.length) return [];
  return items
    .map((item, i) => {
      const question = item.question?.trim();
      const answer = item.answer?.trim();
      if (!question || !answer) return null;
      return {
        id: String(item._id ?? i),
        question,
        answer,
      } satisfies FaqItem;
    })
    .filter((x): x is FaqItem => Boolean(x));
}

/** Rewrite legacy /artigos links and wrong-cased domains in markdown/HTML body. */
export function normalizeArticleBody(content: string): string {
  return content
    .replace(/https?:\/\/TerraLivre\.com/gi, SITE_URL)
    .replace(/\/artigos\//gi, "/artigo/");
}

export function mapCmsDetailArticle(raw: CmsArticleDetail): Article {
  const base = mapCmsArticle(raw);
  const body = normalizeArticleBody(raw.content ?? base.dek);
  return {
    ...base,
    body,
    image: pickImage(raw.imageUrls) || base.image,
    time: readingLabel(body),
    videos: mapCmsVideos(raw.videoUrls),
    related: mapCmsRelated(raw.internalLinks),
    faq: mapCmsFaq(raw.faq),
  };
}

export function parseBannerHtml(
  html: string,
  id: string,
): ParsedBannerSlide | null {
  const href = html.match(/href="([^"]+)"/i)?.[1];
  if (!href) return null;
  const slug =
    href.match(/\/artigo\/([^"?#/]+)/i)?.[1] ??
    href.match(/\/artigos\/([^"?#/]+)/i)?.[1];
  if (!slug) return null;
  const image = html.match(/\bsrc="([^"]+)"/i)?.[1] ?? "";
  const title =
    html.match(/class="banner-title"[^>]*>([^<]+)/i)?.[1]?.trim() ?? slug;
  const summary =
    html.match(/class="banner-excerpt"[^>]*>([^<]+)/i)?.[1]?.trim() ?? "";
  const categoryName =
    html.match(/class="banner-category"[^>]*>([^<]+)/i)?.[1]?.trim() ?? "";
  return {
    id,
    slug,
    title,
    summary: summary.replace(/&#039;/g, "'").replace(/&quot;/g, '"'),
    image,
    categoryName,
    href: articleHref(slug),
  };
}

export function slideToArticle(slide: ParsedBannerSlide): Article {
  const category = resolveCategory(
    slide.categoryName ? [slide.categoryName] : undefined,
  );
  return {
    id: slide.id,
    slug: slide.slug,
    title: slide.title,
    dek: slide.summary,
    category,
    topic: topicFor(category),
    image: slide.image || undefined,
    time: "3 min de leitura",
    author: "Redação Terra Livre",
    published: new Date().toISOString(),
    body: "",
  };
}
