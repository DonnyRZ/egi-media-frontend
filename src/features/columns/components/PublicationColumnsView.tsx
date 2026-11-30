"use client";

import {useTranslations} from 'next-intl';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {PublicationColumnsListing} from './PublicationColumnsListing';
import {ColumnsContribution} from './ColumnsContribution';
import {useAuthStore} from '@/features/auth/stores/auth.store';
import {publicationColumnsPath} from '../utils/column-paths';

export function PublicationColumnsView(){
  const t=useTranslations('publicationColumns');
  const media=usePublication();
  const signedIn=useAuthStore(state=>state.isHydrated&&state.isAuthenticated);
  const account=useTranslations('columnsPage');
  if(!media)return <div className="publication-columns columns-state"><p>{t('mediaUnavailable')}</p><Link href="/kolom">{t('chooseMedia')}</Link></div>;
  return <div className="publication-columns">
    <nav className="columns-breadcrumb" aria-label={t('breadcrumb')}><Link href={`/categories/${media.slug}`}>{media.display_name}</Link><span aria-hidden="true">›</span><span aria-current="page">{t('label')}</span></nav>
    <header className="columns-page-heading"><div><p className="columns-kicker">{t('kicker')}</p><h1>{t('title',{media:media.name})}</h1><p>{t('description')}</p></div><div className="columns-heading-actions"><ColumnsContribution compact/>{signedIn?<Link href={`${publicationColumnsPath(media.slug)}/saya`}>{account('myColumnsCta')}</Link>:null}</div></header>
    <PublicationColumnsListing/>
  </div>;
}
