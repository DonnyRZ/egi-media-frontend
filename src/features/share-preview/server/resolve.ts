import { getTranslations } from "next-intl/server";

import type { PageShareInput } from "@/features/share-preview/server/metadata";
import { HEADER_CATEGORY_I18N_KEYS } from "@/shared/constants/header-categories.constants";
import { SITE_NAME } from "@/shared/constants/site.constants";
import { getCategoryBySlug } from "@/shared/repositories/category.repository";
import { getTopicBySlug } from "@/shared/repositories/topic.repository";
import type { LandingPreviewTarget } from "@/shared/types/share-preview.types";

export async function resolvePageShareInput(target: LandingPreviewTarget): Promise<PageShareInput | null> {
  const { locale, kind, slug } = target;
  const t = await getTranslations({ locale, namespace: "metadata" });
  if (kind === "home") return { locale, kind, key: "index", title: SITE_NAME, description: t("siteDescription") };
  if (kind === "topic") {
    const topic = await getTopicBySlug(slug, locale);
    return topic ? { locale, kind, key: topic.id, slug: topic.slug, title: topic.name,
      description: topic.description?.trim() || t("topicsDescription") } : null;
  }
  const category = await getCategoryBySlug(slug, locale);
  if (!category) return null;
  const hubKey = HEADER_CATEGORY_I18N_KEYS[slug];
  const hubs = await getTranslations({ locale, namespace: "categoryHubs" });
  return { locale, kind, key: category.id, slug: category.slug,
    title: hubKey ? hubs(`${hubKey}.metaTitle`) : category.name,
    description: hubKey ? hubs(`${hubKey}.metaDescription`) : category.description?.trim() || t("categoriesDescription") };
}
