export function publicationColumnsPath(mediaSlug: string) {
  return `/categories/${encodeURIComponent(mediaSlug)}/kolom`;
}

export function columnPath(columnSlug: string, mediaSlug?: string) {
  const base = mediaSlug ? publicationColumnsPath(mediaSlug) : '/kolom';
  return `${base}/${encodeURIComponent(columnSlug)}`;
}
