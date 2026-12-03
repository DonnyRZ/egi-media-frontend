import {axiosClient} from '@/shared/lib/axios-client';
import type {MediaProfile,MediaArticleDto,MediaProfileWrite,MediaLatestPagination,MediaLatestPage} from '../types';
import {mapMediaArticle,mapMediaLandingDto,type LandingDto} from '../mapper';
import {fetchCuration} from '@/features/curation/service';
import {applyVideos} from '@/features/curation/selection';
import {readPreview} from '@/features/curation/preview-storage';
const base='/api/v1/media';
export const MEDIA_API={list:base,resolve:`${base}/resolve`,profile:(id:string)=>`${base}/${encodeURIComponent(id)}`,
 landing:(id:string)=>`${base}/${encodeURIComponent(id)}/landing`,latest:(id:string)=>`${base}/${encodeURIComponent(id)}/latest`,
 cms:(id:string)=>`/api/v1/cms/media/${encodeURIComponent(id)}`,placement:(id:string)=>`/api/v1/cms/articles/${encodeURIComponent(id)}/media-placement`};
export async function fetchMediaList(lang='id'){return (await axiosClient.get<{data:MediaProfile[]}>(MEDIA_API.list,{params:{lang}})).data.data;}
export async function resolveMedia(kind:string,key:string,lang:string){return (await axiosClient.get<{data:MediaProfile|null}>(MEDIA_API.resolve,{params:{kind,key,lang}})).data.data;}
export async function fetchMediaProfile(id:string,privateRead=false,lang='id'){return (await axiosClient.get<{data:MediaProfile}>(privateRead?MEDIA_API.cms(id):MEDIA_API.profile(id),{params:{lang}})).data.data;}
export {mapMediaArticle,mapMediaLandingDto,type LandingDto} from '../mapper';
export async function fetchMediaLanding(id:string,lang:string,layout:string){
 const preview=readPreview(id);if(preview?.media)return preview.media;
 const {data:{data}}=await axiosClient.get<{data:LandingDto}>(MEDIA_API.landing(id),{params:{lang,layout}});
 const result=mapMediaLandingDto(data);
 try{return {...result,videos:applyVideos(result.videos,await fetchCuration(data.media.id,lang),false)};}catch{return result;}
}
export async function fetchMediaLatestPage(id:string,lang:string,pagination:MediaLatestPagination,page:number,anchorId?:string|null,signal?:AbortSignal):Promise<MediaLatestPage>{
 const {data:{data}}=await axiosClient.get<{data:Omit<MediaLatestPage,'items'>&{items:MediaArticleDto[]}}>(MEDIA_API.latest(id),{signal,params:{lang,page,limit:pagination.page_size,as_of:pagination.as_of,exclude_ids:[...pagination.exclude_ids].sort().join(','),anchor_id:anchorId||undefined}});
 return {...data,items:data.items.map(mapMediaArticle)};
}
export async function saveMediaProfile(id:string,value:MediaProfileWrite){return (await axiosClient.put<{data:{version:number}}>(MEDIA_API.cms(id),value)).data.data;}
export async function fetchArticleMediaPlacement(id:string){return (await axiosClient.get<{data:{placement:{slot:'lead'|'supporting';position:number;category_id:string;version:number}|null}}>(MEDIA_API.placement(id))).data.data;}
