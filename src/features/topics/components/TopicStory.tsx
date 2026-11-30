import {Link} from '@/i18n/navigation';
import {ArticleImage} from '@/shared/components/common/ArticleImage';
import {ArticleMeta} from '@/shared/components/common/ArticleCard';
import {getArticleHref} from '@/shared/utils/article-path';
import type {Article} from '@/shared/types/article.types';

interface TopicStoryProps {
  article: Article;
  topicName: string;
  variant?: 'lead' | 'support' | 'card';
}

export function TopicStory({article, topicName, variant = 'card'}: TopicStoryProps) {
  const Heading = variant === 'lead' ? 'h2' : 'h3';
  const sizes = variant === 'support' ? '(max-width: 639px) 32vw, (max-width: 1023px) 180px, 15vw'
    : variant === 'lead' ? '(max-width: 1023px) 100vw, 60vw' : '(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw';
  return <article className={`topic-story topic-story-${variant}`}>
    <Link className="topic-story-photo" href={getArticleHref(article)} aria-label={article.title}>
      <ArticleImage src={article.featuredImage} alt={article.featuredImageAlt || article.title}
        className="object-cover" priority={variant === 'lead'} sizes={sizes}/>
    </Link>
    <div className="topic-story-copy">
      {variant !== 'support' ? <p className="topic-story-kicker">{topicName}</p> : null}
      <Heading><Link href={getArticleHref(article)}>{article.title}</Link></Heading>
      {variant === 'lead' && article.summary ? <p className="topic-story-summary">{article.summary}</p> : null}
      <ArticleMeta article={article} className="topic-story-meta"/>
    </div>
  </article>;
}
