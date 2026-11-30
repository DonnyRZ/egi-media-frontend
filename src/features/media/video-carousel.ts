import type {YoutubeVideo} from '@/shared/types/youtube.types';

/** Each position advances one video, while desktop keeps up to three in view. */
export function selectVideoPage(videos:YoutubeVideo[],anchorId:string|null,compact:boolean|null){
  const size=compact?1:3;
  const index=Math.max(0,videos.findIndex(video=>video.id===anchorId));
  const count=videos.length?(videos.length>size?videos.length:1):0;
  const page=Math.min(index,Math.max(0,count-1));
  return {page,count,size,items:Array.from({length:Math.min(size,videos.length)},(_,offset)=>videos[(page+offset)%videos.length])};
}
