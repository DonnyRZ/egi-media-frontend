import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ArticleImage} from '@/shared/components/common/ArticleImage';
import {ContentMetadata} from '@/shared/components/common/ContentMetadata';
import {getArticlesByCategoryPage} from '@/shared/repositories/article.repository';
import {getArticleHref} from '@/shared/utils/article-path';
import type {ArticleDetail, ContentLocale} from '@/shared/types/article.types';

export async function RelatedArticles({article, lang}: {article: ArticleDetail; lang: ContentLocale}) {
  if (!article.category) return null;
  // Optional recommendations must not prevent the article itself from being read.
  const [t, result] = await Promise.all([
    getTranslations({locale: lang, namespace: 'article'}),
    getArticlesByCategoryPage(article.category.id, lang, 1).catch(() => null),
  ]);
  const related = result?.items.filter(item => item.id !== article.id && item.category?.id === article.category?.id).slice(0, 3) ?? [];
  if (!related.length) return null;
  return <aside className="article-related" aria-labelledby="related-articles-heading">
    <h2 id="related-articles-heading">{t('relatedHeading')}</h2>
    <div className="article-related-list">{related.map(item => <article key={item.id} className="article-related-story">
      <Link className="article-related-photo" href={getArticleHref(item)} aria-label={item.title}>
        <ArticleImage src={item.featuredImage} alt={item.featuredImageAlt || item.title} className="object-cover"
          sizes="(max-width: 639px) 32vw, (max-width: 1023px) 160px, 120px"/>
      </Link>
      <div><h3><Link href={getArticleHref(item)}>{item.title}</Link></h3><ContentMetadata publishedAt={item.publishedAt} readingTimeMinutes={item.readingTimeMinutes} className="article-related-meta"/></div>
    </article>)}</div>
  </aside>;
}
