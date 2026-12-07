import { Button } from "@/features/cms/components/ui/Button";
import { EmptyState, ErrorState, LoadingState } from "@/features/cms/components/ui/StateViews";
import type { EditorialSubmissionsModel } from "@/features/cms/hooks/useEditorialSubmissions";
import type { SubmissionKind } from "@/features/cms/types/submission.types";
import { KIND_LABEL, SubmissionBadge, SubmissionIcon, submissionDate } from "./SubmissionLabels";

export function SubmissionList({model}:{model:EditorialSubmissionsModel}) {
  const {list,filters,filter}=model;
  return <section className="submission-list-column">
    <div className="cms-card submission-filters"><label>Jenis pengajuan <select aria-label="Jenis pengajuan" value={filters.kind} onChange={event=>filter({kind:event.target.value as SubmissionKind|"all"})}><option value="all">Semua jenis</option>{Object.entries(KIND_LABEL).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
      <input type="search" aria-label="Cari pengajuan" placeholder="Cari judul pengajuan…" value={filters.search} onChange={event=>filter({search:event.target.value})} />
    </div>
    <div className="cms-card submission-list"><header><h2>Daftar pengajuan {list.data?`(${list.data.total})`:""}</h2><span>Terbaru</span></header>
      {list.isPending?<LoadingState label="Memuat pengajuan redaksi" />:list.isError?<ErrorState title="Pengajuan belum dapat dimuat" description="Coba lagi untuk mengambil daftar terbaru." action={<Button onClick={()=>void list.refetch()}>Coba lagi</Button>} />:list.data?.items.length===0?<EmptyState title={list.data.globalTotal===0?"Belum ada pengajuan redaksi":"Tidak ada pengajuan yang sesuai"} description={list.data.globalTotal===0?"Pengajuan artikel, video, dan kurasi dari Penulis akan tampil di sini untuk ditinjau.":"Coba jenis pengajuan, status, atau kata pencarian lain."} action={list.data.globalTotal>0?<Button variant="secondary" onClick={()=>filter({kind:"all",state:"pending",search:""})}>Reset filter</Button>:undefined} />:
      <ul>{list.data?.items.map(entry=><li key={`${entry.kind}:${entry.id}`}><button disabled={model.busy} aria-pressed={model.selected?.kind===entry.kind&&model.selected.id===entry.id} onClick={()=>model.select({kind:entry.kind,id:entry.id})} className="submission-row"><SubmissionIcon kind={entry.kind} /><span className="submission-row-text"><strong>{entry.title}</strong><span>{KIND_LABEL[entry.kind]} · {entry.requesterName}</span><small>Diajukan: {submissionDate(entry.submittedAt)}</small></span><SubmissionBadge state={entry.state} /></button></li>)}</ul>}
      {!!list.data&&list.data.totalPages>1&&<footer><Button variant="secondary" disabled={filters.page===1} onClick={()=>filter({page:filters.page-1})}>Sebelumnya</Button><span>{filters.page} / {list.data.totalPages}</span><Button variant="secondary" disabled={filters.page>=list.data.totalPages} onClick={()=>filter({page:filters.page+1})}>Berikutnya</Button></footer>}
    </div>
  </section>;
}
