import type {ArticleFormValues} from '@/features/cms/schemas/cms.schemas';
import type {ArticleTranslation,ArticleWritePayload} from '@/features/cms/types/cms.types';
import {placementValue} from '@/features/cms/components/articles/ArticleMediaFields';
  function buildTranslations(
    values: ArticleFormValues,
  ): ArticleWritePayload["translations"] {
    const translations: Partial<Record<"en" | "uz", ArticleTranslation>> = {};
    // Only send a locale when both title and content are present (backend rule).
    if (values.titleEn?.trim() && values.contentEn?.trim()) {
      translations.en = {
        title: values.titleEn.trim(),
        summary: values.summaryEn?.trim() ?? "",
        content: values.contentEn,
      };
    }
    if (values.titleUz?.trim() && values.contentUz?.trim()) {
      translations.uz = {
        title: values.titleUz.trim(),
        summary: values.summaryUz?.trim() ?? "",
        content: values.contentUz,
      };
    }
    return Object.keys(translations).length > 0 ? translations : undefined;
  }

export function buildArticlePayload(values: ArticleFormValues,canPublish:boolean): ArticleWritePayload {
    return {
      ...(canPublish&&values.mediaSlot!==undefined&&values.mediaCategoryId===values.categoryId?{mediaPlacement:placementValue(values.mediaSlot),mediaVersion:values.mediaVersion}:{}),
      headlinePosition:values.placements.includes('headline')?values.headlinePosition:null,
      title: values.title,
      content: values.content,
      summary: values.summary || null,
      featuredImage: values.featuredImage || null,
      featuredImageAlt:values.featuredImageAlt,featuredImageCaption:values.featuredImageCaption,featuredImageCredit:values.featuredImageCredit,
      categoryId: values.categoryId || null,
      topicId: values.topicId || null,
      tagIds: values.tagIds,
      placements: values.placements,
      translations: buildTranslations(values),
    };
  }
