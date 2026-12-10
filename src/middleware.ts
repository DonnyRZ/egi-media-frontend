import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";

import { routing } from "@/i18n/routing";
import { socialPreviewDestination, socialPreviewPath } from "@/shared/utils/social-preview";

const localeMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const previewPath = socialPreviewPath(request.nextUrl.pathname, request.headers.get("user-agent") || "");
  if (previewPath) {
    const url = socialPreviewDestination(request.nextUrl.href, previewPath);
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "User-Agent, Accept-Language");
    return response;
  }
  const response = localeMiddleware(request);
  response.headers.append("Vary", "User-Agent");
  return response;
}

export const config = {
  // `cms` is excluded so the internal Editorial CMS (its own root layout, no
  // locale prefix) is not rewritten by the public-site i18n middleware.
  matcher: ["/((?!api|_next|_vercel|cms|share-pages|.*\\..*).*)"],
};
