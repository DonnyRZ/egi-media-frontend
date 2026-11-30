"use client";

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {usePublication} from '@/features/media/hooks/useMedia';
import {useTopicDetail} from '@/features/topics/hooks/useTopicDetail';
import {Link} from '@/i18n/navigation';
import {ErrorState} from '@/shared/components/common/ErrorState';
import {TaxonomyLocaleShell} from '@/shared/components/common/TaxonomyLocaleShell';
import {TopicFollow} from './TopicFollow';
import {TopicArticles, TopicArticlesSkeleton, TopicArchivePagination} from './TopicArticles';
import type {TopicDetail} from '@/shared/types/topic.types';

function TopicHeading({topic, title}: {topic?: TopicDetail | null; title: string}) {
  const media = usePublication();
  const t = useTranslations('topicsPage');
  const parent = media ? {name: media.display_name, href: `/categories/${media.slug}`}
    : topic?.category ? {name: topic.category.name, href: `/categories/${topic.category.slug}`}
    : {name: t('allTopics'), href: '/topics'};
  return <header className="topic-editorial-heading">
    <nav className="topic-editorial-breadcrumb" aria-label={t('breadcrumbLabel')}>
      <Link href={parent.href}>{parent.name}</Link><span aria-hidden="true">›</span><span aria-current="page">{title}</span>
    </nav>
    <div className="topic-editorial-title-row">
      <h1 id="topic-detail-heading">{title}</h1>
      {topic ? <TopicFollow id={topic.id}/> : null}
    </div>
  </header>;
}

function TopicEmpty({title, message}: {title: string; message: string}) {
  const media = usePublication();
  const t = useTranslations('topicsPage');
  return <div className="topic-editorial-empty">
    <h2>{title}</h2><p>{message}</p>
    <Link className="media-pill" href={media ? `/categories/${media.slug}` : '/topics'}>
      {media ? t('backToMedia', {media: media.display_name}) : t('backToTopics')}
    </Link>
  </div>;
}

export function TopicDetailView({slug}: {slug: string}) {
  const searchParams = useSearchParams();
  const page = Math.max(1, Math.floor(Number(searchParams.get('page')) || 1));
  const {topicQuery, articlesQuery} = useTopicDetail(slug, page);
  const t = useTranslations('topicsPage');
  const topic = topicQuery.data;
  const loading = topicQuery.isLoading || articlesQuery.isLoading;
  const failed = topicQuery.isError || articlesQuery.isError;
  const title = topic?.name ?? (topicQuery.isLoading ? '…' : t('notFound'));
  const items = articlesQuery.data?.items ?? [];
  const retry = () => {void topicQuery.refetch(); void articlesQuery.refetch();};
  const content = <div className="topic-editorial publication-container" aria-labelledby="topic-detail-heading">
    <TopicHeading topic={topic} title={title}/>
    <div aria-busy={loading}>
      {loading ? <TopicArticlesSkeleton/> : failed ? <ErrorState message={(topicQuery.error ?? articlesQuery.error)?.message} onRetry={retry}/>
        : !topic ? <TopicEmpty title={t('notFound')} message={t('chooseAnotherTopic')}/>
        : items.length ? <>
          <TopicArticles articles={items} topicName={topic.name} firstPage={page === 1}/>
          <TopicArchivePagination result={articlesQuery.data!} slug={slug}/>
        </> : <TopicEmpty title={t('noArticlesTitle')} message={t('noArticles')}/>}
    </div>
  </div>;
  return topic ? <TaxonomyLocaleShell entity={topic} kind="topics">{content}</TaxonomyLocaleShell> : content;
}
