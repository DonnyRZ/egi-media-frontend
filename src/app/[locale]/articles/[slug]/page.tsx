import type { Metadata } from "next";
import {Suspense} from 'react';
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import {ArticleReading} from '@/features/article/components/ArticleReading';
import { ArticleLocaleShell } from "@/features/article/components/ArticleLocaleShell";
import { RelatedArticles } from "@/features/article/components/RelatedArticles";
import { env } from "@/shared/config/env";
import { ApiError } from "@/shared/lib/errors";
import {
  getArticleById,
  getArticleBySlug,
} from "@/shared/repositories/article.repository";
import type { ArticleDetail, ContentLocale } from "@/shared/types/article.types";
import {
  isArticleId,
  normalizeArticleSlug,
} from "@/shared/utils/article-path";
import { toContentLocale } from "@/shared/utils/locale";
import { PUBLIC_ARTICLE_AUTHOR_NAME } from "@/shared/constants/article.constants";

interface ArticlePageProps {
  params: Promise<{ locale: string; slug: string }>;
}

async function loadArticle(
  slugOrId: string,
  lang: ContentLocale,
): Promise<ArticleDetail> {
  const key = normalizeArticleSlug(slugOrId);
  if (isArticleId(key)) {
    return getArticleById(key, lang);
  }
  return getArticleBySlug(key, lang);
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = toContentLocale(locale);
  const t = await getTranslations({ locale, namespace: "metadata" });

  try {
    const article = await loadArticle(slug, lang);
    return {
      title: article.title,
      authors: [{ name: PUBLIC_ARTICLE_AUTHOR_NAME }],
      description: article.summary ?? t("siteDescription"),
    };
  } catch {
    return {
      title: t("articleFallbackTitle"),
      description: t("siteDescription"),
    };
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = toContentLocale(locale);

  let article: ArticleDetail;

  try {
    article = await loadArticle(slug, lang);
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  const shareUrl = `${env.siteUrl}/${locale}/articles/${article.id}`;

  return (
    <ArticleLocaleShell article={article}>
      <ArticleReading article={article} shareUrl={shareUrl}
        related={<Suspense fallback={null}><RelatedArticles article={article} lang={lang}/></Suspense>}/>
    </ArticleLocaleShell>
  );
}
