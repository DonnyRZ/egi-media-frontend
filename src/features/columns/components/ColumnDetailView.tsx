"use client";

import {useEffect} from 'react';
import {useLocale,useTranslations,useFormatter} from 'next-intl';
import {useColumnDetail} from '../hooks/useColumnDetail';
import {columnPath,publicationColumnsPath} from '../utils/column-paths';
import {ColumnAuthor} from './ColumnAuthor';
import {ColumnEngagement} from './ColumnEngagement';
import {ColumnCommentsSection} from './ColumnCommentsSection';
import {RelatedColumns} from './RelatedColumns';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link,usePathname,useRouter} from '@/i18n/navigation';
import {ArticleBody} from '@/features/article/components/ArticleBody';
import {ArticleImage} from '@/shared/components/common/ArticleImage';
import {ErrorState} from '@/shared/components/common/ErrorState';
import {Skeleton} from '@/shared/components/ui/Skeleton';
import {env} from '@/shared/config/env';
import {DATE_FORMAT} from '@/shared/constants/format.constants';
import {calculateReadingTime} from '@/shared/utils/format';

export function ColumnDetailView({slug}:{slug:string}){
  const t=useTranslations('publicationColumns');
  const old=useTranslations('columnsPage');
  const common=useTranslations('common');
  const locale=useLocale();
  const format=useFormatter();
  const media=usePublication();
  const pathname=usePathname();
  const router=useRouter();
  const scoped=pathname.startsWith('/categories/');
  const query=useColumnDetail(slug,media?.id,scoped);
  const column=query.data;
  const base=media?publicationColumnsPath(media.slug):'/kolom';
  useEffect(()=>{
    if(!scoped&&media&&column)router.replace(columnPath(column.slug,media.slug));
  },[scoped,media,column,router]);
  if(scoped&&!media)return <div className="publication-columns columns-state"><p>{t('mediaUnavailable')}</p></div>;
  if(query.isLoading)return <div className="publication-columns columns-loading" aria-busy="true"><Skeleton className="h-20 w-full"/><Skeleton className="h-96 w-full"/></div>;
  if(query.isError)return <div className="publication-columns columns-state"><Link href={base}>{t('back')}</Link><ErrorState message={query.error?.message} onRetry={()=>void query.refetch()}/></div>;
  if(!column||column.status!=='published'||(media&&column.categoryId!==media.id))return <div className="publication-columns columns-state"><h1>{old('notFound')}</h1><Link href={base}>{t('back')}</Link></div>;
  const date=column.publishedAt||column.createdAt;
  const shareUrl=`${env.siteUrl}/${locale}${columnPath(column.slug,media?.slug)}`;
  return <article className="publication-columns column-reading">
    <nav className="columns-breadcrumb" aria-label={t('breadcrumb')}>{media?<><Link href={`/categories/${media.slug}`}>{media.display_name}</Link><span aria-hidden="true">›</span></>:null}<Link href={base}>{t('label')}</Link></nav>
    <header className="column-reading-header"><p className="columns-kicker">{t('kicker')}</p><h1>{column.title}</h1>{column.summary?<p className="column-reading-summary">{column.summary}</p>:null}<ColumnAuthor author={column.author}/><div className="publication-column-meta"><time dateTime={date}>{format.dateTime(new Date(date),DATE_FORMAT)}</time><span aria-hidden="true">·</span><span>{common('readingTime',{minutes:column.readingTimeMinutes||calculateReadingTime(column.content)})}</span></div></header>
    <ColumnEngagement columnId={column.id} initialShareCount={column.shareCount} shareUrl={shareUrl} title={column.title}/>
    <div className="column-reading-layout"><div>
      {column.featuredImage?<figure><div className="column-reading-image"><ArticleImage src={column.featuredImage} alt={column.featuredImageAlt||column.title} sizes="(max-width: 767px) 100vw, 760px"/></div>{column.featuredImageCaption||column.featuredImageCredit?<figcaption>{[column.featuredImageCaption,column.featuredImageCredit].filter(Boolean).join(' · ')}</figcaption>:null}</figure>:null}
      <div className="column-reading-copy"><ArticleBody content={column.content}/><p className="column-opinion-note">{t('opinionNote')}</p><ColumnAuthor author={column.author} showBio/><Link className="column-reading-back" href={base}>{t('back')}</Link></div>
      <ColumnCommentsSection columnAuthorId={column.author.id} columnId={column.id}/>
    </div><aside className="column-reading-related"><RelatedColumns id={column.id} authorId={column.author.id} categoryId={column.categoryId}/></aside></div>
  </article>;
}
