"use client";

import {useTranslations} from 'next-intl';
import {useMediaNetwork} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {ErrorState} from '@/shared/components/common/ErrorState';
import {Skeleton} from '@/shared/components/ui/Skeleton';
import {publicationColumnsPath} from '../utils/column-paths';
import {ColumnIcon} from './ColumnIcon';

export function ColumnsDirectory(){
  const t=useTranslations('publicationColumns');
  const query=useMediaNetwork();
  return <section className="publication-columns columns-directory"><p className="columns-kicker">{t('kicker')}</p><h1>{t('chooseMedia')}</h1><p>{t('directoryDescription')}</p>
    {query.isLoading?<Skeleton className="mt-8 h-48 w-full"/>:null}
    {query.isError?<ErrorState onRetry={()=>void query.refetch()}/>:null}
    <div className="columns-directory-grid">{query.data?.filter(media=>media.is_enabled).map(media=><Link key={media.id} href={publicationColumnsPath(media.slug)}><ColumnIcon/><span>{t('title',{media:media.name})}</span><span aria-hidden="true">→</span></Link>)}</div>
  </section>;
}
