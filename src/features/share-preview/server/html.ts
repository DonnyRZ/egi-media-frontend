import type { PageShareData } from "@/features/share-preview/server/metadata";
import { SITE_NAME } from "@/shared/constants/site.constants";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] || character);
}

export function renderPageShareHtml(data: PageShareData): string {
  const { title, description, url, image, locale, graphLocale } = data;
  const meta = (property: string, value: string | number) => `<meta property="${property}" content="${escapeHtml(String(value))}">`;
  const og = [meta("og:title", title), meta("og:description", description), meta("og:url", url), meta("og:type", "website"),
    meta("og:locale", graphLocale), meta("og:site_name", SITE_NAME)];
  if (image) og.push(meta("og:image", image.url), meta("og:image:secure_url", image.url), meta("og:image:type", "image/jpeg"),
    meta("og:image:width", image.width), meta("og:image:height", image.height), meta("og:image:alt", title));
  const twitter = `<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}">`;
  const picture = image ? `<meta name="twitter:image" content="${escapeHtml(image.url)}">` : "";
  return `<!doctype html><html lang="${escapeHtml(locale)}"><head><meta charset="utf-8">${og.join("")}<title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><link rel="canonical" href="${escapeHtml(url)}">${twitter}${picture}</head><body><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></body></html>`;
}
