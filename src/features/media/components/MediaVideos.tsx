"use client";

import {useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {VideoEmbed} from '@/features/videos/components/VideoEmbed';
import {VideoCardFrame} from '@/features/videos/components/VideoCardFrame';
import {useMediaTrack} from '../hooks/useMediaTrack';
import {useHighlightSnapshot} from '@/features/homepage/hooks/useHighlightSnapshot';
import {selectVideoPage} from '../video-carousel';
import {mediaCopy} from '../copy';
import type {MediaLanding} from '../types';

export function MediaVideos({data,compact,preview=false}:{data:MediaLanding;compact:boolean|null;preview?:boolean}){
  const t=mediaCopy(useLocale(),data.media.name);const a11y=useTranslations('homepageHighlights');
  const [anchor,setAnchor]=useState<string|null>(data.videos[0]?.id??null);
  const [playing,setPlaying]=useState(false);
  const [previewPage,setPreviewPage]=useState(0);
  // An open player keeps its source list until the reader moves the carousel.
  const [playbackVideos,setPlaybackVideos]=useState(data.videos);
  if(!playing&&playbackVideos!==data.videos)setPlaybackVideos(data.videos);
  const interaction=useHighlightSnapshot(playbackVideos,Date.parse(data.latest_pagination.as_of));
  const videos=preview?data.videos:interaction.snapshot??playbackVideos;
  const carousel=selectVideoPage(videos,preview?data.videos[previewPage]?.id??null:anchor,compact);
  const label=(page:number)=>t.page.replace('{current}',String(page+1)).replace('{total}',String(carousel.count));
  const changePage=(page:number)=>{
    if(page<0||page>=carousel.count||page===carousel.page)return;
    setPlaying(false);setAnchor(videos[page].id);setPreviewPage(page);
  };
  const track=useMediaTrack({position:carousel.page,count:videos.length,visible:carousel.size,gap:20,onChange:changePage});
  // A bounded dot window keeps controls inside even a 320px viewport.
  const capacity=compact?3:7;
  const start=Math.max(0,Math.min(carousel.page-Math.floor(capacity/2),carousel.count-capacity));
  const dots=Array.from({length:Math.min(capacity,carousel.count)},(_,index)=>start+index);
  if(!videos.length)return null;
  return <section className="media-videos" aria-labelledby="media-videos-heading"><div className="publication-container">
    <header className="media-heading"><h2 id="media-videos-heading" className="media-section-title">{t.videos}</h2></header>
    <div ref={interaction.frameRef} className="media-video-carousel" role="region" aria-roledescription="carousel" aria-label={t.videos} tabIndex={carousel.count>1?0:undefined}
      onFocusCapture={()=>interaction.setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))interaction.setFocused(false);}}
      onPointerDownCapture={interaction.gesture} onPointerUpCapture={interaction.endGesture} onPointerCancelCapture={interaction.endGesture} onWheelCapture={interaction.gesture}
      onKeyDown={event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||(event.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]'))return;
        if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
          event.preventDefault();track.goTo(carousel.page+(event.key==='ArrowLeft'?-1:1));
        }
      }}>
      <div ref={track.viewportRef} id="media-video-page" className="media-video-viewport" data-dragging={track.dragging?'true':undefined} {...track.handlers}>
        <div className="media-video-grid media-video-track" style={track.trackStyle} onTransitionEnd={track.onTransitionEnd}>
          {track.slides.map(slot=>{
            const video=videos[slot.index];const visible=slot.visible;
            return <div key={`${video.id}:${slot.key}`} className="media-video-slide" inert={!visible} aria-hidden={visible?undefined:true}>
              <VideoCardFrame media={<VideoEmbed key={`${video.id}-${carousel.page}-${compact}`} video={video} posterSizes="(max-width: 1023px) 100vw, 33vw" onPlay={()=>setPlaying(true)}/>}>
                <h3><Link href={`/videos/watch/${video.id}`}>{video.title}</Link></h3>
              </VideoCardFrame>
            </div>;
          })}
        </div>
      </div>
      {carousel.count>1?<div className="media-latest-controls media-video-controls">
        <button type="button" className="media-latest-arrow" disabled={track.settling} aria-label={a11y('previous')} aria-controls="media-video-page" onClick={()=>track.goTo(carousel.page-1)}><Chevron previous/></button>
        <div className="media-latest-dots">{dots.map((page,index)=><button key={page} type="button" className="media-latest-dot" disabled={track.settling} aria-label={label(page)} aria-controls="media-video-page" aria-current={carousel.page===page?'true':undefined} data-more={(index===0&&page>0)||(index===dots.length-1&&page<carousel.count-1)?'true':undefined} onClick={()=>track.goTo(page)}><span/></button>)}</div>
        <button type="button" className="media-latest-arrow" disabled={track.settling} aria-label={a11y('next')} aria-controls="media-video-page" onClick={()=>track.goTo(carousel.page+1)}><Chevron/></button>
      </div>:null}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{label(carousel.page)}</span>
    </div>
  </div></section>;
}

function Chevron({previous=false}:{previous?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={previous?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}/></svg>;
}
