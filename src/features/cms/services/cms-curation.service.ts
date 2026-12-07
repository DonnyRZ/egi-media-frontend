import { fetchCurationDocument } from "@/features/curation/service";
import { fetchMediaLanding, fetchMediaProfile } from "@/features/media/services/media.service";
import { getHomepageNews } from "@/shared/repositories/homepage.repository";
import { getFeaturedVideos } from "@/shared/repositories/youtube.repository";
import type { Article } from "@/shared/types/article.types";
import type { CurationSlots } from "@/features/curation/types";
export async function loadCurationWorkspace(page: string) {
  const document = await fetchCurationDocument(page);
  if (page === "home") {
    const [home, videos] = await Promise.all([getHomepageNews(), getFeaturedVideos()]);
    const slots: CurationSlots = { hero: [home.hero.featured?.id ?? null], trending: home.breaking.slice(0, 3).map(article => article.id),
      featuredVideo: [videos.items[0]?.id ?? null], videos: videos.items.slice(1, 7).map(video => video.id) };
    const articles = [home.hero.featured, ...home.breaking, ...home.latest].filter((article): article is Article => Boolean(article));
    return { document, profile: null, slots: document.draft ?? slots,publishedSlots:document.published??slots, articles: [...articles, ...document.articles], videos: [...videos.items, ...document.videos] };
  }
  const [media, profile] = await Promise.all([fetchMediaLanding(page, "id", "desktop"), fetchMediaProfile(page, true)]);
  const slots: CurationSlots = { lead: [media.lead?.id ?? null], supporting: media.supporting.map(article => article.id),
    viral: (media.viral ?? []).map(article => article.id), videos: media.videos.map(video => video.id) };
  const articles = [media.lead, ...media.supporting, ...media.viral ?? [], ...media.latest, ...media.modules.flatMap(module => module.articles)]
    .filter((article): article is NonNullable<typeof article> => Boolean(article));
  return { document, profile, slots: document.draft ?? slots,publishedSlots:document.published??slots, articles: [...articles, ...document.articles], videos: [...media.videos, ...document.videos] };
}
