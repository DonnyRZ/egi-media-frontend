import { Button } from "@/features/cms/components/ui/Button";
import { Icons } from "@/features/cms/components/ui/Icons";
import { ErrorState, LoadingState } from "@/features/cms/components/ui/StateViews";
import type { EditorialSubmissionsModel } from "@/features/cms/hooks/useEditorialSubmissions";
import { KIND_LABEL, SubmissionBadge, submissionDate } from "./SubmissionLabels";
import { SubmissionContent } from "./SubmissionContent";
import { SubmissionDecision } from "./SubmissionDecision";
import { SubmissionPreview } from "./SubmissionPreview";

export function SubmissionDetailPanel({model}:{model:EditorialSubmissionsModel}) {
  const {detail}=model,entry=detail.data;
  return <section className="cms-card submission-detail" aria-label="Rincian pengajuan"><header><h2>Tinjau {entry?KIND_LABEL[entry.kind].toLowerCase():"pengajuan"}</h2><div className="flex items-center gap-2">{entry?.kind==="curation"&&entry.after&&<SubmissionPreview entry={entry} />}<Button variant="ghost" disabled={model.busy} aria-label="Tutup rincian pengajuan" onClick={()=>model.select(null)}><Icons.close /></Button></div></header>
    {detail.isPending?<LoadingState label="Memuat rincian pengajuan" />:detail.isError?<ErrorState title="Rincian belum dapat dimuat" description={detail.error.message} action={<Button onClick={()=>void detail.refetch()}>Muat ulang rincian</Button>} />:entry&&<div className="submission-detail-body"><div className="submission-metadata"><h3>{entry.title}</h3><SubmissionBadge state={entry.state} /><dl><dt>Diajukan oleh</dt><dd>{entry.requesterName}</dd><dt>Waktu pengajuan</dt><dd>{submissionDate(entry.submittedAt)}</dd></dl>{entry.note&&<p className="submission-note">Catatan pengajuan: {entry.note}</p>}</div><SubmissionContent entry={entry} /><SubmissionDecision key={`${entry.kind}:${entry.id}`} model={model} /></div>}
  </section>;
}
