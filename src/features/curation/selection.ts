import type { Article } from "@/shared/types/article.types";
import type { HomepageNewsData } from "@/shared/types/homepage.types";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
import type { CurationSnapshot } from "./types";
export function pinOrder<T extends { id: string }>(pins: (string | null)[], content: T[], fallback: T[], limit: number): T[] {
  const bank = new Map([...fallback, ...content].map(item => [item.id, item]));
  const pinned = pins.flatMap(id => id && bank.has(id) ? [bank.get(id)!] : []);
  const used = new Set(pinned.map(item => item.id));
  return [...pinned, ...fallback.filter(item => !used.has(item.id))].slice(0, limit);
}
export function applyHome(data: HomepageNewsData, selection: CurationSnapshot): HomepageNewsData {
  if (!selection.slots) return data;
  const hero = pinOrder<Article>(selection.slots.hero ?? [], selection.articles, data.hero.featured ? [data.hero.featured] : [], 1)[0] ?? null;
  const byId = new Map(selection.articles.map(article => [article.id, article]));
  const breaking = (selection.slots.trending ?? []).flatMap(id => id && byId.has(id) ? [byId.get(id)!] : []);
  return { ...data, hero: { ...data.hero, featured: hero }, breaking };
}
export function applyVideos(items: YoutubeVideo[], selection: CurationSnapshot, homepage: boolean): YoutubeVideo[] {
  if (!selection.slots) return items;
  const ids = homepage ? [...selection.slots.featuredVideo ?? [], ...selection.slots.videos ?? []] : selection.slots.videos ?? [];
  return pinOrder(ids, selection.videos, items, homepage ? 7 : 12);
}
