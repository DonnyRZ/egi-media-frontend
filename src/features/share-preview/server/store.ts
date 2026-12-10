import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

export interface PagePreview {
  hash: string;
  width: number;
  height: number;
  capturedAt: string;
}

export function previewDirectory(): string {
  return path.resolve(process.env.SHARE_PREVIEW_DIR || ".share-previews");
}

export function validPreviewKey(locale: string, kind: string, key: string): boolean {
  if (!["id", "en", "uz"].includes(locale)) return false;
  if (kind === "home") return key === "index";
  return ["category", "topic"].includes(kind) && /^[a-f0-9-]{36}$/i.test(key);
}

export async function readPagePreview(locale: string, kind: string, key: string): Promise<PagePreview | null> {
  if (!validPreviewKey(locale, kind, key)) return null;
  try {
    const manifest = JSON.parse(await readFile(path.join(previewDirectory(), "manifest.json"), "utf8"));
    const entry: PagePreview | undefined = manifest.entries?.[locale + "/" + kind + "/" + key];
    if (!entry || !/^[a-f0-9]{64}$/.test(entry.hash) || entry.width !== 1200 || entry.height !== 700) return null;
    return entry;
  } catch {
    return null;
  }
}
