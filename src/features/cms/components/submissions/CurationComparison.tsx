import type { CurationSnapshot } from "@/features/curation/types";
import type { SubmissionDetail } from "@/features/cms/types/submission.types";
const GROUP_LABEL:Record<string,string>={hero:"Hero",trending:"Trending",featuredVideo:"Video Pilihan",videos:"Video Terbaru",sorotan:"Sorotan",highlights:"Sorotan",latest:"Terbaru"};
function Content({snapshot,id}:{snapshot?:CurationSnapshot;id:string|null}) {
  if(!id)return <span className="text-sm text-slate-500">Pilihan otomatis situs</span>;
  const article=snapshot?.articles.find(item=>item.id===id),video=snapshot?.videos.find(item=>item.id===id);
  const image=article?.featuredImage??video?.thumbnailUrl;
  return <div className="submission-content-tile">{image&&<img src={image} alt="" />}<strong>{article?.title??video?.title??"Konten tidak lagi tersedia"}</strong></div>;
}
export function CurationComparison({entry}:{entry:SubmissionDetail}) {
  const slots=entry.after?.slots??entry.request?.slots??{},before=entry.before?.slots;
  const changes=Object.entries(slots).flatMap(([group,ids])=>ids.flatMap((id,index)=>id!==(before?.[group]?.[index]??null)?[{group,index,id,previous:before?.[group]?.[index]??null}]:[]));
  return <section aria-label="Perbandingan susunan kurasi"><div className="submission-comparison-head"><span>Posisi</span><strong>Saat ini (sebelum)</strong><strong>Diajukan (sesudah)</strong></div>
    {changes.map(change=><div className="submission-comparison-row" key={`${change.group}:${change.index}`}><span>{GROUP_LABEL[change.group]??change.group} {change.index+1}</span><Content snapshot={entry.before} id={change.previous} /><Content snapshot={entry.after} id={change.id} /></div>)}
    {!before&&<p className="submission-note">Susunan sebelumnya menggunakan pilihan otomatis situs. Persetujuan menggantinya dengan posisi yang diajukan, tanpa mengubah struktur halaman.</p>}
    {changes.length===0&&<p className="submission-note">Tidak ada perubahan posisi terhadap versi pembanding.</p>}
  </section>;
}
