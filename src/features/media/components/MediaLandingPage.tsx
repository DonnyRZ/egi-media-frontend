"use client";
import {useMediaLanding} from '../hooks/useMedia';
import {mediaCopy} from '../copy';
import {MediaOpening} from './MediaLandingSections';
import {MediaTopics} from './MediaTopics';
import {MediaVideos} from './MediaVideos';
import {MediaLatest} from './MediaLatest';
import {useHighlightSnapshot} from '@/features/homepage/hooks/useHighlightSnapshot';
export function MediaLandingPage({mediaKey}:{mediaKey:string}){
 const {query,compact,lang,preview}=useMediaLanding(mediaKey);const t=mediaCopy(lang);
 const interaction=useHighlightSnapshot(query.data,query.dataUpdatedAt);const data=preview?query.data:interaction.snapshot;
 if(!data)return <div className="publication-container media-loading" role={query.isError?'alert':'status'}>{query.isError?<><p>{t.stale}</p><button className="media-pill" onClick={()=>void query.refetch()}>{t.retry}</button></>:<><div className="media-skeleton"/>{t.loading}</>}</div>;
 return <><h1 className="sr-only">{data.media.display_name}</h1>{query.isError?<div role="status" className="publication-container">{t.stale} <button onClick={()=>void query.refetch()}>{t.retry}</button></div>:null}
  <MediaOpening data={data}/>
  <MediaLatest key={`latest:${mediaKey}:${lang}:${compact}`} data={data} compact={compact} interaction={interaction}/>
  <MediaTopics key={`topics:${mediaKey}:${lang}`} data={data} compact={compact}/>
  <MediaVideos key={`videos:${mediaKey}:${lang}`} data={data} compact={compact} preview={Boolean(preview)}/>
 </>;
}
