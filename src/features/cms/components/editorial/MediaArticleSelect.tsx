"use client";
import { LoadingState } from '@/features/cms/components/ui/StateViews';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {fetchManageArticles,fetchCmsArticleById} from '../../services/cms-article.service';
import {useDebouncedValue} from '../../hooks/useDebouncedValue';
import {Field} from '../ui/Field';
export const mediaInputStyle='min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-ink dark:border-neutral-700 dark:bg-neutral-900 dark:text-white';
interface Props {label:string;categoryId:string;topicId?:string;value:string|null;onChange:(id:string|null)=>void;previous?:{id:string;title:string};publishedOnly?:boolean;emptyLabel?:string;}
export function MediaArticleSelect({label,categoryId,topicId,value,onChange,previous,publishedOnly=false,emptyLabel='Otomatis — terbaru'}:Props){
 const [search,setSearch]=useState('');const term=useDebouncedValue(search,300);
 const listing=useQuery({queryKey:['cms','media-choices',categoryId,topicId,term,publishedOnly],queryFn:()=>fetchManageArticles({page:1,limit:30,categoryId,topicId,search:term,status:publishedOnly?'published':undefined})});
 const selected=useQuery({queryKey:['cms','media-choice-selected',value],queryFn:()=>fetchCmsArticleById(value!),enabled:Boolean(value)});
 const choices=[...new Map([...(selected.data?[{id:selected.data.id,title:selected.data.title,status:selected.data.status}]:[]),...(listing.data?.items||[])].map(a=>[a.id,a])).values()];
 return <div className="space-y-2"><Field label={`Cari ${label.toLowerCase()}`}><input className={mediaInputStyle} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Cari judul dalam media ini…"/></Field>
  <Field label={label}><select className={mediaInputStyle} value={value||''} onChange={e=>onChange(e.target.value||null)}><option value="">{emptyLabel}</option>{value&&!choices.some(a=>a.id===value)?<option value={value}>{selected.isError?'Tidak dapat memuat artikel terpilih':'Artikel terpilih'}</option>:null}{choices.map(a=><option key={a.id} value={a.id}>{a.title} · {a.status}</option>)}</select></Field>
  {(listing.isFetching||selected.isLoading)&&<LoadingState label="Memuat pilihan artikel" compact variant="block"/>}
  {previous&&previous.id!==value?<p className="rounded border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">Saat disimpan, pilihan sebelumnya diganti: <strong>{previous.title}</strong>.</p>:null}
  {listing.isError?<p role="alert" className="text-xs text-red-600">Pencarian gagal. <button type="button" onClick={()=>void listing.refetch()}>Coba lagi</button></p>:null}
 </div>;
}
