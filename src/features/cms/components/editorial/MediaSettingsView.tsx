"use client";
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {PageHeader} from '../layout/PageHeader';
import {RouteGuard} from '../auth/RouteGuard';
import {useMediaDirectory} from '@/features/media/hooks/useMedia';
import {fetchMediaProfile} from '@/features/media/services/media.service';
import {MediaSettingsForm} from './MediaSettingsForm';
export function MediaSettingsView(){
 const {data:media=[]}=useMediaDirectory();const [selected,setSelected]=useState('');
 const id=selected||media.find(m=>m.slug==='technology')?.id||media[0]?.id;
 const query=useQuery({queryKey:['cms','media',id],queryFn:()=>fetchMediaProfile(id!,true),enabled:Boolean(id),refetchOnWindowFocus:false,refetchOnReconnect:false});
 return <RouteGuard requireSuperadmin><PageHeader title="Pengaturan media"/>
  <label className="mb-5 flex max-w-lg flex-col gap-2 text-sm font-semibold">Media<select className="min-h-11 rounded-lg border border-neutral-300 bg-white px-3 text-ink dark:bg-neutral-900 dark:text-white" value={id||''} onChange={e=>setSelected(e.target.value)}>{media.map(m=><option key={m.id} value={m.id}>{m.display_name}</option>)}</select></label>
  {query.isError?<p role="alert">Tidak dapat memuat pengaturan. <button onClick={()=>void query.refetch()}>Coba lagi</button></p>:null}
  {query.data?<MediaSettingsForm key={`${query.data.id}-${query.data.version}`} profile={query.data}/>:<p>Memuat…</p>}
 </RouteGuard>;
}
