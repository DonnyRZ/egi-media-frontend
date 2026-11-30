"use client";

import {useCallback, useEffect, useRef, useState} from 'react';
import {useLocale} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {NativeAdSlot} from '@/features/ads/components/NativeAdSlot';
import {LanguageSwitcher} from '@/features/language/components/LanguageSwitcher';
import {useOutsideClick} from '@/shared/hooks/useOutsideClick';
import {mediaCopy} from '../copy';
import type {MediaProfile} from '../types';

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>;
}

function HomeIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/></svg>;
}

function MenuIcon({open}: {open: boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7">{open?<path d="m5 5 14 14M5 19 19 5"/>:<path d="M3 5h18M3 12h18M3 19h18"/>}</svg>;
}

function PublicationLogo({media}: {media: MediaProfile}) {
  const approvedArtwork = media.logo_url?.includes('/images/publications/');
  const fittedArtwork = approvedArtwork || media.logo_url?.includes('/network-');
  const logoClass = approvedArtwork ? ' publication-logo-fitted' : fittedArtwork ? ' publication-logo-trimmed' : '';
  return <Link href={`/categories/${media.slug}`} className={`publication-logo${logoClass}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    {media.logo_url?<img src={media.logo_url} alt={media.display_name} />:<strong>{media.display_name}</strong>}
  </Link>;
}

function PublicationSearch({media, mobile = false}: {media: MediaProfile; mobile?: boolean}) {
  const locale = useLocale();
  const t = mediaCopy(locale);
  const inputRef = useRef<HTMLInputElement>(null);
  const label = `${t.search} ${media.name.toLocaleLowerCase(locale)}`;
  useEffect(() => {if (mobile) inputRef.current?.focus();}, [mobile]);
  return <form action={`/${locale}/search`} role="search" aria-label={label} className={mobile?'publication-mobile-search':'publication-search-field'}>
    <button type="submit" aria-label={label}><SearchIcon/></button>
    <input ref={inputRef} name="q" type="search" aria-label={label} placeholder={label} required/>
    <input type="hidden" name="category_id" value={media.id}/>
  </form>;
}

export function PublicationHeader({media}: {media: MediaProfile}) {
  const locale = useLocale();
  const t = mediaCopy(locale);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {setOpen(false); setSearch(false);}, []);
  const toolbarRef = useOutsideClick<HTMLDivElement>(close);

  useEffect(() => {
    if (!open && !search) return;
    function onEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      close();
      (search?searchToggle:menuToggle).current?.focus();
    }
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open, search, close]);

  return <header className="publication-header">
    <div className="publication-banner site-top-banner" data-collapse-empty="true"><div className="site-top-banner-inner"><NativeAdSlot placement="LEADERBOARD" scope="category" categoryId={media.id}/></div></div>
    <div ref={toolbarRef} className="publication-toolbar-band">
      <div className="publication-toolbar">
        <div className="publication-header-left">
          <div className="publication-identity">
            <Link href="/" className="publication-home" aria-label={`${t.home} EGI Media`}><HomeIcon/></Link>
            <PublicationLogo media={media}/>
          </div>
          <nav className="publication-navigation" aria-label={t.navigation}><MediaTopicLinks media={media} onNavigate={close}/></nav>
        </div>
        <div className="publication-tools">
          <PublicationSearch media={media}/>
          <button ref={searchToggle} type="button" className="publication-search-toggle" onClick={()=>{setSearch(!search);setOpen(false);}} aria-expanded={search} aria-controls="publication-mobile-search" aria-label={t.search}><SearchIcon/></button>
          <div className="publication-language publication-language-desktop"><LanguageSwitcher/></div>
          <button ref={menuToggle} type="button" onClick={()=>{setOpen(!open);setSearch(false);}} aria-expanded={open} aria-controls="publication-menu" aria-label={t.menu}><MenuIcon open={open}/></button>
        </div>
      </div>
      {search?<div id="publication-mobile-search" className="publication-search-panel"><PublicationSearch media={media} mobile/></div>:null}
      {open?<nav id="publication-menu" className="publication-menu" aria-label={t.menu}>
        <div className="publication-menu-topics"><MediaTopicLinks media={media} onNavigate={close}/></div>
        <div className="publication-menu-links"><Link onClick={close} href="/videos">Video</Link><Link onClick={close} href="/kolom">Kolom</Link></div>
        <div className="publication-language publication-language-mobile"><LanguageSwitcher/></div>
      </nav>:null}
    </div>
  </header>;
}

function MediaTopicLinks({media, onNavigate}: {media: MediaProfile; onNavigate: () => void}) {
  const pathname = usePathname();
  const t = mediaCopy(useLocale());
  return <>
    <Link onClick={onNavigate} aria-current={pathname.startsWith('/categories/')?'page':undefined} href={`/categories/${media.slug}`}>{t.home}</Link>
    {media.topics.map(topic=><Link key={topic.id} onClick={onNavigate} aria-current={pathname===`/topics/${topic.slug}`?'page':undefined} href={`/topics/${topic.slug}`}>{topic.name}</Link>)}
  </>;
}
