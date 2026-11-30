"use client";
import {useLocale} from 'next-intl';
import {NativeAdSlot} from '@/features/ads/components/NativeAdSlot';
import {useActiveAd} from '@/features/ads/hooks/useActiveAd';
import {MediaStory} from './MediaStory';
import {mediaCopy} from '../copy';
import type {MediaLanding} from '../types';

export function MediaViralSidebar({data}:{data:MediaLanding}){
  const t=mediaCopy(useLocale());
  const {data:ad}=useActiveAd('MEDIA_VIRAL','category',data.media.id);
  const stories=data.viral||[];
  if(!stories.length&&!ad)return null;
  return <aside className="media-latest-sidebar" aria-label={t.viral}>
    {stories.length?<section aria-labelledby="media-viral-heading">
      <header className="media-heading media-viral-heading"><h2 id="media-viral-heading" className="media-section-title">{t.viral}</h2></header>
      <div className="media-viral-list">{stories.map(article=><MediaStory key={article.id} article={article} variant="horizontal" showMetadata={false}/>)}</div>
    </section>:null}
    <div className="media-viral-ad"><NativeAdSlot placement="MEDIA_VIRAL" scope="category" categoryId={data.media.id}/></div>
  </aside>;
}
