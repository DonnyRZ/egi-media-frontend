import type { MediaArticle, MediaLanding } from "@/features/media/types";
import type { CurationSnapshot } from "./types";
import { applyVideos, pinOrder } from "./selection";

export function applyMedia(data: MediaLanding, selection: CurationSnapshot): MediaLanding {
  if (!selection.slots) return data;
  const existing = [data.lead, ...data.supporting, ...data.viral ?? [], ...data.latest,
    ...data.modules.flatMap(module => module.articles)].filter((item): item is MediaArticle => Boolean(item));
  const names = new Map(existing.map(item => [item.id, item.topicName]));
  const articles = selection.articles.map(item => ({ ...item, topicName: names.get(item.id) ?? null }));
  return { ...data,
    lead: pinOrder(selection.slots.lead ?? [], articles, data.lead ? [data.lead] : [], 1)[0] ?? null,
    supporting: pinOrder(selection.slots.supporting ?? [], articles, data.supporting, 3),
    viral: pinOrder(selection.slots.viral ?? [], articles, data.viral ?? [], 3),
    videos: applyVideos(data.videos, selection, false),
  };
}
