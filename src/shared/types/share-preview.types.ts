import type { ContentLocale } from "@/shared/types/article.types";

export type LandingPageKind = "home" | "category" | "topic";

export interface LandingPreviewTarget {
  locale: ContentLocale;
  kind: LandingPageKind;
  slug: string;
}
