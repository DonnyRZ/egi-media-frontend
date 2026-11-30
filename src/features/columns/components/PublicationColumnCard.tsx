"use client";

import {useFormatter,useTranslations} from 'next-intl';
import type {ColumnListItem} from '../types/column.types';
import {columnPath} from '../utils/column-paths';
import {ColumnAuthor} from './ColumnAuthor';
import {usePublication} from '@/features/media/hooks/useMedia';
import {Link} from '@/i18n/navigation';
import {ArticleImage} from '@/shared/components/common/ArticleImage';
import {DATE_FORMAT} from '@/shared/constants/format.constants';

interface PublicationColumnCardProps {column:ColumnListItem;variant?:'lead'|'support'|'recent';}

export function PublicationColumnCard({column,variant='recent'}:PublicationColumnCardProps) {
  const media=usePublication();
  const format=useFormatter();
  const common=useTranslations('common');
  const href=columnPath(column.slug,media?.slug);
  const date=column.publishedAt||column.createdAt;
  return <article className={`publication-column-card publication-column-${variant}${column.featuredImage?'':' publication-column-text-only'}`}>
    <div className="publication-column-text">
      <h2><Link href={href}>{column.title}</Link></h2>
      {variant==='lead'&&column.summary?<p className="publication-column-summary">{column.summary}</p>:null}
      <ColumnAuthor author={column.author}/>
      <div className="publication-column-meta"><time dateTime={date}>{format.dateTime(new Date(date),DATE_FORMAT)}</time>{column.readingTimeMinutes?<><span aria-hidden="true">·</span><span>{common('readingTime',{minutes:column.readingTimeMinutes})}</span></>:null}</div>
    </div>
    {column.featuredImage?<Link className="publication-column-image" href={href} tabIndex={-1} aria-hidden="true"><ArticleImage src={column.featuredImage} alt={column.featuredImageAlt||''} sizes={variant==='lead'?'(max-width: 767px) 100vw, 380px':'160px'}/></Link>:null}
  </article>;
}
