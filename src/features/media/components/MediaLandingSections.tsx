"use client";
import {useLocale} from 'next-intl';
import {NativeAdSlot} from '@/features/ads/components/NativeAdSlot';
import {MediaStory} from './MediaStory';
import {mediaCopy} from '../copy';
import type {MediaLanding} from '../types';
export function MediaOpening({data}:{data:MediaLanding}){
 const t=mediaCopy(useLocale());
 if(!data.lead)return null;
 return <section className="media-opening publication-container" aria-label={t.highlights}>
  <MediaStory article={data.lead} variant="lead" priority/>
  <div className="media-opening-side">{data.supporting.length?<><h2 className="media-section-title">{t.highlights}</h2><div className="media-supporting">{data.supporting.map(a=><MediaStory key={a.id} article={a} variant="horizontal"/>)}</div></>:null}
   <div className="media-opening-ad"><NativeAdSlot placement="HERO_BELOW" scope="category" categoryId={data.media.id}/></div>
  </div>
 </section>;
}
