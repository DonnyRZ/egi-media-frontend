import {axiosClient} from '@/shared/lib/axios-client';
import {mapArticleDto} from '@/shared/mappers/article.mapper';
import {mapYoutubeVideoDto} from '@/shared/mappers/youtube.mapper';
import type {MediaProfile,MediaLanding,MediaArticleDto,MediaProfileWrite,MediaLatestPagination,MediaLatestPage} from '../types';
const base='/api/v1/media';
export const MEDIA_API={list:base,resolve:`${base}/resolve`,profile:(id:string)=>`${base}/${encodeURIComponent(id)}`,
 landing:(id:string)=>`${base}/${encodeURIComponent(id)}/landing`,latest:(id:string)=>`${base}/${encodeURIComponent(id)}/latest`,
 cms:(id:string)=>`/api/v1/cms/media/${encodeURIComponent(id)}`,placement:(id:string)=>`/api/v1/cms/articles/${encodeURIComponent(id)}/media-placement`};
export async function fetchMediaList(lang='id'){return (await axiosClient.get<{data:MediaProfile[]}>(MEDIA_API.list,{params:{lang}})).data.data;}
export async function resolveMedia(kind:string,key:string,lang:string){return (await axiosClient.get<{data:MediaProfile|null}>(MEDIA_API.resolve,{params:{kind,key,lang}})).data.data;}
export async function fetchMediaProfile(id:string,privateRead=false,lang='id'){return (await axiosClient.get<{data:MediaProfile}>(privateRead?MEDIA_API.cms(id):MEDIA_API.profile(id),{params:{lang}})).data.data;}
export function mapMediaArticle(dto:MediaArticleDto){return {...mapArticleDto(dto),topicName:dto.topic_name||null};}
interface LandingDto extends Omit<MediaLanding,'lead'|'supporting'|'viral'|'latest'|'modules'|'videos'> {
 lead:MediaArticleDto|null;supporting:MediaArticleDto[];viral?:MediaArticleDto[];latest:MediaArticleDto[];
 modules:{topic:MediaProfile['topics'][number];articles:MediaArticleDto[]}[];
 videos:Parameters<typeof mapYoutubeVideoDto>[0][];
}
export async function fetchMediaLanding(id:string,lang:string,layout:string){
 const {data:{data}}=await axiosClient.get<{data:LandingDto}>(MEDIA_API.landing(id),{params:{lang,layout}});
 return {...data,lead:data.lead?mapMediaArticle(data.lead):null,supporting:data.supporting.map(mapMediaArticle),viral:(data.viral||[]).map(mapMediaArticle),latest:data.latest.map(mapMediaArticle),
  modules:data.modules.map(m=>({...m,articles:m.articles.map(mapMediaArticle)})),videos:data.videos.map(mapYoutubeVideoDto)};
}
export async function fetchMediaLatestPage(id:string,lang:string,pagination:MediaLatestPagination,page:number,anchorId?:string|null,signal?:AbortSignal):Promise<MediaLatestPage>{
 const {data:{data}}=await axiosClient.get<{data:Omit<MediaLatestPage,'items'>&{items:MediaArticleDto[]}}>(MEDIA_API.latest(id),{signal,params:{lang,page,limit:pagination.page_size,as_of:pagination.as_of,exclude_ids:[...pagination.exclude_ids].sort().join(','),anchor_id:anchorId||undefined}});
 return {...data,items:data.items.map(mapMediaArticle)};
}
export async function saveMediaProfile(id:string,value:MediaProfileWrite){return (await axiosClient.put<{data:{version:number}}>(MEDIA_API.cms(id),value)).data.data;}
export async function fetchArticleMediaPlacement(id:string){return (await axiosClient.get<{data:{placement:{slot:'lead'|'supporting';position:number;category_id:string;version:number}|null}}>(MEDIA_API.placement(id))).data.data;}
