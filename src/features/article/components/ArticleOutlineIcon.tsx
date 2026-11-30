import type {ReactNode} from 'react';
import type {ArticleActionIconName} from './ArticleActionIcon';
import {cn} from '@/shared/lib/cn';

const shapes: Record<ArticleActionIconName, ReactNode> = {
  bookmark: <path d="M6 3h12v18l-6-4-6 4z"/>,
  copy_link: <><path d="m10 13 4-4M8 15l-1 1a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0M16 9l1-1a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0"/></>,
  whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.7 7.4L3 20l1.2-4.7a8.5 8.5 0 1 1 16.3-3.8Z"/><path d="m8 7-1 2c1 3 3 5 6 6l2-1-2-2-1 1-3-3 1-1z"/></>,
  facebook: <path d="M15 21v-8h3l.5-4H15V7c0-1 .5-2 2-2h2V2h-3c-3 0-5 2-5 5v2H8v4h3v8"/>,
  twitter: <><path d="M4 3h4l12 18h-4zM20 3l-7 8M4 21l7-8"/></>,
  telegram: <><path d="m3 10 18-7-4 18-6-6-4 3v-6zM7 12l14-9-10 12"/></>,
};

export function ArticleOutlineIcon({name, className}: {name: ArticleActionIconName; className?: string}) {
  return <svg aria-hidden="true" className={cn('h-5 w-5 shrink-0', className)} width="20" height="20" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}
