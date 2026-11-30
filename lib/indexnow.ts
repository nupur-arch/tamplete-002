import "server-only";
import {SITE_URL} from "@/lib/seo";

/**
 * IndexNow — notify Bing/Yandex/etc. when URLs are published or updated.
 * Call from CMS webhook (`POST /api/indexnow`) or a post-deploy hook.
 */
export function getIndexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim();
  return key && key.length >= 8 ? key : null;
}

export function getIndexNowKeyLocation(key: string): string {
  return `${SITE_URL}/${key}.txt`;
}

export async function submitIndexNow(urls: string | string[]): Promise<{
  ok: boolean;
  status?: number;
  skipped?: boolean;
  reason?: string;
}> {
  const key = getIndexNowKey();
  if (!key) {
    return {ok: false, skipped: true, reason: "INDEXNOW_KEY not configured"};
  }

  const list = (Array.isArray(urls) ? urls : [urls])
    .map((u) =>
      u.startsWith("http") ? u : `${SITE_URL}${u.startsWith("/") ? u : `/${u}`}`,
    )
    .filter(Boolean);
  const unique = [...new Set(list)];
  if (!unique.length) {
    return {ok: false, skipped: true, reason: "no urls"};
  }

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {"Content-Type": "application/json; charset=utf-8"},
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key,
        keyLocation: getIndexNowKeyLocation(key),
        urlList: unique.slice(0, 10000),
      }),
      cache: "no-store",
    });
    return {ok: res.ok || res.status === 202, status: res.status};
  } catch (error) {
    return {
      ok: false,
      reason: error instanceof Error ? error.message : "indexnow network error",
    };
  }
}
