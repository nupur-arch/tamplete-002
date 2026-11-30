import {NextRequest, NextResponse} from "next/server";
import {ARTICLE_PATH} from "@/lib/api/constants";
import {getIndexNowKey, submitIndexNow} from "@/lib/indexnow";
import {SITE_URL} from "@/lib/seo";

/**
 * POST /api/indexnow
 * Body: { urls: string[] } or { slugs: string[] }
 * Optional header x-indexnow-secret matching INDEXNOW_SECRET
 */
export async function POST(request: NextRequest) {
  const secret = process.env.INDEXNOW_SECRET;
  if (secret) {
    const provided = request.headers.get("x-indexnow-secret");
    if (provided !== secret) {
      return NextResponse.json({error: "unauthorized"}, {status: 401});
    }
  }

  if (!getIndexNowKey()) {
    return NextResponse.json(
      {error: "INDEXNOW_KEY not configured"},
      {status: 503},
    );
  }

  let body: {urls?: string[]; slugs?: string[]} = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({error: "invalid json"}, {status: 400});
  }

  const urls = [
    ...(body.urls || []),
    ...(body.slugs || []).map((slug) => `${SITE_URL}${ARTICLE_PATH}/${slug}`),
  ];

  const result = await submitIndexNow(urls);
  return NextResponse.json(result, {status: result.ok ? 200 : 502});
}
