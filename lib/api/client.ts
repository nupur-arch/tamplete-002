import "server-only";
import { apiBaseUrl } from "@/lib/api/config";

type FetchOpts = {
  params?: Record<string, string | number | undefined>;
  method?: string;
  body?: unknown;
  cache?: RequestCache;
  revalidate?: number;
};

export class CmsHttpError extends Error {
  status: number;
  constructor(status: number, message?: string) {
    super(message ?? `CMS request failed (${status})`);
    this.name = "CmsHttpError";
    this.status = status;
  }
}

export async function cmsFetch<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  const url = new URL(
    path.startsWith("/") ? path.slice(1) : path,
    `${apiBaseUrl()}/`,
  );
  if (opts.params) {
    for (const [key, value] of Object.entries(opts.params)) {
      if (value !== undefined) url.searchParams.set(key, String(value));
    }
  }

  const headers: Record<string, string> = { Accept: "application/json" };
  const isGet = (opts.method ?? "GET").toUpperCase() === "GET";
  const init: RequestInit = {
    method: opts.method ?? "GET",
    headers,
    cache: opts.cache ?? (isGet ? undefined : "no-store"),
    next: isGet
      ? { revalidate: opts.revalidate ?? 60 }
      : undefined,
    signal: AbortSignal.timeout(15000),
  };
  if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(opts.body);
  }

  const response = await fetch(url, init);
  if (!response.ok) {
    throw new CmsHttpError(response.status);
  }
  return response.json() as Promise<T>;
}
