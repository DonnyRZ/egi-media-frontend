import type {ArticleDetail} from '@/shared/types/article.types';
import type {MediaProfile} from '@/features/media/types';

/** Only show topics attached to this article and active in its own publication. */
export function articleNavigation(article: ArticleDetail, media: MediaProfile | null) {
  const topics = (article.topics ?? []).filter(topic => !media || media.topics.some(item => item.id === topic.id && item.navigation_active));
  const category = article.category;
  const parent = media ? {name: media.display_name, href: `/categories/${media.slug}`}
    : category ? {name: category.name, href: `/categories/${category.slug || category.id}`}
    : {name: 'EGI Media', href: '/'};
  const primary = topics[0];
  return {parent, topics, current: primary ? {name: primary.name, href: `/topics/${primary.slug}`} : parent};
}
