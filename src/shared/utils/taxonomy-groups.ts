import type { Topic, TopicCategoryGroup } from "@/shared/types/topic.types";

/** Most recent timestamp among a set of dates, used to rank groups by activity. */
function latestTimestamp(dates: (string | null | undefined)[]): number {
  return dates.reduce<number>(
    (max, date) => Math.max(max, date ? new Date(date).getTime() : 0),
    0,
  );
}

export function groupTopicsByCategory(items: Topic[]): TopicCategoryGroup[] {
  const groups = new Map<string, TopicCategoryGroup>();
  const ungrouped: Topic[] = [];

  for (const topic of items) {
    const category = topic.category;
    if (!category) {
      ungrouped.push(topic);
      continue;
    }

    const existing = groups.get(category.id);
    if (existing) {
      existing.items.push(topic);
    } else {
      groups.set(category.id, { category, items: [topic] });
    }
  }

  const ordered = Array.from(groups.values()).sort((a, b) => {
    const recency =
      latestTimestamp(b.items.map((t) => t.createdAt)) -
      latestTimestamp(a.items.map((t) => t.createdAt));
    return recency !== 0
      ? recency
      : (a.category?.name ?? "").localeCompare(b.category?.name ?? "");
  });

  if (ungrouped.length) {
    ordered.push({ category: null, items: ungrouped });
  }

  return ordered;
}
