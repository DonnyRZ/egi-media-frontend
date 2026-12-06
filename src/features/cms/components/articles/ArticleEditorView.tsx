"use client";

import {AccessDenied} from '@/features/cms/components/auth/AccessDenied';
import {useAuthStore} from '@/features/auth/stores/auth.store';
import {ApiError} from '@/shared/lib/errors';
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { ArticleForm } from "@/features/cms/components/articles/ArticleForm";
import { ErrorState, LoadingState } from "@/features/cms/components/ui/StateViews";
import { DEFAULT_ARTICLE_PLACEMENTS } from "@/features/cms/constants/cms.constants";
import { useCmsArticle } from "@/features/cms/hooks/useCmsArticles";
import type { ArticleFormValues } from "@/features/cms/schemas/cms.schemas";

const EMPTY_VALUES: ArticleFormValues = {
  title: "",
  summary: "",
  content: "",
  titleEn: "",
  summaryEn: "",
  contentEn: "",
  titleUz: "",
  summaryUz: "",
  contentUz: "",
  featuredImage: "",
  categoryId: "",
  topicId: "",
  tagIds: [],
  placements: [...DEFAULT_ARTICLE_PLACEMENTS],
  headlinePosition: null,
};

export function ArticleEditorView({ articleId }: { articleId?: string }) {
  const role=useAuthStore(state=>state.user?.role);
  const isEdit = Boolean(articleId);
  const { data, isLoading, isError,error } = useCmsArticle(articleId ?? null);

  if (isEdit && isLoading) return <LoadingState label="Loading article…" />;
  if(isEdit&&error instanceof ApiError&&error.statusCode===403)return <AccessDenied role={role} page="Artikel milik pengguna lain" required="Pemimpin Redaksi atau Super Admin"/>;
  if (isEdit && (isError || !data)) {
    return <ErrorState title="Article not found" />;
  }

  const defaultValues: ArticleFormValues =
    isEdit && data
      ? {
          title: data.title,
          summary: data.summary ?? "",
          content: data.content,
          titleEn: data.translationEn?.title ?? "",
          summaryEn: data.translationEn?.summary ?? "",
          contentEn: data.translationEn?.content ?? "",
          titleUz: data.translationUz?.title ?? "",
          summaryUz: data.translationUz?.summary ?? "",
          contentUz: data.translationUz?.content ?? "",
          featuredImage: data.featuredImage ?? "",
          featuredImageAlt:data.featuredImageAlt||"",featuredImageCaption:data.featuredImageCaption||"",featuredImageCredit:data.featuredImageCredit||"",
          categoryId: data.categoryId ?? "",
          topicId: data.topicId ?? "",
          tagIds: data.tagIds,
          placements: data.placements,
          headlinePosition: data.headlinePosition,
        }
      : EMPTY_VALUES;

  return (
    <>
      <PageHeader
        title={isEdit ? "Edit artikel" : "Artikel baru"}
        description={
          isEdit
            ? "Perbarui artikel dan kelola publikasinya."
            : "Draft a new story for the EGI Media newsroom."
        }
      />
      <ArticleForm
        mode={isEdit ? "edit" : "new"}
        articleId={articleId}
        status={data?.status ?? "draft"}
        editorialVersion={data?.editorialVersion??1} approvedVersion={data?.approvedVersion} reviewNote={data?.reviewNote}
        defaultValues={defaultValues}
      />
    </>
  );
}
