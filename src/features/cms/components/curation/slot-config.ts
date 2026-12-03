export interface CurationGroup { key: string; label: string; count: number; kind: "article" | "video"; }
export const HOME_GROUPS: CurationGroup[] = [
  { key: "hero", label: "Hero", count: 1, kind: "article" },
  { key: "trending", label: "Trending", count: 3, kind: "article" },
  { key: "featuredVideo", label: "Video Pilihan", count: 1, kind: "video" },
  { key: "videos", label: "Video Terbaru", count: 6, kind: "video" },
];
export const MEDIA_GROUPS: CurationGroup[] = [
  { key: "lead", label: "Berita utama", count: 1, kind: "article" },
  { key: "supporting", label: "Sorotan", count: 3, kind: "article" },
  { key: "viral", label: "Viral", count: 3, kind: "article" },
  { key: "videos", label: "Video media", count: 12, kind: "video" },
];
export const CURATION_MIME = "application/x-egi-curation";
export const CURATION_LABELS: Record<string, string> = { hero:"Hero", trending:"Trending", featuredVideo:"Video Pilihan", videos:"Video", lead:"Berita utama", supporting:"Sorotan", viral:"Viral" };
