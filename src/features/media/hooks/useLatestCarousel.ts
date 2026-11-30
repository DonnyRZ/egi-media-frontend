"use client";

import {useCallback,useEffect,useRef,useState} from 'react';
import {useLocale} from 'next-intl';
import {useQuery,useQueryClient} from '@tanstack/react-query';
import {fetchMediaLatestPage} from '../services/media.service';
import type {MediaLanding,MediaLatestPage,MediaLatestPagination} from '../types';

export function latestPageOptions(id:string,lang:string,pagination:MediaLatestPagination,page:number,anchor:string|null=null){
  return {
    queryKey:['media','latest-page',id,lang,pagination.page_size,pagination.as_of,[...pagination.exclude_ids].sort().join(','),page,anchor] as const,
    queryFn:({signal}:{signal:AbortSignal})=>fetchMediaLatestPage(id,lang,pagination,page,anchor,signal),
    staleTime:Infinity,gcTime:300_000,retry:1,
    refetchOnWindowFocus:false,refetchOnReconnect:false,
  };
}

export function useLatestCarousel(data:MediaLanding){
  const lang=useLocale();const client=useQueryClient();const pagination=data.latest_pagination;
  const scope=JSON.stringify([data.media.id,lang,pagination.page_size,pagination.as_of,[...pagination.exclude_ids].sort()]);
  const [selection,setSelection]=useState({scope,page:1,anchor:null as string|null});
  const visibleId=useRef<string|null>(data.latest[0]?.id||null);
  const options=latestPageOptions(data.media.id,lang,pagination,selection.page,selection.anchor);
  const initial:MediaLatestPage={items:data.latest,total:pagination.total,page:1,page_size:pagination.page_size};
  const query=useQuery({...options,enabled:selection.scope===scope,
    initialData:selection.page===1&&!selection.anchor&&selection.scope===scope?initial:undefined,
    placeholderData:(previous:MediaLatestPage|undefined)=>previous});
  const lastSuccessful=useRef<MediaLatestPage>(initial);

  useEffect(()=>{
    if(selection.scope!==scope)setSelection({scope,page:selection.page,anchor:visibleId.current});
  },[scope,selection.scope,selection.page]);

  useEffect(()=>{
    if(!query.data||query.isPlaceholderData||selection.scope!==scope)return;
    lastSuccessful.current=query.data;
    visibleId.current=query.data.items[0]?.id||null;
    if(selection.anchor||query.data.page!==selection.page){
      client.setQueryData(latestPageOptions(data.media.id,lang,pagination,query.data.page).queryKey,query.data);
      setSelection({scope,page:query.data.page,anchor:null});
    }
  },[client,data.media.id,lang,pagination,query.data,query.isPlaceholderData,scope,selection]);

  const total=query.data&&!query.isPlaceholderData&&selection.scope===scope?query.data.total:pagination.total;
  const count=Math.ceil(total/pagination.page_size);
  const shown=query.data||lastSuccessful.current;
  const page=shown.page;
  const busy=query.isFetching||selection.scope!==scope;
  const goTo=useCallback((next:number)=>{
    if(busy||next<1||next>count||next===page)return;
    setSelection({scope,page:next,anchor:null});
  },[busy,count,page,scope]);

  useEffect(()=>{
    if(busy||query.isError||!query.data||page>=count)return;
    void client.prefetchQuery(latestPageOptions(data.media.id,lang,pagination,page+1));
  },[busy,client,count,data.media.id,lang,page,pagination,query.data,query.isError]);

  const excluded=new Set(pagination.exclude_ids);
  const items=shown.items.filter(article=>!excluded.has(article.id));
  return {items,page,count,busy,error:query.isError,goTo,retry:()=>void query.refetch()};
}
