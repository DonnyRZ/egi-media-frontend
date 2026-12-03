import { mapArticleDto } from "@/shared/mappers/article.mapper";
import { mapYoutubeVideoDto } from "@/shared/mappers/youtube.mapper";
import type { MediaProfile, MediaLanding, MediaArticleDto } from "./types";
export interface LandingDto extends Omit<MediaLanding, "lead" | "supporting" | "viral" | "latest" | "modules" | "videos"> {
  lead: MediaArticleDto | null; supporting: MediaArticleDto[]; viral?: MediaArticleDto[]; latest: MediaArticleDto[];
  modules: { topic: MediaProfile["topics"][number]; articles: MediaArticleDto[] }[];
  videos: Parameters<typeof mapYoutubeVideoDto>[0][];
}
export function mapMediaArticle(dto: MediaArticleDto) { return { ...mapArticleDto(dto), topicName: dto.topic_name || null }; }
export function mapMediaLandingDto(data: LandingDto): MediaLanding {
  return { ...data, lead: data.lead ? mapMediaArticle(data.lead) : null, supporting: data.supporting.map(mapMediaArticle),
    viral: (data.viral || []).map(mapMediaArticle), latest: data.latest.map(mapMediaArticle),
    modules: data.modules.map(module => ({ ...module, articles: module.articles.map(mapMediaArticle) })), videos: data.videos.map(mapYoutubeVideoDto) };
}
