"use client";
import {type ReactNode,type CSSProperties} from 'react';
import {useLocale,useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {useMediaNetwork,useRouteMedia,PublicationContext} from '../hooks/useMedia';
import {mediaCopy} from '../copy';
import type {MediaProfile} from '../types';
import {PublicationHeader} from './PublicationHeader';

function publicationColors(color: string): CSSProperties {
 const brand = /^#[\da-f]{6}$/i.test(color) ? color : '#315d88';
 const brandChannels = [1, 3, 5].map(offset => parseInt(brand.slice(offset, offset + 2), 16));
 const luminance = (rgb: number[]) => rgb.reduce((sum, channel, index) => {
  const s = channel / 255;
  return sum + (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
   * [0.2126, 0.7152, 0.0722][index];
 }, 0);
 let accent = brandChannels;
 while (1.05 / (luminance(accent) + 0.05) < 4.8) {
  accent = accent.map(channel => Math.floor(channel * 0.95));
 }
 return {
  '--publication-brand-color': brand,
  '--publication-accent': '#' + accent.map(channel => channel.toString(16).padStart(2, '0')).join(''),
 } as CSSProperties;
}

export function PublicationBoundary({children,fallback}:{children:ReactNode;fallback:ReactNode}){
 const {data:media,isLoading}=useRouteMedia();
 if(isLoading)return <main className="min-h-screen bg-white" aria-busy="true" aria-label="Loading publication"><div className="mx-auto max-w-[1456px] px-3 py-8"><div className="h-24 animate-pulse bg-slate-100 motion-reduce:animate-none"/></div></main>;
 if(!media?.is_enabled)return fallback;
 return <PublicationContext.Provider value={media}><div className="publication" style={publicationColors(media.accent_color)}>
  <PublicationHeader media={media}/><main data-publication-content>{children}</main><PublicationFooter media={media}/>
 </div></PublicationContext.Provider>;
}
function PublicationFooter({media}:{media:MediaProfile}){
 const {data:network=[]}=useMediaNetwork();const lang=useLocale();const t=mediaCopy(lang,media.name);const footer=useTranslations('footer');
 return <footer className="publication-footer"><div className="publication-container"><div className="publication-footer-grid"><div><strong>{media.display_name}</strong><p>{t.endorsement}</p><p>{t.footer}</p></div><div><h2>{t.editorial}</h2><Link href="/about">{footer('about')}</Link><Link href="/contact">{footer('contact')}</Link></div><div><h2>{t.network}</h2>{network.filter(item=>item.is_enabled).map(item=><Link key={item.id} href={`/categories/${item.slug}`}>{item.name}</Link>)}</div><div><h2>{t.information}</h2><Link href="/privacy">{footer('privacy')}</Link><Link href="/terms">{footer('terms')}</Link></div></div><p className="publication-copyright">© {new Date().getFullYear()} EGI Media</p></div></footer>;
}
