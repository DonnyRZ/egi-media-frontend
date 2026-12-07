"use client";
import { useEditorialSubmissions, type SubmissionSelection } from "@/features/cms/hooks/useEditorialSubmissions";
import { SubmissionList } from "./SubmissionList";
import { SubmissionDetailPanel } from "./SubmissionDetailPanel";
import type { SubmissionFilters } from "@/features/cms/types/submission.types";
const STATES:Record<SubmissionFilters["state"],string>={pending:"Menunggu",published:"Selesai",revision:"Perlu revisi"};
export function EditorialSubmissionsView({initial=null}:{initial?:SubmissionSelection|null}) {
  const model=useEditorialSubmissions(initial);
  return <div className="editorial-submissions"><h1>Pengajuan Redaksi</h1><p className="submission-intro">Tinjau pengajuan artikel, video, dan susunan halaman dari Penulis.</p><nav aria-label="Status pengajuan" className="submission-tabs">{Object.entries(STATES).map(([state,label])=><button key={state} disabled={model.busy} aria-pressed={model.filters.state===state} onClick={()=>model.filter({state:state as SubmissionFilters["state"]})}>{label} {model.list.data?`(${model.list.data.counts[state as SubmissionFilters["state"]]??0})`:""}</button>)}</nav>
    <div className={model.selected?"submission-workspace has-selection":"submission-workspace"}><SubmissionList model={model} />{model.selected&&<SubmissionDetailPanel key={`${model.selected.kind}:${model.selected.id}`} model={model} />}</div>
  </div>;
}
