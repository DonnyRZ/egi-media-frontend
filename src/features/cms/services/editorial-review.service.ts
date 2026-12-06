import {axiosClient} from '@/shared/lib/axios-client';
import {API_ENDPOINTS} from '@/shared/constants/api.constants';
import {EDITORIAL_API} from '@/shared/constants/editorial-api.constants';
export type ReviewKind='article'|'video';
const endpoint=(kind:ReviewKind,id:string)=>kind==='article'?API_ENDPOINTS.cmsArticleById(id):EDITORIAL_API.cmsVideos+'/'+encodeURIComponent(id);
export async function reviewContent(kind:ReviewKind,id:string,action:'approve'|'revision',version:number,note:string){
 await axiosClient.post(endpoint(kind,id)+'/approval',{action,expected_version:version,note});
}
export async function changeVideoStatus(id:string,status:'draft'|'review'|'published',version:number){
 await axiosClient.patch(endpoint('video',id)+'/status',{status,expected_version:version});
}
