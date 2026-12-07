"use client";
import { LoadingState } from '@/features/cms/components/ui/StateViews';
import { useState } from "react";
import { useMainCuration } from "@/features/cms/hooks/useMainCuration";
import { RouteGuard } from "@/features/cms/components/auth/RouteGuard";
import { Button } from "@/features/cms/components/ui/Button";
import { useCurationSubmission } from "@/features/cms/hooks/useCurationSubmission";
import { CurationSubmissionDialog } from "./CurationSubmissionDialog";
import { CurationSubmissionStatus } from "./CurationSubmissionStatus";
import { Icons } from "@/features/cms/components/ui/Icons";
import { MainCurationLibrary } from "./MainCurationLibrary";
import { MainCurationFrame } from "./MainCurationFrame";
import { HOME_GROUPS, MEDIA_GROUPS } from "./slot-config";
function Workspace({ page, change }: { page: string; change: (page: string) => void }) {
  const model = useMainCuration(page), [confirm, setConfirm] = useState(false), [readOnly, setReadOnly] = useState(false);
  const submission = useCurationSubmission(model);
  const name = page === "home" ? "Beranda EGI Media" : model.query.data?.profile?.display_name ?? "Media";
  const groups = page === "home" ? HOME_GROUPS : MEDIA_GROUPS;
  function switchPage(next: string) { if (!model.dirty || window.confirm("Ada perubahan yang belum disimpan. Pindah halaman?")) change(next); }
  return <div className="main-curation">
    <h1>Kurasi {name}</h1>
    <div className="main-curation-toolbar"><label>Halaman <select disabled={model.busy} value={page} onChange={event => switchPage(event.target.value)}>
      <option value="home">Beranda EGI Media</option>{model.directory.data?.filter(media => media.is_enabled).map(media => <option key={media.id} value={media.id}>{media.display_name}</option>)}
    </select></label><span className="main-curation-status">{model.dirty ? "Perubahan belum disimpan" : model.edit?.hasDraft ? "Draf tersimpan" : "Susunan terbit"}</span>
      <div className="main-curation-actions"><Button variant="secondary" disabled={!model.edit?.history.length || model.busy} onClick={model.undo}><Icons.undo />Urungkan</Button>
        <Button variant="secondary" disabled={!model.edit || model.busy} onClick={() => setReadOnly(value => !value)}><Icons.eye />{readOnly ? "Kembali ke kurasi" : "Pratinjau"}</Button>
        <Button variant="secondary" disabled={!model.dirty || model.busy} loading={model.busy && !confirm} onClick={() => void model.save(false)}>Simpan draf</Button>
        <Button disabled={!model.edit || model.busy || model.preview.isError || (submission.isAuthor&&!submission.canSubmit)} onClick={() => { model.setError("");setConfirm(true); }}><Icons.upload />{submission.isAuthor?"Ajukan perubahan":"Terbitkan"}</Button></div>
    </div>
    <CurationSubmissionStatus model={model} submission={submission} />
    {(model.error || model.preview.isError) && <div className="main-curation-inline-error" role="alert">{model.error || model.preview.error?.message}
      {model.preview.isError && !model.conflict && <Button variant="secondary" onClick={() => void model.preview.refetch()}>Ulangi validasi pratinjau</Button>}
      {model.conflict && <><p>Perubahan Anda tetap ada. Muat versi terbaru untuk meninjau kembali draf.</p><Button variant="secondary" disabled={model.busy} loading={model.busy} onClick={() => void model.rebase()}>Tinjau ulang draf dengan versi terbaru</Button></>}
    </div>}
    {model.query.isPending && <LoadingState label="Memuat susunan halaman" variant="page" />}
    {model.query.isError && <div role="alert"><p>Susunan belum dapat dimuat.</p><Button onClick={() => void model.query.refetch()}>Coba lagi</Button></div>}
    {model.edit && <>{!readOnly && <div className="main-curation-positions" aria-label="Pilih posisi konten">{groups.map(group => <div key={group.key}><strong>{group.label}</strong>
      {Array.from({ length: group.count }, (_, position) => <button key={position} type="button" aria-label={`${group.label} posisi ${position + 1}`}
        aria-pressed={model.target?.group === group.key && model.target.position === position} onClick={() => { model.setTarget({ group: group.key, position }); model.setTab(group.kind); }}>{position + 1}</button>)}</div>)}</div>}
      <div className={readOnly ? "main-curation-workspace is-preview" : "main-curation-workspace"}>{!readOnly && <MainCurationLibrary model={model} />}<MainCurationFrame model={model} name={name} readOnly={readOnly} /></div></>}
    <CurationSubmissionDialog open={confirm} name={name} model={model} submission={submission} onClose={()=>setConfirm(false)} />
  </div>;
}
export function MainCurationView({initialPage="home"}:{initialPage?:string}) { const [page, setPage] = useState(initialPage); return <RouteGuard><Workspace key={page} page={page} change={setPage} /></RouteGuard>; }
