"use client";
import { LoadingState } from '@/features/cms/components/ui/StateViews';
import {useEffect,useRef} from 'react';
import {useQuery} from '@tanstack/react-query';
import {useWatch,type Control,type UseFormSetValue} from 'react-hook-form';
import {fetchMediaProfile,fetchArticleMediaPlacement} from '@/features/media/services/media.service';
import {usePermissions} from '../../hooks/usePermissions';
import {Card,CardHeader,CardBody} from '../ui/Card';
import {Field} from '../ui/Field';
import type {ArticleFormValues} from '../../schemas/cms.schemas';
export type MediaSlotValue='automatic'|'lead'|'supporting-1'|'supporting-2'|'supporting-3';
export function placementValue(value:MediaSlotValue|undefined){return !value||value==='automatic'?null:value==='lead'?{slot:'lead' as const,position:1}:{slot:'supporting' as const,position:Number(value.split('-')[1])};}
export function ArticleMediaFields({control,setValue,articleId}:{control:Control<ArticleFormValues>;setValue:UseFormSetValue<ArticleFormValues>;articleId?:string}){
 const {isElevated}=usePermissions();const categoryId=useWatch({control,name:'categoryId'});const value=useWatch({control,name:'mediaSlot'});const initialized=useRef('');
 const media=useQuery({queryKey:['cms','media-editor-profile',categoryId],queryFn:()=>fetchMediaProfile(categoryId!,true),enabled:isElevated&&Boolean(categoryId),staleTime:Infinity,refetchOnWindowFocus:false});
 const placement=useQuery({queryKey:['cms','media-article-position',articleId],queryFn:()=>fetchArticleMediaPlacement(articleId!),enabled:isElevated&&Boolean(articleId),refetchOnWindowFocus:false});
 useEffect(()=>{
  if(!media.data||articleId&&placement.isPending)return;
  const key=`${articleId||'new'}:${categoryId}`;
  if(initialized.current!==key){const old=placement.data?.placement;setValue('mediaSlot',old && old.category_id===categoryId?(old.slot==='lead'?'lead':`supporting-${old.position}` as MediaSlotValue):'automatic');setValue('mediaVersion',media.data.version);setValue('mediaCategoryId',categoryId);initialized.current=key;}
 },[media.data,placement.data,placement.isPending,articleId,categoryId,setValue]);
 if(!isElevated)return null;
 const selected=placementValue(value);const occupant=selected?media.data?.slots.find(s=>s.slot===selected.slot&&s.position===selected.position&&s.article_id!==articleId):null;
 return <Card><CardHeader title="Media asal"/><CardBody className="space-y-3"><Field label="Penempatan editorial" hint="Pilihan ini terpisah dari homepage EGI."><select disabled={!media.data||media.isFetching||placement.isLoading} className="min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-ink dark:bg-neutral-900 dark:text-white" value={value||'automatic'} onChange={e=>setValue('mediaSlot',e.target.value as MediaSlotValue,{shouldDirty:true})}><option value="automatic">Otomatis — tanpa pin</option><option value="lead">Berita utama</option><option value="supporting-1">Sorotan 1</option><option value="supporting-2">Sorotan 2</option><option value="supporting-3">Sorotan 3</option></select></Field>{(media.isFetching||placement.isLoading)&&<LoadingState label="Memuat penempatan media" compact variant="block"/>}
  {!categoryId?<p className="text-xs text-neutral-500">Pilih media terlebih dahulu.</p>:null}
  {occupant?<p role="status" className="rounded border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">Saat disimpan, posisi ini menggantikan: <strong>{occupant.title}</strong>.</p>:null}
  {media.isError||placement.isError?<p role="alert" className="text-xs text-red-600">Tidak dapat memuat kurasi. <button type="button" onClick={()=>{void media.refetch();void placement.refetch();}}>Coba lagi</button></p>:null}
  <p className="text-xs text-neutral-500">Draft dan berita terjadwal tampil setelah layak publikasi.</p>
 </CardBody></Card>;
}
