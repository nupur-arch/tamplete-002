import { CmsHttpError, cmsFetch } from "@/lib/api/client";
import {
  SECTION_ENDPOINT,
  TARGET_WEBSITE,
  isMockMode,
} from "@/lib/api/config";
import {
  mapCmsArticle,
  mapCmsDetailArticle,
  parseBannerHtml,
  slideToArticle,
  type CmsArticleDetail,
  type CmsArticleListItem,
  type ParsedBannerSlide,
} from "@/lib/api/mappers";
import { articles as fallbackArticles } from "@/lib/data";
import type { Article } from "@/lib/types";

type ArticlesListResponse = {
  data: CmsArticleListItem[];
  meta?: { total?: number; totalPages?: number; currentPage?: number };
};

type BannersResponse = {
  banner?: { _id: string; htmlContent?: string };
  banners?: { _id: string; htmlContent?: string }[];
};

export type SentimentSummary = {
  range?: { start?: string; end?: string };
  totals?: {
    events?: number;
    positive?: number;
    neutral?: number;
    negative?: number;
    avgScore?: number;
  };
  recentEvents?: { label?: string; score?: number; contentType?: string }[];
};

export type SentimentComment = {
  id: string;
  text: string;
  label?: "positive" | "neutral" | "negative";
  createdAt?: string;
};

export type SentimentView = {
  total: number;
  counts: { positive: number; neutral: number; negative: number };
  likes: number;
  comments: SentimentComment[];
};

type SentimentEventRow = {
  _id?: string;
  sourceType?: string;
  sourceId?: string;
  text?: string;
  createdAt?: string;
  updatedAt?: string;
  metadata?: { slug?: string; reaction?: string };
  analysis?: { overallLabel?: string };
};

type SentimentEventsResponse = {
  events?: SentimentEventRow[];
  data?: SentimentEventRow[];
  totalPages?: number;
  meta?: { totalPages?: number };
};

const emptySentiment = (): SentimentView => ({
  total: 0,
  counts: { positive: 0, neutral: 0, negative: 0 },
  likes: 0,
  comments: [],
});

async function fetchAllList(
  endpoint: string,
  search?: string,
): Promise<CmsArticleListItem[]> {
  const limit = 50;
  let page = 1;
  const items: CmsArticleListItem[] = [];
  let pages = 1;
  while (page <= pages && page <= 10) {
    const res = await cmsFetch<ArticlesListResponse>("api/ai-articles", {
      params: {
        targetWebsite: TARGET_WEBSITE,
        endpoint,
        limit,
        page,
        sort: "createdAt",
        order: "desc",
        ...(search ? { search } : {}),
      },
    });
    items.push(...(res.data ?? []));
    pages = res.meta?.totalPages ?? 1;
    page += 1;
  }
  return items;
}

export async function getPublicBannerSlides(): Promise<ParsedBannerSlide[]> {
  if (isMockMode()) return [];
  try {
    const res = await cmsFetch<BannersResponse>(
      `api/banners/public/${TARGET_WEBSITE}`,
    );
    const raw = res.banners ?? (res.banner ? [res.banner] : []);
    return raw
      .map((b) => parseBannerHtml(b.htmlContent ?? "", String(b._id)))
      .filter((b): b is ParsedBannerSlide => Boolean(b))
      .slice(0, 20);
  } catch {
    return [];
  }
}

function applyBannerContext(
  articles: Article[],
  slides: ParsedBannerSlide[],
): Article[] {
  const bySlug = new Map(slides.map((s) => [s.slug, s]));
  return articles.map((a) => {
    const slide = bySlug.get(a.slug);
    if (!slide) return a;
    return {
      ...a,
      image: slide.image || a.image,
      dek: slide.summary || a.dek,
      title: slide.title || a.title,
    };
  });
}

/** List endpoints often omit imageUrls — hydrate from slug detail. */
async function hydrateMissingImages(
  articles: Article[],
  limit = 12,
): Promise<Article[]> {
  const missing = articles.filter((a) => !a.image).slice(0, limit);
  if (!missing.length) return articles;
  const fetched = await Promise.all(
    missing.map(async (a) => {
      try {
        const raw = await cmsFetch<CmsArticleDetail>(
          `api/ai-articles/slug/${a.slug}`,
          { params: { targetWebsite: TARGET_WEBSITE } },
        );
        const image = raw.imageUrls?.[0];
        return image?.startsWith("http") ? { slug: a.slug, image } : null;
      } catch {
        return null;
      }
    }),
  );
  const bySlug = new Map(
    fetched.filter(Boolean).map((x) => [x!.slug, x!.image] as const),
  );
  if (!bySlug.size) return articles;
  return articles.map((a) =>
    a.image ? a : { ...a, image: bySlug.get(a.slug) || a.image },
  );
}

/** Merge banner slides ahead of list so hero has imagery + latest 20. */
export function mergeHeroArticles(
  articles: Article[],
  slides: ParsedBannerSlide[],
): Article[] {
  const bySlug = new Map<string, Article>();
  for (const slide of slides) {
    bySlug.set(slide.slug, slideToArticle(slide));
  }
  for (const a of articles) {
    const existing = bySlug.get(a.slug);
    bySlug.set(a.slug, existing ? { ...a, image: existing.image || a.image, dek: a.dek || existing.dek } : a);
  }
  const merged = [...bySlug.values()];
  return merged.slice(0, 20);
}

export async function getArticles(options?: {
  endpoint?: string;
  search?: string;
  withBannerHero?: boolean;
  hydrateImages?: boolean;
}): Promise<Article[]> {
  if (isMockMode()) return fallbackArticles;

  try {
    const endpoint = options?.endpoint ?? "HomePage";
    const list = await fetchAllList(endpoint, options?.search);
    let articles = list.map((item) => mapCmsArticle(item));

    const useBanner = options?.withBannerHero ?? endpoint === "HomePage";
    if (useBanner) {
      const slides = await getPublicBannerSlides();
      articles = applyBannerContext(articles, slides);
    }

    if (options?.hydrateImages ?? true) {
      articles = await hydrateMissingImages(articles, 12);
    }

    return articles;
  } catch {
    return [];
  }
}

export async function getHomeFeed(): Promise<{
  articles: Article[];
  hero: Article[];
  slides: ParsedBannerSlide[];
}> {
  if (isMockMode()) {
    return {
      articles: fallbackArticles,
      hero: fallbackArticles.slice(0, 20),
      slides: [],
    };
  }
  try {
    const [list, slides] = await Promise.all([
      fetchAllList("HomePage"),
      getPublicBannerSlides(),
    ]);
    let articles = list.map((item) => mapCmsArticle(item));
    articles = applyBannerContext(articles, slides);
    articles = await hydrateMissingImages(articles, 20);
    const hero = mergeHeroArticles(articles, slides);
    return {
      articles,
      hero: hero.filter((a) => a.image || articles.some((x) => x.slug === a.slug)),
      slides,
    };
  } catch {
    return { articles: [], hero: [], slides: [] };
  }
}

export class ArticleNotFoundError extends Error {
  constructor(slug: string) {
    super(`Article not found: ${slug}`);
    this.name = "ArticleNotFoundError";
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (isMockMode()) {
    return fallbackArticles.find((a) => a.slug === slug) ?? null;
  }
  try {
    const raw = await cmsFetch<CmsArticleDetail>(`api/ai-articles/slug/${slug}`, {
      params: { targetWebsite: TARGET_WEBSITE },
    });
    return mapCmsDetailArticle(raw);
  } catch (error) {
    if (error instanceof CmsHttpError && error.status === 404) {
      throw new ArticleNotFoundError(slug);
    }
    throw error;
  }
}

export async function getSectionArticles(slug: string): Promise<Article[]> {
  const endpoint = SECTION_ENDPOINT[slug];
  if (!endpoint) return [];
  return getArticles({ endpoint, withBannerHero: true, hydrateImages: true });
}

export async function searchArticles(
  query: string,
  limit = 8,
): Promise<Article[]> {
  const term = query.trim();
  if (!term) return [];
  if (isMockMode()) {
    const q = term.toLowerCase();
    return fallbackArticles
      .filter((a) =>
        `${a.title} ${a.dek} ${a.category} ${a.topic}`.toLowerCase().includes(q),
      )
      .slice(0, limit);
  }
  try {
    const [list, slides] = await Promise.all([
      fetchAllList("HomePage", term),
      getPublicBannerSlides(),
    ]);
    let articles = list.slice(0, limit).map((item) => mapCmsArticle(item));
    articles = applyBannerContext(articles, slides);
    articles = await hydrateMissingImages(articles, limit);
    return articles;
  } catch {
    return [];
  }
}

export async function getSentimentSummary(): Promise<SentimentSummary | null> {
  if (isMockMode()) return null;
  try {
    return await cmsFetch<SentimentSummary>("api/sentiment/summary", {
      params: {
        websites: TARGET_WEBSITE,
        contentTypes: "comment,reaction,like",
      },
    });
  } catch {
    return null;
  }
}

export async function getSentimentEvents(limit = 20) {
  if (isMockMode()) return null;
  try {
    return await cmsFetch<{ data?: unknown[] }>("api/sentiment/events", {
      params: { website: TARGET_WEBSITE, limit, page: 1 },
    });
  } catch {
    return null;
  }
}

/** Postman Events: GET /api/sentiment/events?website=&limit=&page= — filtered to one article slug. */
export async function getArticleSentiment(
  slug: string,
): Promise<SentimentView> {
  if (isMockMode() || !slug.trim()) return emptySentiment();
  try {
    const rows: SentimentEventRow[] = [];
    let page = 1;
    let totalPages = 1;
    while (page <= totalPages && page <= 5) {
      const payload = await cmsFetch<SentimentEventsResponse>(
        "api/sentiment/events",
        {
          params: {
            website: TARGET_WEBSITE,
            status: "completed",
            limit: 100,
            page,
          },
          revalidate: 60,
        },
      );
      const data = Array.isArray(payload.events)
        ? payload.events
        : Array.isArray(payload.data)
          ? payload.data
          : [];
      if (data.length === 0) break;
      rows.push(...data);
      totalPages = Math.max(
        1,
        Number(payload.totalPages ?? payload.meta?.totalPages ?? 1),
      );
      page += 1;
    }

    const mine = rows.filter((row) => {
      const metadataSlug = row.metadata?.slug?.trim() ?? "";
      const sourceId = row.sourceId?.trim() ?? "";
      return metadataSlug === slug || sourceId.startsWith(`${slug}:`);
    });

    const counts = mine.reduce(
      (acc, row) => {
        const label = (row.analysis?.overallLabel ?? "").toLowerCase();
        if (label === "positive") acc.positive += 1;
        else if (label === "neutral") acc.neutral += 1;
        else if (label === "negative") acc.negative += 1;
        return acc;
      },
      { positive: 0, neutral: 0, negative: 0 },
    );

    const likes = mine.filter((row) => row.sourceType === "like").length;
    const comments = mine
      .filter(
        (row) =>
          row.sourceType === "comment" &&
          row.metadata?.slug === slug &&
          Boolean(row.text?.trim()),
      )
      .map((row) => {
        const raw = (row.analysis?.overallLabel ?? "").toLowerCase();
        const label: SentimentComment["label"] =
          raw === "positive" || raw === "neutral" || raw === "negative"
            ? raw
            : undefined;
        return {
          id: row._id || row.sourceId || `${slug}-${row.createdAt ?? ""}`,
          text: row.text!.trim(),
          label,
          createdAt: row.createdAt || row.updatedAt,
        };
      })
      .sort((left, right) =>
        (right.createdAt || "").localeCompare(left.createdAt || ""),
      );

    return { total: mine.length, counts, likes, comments };
  } catch {
    return emptySentiment();
  }
}
