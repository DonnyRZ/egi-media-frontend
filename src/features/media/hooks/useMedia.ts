"use client";
import {createContext,useContext,useEffect,useMemo,useState} from 'react';
import {useCurationPreview} from '@/features/curation/useCurationPreview';
import {applyMedia} from '@/features/curation/media-selection';
import {useLocale} from 'next-intl';
import {useQuery} from '@tanstack/react-query';
import {usePathname} from '@/i18n/navigation';
import {fetchMediaList,resolveMedia,fetchMediaLanding} from '../services/media.service';
import type {MediaProfile} from '../types';
export const PublicationContext=createContext<MediaProfile|null>(null);
export const usePublication=()=>useContext(PublicationContext);
export function useMediaDirectory(lang='id'){return useQuery({queryKey:['media','network',lang],queryFn:()=>fetchMediaList(lang),staleTime:60_000});}
export function useMediaNetwork(){return useMediaDirectory(useLocale());}
export function useRouteMedia(){
 const pathname=usePathname();const lang=useLocale();const [,kind,key]=pathname.split('/');
 return useQuery({queryKey:['media','route',kind,key,lang],queryFn:()=>resolveMedia(kind,decodeURIComponent(key),lang),
  enabled:Boolean(key&&['categories','topics','articles','kolom'].includes(kind)),staleTime:60_000,refetchOnWindowFocus:true});
}
export function useCompactMedia(){
 const [compact,setCompact]=useState<boolean|null>(null);
 useEffect(()=>{const mq=matchMedia('(width < 1024px), (width < 1200px) and (height <= 500px)');const update=()=>setCompact(mq.matches);update();mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);},[]);
 return compact;
}
export function useMediaLanding(id:string){
 const lang=useLocale();const compact=useCompactMedia();
 const preview=useCurationPreview(id);
 const query=useQuery({queryKey:['media','landing',id,lang,compact],queryFn:()=>fetchMediaLanding(id,lang,compact?'compact':'desktop'),enabled:compact!==null,
  refetchInterval:()=>document.visibilityState==='visible'?60_000:false,
  refetchIntervalInBackground:false,refetchOnWindowFocus:true,refetchOnReconnect:true});
 const data=useMemo(()=>query.data&&preview?applyMedia(preview.media??query.data,preview):query.data,[query.data,preview]);
 return {query:{...query,data},compact,lang,preview};
}
