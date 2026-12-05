import type { CurationPreview } from "./types";
export const PREVIEW_PREFIX = "egi-main-curation-";
export const PREVIEW_MESSAGE = "egi-curation-preview-update";
let cachedRaw: string | null = null, cachedValue: CurationPreview | null = null;
export function readPreview(page: string): CurationPreview | null {
  if (typeof window === "undefined" || window.parent === window) return null;
  try {
    const token = new URLSearchParams(window.location.search).get("cms_preview");
    if (!token || !/^[a-f0-9-]{36}$/.test(token) || new URL(document.referrer).origin !== location.origin) return null;
    const raw = sessionStorage.getItem(PREVIEW_PREFIX + token);
    if (raw !== cachedRaw) { cachedRaw = raw; cachedValue = JSON.parse(raw ?? "null"); }
    const age = Date.now() - (cachedValue?.createdAt ?? 0);
    return cachedValue?.page === page && age >= 0 && age < 3_600_000 ? cachedValue : null;
  } catch { return null; }
}
