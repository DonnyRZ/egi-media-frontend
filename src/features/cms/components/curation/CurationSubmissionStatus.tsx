import { Button } from "@/features/cms/components/ui/Button";
import { LoadingState } from "@/features/cms/components/ui/StateViews";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";
import type { useCurationSubmission } from "@/features/cms/hooks/useCurationSubmission";

interface Props { model: MainCurationModel; submission: ReturnType<typeof useCurationSubmission>; }
export function CurationSubmissionStatus({model,submission}: Props) {
  if(!submission.isAuthor)return null;
  const latest=submission.latest;
  if(latest.isPending)return <LoadingState label="Memuat status pengajuan" compact variant="block" />;
  if(latest.isError)return <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm" role="alert">Status pengajuan belum dapat dimuat. Draf Anda tetap tersedia. <Button variant="ghost" size="sm" onClick={()=>void latest.refetch()}>Coba lagi</Button></div>;
  if(!latest.data)return <p className="text-sm text-slate-600">Perubahan kurasi Anda perlu ditinjau Pemimpin Redaksi dan Super Admin sebelum tampil di situs.</p>;
  const entry=latest.data;
  return <div className="space-y-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-slate-700" aria-label="Status pengajuan kurasi">
    {entry.status==="pending"&&<><p className="font-semibold">Pengajuan kurasi menunggu peninjauan</p><p>Susunan situs tetap menggunakan versi yang telah diterbitkan.</p>{!submission.samePending&&<p>Perubahan baru belum termasuk dalam pengajuan yang sedang ditinjau.</p>}</>}
    {entry.status==="revision"&&<><p className="font-semibold">Pengajuan kurasi perlu revisi</p><p className="whitespace-pre-wrap">{entry.review_note}</p></>}
    {entry.status==="published"&&<><p className="font-semibold">Pengajuan terakhir telah diterbitkan</p><Button variant="secondary" size="sm" disabled={model.busy} onClick={()=>void model.rebase()}>Tinjau susunan terbaru</Button></>}
  </div>;
}
