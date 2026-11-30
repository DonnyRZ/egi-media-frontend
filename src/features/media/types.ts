import type {Article} from '@/shared/types/article.types';
import type {ArticleListItemDto} from '@/shared/mappers/article.mapper';
import type {YoutubeVideo} from '@/shared/types/youtube.types';
export interface MediaTopic {id:string;name:string;slug:string;navigation_order:number;navigation_active:boolean;}
export interface MediaSlot {slot:'lead'|'supporting'|'editors'|'viral';position:number;article_id:string;title:string;status:string;}
export interface MediaProfile {
 id:string;name:string;slug:string;display_name:string;logo_url:string|null;accent_color:string;
 network_order:number;is_enabled:boolean;version:number;topics:MediaTopic[];slots:MediaSlot[];
 module_topic_ids:string[];topic_leads:Record<string,string>;
}
export interface MediaArticle extends Article {topicName:string|null;}
export interface MediaArticleDto extends ArticleListItemDto {topic_name?:string|null;}
export interface MediaLatestPagination {total:number;page_size:number;as_of:string;exclude_ids:string[];}
export interface MediaLatestPage {items:MediaArticle[];total:number;page:number;page_size:number;}
export interface MediaLanding {
 media:MediaProfile;lead:MediaArticle|null;supporting:MediaArticle[];viral?:MediaArticle[];latest:MediaArticle[];
 modules:{topic:MediaTopic;articles:MediaArticle[]}[];videos:YoutubeVideo[];exclude_ids:string[];next_cursor:string|null;latest_pagination:MediaLatestPagination;
}
export interface MediaProfileWrite {
 version:number;display_name:string;logo_url:string|null;accent_color:string;network_order:number;is_enabled:boolean;
 module_topic_ids:string[];topic_leads:Record<string,string>;lead_id:string|null;supporting_ids:(string|null)[];
 viral_ids?:(string|null)[];
 topics:Pick<MediaTopic,'id'|'navigation_order'|'navigation_active'>[];
}
