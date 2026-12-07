"use client";
import Image from 'next/image';
import {useEffect,useRef} from 'react';
import {useRouter} from 'next/navigation';
import {Button} from '@/features/cms/components/ui/Button';
import {Icons} from '@/features/cms/components/ui/Icons';
import {CMS_ROLE_LABELS} from '@/features/cms/constants/rbac';
interface Props{role:string|null|undefined;page:string;required:string;}
export function AccessDenied({role,page,required}:Props){
 const router=useRouter(),heading=useRef<HTMLHeadingElement>(null);
 const submissions=page==='Pengajuan Redaksi',reviewers='Pemimpin Redaksi dan Super Admin';
 useEffect(()=>heading.current?.focus(),[page]);
 return <section className="cms-access-denied" aria-labelledby="cms-denied-title">
  <div className="cms-access-card">
   <Image className="cms-access-illustration" src="/images/cms/access-denied.png" width={280} height={220} alt="" priority/>
   <p className="cms-access-eyebrow">AKSES DIBATASI</p>
   <h1 id="cms-denied-title" ref={heading} tabIndex={-1}>{submissions?'Pengajuan Redaksi dikelola tim peninjau':'Anda tidak memiliki akses ke halaman ini'}</h1>
   <p className="cms-access-description">{submissions?<>Halaman ini khusus {reviewers}.</>:<>Halaman <strong>{page}</strong> hanya dapat diakses oleh {required}.</>}</p>
   <dl className="cms-access-details"><div><Icons.user/><dt>Role Anda</dt><dd>{CMS_ROLE_LABELS[role??'']??'Tidak memiliki akses CMS'}</dd></div>
    <div><Icons.lock/><dt>Akses yang diperlukan</dt><dd>{submissions?reviewers:required}</dd></div></dl>
   {submissions&&<p className="cms-access-description">Anda tetap dapat mengajukan artikel, video, dan perubahan kurasi melalui menu masing-masing.</p>}
   <div className="cms-access-actions"><Button onClick={()=>router.push('/cms')}>Kembali ke Dashboard</Button><Button variant="secondary" onClick={()=>submissions?router.push('/cms/kurasi'):window.history.length>1?router.back():router.push('/cms')}>{submissions?'Buka Kurasi':'Kembali'}</Button></div>
   {!submissions&&<p className="cms-access-help">Hubungi Super Admin jika pekerjaan Anda membutuhkan akses ini.</p>}
  </div>
 </section>;
}
