import {NextRequest, NextResponse} from "next/server";

/**
 * Serves IndexNow verification at /{INDEXNOW_KEY}.txt without hardcoding the key.
 */
export function middleware(request: NextRequest) {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) return NextResponse.next();

  const {pathname} = request.nextUrl;
  if (pathname === `/${key}.txt`) {
    return new NextResponse(key, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:key.txt"],
};
