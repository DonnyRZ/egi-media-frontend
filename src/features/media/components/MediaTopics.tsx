"use client";

import {useState} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {useMediaTrack} from '../hooks/useMediaTrack';
import {useHighlightSnapshot} from '@/features/homepage/hooks/useHighlightSnapshot';
import {MediaStory} from './MediaStory';
import {mediaCopy} from '../copy';
import type {MediaLanding} from '../types';

export function MediaTopics({data,compact}:{data:MediaLanding;compact:boolean|null}){
  const t=mediaCopy(useLocale());const a11y=useTranslations('homepageHighlights');
  const interaction=useHighlightSnapshot(data.modules,Date.parse(data.latest_pagination.as_of));
  const modules=interaction.snapshot??data.modules;
  const [anchor,setAnchor]=useState<string|null>(modules[0]?.topic.id??null);
  const visibleCount=compact?1:2;
  const count=modules.length?(modules.length>visibleCount?modules.length:1):0;
  const position=Math.min(Math.max(0,modules.findIndex(module=>module.topic.id===anchor)),Math.max(0,count-1));
  const changePosition=(next:number)=>{
    if(next<0||next>=count||next===position)return;
    setAnchor(modules[next].topic.id);
  };
  const track=useMediaTrack({position,count:modules.length,visible:visibleCount,gap:56,onChange:changePosition});
  const capacity=compact?3:7;
  const start=Math.max(0,Math.min(position-Math.floor(capacity/2),count-capacity));
  const dots=Array.from({length:Math.min(capacity,count)},(_,index)=>start+index);
  const label=(index:number)=>t.page.replace('{current}',String(index+1)).replace('{total}',String(count));
  if(!modules.length)return null;
  return <section className="media-topic-sections publication-container" aria-label={t.topics}>
    <div ref={interaction.frameRef} className="media-topic-carousel" role="region" aria-roledescription="carousel" aria-label={t.topics} tabIndex={count>1?0:undefined}
      onFocusCapture={()=>interaction.setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))interaction.setFocused(false);}}
      onPointerDownCapture={interaction.gesture} onPointerUpCapture={interaction.endGesture} onPointerCancelCapture={interaction.endGesture} onWheelCapture={interaction.gesture}
      onKeyDown={event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||(event.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]'))return;
        if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
          event.preventDefault();track.goTo(position+(event.key==='ArrowLeft'?-1:1));
        }
      }}>
      <div ref={track.viewportRef} id="media-topic-viewport" className="media-topic-viewport" data-dragging={track.dragging?'true':undefined} {...track.handlers}>
        <div className="media-topic-track" style={track.trackStyle} onTransitionEnd={track.onTransitionEnd}>
          {track.slides.map(slot=>{
            const topicModule=modules[slot.index];const visible=slot.visible;
            return <section className="media-topic-module" key={`${topicModule.topic.id}:${slot.key}`} inert={!visible} aria-hidden={visible?undefined:true} aria-labelledby={`media-topic-${topicModule.topic.id}-${slot.key}`}>
              <header className="media-heading"><h2 className="media-section-title" id={`media-topic-${topicModule.topic.id}-${slot.key}`}>{topicModule.topic.name}</h2><Link className="media-pill" href={`/topics/${topicModule.topic.slug}`}>{t.view}</Link></header>
              <MediaStory article={topicModule.articles[0]}/>
              <div className="media-topic-companions">{topicModule.articles.slice(1).map(article=><MediaStory key={article.id} article={article} variant="horizontal"/>)}</div>
            </section>;
          })}
        </div>
      </div>
      {count>1?<div className="media-latest-controls media-topic-controls">
        <button type="button" className="media-latest-arrow" disabled={track.settling} aria-label={a11y('previous')} aria-controls="media-topic-viewport" onClick={()=>track.goTo(position-1)}><Chevron previous/></button>
        <div className="media-latest-dots">{dots.map((index,dot)=><button type="button" key={index} className="media-latest-dot" disabled={track.settling} aria-label={label(index)} aria-current={position===index?'true':undefined} aria-controls="media-topic-viewport" data-more={(dot===0&&index>0)||(dot===dots.length-1&&index<count-1)?'true':undefined} onClick={()=>track.goTo(index)}><span/></button>)}</div>
        <button type="button" className="media-latest-arrow" disabled={track.settling} aria-label={a11y('next')} aria-controls="media-topic-viewport" onClick={()=>track.goTo(position+1)}><Chevron/></button>
      </div>:null}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{label(position)}</span>
    </div>
  </section>;
}

function Chevron({previous=false}:{previous?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={previous?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}/></svg>;
}
