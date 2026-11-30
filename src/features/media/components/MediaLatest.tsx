"use client";

import {useEffect,useRef,useState,type CSSProperties} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {useCarouselGestures} from '@/features/homepage/hooks/useCarouselGestures';
import type {useHighlightSnapshot} from '@/features/homepage/hooks/useHighlightSnapshot';
import {MediaStory} from './MediaStory';
import {MediaViralSidebar} from './MediaViralSidebar';
import {useLatestCarousel} from '../hooks/useLatestCarousel';
import {mediaCopy} from '../copy';
import type {MediaArticle,MediaLanding} from '../types';

function LatestSlides({items,compact,direction,onAnimating}:{items:MediaArticle[];compact:boolean|null;direction:number;onAnimating:(value:boolean)=>void}){
  const key=items.map(article=>article.id).join(',');
  const last=useRef(items);
  const [slide,setSlide]=useState({key,previous:null as MediaArticle[]|null,entering:false,direction});
  if(slide.key!==key)setSlide({key,previous:last.current,entering:true,direction});
  last.current=items;
  const moving=Boolean(slide.previous);
  useEffect(()=>{
    if(!moving)return;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setSlide(current=>({...current,previous:null,entering:false}));return;}
    onAnimating(true);
    let second=0;
    const first=requestAnimationFrame(()=>{second=requestAnimationFrame(()=>setSlide(current=>({...current,entering:false})));});
    const timer=setTimeout(()=>{setSlide(current=>({...current,previous:null,entering:false}));onAnimating(false);},380);
    return()=>{cancelAnimationFrame(first);cancelAnimationFrame(second);clearTimeout(timer);onAnimating(false);};
  },[slide.key,moving,onAnimating]);
  const panels=slide.previous?(slide.direction>0?[{items:slide.previous,old:true},{items,old:false}]:[{items,old:false},{items:slide.previous,old:true}]):[{items,old:false}];
  const offset=moving?(slide.direction>0?(slide.entering?0:-100):(slide.entering?-100:0)):0;
  return <div className="media-latest-slide-track" data-moving={moving?'true':undefined} data-entering={slide.entering?'true':undefined} style={{transform:`translate3d(${offset}%,0,0)`}}>
    {panels.map(panel=><div key={panel.items.map(article=>article.id).join(',')} className="media-latest-slide" inert={panel.old} aria-hidden={panel.old?true:undefined}>
      <div className="media-latest-grid">{panel.items.map(article=><MediaStory key={article.id} article={article} variant={compact?'horizontal':'card'}/>)}</div>
    </div>)}
  </div>;
}

function Chevron({previous=false}:{previous?:boolean}){
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={previous?'m14 6-6 6 6 6':'m10 6 6 6-6 6'}/></svg>;
}

type CarouselInteraction=Pick<ReturnType<typeof useHighlightSnapshot>,'frameRef'|'setFocused'|'gesture'|'endGesture'>;
export function MediaLatest({data,compact,interaction}:{data:MediaLanding;compact:boolean|null;interaction:CarouselInteraction}){
  const t=mediaCopy(useLocale());const a11y=useTranslations('homepageHighlights');
  const carousel=useLatestCarousel(data);
  const area=useRef<HTMLDivElement>(null);const [height,setHeight]=useState(0);
  const [direction,setDirection]=useState(1);const [animating,setAnimating]=useState(false);
  const controls=useRef<HTMLDivElement>(null);const [dotCapacity,setDotCapacity]=useState(3);
  const multiple=carousel.count>1;
  useEffect(()=>{
    const node=controls.current;if(!node)return;
    const measure=()=>setDotCapacity(Math.max(3,Math.min(7,Math.floor((node.clientWidth-112)/44))));
    const observer=new ResizeObserver(measure);observer.observe(node);measure();return()=>observer.disconnect();
  },[compact,multiple]);
  const dotStart=Math.max(1,Math.min(carousel.page-Math.floor(dotCapacity/2),carousel.count-dotCapacity+1));
  const dots=Array.from({length:Math.min(dotCapacity,carousel.count)},(_,index)=>dotStart+index);
  const positionLabel=(page:number)=>t.page.replace('{current}',String(page)).replace('{total}',String(Math.max(1,carousel.count)));
  const changePage=(requested:number)=>{
    if(carousel.busy||animating||carousel.count<=1)return;
    const page=((requested-1+carousel.count)%carousel.count)+1;
    if(page===carousel.page)return;
    setHeight(current=>Math.max(current,area.current?.getBoundingClientRect().height||0));
    setDirection(requested>carousel.page?1:-1);
    carousel.goTo(page);
  };
  const gestures=useCarouselGestures(direction=>changePage(carousel.page+direction));
  if(!data.latest.length||(!carousel.count&&!carousel.busy&&!carousel.error))return null;
  return <section className="media-latest publication-container" aria-labelledby="media-latest-heading">
    <header className="media-heading"><h2 id="media-latest-heading" className="media-section-title">{t.latest}</h2></header>
    <div className="media-latest-layout" ref={interaction.frameRef}
        onFocusCapture={()=>interaction.setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))interaction.setFocused(false);}}
      >
      <div className="media-latest-carousel" role="region" aria-roledescription="carousel" aria-label={t.latest} tabIndex={carousel.count>1?0:undefined}
        onPointerDownCapture={interaction.gesture} onPointerMoveCapture={event=>{if(event.buttons)interaction.gesture();}} onPointerUpCapture={interaction.endGesture} onPointerCancelCapture={interaction.endGesture} onWheelCapture={interaction.gesture}
        onKeyDown={event=>{
          if(event.altKey||event.ctrlKey||event.metaKey||(event.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]'))return;
          if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
            event.preventDefault();changePage(carousel.page+(event.key==='ArrowLeft'?-1:1));
          }
        }}>
        <div id="media-latest-page" ref={area} className="media-latest-viewport" style={{'--latest-page-height':`${height}px`} as CSSProperties} aria-busy={carousel.busy} {...gestures}>
          <LatestSlides items={carousel.items} compact={compact} direction={direction} onAnimating={setAnimating}/>
        </div>
        {multiple?<div ref={controls} className="media-latest-controls">
          <button type="button" className="media-latest-arrow" disabled={carousel.busy||animating} aria-label={a11y('previous')} aria-controls="media-latest-page" onClick={()=>changePage(carousel.page-1)}><Chevron previous/></button>
          <div className="media-latest-dots">{dots.map((page,index)=><button key={page} type="button" className="media-latest-dot" data-more={(index===0&&page>1)||(index===dots.length-1&&page<carousel.count)?'true':undefined} disabled={carousel.busy||animating} aria-label={positionLabel(page)} aria-current={carousel.page===page?'true':undefined} onClick={()=>changePage(page)}><span/></button>)}</div>
          <button type="button" className="media-latest-arrow" disabled={carousel.busy||animating} aria-label={a11y('next')} aria-controls="media-latest-page" onClick={()=>changePage(carousel.page+1)}><Chevron/></button>
        </div>:null}
        <span className="sr-only" role="status" aria-live="polite" aria-atomic="true">{positionLabel(carousel.page)}</span>
        {carousel.error?<p className="media-latest-error" role="alert">{t.stale} <button type="button" onClick={carousel.retry}>{t.retry}</button></p>:null}
      </div>
      <MediaViralSidebar data={data}/>
    </div>
  </section>;
}
