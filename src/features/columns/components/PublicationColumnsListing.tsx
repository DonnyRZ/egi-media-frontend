"use client";

import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {useColumnsPage} from '../hooks/useColumnsPage';
import {publicationColumnsPath} from '../utils/column-paths';
import {PublicationColumnCard} from './PublicationColumnCard';
import {ColumnsContribution} from './ColumnsContribution';
import {usePublication} from '@/features/media/hooks/useMedia';
import {ErrorState} from '@/shared/components/common/ErrorState';
import {Pagination} from '@/shared/components/common/Pagination';
import {Skeleton} from '@/shared/components/ui/Skeleton';
import {Link,useRouter} from '@/i18n/navigation';

export function PublicationColumnsListing() {
  const t=useTranslations('publicationColumns');
  const media=usePublication();
  const params=useSearchParams();
  const router=useRouter();
  const page=Math.max(1,Number(params.get('page'))||1);
  const query=useColumnsPage(page,media?.id);
  const items=query.data?.items||[];
  const opening=page===1?items.slice(0,3):[];
  const recent=page===1?items.slice(3):items;
  const base=media?publicationColumnsPath(media.slug):'/kolom';
  function changeSort(value:string){
    const next=new URLSearchParams(params.toString());
    next.set('sort',value);next.delete('page');
    router.push(`${base}?${next}`);
  }
  if(query.isLoading)return <div className="columns-loading" aria-busy="true"><Skeleton className="h-72 w-full"/><Skeleton className="h-44 w-full"/></div>;
  if(query.isError)return <div className="columns-state"><ErrorState message={query.error?.message} onRetry={()=>void query.refetch()}/></div>;
  if(!items.length)return <section className="columns-empty"><span className="columns-empty-mark" aria-hidden="true">“</span><h2>{t('emptyTitle')}</h2><p>{t('emptyDescription')}</p><ColumnsContribution compact/></section>;
  return <>
    {opening.length?<section className={`columns-opening${opening.length===1?' columns-opening-single':''}`} aria-label={t('featured')}>
      <PublicationColumnCard column={opening[0]} variant="lead"/>
      {opening.length>1?<div className="columns-supporting">{opening.slice(1).map(column=><PublicationColumnCard key={column.id} column={column} variant="support"/>)}</div>:null}
    </section>:null}
    <div className="columns-recent-layout">
      <section className="columns-recent" aria-labelledby="columns-latest-heading">
        <div className="columns-section-heading"><h2 id="columns-latest-heading">{t('latest')}</h2><label>{t('sort')}<select value={params.get('sort')==='oldest'?'oldest':'latest'} onChange={event=>changeSort(event.target.value)}><option value="latest">{t('newest')}</option><option value="oldest">{t('oldest')}</option></select></label></div>
        {params.get('author_id')?<div className="columns-filter-note">{t('authorFilter')} <Link href={base}>{t('clearFilter')}</Link></div>:null}
        <div className="columns-recent-grid">{recent.map(column=><PublicationColumnCard key={column.id} column={column}/>)}</div>
        {!recent.length?<p className="columns-count">{t('count',{count:query.data?.total||0})}</p>:null}
        {query.data&&query.data.totalPages>1?<Pagination basePath={base} currentPage={query.data.page} totalPages={query.data.totalPages} totalItems={query.data.total} pageSize={query.data.limit}/>:null}
      </section>
      <ColumnsContribution/>
    </div>
  </>;
}
