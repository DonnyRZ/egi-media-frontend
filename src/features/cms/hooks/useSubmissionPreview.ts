"use client";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCurationPreview } from "@/features/curation/service";
import { fetchMediaProfile } from "@/features/media/services/media.service";
import { PREVIEW_PREFIX } from "@/features/curation/preview-storage";
import type { SubmissionDetail } from "@/features/cms/types/submission.types";
export function useSubmissionPreview(entry:SubmissionDetail,open:boolean) {
  const [src,setSrc]=useState(""),[ready,setReady]=useState(false);
  const query=useQuery({queryKey:["cms","submission-preview",entry.id],enabled:open&&entry.kind==="curation",retry:false,queryFn:async()=>{
    const request=entry.request!;
    if(request.page_key==="home")return {url:"/id",media:undefined};
    const [profile,media]=await Promise.all([fetchMediaProfile(request.page_key,true),fetchCurationPreview(request.page_key,{revision:0,media_version:request.base_media_version,slots:request.slots})]);
    return {url:`/id/categories/${profile.slug}`,media};
  }});
  useEffect(()=>{if(!open||!query.data||!entry.after)return;
    const token=crypto.randomUUID();sessionStorage.setItem(PREVIEW_PREFIX+token,JSON.stringify({...entry.after,page:entry.request!.page_key,createdAt:Date.now(),media:query.data.media}));
    setReady(false);setSrc(`${query.data.url}?cms_preview=${token}&preview=1`);
    return ()=>{sessionStorage.removeItem(PREVIEW_PREFIX+token);setSrc("");};
  },[open,query.data,entry.after,entry.request]);
  return {query,src,ready,setReady};
}
