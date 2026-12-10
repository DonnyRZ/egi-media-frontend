import { readFile } from "node:fs/promises";
import path from "node:path";
import { previewDirectory, validPreviewKey } from "@/features/share-preview/server/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
interface Context { params: Promise<{ locale: string; kind: string; key: string; image: string }>; }

export async function GET(request: Request, { params }: Context): Promise<Response> {
  const { locale, kind, key, image } = await params;
  if (!validPreviewKey(locale, kind, key) || !/^[a-f0-9]{64}\.jpg$/.test(image)) {
    return new Response(null, { status: 404 });
  }
  try {
    const bytes = await readFile(path.join(previewDirectory(), locale, kind, key, image));
    const etag = '"' + image.slice(0, -4) + '"';
    const headers = { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", ETag: etag, "X-Content-Type-Options": "nosniff" };
    if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
    return new Response(new Uint8Array(bytes), { headers: { ...headers, "Content-Length": String(bytes.length) } });
  } catch {
    return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
}
