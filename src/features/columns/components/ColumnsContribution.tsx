"use client";

import {useTranslations} from 'next-intl';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {publicationColumnsPath} from '../utils/column-paths';
import {ColumnIcon} from './ColumnIcon';

export function ColumnsContribution({compact=false}:{compact?:boolean}){
  const t=useTranslations('publicationColumns');
  const media=usePublication();
  if(!media)return null;
  return <aside className={`columns-contribution${compact?' columns-contribution-compact':''}`}>
    {!compact?<><h2>{t('contributeTitle')}</h2><p>{t('contributeDescription',{media:media.display_name})}</p></>:null}
    <Link className="columns-write-link" href={`${publicationColumnsPath(media.slug)}/tulis`}><ColumnIcon/>{t('write')}</Link>
  </aside>;
}
