import type { Article } from "@/shared/types/article.types";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
import type { MediaLanding } from "@/features/media/types";
export type CurationSlots = Record<string, (string | null)[]>;
export interface CurationSnapshot { slots: CurationSlots | null; articles: Article[]; videos: YoutubeVideo[]; }
export interface CurationDocument extends CurationSnapshot {
  page_key: string; revision: number; draft: CurationSlots | null;
  base_media_version: number | null; published: CurationSlots | null; published_at: string | null;
}
export interface CurationWrite { revision: number; media_version: number | null; slots: CurationSlots; }
export interface CurationPreview extends CurationSnapshot { page: string; createdAt: number; media?: MediaLanding; }
