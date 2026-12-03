export type AuditData = Record<string, unknown>;
export function parseAuditData(value: unknown): AuditData {
  if (typeof value === "string") {
    try {
      return parseAuditData(JSON.parse(value));
    } catch {
      return { detail: value };
    }
  }
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [
      key,
      /(password|token|secret|authorization|cookie)/i.test(key)
        ? "[Disembunyikan]"
        : item && typeof item === "object" && !Array.isArray(item)
          ? parseAuditData(item)
          : Array.isArray(item)
            ? item.map((entry) =>
                entry && typeof entry === "object"
                  ? parseAuditData(entry)
                  : entry,
              )
            : item,
    ]),
  );
}
export const AUDIT_FIELDS: Record<string, string> = {
  article_title: "Artikel",
  title: "Judul",
  status: "Status publikasi",
  published_at: "Waktu terbit",
  placements: "Penempatan",
  headline_position: "Posisi Top Stories",
  full_name: "Nama",
  role: "Peran",
  is_active: "Aktif",
  orientation: "Orientasi",
  category_id: "Media",
  topic_ids: "Topik",
  logo_url: "Logo",
  accent_color: "Warna aksen",
  navigation_ids: "Navigasi",
  slots: "Susunan",
  revision: "Versi",
  summary: "Ringkasan",
  content: "Isi artikel",
  featured_image: "Sampul",
  url: "URL",
  target_url: "Tautan",
  image_url: "Gambar",
};
export function auditValue(value: unknown): string {
  return value == null
    ? "—"
    : typeof value === "string"
      ? value
      : JSON.stringify(value, null, 2);
}
