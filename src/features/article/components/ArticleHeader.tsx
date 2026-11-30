"use client";

import {useTranslations} from 'next-intl';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {ArticleMeta} from '@/shared/components/common/ArticleCard';
import {articleNavigation} from '../utils/article-navigation';
import type {ArticleDetail} from '@/shared/types/article.types';

export function ArticleHeader({article}: {article: ArticleDetail}) {
  const media = usePublication();
  const t = useTranslations('article');
  const {parent, current} = articleNavigation(article, media);
  return <header className="editorial-article-header">
    <nav className="article-reading-breadcrumb" aria-label={t('breadcrumbLabel')}>
      <Link href={parent.href}>{parent.name}</Link>
      {current.href !== parent.href ? <><span aria-hidden="true">›</span><Link href={current.href}>{current.name}</Link></> : null}
    </nav>
    <Link className="article-reading-kicker" href={current.href}>{current.name}</Link>
    <h1 className="editorial-article-title font-sans text-[30px] font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[44px]">{article.title}</h1>
    {article.summary ? <p className="article-reading-summary">{article.summary}</p> : null}
    <ArticleMeta article={article} className="article-reading-meta"/>
  </header>;
}
