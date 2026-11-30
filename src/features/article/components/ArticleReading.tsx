import type {ReactNode} from 'react';
import type {ArticleDetail} from '@/shared/types/article.types';
import {ArticleBody} from './ArticleBody';
import {ArticleEngagement} from './ArticleEngagement';
import {ArticleHeader} from './ArticleHeader';
import {ArticleHero} from './ArticleHero';
import {ArticleReadingFooter} from './ArticleReadingFooter';

interface ArticleReadingProps {article: ArticleDetail; shareUrl: string; related: ReactNode;}

export function ArticleReading({article, shareUrl, related}: ArticleReadingProps) {
  return <article className="article-reading">
    <ArticleHeader article={article}/>
    <ArticleEngagement articleId={article.id} initialShareCount={article.shareCount} shareUrl={shareUrl} title={article.title} readerLayout/>
    <div className="article-reading-layout">
      <div className="article-reading-main">
        <ArticleHero article={article}/>
        <div className="article-reading-copy"><ArticleBody content={article.content}/></div>
        <ArticleReadingFooter article={article}/>
      </div>
      <div className="article-reading-sidebar">{related}</div>
    </div>
  </article>;
}
