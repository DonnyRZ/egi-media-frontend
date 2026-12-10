import { renderPageShareHtml } from "@/features/share-preview/server/html";
import { getPageShareData } from "@/features/share-preview/server/metadata";
import { resolvePageShareInput } from "@/features/share-preview/server/resolve";
import { validatePreviewTarget } from "@/shared/utils/social-preview";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
interface Context { params: Promise<{ locale: string; kind: string; slug: string }>; }

export async function GET(_request: Request, { params }: Context): Promise<Response> {
  const { locale, kind, slug } = await params;
  const target = validatePreviewTarget(locale, kind, slug);
  const headers = { "Cache-Control": "private, no-store, no-transform, max-age=0", Vary: "User-Agent, Accept-Language", "X-Content-Type-Options": "nosniff" };
  if (!target) return new Response(null, { status: 404, headers });
  const input = await resolvePageShareInput(target);
  if (!input) return new Response(null, { status: 404, headers });
  const data = await getPageShareData(input);
  if (!data.image) return new Response(null, { status: 503, headers: { ...headers, "Retry-After": "30" } });
  const html = renderPageShareHtml(data);
  return new Response(html, { headers: { ...headers, "Content-Type": "text/html; charset=utf-8", "Content-Length": String(new TextEncoder().encode(html).length) } });
}
