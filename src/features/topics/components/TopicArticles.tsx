import {useTranslations} from 'next-intl';
import {Pagination} from '@/shared/components/common/Pagination';
import {Skeleton} from '@/shared/components/ui/Skeleton';
import {TAXONOMY_ARTICLES_PAGE_LIMIT} from '@/shared/constants/taxonomy.constants';
import type {Article, ArticleListResult} from '@/shared/types/article.types';
import {TopicStory} from './TopicStory';

interface TopicArticlesProps {articles: Article[]; topicName: string; firstPage: boolean;}

export function TopicArticles({articles, topicName, firstPage}: TopicArticlesProps) {
  const t = useTranslations('topicsPage');
  const [lead, ...remaining] = articles;
  const supporting = firstPage ? remaining.slice(0, 3) : [];
  const grid = firstPage ? remaining.slice(3) : articles;
  return <>
    {firstPage && lead ? <section className="topic-editorial-opening" data-has-support={supporting.length > 0} aria-label={t('openingLabel', {topic: topicName})}>
      <TopicStory article={lead} topicName={topicName} variant="lead"/>
      {supporting.length ? <div className="topic-editorial-supporting">
        {supporting.map(article => <TopicStory key={article.id} article={article} topicName={topicName} variant="support"/>)}
      </div> : null}
    </section> : null}
    {grid.length ? <section className="topic-editorial-news" aria-labelledby="topic-news-heading">
      <h2 className="topic-editorial-section-title" id="topic-news-heading">{t('newsHeading', {topic: topicName})}</h2>
      <div className="topic-editorial-grid">
        {grid.map(article => <TopicStory key={article.id} article={article} topicName={topicName}/>)}
      </div>
    </section> : null}
  </>;
}

export function TopicArchivePagination({result, slug}: {result: ArticleListResult; slug: string}) {
  const t = useTranslations('topicsPage');
  return result.totalPages > 1 ? <div className="topic-editorial-pagination">
    <Pagination basePath={`/topics/${slug}`} currentPage={result.page} itemLabel="articles"
      pageSize={result.limit || TAXONOMY_ARTICLES_PAGE_LIMIT} totalItems={result.total} totalPages={result.totalPages}/>
  </div> : <p className="topic-editorial-count">{t('showingCount', {count: result.items.length})}</p>;
}

export function TopicArticlesSkeleton() {
  const t = useTranslations('topicsPage');
  return <div className="topic-editorial-skeleton" role="status" aria-label={t('loadingArticles')}>
    <div><Skeleton className="aspect-video w-full"/><Skeleton className="mt-3 h-8 w-4/5"/><Skeleton className="mt-3 h-5 w-3/5"/></div>
    <div className="topic-editorial-skeleton-side">{[0, 1, 2].map(item => <Skeleton key={item} className="h-24 w-full"/>)}</div>
  </div>;
}
