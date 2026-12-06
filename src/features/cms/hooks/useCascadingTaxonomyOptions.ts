import {isTopicActive} from "@/shared/utils/active-topics";
import { useMemo } from "react";

import type { Option } from "@/features/cms/components/ui/MultiSelect";
import type { CmsTaxonomyItem } from "@/features/cms/services/cms-taxonomy.service";

export interface TopicOption extends Option {
  categoryId: string | null;
}

export function toCategoryOptions(items: CmsTaxonomyItem[]): Option[] {
  return items.map((item) => ({ value: item.id, label: item.name }));
}

export function toTopicOptions(items: CmsTaxonomyItem[]): TopicOption[] {
  return items.filter(isTopicActive).map((item) => ({
    value: item.id,
    label: item.name,
    categoryId: item.categoryId,
  }));
}

export function toTagOptions(items: CmsTaxonomyItem[]): Option[] {
  return items.map((item) => ({ value: item.id, label: item.name }));
}

export function useCascadingTaxonomyOptions(params: {
  categoryId: string | undefined;
  topics: TopicOption[];
}) {
  const { categoryId, topics } = params;
  const hasCategory = Boolean(categoryId);

  const filteredTopics = useMemo(() => {
    if (!categoryId) return [];
    return topics.filter((topic) => topic.categoryId === categoryId);
  }, [topics, categoryId]);

  return {
    hasCategory,
    filteredTopics,
    topicsDisabled: !hasCategory,
  };
}
