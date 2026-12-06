"use client";
import {useState} from 'react';
import {isTopicActive} from '@/shared/utils/active-topics';
import {useForm} from 'react-hook-form';
import {useQueryClient} from '@tanstack/react-query';
import {zodResolver} from '@hookform/resolvers/zod';
import {mediaPublicationSchema} from '../../schemas/media-publication.schema';
import {MediaArticleSelect} from './MediaArticleSelect';

import {saveMediaProfile} from '@/features/media/services/media.service';
import type {MediaProfile,MediaProfileWrite} from '@/features/media/types';
import {Card,CardBody,CardHeader} from '../ui/Card';
import {Field} from '../ui/Field';
import {Button} from '../ui/Button';
import {ImageUpload} from '../media/ImageUpload';
import {useToast} from '../../stores/cms-toast.store';
import {MediaSavedPreview} from './MediaSavedPreview';
const inputStyle='min-h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-sm text-ink dark:border-neutral-700 dark:bg-neutral-900 dark:text-white';
function defaults(p:MediaProfile):MediaProfileWrite{return {version:p.version,display_name:p.display_name,logo_url:p.logo_url,accent_color:p.accent_color,network_order:p.network_order,is_enabled:p.is_enabled,module_topic_ids:p.module_topic_ids,topic_leads:p.topic_leads,lead_id:p.slots.find(s=>s.slot==='lead')?.article_id||null,viral_ids:[0,1,2].map(i=>p.slots.find(s=>s.slot==='viral'&&s.position===i+1)?.article_id||null),supporting_ids:[0,1,2].map(i=>p.slots.find(s=>s.slot==='supporting'&&s.position===i+1)?.article_id||null),topics:p.topics.map(t=>({id:t.id,navigation_order:t.navigation_order,navigation_active:t.navigation_active}))};}
export function MediaSettingsForm({profile}:{profile:MediaProfile}){
 const [error,setError]=useState('');const [uploading,setUploading]=useState(false);const client=useQueryClient();const toast=useToast();
 const {register,handleSubmit,setValue,watch,formState:{isSubmitting,errors}}=useForm<MediaProfileWrite>({resolver:zodResolver(mediaPublicationSchema),defaultValues:defaults(profile)});
 const modules=watch('module_topic_ids'),topicStates=watch('topics');
 const activeTopics=profile.topics.filter(topic=>isTopicActive(topicStates.find(state=>state.id===topic.id)??{}));
 async function save(value:MediaProfileWrite){setError('');try{
  await saveMediaProfile(profile.id,{...value,network_order:Number(value.network_order),viral_ids:value.viral_ids?.map(id=>id||null),supporting_ids:value.supporting_ids.map(id=>id||null),lead_id:value.lead_id||null,module_topic_ids:value.module_topic_ids.filter(Boolean),topics:value.topics.map(t=>({...t,navigation_order:Number(t.navigation_order)}))});
  await client.invalidateQueries({queryKey:['media']});await client.invalidateQueries({queryKey:['cms','media']});await client.invalidateQueries({queryKey:['cms','taxonomy']});await client.invalidateQueries({queryKey:['cms','topics']});toast.success('Pengaturan media tersimpan');
 }catch(e){setError(e instanceof Error?e.message:'Tidak dapat menyimpan');}}
 return <form onSubmit={handleSubmit(save,()=>setError(Object.values(errors).map(e=>e?.message).filter(Boolean).join("; ")||"Periksa kolom pengaturan."))} className="space-y-5"><div className="grid items-start gap-5 xl:grid-cols-2">
  <Card><CardHeader title="Identitas media"/><CardBody className="space-y-4">
   <Field label="Nama publik"><input className={inputStyle} required maxLength={100} {...register('display_name')}/></Field>
   <Field label="Logo"><ImageUpload onBusyChange={setUploading} onUploaded={url=>setValue('logo_url',url)}/><input className={inputStyle} type="url" {...register('logo_url')}/></Field>
   <div className="grid grid-cols-2 gap-4"><Field label="Aksen"><input className="min-h-11 w-full" type="color" {...register('accent_color')}/></Field><Field label="Urutan jejaring"><input className={inputStyle} type="number" min={0} max={1000} {...register('network_order',{valueAsNumber:true})}/></Field></div>
   <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" {...register('is_enabled')}/> Aktifkan identitas dan beranda media baru</label>
  </CardBody></Card>
  <Card><CardHeader title="Berita utama & Sorotan"/><CardBody className="space-y-4">
   <MediaArticleSelect label="Berita utama" categoryId={profile.id} value={watch('lead_id')} onChange={id=>setValue('lead_id',id)} previous={profile.slots.find(s=>s.slot==='lead')?{id:profile.slots.find(s=>s.slot==='lead')!.article_id,title:profile.slots.find(s=>s.slot==='lead')!.title}:undefined}/>   {[0,1,2].map(i=>{const old=profile.slots.find(s=>s.slot==='supporting'&&s.position===i+1);return <MediaArticleSelect key={i} label={`Sorotan ${i+1}`} categoryId={profile.id} value={watch(`supporting_ids.${i}`)} onChange={id=>setValue(`supporting_ids.${i}`,id)} previous={old?{id:old.article_id,title:old.title}:undefined}/>;})}   <p className="text-xs text-neutral-500">Draft dan berita terjadwal tampil setelah memenuhi syarat publikasi.</p>
  </CardBody></Card>
  <Card><CardHeader title="Viral"/><CardBody className="space-y-4"><p className="text-xs text-neutral-500">Pilih maksimal tiga berita published dari media ini. Pilihan ini terpisah dari Trending homepage EGI.</p>{[0,1,2].map(i=>{const old=profile.slots.find(s=>s.slot==='viral'&&s.position===i+1);return <MediaArticleSelect key={i} label={`Viral ${i+1}`} categoryId={profile.id} publishedOnly emptyLabel="Kosong — tidak ditampilkan" value={watch(`viral_ids.${i}`)||null} onChange={id=>setValue(`viral_ids.${i}`,id)} previous={old?{id:old.article_id,title:old.title}:undefined}/>;})}</CardBody></Card>
  <Card><CardHeader title="Navigasi topik"/><CardBody><table className="w-full text-left text-sm"><thead><tr><th>Topik</th><th>Urutan</th><th>Aktif</th></tr></thead><tbody>{profile.topics.map((topic,i)=><tr className="border-t border-neutral-200" key={topic.id}><td className="py-3">{topic.name}</td><td><input aria-label={`Urutan ${topic.name}`} className={`${inputStyle} max-w-24`} type="number" min={0} {...register(`topics.${i}.navigation_order`,{valueAsNumber:true})}/></td><td><input aria-label={`Aktifkan ${topic.name}`} className="h-5 w-5" type="checkbox" {...register(`topics.${i}.navigation_active`)}/></td></tr>)}</tbody></table></CardBody></Card>
  <Card><CardHeader title="Carousel topik"/><CardBody className="space-y-4">{[0,1].map(i=><div key={i} className="space-y-3"><Field htmlFor={`module-topic-${i}`} label={`Topik pembuka ${i+1}`}><select id={`module-topic-${i}`} className={inputStyle} value={modules[i]||''} onChange={e=>setValue(`module_topic_ids.${i}`,e.target.value)}><option value="">Ikuti urutan navigasi</option>{activeTopics.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>{modules[i]?<MediaArticleSelect key={modules[i]} label="Berita pembuka topik" categoryId={profile.id} topicId={modules[i]} value={watch(`topic_leads.${modules[i]}`)||null} onChange={id=>{const next={...watch('topic_leads')};if(id)next[modules[i]]=id;else delete next[modules[i]];setValue('topic_leads',next);}}/>:null}</div>)}</CardBody></Card>
 </div>{error?<p role="alert" className="text-sm text-red-600">{error}</p>:null}<Button type="submit" loading={isSubmitting} disabled={uploading}>Simpan pengaturan</Button><MediaSavedPreview profile={profile}/></form>;
}
