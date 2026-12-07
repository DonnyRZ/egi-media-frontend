import { axiosClient } from "@/shared/lib/axios-client";
import { mapArticleDto, type ArticleListItemDto } from "@/shared/mappers/article.mapper";
import { mapYoutubeVideoDto } from "@/shared/mappers/youtube.mapper";
import { readPreview } from "./preview-storage";
import type { CurationSnapshot, CurationDocument, CurationWrite } from "./types";
import { mapMediaLandingDto, type LandingDto } from "@/features/media/mapper";
export interface SnapshotDto { slots?: CurationSnapshot["slots"]; articles?: ArticleListItemDto[]; videos?: Parameters<typeof mapYoutubeVideoDto>[0][]; }
type DocumentDto = Omit<CurationDocument, "articles" | "videos"> & SnapshotDto;
const cms = (page: string) => `/api/v1/cms/curation/${encodeURIComponent(page)}`;
export function mapCurationSnapshot(data: SnapshotDto): CurationSnapshot {
  return { slots: data.slots ?? null, articles: (data.articles ?? []).map(mapArticleDto), videos: (data.videos ?? []).map(mapYoutubeVideoDto) };
}
export async function fetchCuration(page: string, lang = "id"): Promise<CurationSnapshot> {
  const preview = readPreview(page);
  if (preview) return preview;
  const { data } = await axiosClient.get<{ data: SnapshotDto }>(`/api/v1/curation/${encodeURIComponent(page)}`, { params: { lang } });
  return mapCurationSnapshot(data.data);
}
export async function fetchCurationDocument(page: string): Promise<CurationDocument> {
  const { data } = await axiosClient.get<{ data: DocumentDto }>(cms(page));
  return { ...data.data, ...mapCurationSnapshot(data.data) };
}
export async function writeCuration(page: string, payload: CurationWrite, publish: boolean): Promise<CurationDocument> {
  const { data } = await axiosClient.request<{ data: DocumentDto }>({ url: cms(page) + (publish ? "/publish" : ""), method: publish ? "POST" : "PUT", data: payload });
  return { ...data.data, ...mapCurationSnapshot(data.data) };
}
export async function fetchCurationPreview(page: string, payload: CurationWrite) {
  const { data } = await axiosClient.post<{ data: { media: LandingDto | null } }>(cms(page) + "/preview", payload);
  return data.data.media ? mapMediaLandingDto(data.data.media) : undefined;
}
