"use client";

import {useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type MouseEvent,type PointerEvent,type TransitionEvent} from 'react';

interface TrackOptions {
  position:number;
  count:number;
  visible:number;
  gap:number;
  onChange:(position:number)=>void;
}

/** Measured pixel movement, captured drags, and a single snap per gesture. */
export function useMediaTrack(options:TrackOptions){
  const viewportRef=useRef<HTMLDivElement>(null);
  const current=useRef(options);current.current=options;
  const [width,setWidth]=useState(0);
  const [drag,setDrag]=useState(0);
  const [dragging,setDragging]=useState(false);
  const pending=useRef<number|null>(null);
  const [motion,setMotion]=useState({position:options.position,count:options.count,visible:options.visible,physical:options.position,snap:true});
  if(motion.position!==options.position||motion.count!==options.count||motion.visible!==options.visible){
    const resized=motion.count!==options.count||motion.visible!==options.visible;
    setMotion({position:options.position,count:options.count,visible:options.visible,physical:resized?options.position:pending.current??options.position,snap:resized});
    pending.current=null;
  }
  const looping=options.count>options.visible;
  const buffer=looping?options.visible:0;
  const settle=useCallback(()=>setMotion(value=>value.physical===value.position?value:{...value,physical:value.position,snap:true}),[]);
  // Boundary copies let the track move in the same direction, then reset invisibly.
  useEffect(()=>{
    if(motion.physical===motion.position)return;
    const timer=setTimeout(settle,matchMedia('(prefers-reduced-motion: reduce)').matches?0:400);
    return()=>clearTimeout(timer);
  },[motion.physical,motion.position,settle]);
  const goTo=(next:number)=>{
    const {count,position,onChange}=current.current;
    if(count<=current.current.visible||motion.physical!==motion.position)return;
    const normalized=((next%count)+count)%count;
    if(normalized===position)return;
    pending.current=next<0?-1:next>=count?count:normalized;
    onChange(normalized);
  };
  const navigate=useRef(goTo);navigate.current=goTo;
  const pointer=useRef<{id:number;x:number;y:number;time:number;horizontal:boolean}|null>(null);
  const suppressClick=useRef(false);
  const clickTimer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  const wheel=useRef({distance:0,time:0,moved:0});
  const available=options.count>0;

  useLayoutEffect(()=>{
    const node=viewportRef.current;if(!node)return;
    const measure=()=>setWidth(node.getBoundingClientRect().width);
    measure();const observer=new ResizeObserver(measure);observer.observe(node);
    return()=>observer.disconnect();
  },[available]);
  useEffect(()=>()=>clearTimeout(clickTimer.current),[]);
  useEffect(()=>{
    const node=viewportRef.current;if(!node)return;
    const onWheel=(event:WheelEvent)=>{
      if(event.ctrlKey||current.current.count<=current.current.visible)return;
      const dx=event.shiftKey&&!event.deltaX?event.deltaY:event.deltaX;
      if(!event.shiftKey&&Math.abs(dx)<=Math.abs(event.deltaY))return;
      event.preventDefault();
      const now=Date.now();
      if(now-wheel.current.time>200)wheel.current.distance=0;
      wheel.current.time=now;wheel.current.distance+=dx;
      if(Math.abs(wheel.current.distance)<40||now-wheel.current.moved<420)return;
      const next=current.current.position+(wheel.current.distance>0?1:-1);
      navigate.current(next);
      wheel.current={distance:0,time:now,moved:now};
    };
    node.addEventListener('wheel',onWheel,{passive:false});
    return()=>node.removeEventListener('wheel',onWheel);
  },[available]);

  const reset=()=>{pointer.current=null;setDrag(0);setDragging(false);};
  const onPointerDown=(event:PointerEvent<HTMLDivElement>)=>{
    if(event.isPrimary===false||event.button!==0||current.current.count<=current.current.visible||motion.physical!==motion.position)return;
    clearTimeout(clickTimer.current);suppressClick.current=false;
    pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY,time:Date.now(),horizontal:false};
  };
  const onPointerMove=(event:PointerEvent<HTMLDivElement>)=>{
    const start=pointer.current;if(!start||event.pointerId!==start.id)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(!start.horizontal){
      if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){reset();return;}
      if(Math.abs(dx)<8)return;
      start.horizontal=true;suppressClick.current=true;setDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if(event.cancelable)event.preventDefault();
    setDrag(Math.max(-width,Math.min(width,dx)));
  };
  const onPointerUp=(event:PointerEvent<HTMLDivElement>)=>{
    const start=pointer.current;if(!start||event.pointerId!==start.id)return;
    const dx=event.clientX-start.x;
    const elapsed=Math.max(1,Date.now()-start.time);
    const threshold=Math.max(24,Math.min(64,width*.08));
    if(start.horizontal&&(Math.abs(dx)>=threshold||(Math.abs(dx)>14&&Math.abs(dx)/elapsed>.45))){
      const next=current.current.position+(dx<0?1:-1);
      navigate.current(next);
    }
    if(start.horizontal){
      suppressClick.current=true;
      clickTimer.current=setTimeout(()=>{suppressClick.current=false;},350);
    }
    reset();
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const onClickCapture=(event:MouseEvent)=>{
    if(suppressClick.current){event.preventDefault();event.stopPropagation();suppressClick.current=false;}
  };
  const step=(width+options.gap)/options.visible;
  const slides=Array.from({length:options.count+buffer*2},(_,slot)=>{
    const physical=slot-buffer;
    return {key:physical,index:((physical%options.count)+options.count)%options.count,visible:physical>=motion.physical&&physical<motion.physical+options.visible};
  });
  return {viewportRef,dragging,goTo,slides,settling:motion.physical!==motion.position,onTransitionEnd:(event:TransitionEvent<HTMLDivElement>)=>{if(event.target===event.currentTarget&&event.propertyName==='transform')settle();},trackStyle:{transform:`translate3d(${drag-(motion.physical+buffer)*step}px,0,0)`,transition:motion.snap?'none':undefined} as CSSProperties,
    handlers:{onPointerDown,onPointerMove,onPointerUp,onPointerCancel:reset,onLostPointerCapture:reset,onClickCapture,
      onDragStart:(event:MouseEvent)=>event.preventDefault()}};
}
