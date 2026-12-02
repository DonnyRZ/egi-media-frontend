import type { Metadata } from 'next';
import { env } from '@/shared/config/env';
import { PUBLIC_ARTICLE_AUTHOR_NAME } from '@/shared/constants/article.constants';
import { PLACEHOLDER_IMAGE_BASE, SITE_ICONS, SITE_NAME } from '@/shared/constants/site.constants';
import type { ArticleDetail, ContentLocale } from '@/shared/types/article.types';

export function getArticleShareUrl(id: string, locale: string): string {
  return new URL(`/${locale}/articles/${encodeURIComponent(id)}`, env.siteUrl).href;
}

function shareImage(src: string | null): URL {
  const fallback = new URL(SITE_ICONS.icon[0].url, env.siteUrl);
  if (!src || src.startsWith(PLACEHOLDER_IMAGE_BASE)) return fallback;
  try {
    const url = new URL(src, env.siteUrl);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url : fallback;
  } catch {
    return fallback;
  }
}

export function buildArticleMetadata(article: ArticleDetail, locale: ContentLocale, fallbackDescription: string): Metadata {
  const url = getArticleShareUrl(article.id, locale);
  const description = article.summary?.trim() || fallbackDescription;
  const image = shareImage(article.featuredImage);
  const images = [{ url: image.href, secureUrl: image.protocol === 'https:' ? image.href : undefined, alt: article.featuredImageAlt || article.title }];
  return {
    title: article.title,
    description,
    authors: [{ name: PUBLIC_ARTICLE_AUTHOR_NAME }],
    alternates: { canonical: url },
    openGraph: {
      type: 'article', title: article.title, description, url, siteName: SITE_NAME,
      locale: { id: 'id_ID', en: 'en_US', uz: 'uz_UZ' }[locale],
      images, publishedTime: article.publishedAt ?? undefined,
      authors: [PUBLIC_ARTICLE_AUTHOR_NAME], section: article.category?.name,
      tags: article.topics?.map(topic => topic.name),
    },
    twitter: { card: 'summary_large_image', title: article.title, description, images },
  };
}
