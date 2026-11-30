import type { TaxonomyKind } from "@/features/cms/hooks/useCmsTaxonomy";

export const TAXONOMY_SINGULAR: Record<TaxonomyKind, string> = {
  category: "Media",
  topic: "Topic",
  tag: "Tag",
};

export const TAXONOMY_TABS: {
  kind: TaxonomyKind;
  title: string;
  description: string;
}[] = [
  {
    kind: "category",
    title: "Media",
    description: "Media dalam jejaring EGI.",
  },
  {
    kind: "topic",
    title: "Topik",
    description: "Topik navigasi di dalam masing-masing media.",
  },
  {
    kind: "tag",
    title: "Tags",
    description: "Free-form keywords for granular discovery.",
  },
];
