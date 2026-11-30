import {Link} from '@/i18n/navigation';
import {ArticleImage} from '@/shared/components/common/ArticleImage';
import {ArticleMeta} from '@/shared/components/common/ArticleCard';
import {HorizontalMediaRow} from '@/shared/components/common/HorizontalMediaRow';
import {getArticleHref} from '@/shared/utils/article-path';
import type {MediaArticle} from '../types';
export function MediaStory({article,variant='card',priority=false,showMetadata=true}:{article:MediaArticle;variant?:'lead'|'card'|'horizontal';priority?:boolean;showMetadata?:boolean}){
 if(variant==='horizontal')return <article className="media-story media-story-horizontal"><HorizontalMediaRow
  media={<Link className="absolute inset-0" href={getArticleHref(article)} aria-label={article.title}><ArticleImage src={article.featuredImage} alt={article.featuredImageAlt||article.title} sizes="(max-width:1023px) 40vw, 160px"/></Link>}
  kicker={article.topicName} title={<h2 className="media-row-heading"><Link href={getArticleHref(article)}>{article.title}</Link></h2>}
  metadata={showMetadata?<ArticleMeta article={article} className="media-story-meta"/>:undefined}/></article>;
 return <article className={`media-story media-story-${variant}`}>
  <Link className="media-story-photo" href={getArticleHref(article)} aria-label={article.title}><ArticleImage src={article.featuredImage} alt={article.featuredImageAlt||article.title} priority={priority} sizes={variant==='lead'?'(max-width:1023px) 100vw, 65vw':'(max-width:1023px) 45vw, 400px'}/></Link>
  <div className="media-story-copy">{article.topicName?<p className="media-story-topic">{article.topicName}</p>:null}
   <h2><Link href={getArticleHref(article)}>{article.title}</Link></h2>
   {variant==='lead'&&article.summary?<p className="media-story-summary">{article.summary}</p>:null}
   <ArticleMeta article={article} className="media-story-meta"/>
  </div>
 </article>;
}
