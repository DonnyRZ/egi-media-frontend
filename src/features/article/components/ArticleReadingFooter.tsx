"use client";

import {useTranslations} from 'next-intl';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {articleNavigation} from '../utils/article-navigation';
import type {ArticleDetail} from '@/shared/types/article.types';

export function ArticleReadingFooter({article}: {article: ArticleDetail}) {
  const media = usePublication();
  const t = useTranslations('article');
  const {topics, current} = articleNavigation(article, media);
  return <footer className="article-reading-end">
    {topics.length ? <nav className="article-reading-topics" aria-label={t('articleTopicsLabel')}>
      {topics.map(topic => <Link key={topic.id} href={`/topics/${topic.slug}`}>{topic.name}</Link>)}
    </nav> : null}
    <Link className="article-reading-back" href={current.href}>{t('backToCoverage', {name: current.name})}</Link>
  </footer>;
}
