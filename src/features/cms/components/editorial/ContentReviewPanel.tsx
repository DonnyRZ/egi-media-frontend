"use client";
import { LoadingIndicator } from '@/shared/components/ui/LoadingIndicator';
import {useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {Button} from '@/features/cms/components/ui/Button';
import {usePermissions} from '@/features/cms/hooks/usePermissions';
import {reviewContent,changeVideoStatus,type ReviewKind} from '@/features/cms/services/editorial-review.service';
interface Props{kind:ReviewKind;id:string;status:string;version:number;approvedVersion?:number|null;reviewNote?:string|null;disabled?:boolean;}
export function ContentReviewPanel({kind,id,status,version,approvedVersion,reviewNote,disabled=false}:Props){
 const {canApprove,isAuthor}=usePermissions(),client=useQueryClient();
 const [note,setNote]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const label=kind==='article'?'artikel':'video',approved=status==='approved'&&version===approvedVersion;
 async function act(action:'approve'|'revision'|'review'|'published'){
  if(disabled||busy)return;if(action==='revision'&&!note.trim()){setMessage('Isi catatan revisi terlebih dahulu.');return;}
  setBusy(true);setMessage('');try{
   if(action==='approve'||action==='revision')await reviewContent(kind,id,action,version,note);
   else await changeVideoStatus(id,action,version);
   await client.cancelQueries({queryKey:['cms',kind==='article'?'articles':'videos']});
   await client.invalidateQueries({queryKey:['cms',kind==='article'?'articles':'videos']});setNote('');setMessage(action==='approve'?'Versi konten ini telah disetujui.':action==='revision'?'Konten dikembalikan untuk revisi.':action==='review'?'Konten diajukan untuk persetujuan.':'Video berhasil diterbitkan.');
  }catch(error){setMessage(error instanceof Error?error.message:'Tindakan belum dapat disimpan.');}finally{setBusy(false);}
 }
 return <section aria-busy={busy} className="cms-review-panel" aria-label="Persetujuan editorial"><h2>Persetujuan editorial</h2><p>Versi {label} {version}</p>
  {reviewNote&&<p><strong>Catatan revisi:</strong> {reviewNote}</p>}
  {status==='review'&&canApprove?<><p>Periksa isi, sumber, dan kelengkapan sebelum memberikan persetujuan.</p><label htmlFor={'review-note-'+id}>Catatan revisi</label><textarea id={'review-note-'+id} value={note} onChange={e=>setNote(e.target.value)} maxLength={3000} placeholder="Jelaskan bagian yang perlu diperbaiki"/>
   <div className="cms-review-actions"><Button disabled={disabled||busy} onClick={()=>void act('approve')}>Setujui {label}</Button><Button variant="secondary" disabled={disabled||busy} onClick={()=>void act('revision')}>Minta revisi</Button></div></>:
   <p>{approved?(isAuthor?'Versi ini sudah disetujui. Menunggu penerbitan oleh Pemimpin Redaksi dan Super Admin.':'Versi ini sudah disetujui dan siap diterbitkan.'):status==='review'?'Menunggu persetujuan Pemimpin Redaksi.':isAuthor?'Ajukan konten untuk mendapatkan persetujuan Pemimpin Redaksi.':'Anda dapat mengelola dan menerbitkan konten redaksi.'}</p>}
  {kind==='video'&&<div className="cms-review-actions">{status==='draft'&&<Button variant="secondary" disabled={disabled||busy} onClick={()=>void act('review')}>Ajukan persetujuan</Button>}{canApprove&&status!=='published'&&<Button disabled={disabled||busy} onClick={()=>void act('published')}>Terbitkan video</Button>}</div>}
  {disabled?<p>Simpan perubahan sebelum memberikan persetujuan atau menerbitkan.</p>:<p>Perubahan setelah disetujui memerlukan persetujuan ulang.</p>}
  {busy&&<LoadingIndicator layout="inline" label="Menyimpan tindakan editorial"/>}
  {message&&<p role="status">{message}</p>}
 </section>;
}
