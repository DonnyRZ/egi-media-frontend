"use client";
import { useState } from "react";
import { Button } from "@/features/cms/components/ui/Button";
import { Modal } from "@/features/cms/components/ui/Modal";
import type { EditorialSubmissionsModel } from "@/features/cms/hooks/useEditorialSubmissions";

export function SubmissionDecision({model}:{model:EditorialSubmissionsModel}) {
  const [confirm,setConfirm]=useState(false),entry=model.detail.data;
  if(!entry||!["pending","ready"].includes(entry.state))return entry?.reviewNote?<p className="submission-note">Catatan peninjauan: {entry.reviewNote}</p>:null;
  return <div className="submission-decision"><label htmlFor="submission-review-note">Catatan untuk Penulis (wajib untuk revisi)</label><textarea id="submission-review-note" value={model.note} maxLength={3000} rows={3} disabled={model.busy} onChange={event=>model.setNote(event.target.value)} placeholder="Tulis arahan perbaikan atau catatan peninjauan…" />
    {model.error&&<div role="alert" className="text-red-700"><p>{model.error}</p><Button variant="ghost" disabled={model.busy} onClick={()=>void model.detail.refetch()}>Muat ulang rincian</Button></div>}
    <div className="submission-actions"><p>Persetujuan akan menerbitkan konten yang ditinjau ke situs.</p><Button variant="secondary" disabled={model.busy} onClick={()=>void model.decide("revision")}>Minta revisi</Button><Button disabled={model.busy} onClick={()=>setConfirm(true)}>Setujui &amp; terbitkan</Button></div>
    <Modal open={confirm} title="Setujui dan terbitkan pengajuan?" onClose={()=>{if(!model.busy)setConfirm(false);}} footer={<><Button variant="secondary" disabled={model.busy} onClick={()=>setConfirm(false)}>Batal</Button><Button loading={model.busy} onClick={()=>void model.decide("publish").then(ok=>{if(ok)setConfirm(false);})}>Setujui &amp; terbitkan</Button></>}><p><strong>{entry.title}</strong> akan diterbitkan setelah validasi berhasil. Penulis akan menerima notifikasi hasil peninjauan.</p>{entry.kind==="article"&&<p className="mt-3 text-sm text-slate-600">Jika terjemahan belum siap, artikel masuk proses penerbitan terlebih dahulu.</p>}{model.error&&<p role="alert" className="mt-3 text-red-700">{model.error}</p>}</Modal>
  </div>;
}
