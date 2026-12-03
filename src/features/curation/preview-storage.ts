import type { CurationPreview } from "./types";
export const PREVIEW_PREFIX = "egi-main-curation-";
export function readPreview(page: string): CurationPreview | null {
  if (typeof window === "undefined" || window.parent === window) return null;
  try {
    const token = new URLSearchParams(window.location.search).get("cms_preview");
    if (!token || !/^[a-f0-9-]{36}$/.test(token) || new URL(document.referrer).origin !== location.origin) return null;
    const value: CurationPreview | null = JSON.parse(sessionStorage.getItem(PREVIEW_PREFIX + token) ?? "null");
    return value?.page === page && Date.now() - value.createdAt < 3_600_000 ? value : null;
  } catch { return null; }
}
