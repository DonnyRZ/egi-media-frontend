import type { ContentLocale } from "@/shared/types/article.types";
import type { LandingPreviewTarget } from "@/shared/types/share-preview.types";

export function validatePreviewTarget(locale: string, kind: string, slug: string): LandingPreviewTarget | null {
  if (!["id", "en", "uz"].includes(locale) || !["home", "category", "topic"].includes(kind)) return null;
  if (!slug || slug.length > 160 || /[\u0000-\u0020/\\]/.test(slug)) return null;
  if (kind === "home" && slug !== "index") return null;
  return { locale: locale as ContentLocale, kind: kind as LandingPreviewTarget["kind"], slug };
}

export function socialPreviewPath(pathname: string, userAgent: string): string | null {
  if (!/WhatsApp|facebookexternalhit|Facebot|meta-externalagent/i.test(userAgent)) return null;
  const match = pathname.match(/^\/(id|en|uz)(?:\/(categories|topics)\/([^/]+))?\/?$/);
  if (!match) return null;
  try {
    const kind = !match[2] ? "home" : match[2] === "categories" ? "category" : "topic";
    const target = validatePreviewTarget(match[1], kind, decodeURIComponent(match[3] || "index"));
    return target ? `/share-pages/${target.locale}/${target.kind}/${encodeURIComponent(target.slug)}` : null;
  } catch {
    return null;
  }
}

export function socialPreviewDestination(requestUrl: string, pathname: string): URL {
  const destination = new URL(requestUrl);
  destination.pathname = pathname;
  // TLS terminates at the public reverse proxy; the Next loopback listener is HTTP.
  if (["localhost", "127.0.0.1", "[::1]"].includes(destination.hostname)) destination.protocol = "http:";
  return destination;
}
