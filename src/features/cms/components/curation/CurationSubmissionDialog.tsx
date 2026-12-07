"use client";
import { useEffect, useState } from "react";
import { Button } from "@/features/cms/components/ui/Button";
import { Field } from "@/features/cms/components/ui/Field";
import { Modal } from "@/features/cms/components/ui/Modal";
import { Textarea } from "@/features/cms/components/ui/Textarea";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";
import type { useCurationSubmission } from "@/features/cms/hooks/useCurationSubmission";

interface Props { open: boolean; name: string; model: MainCurationModel; submission: ReturnType<typeof useCurationSubmission>; onClose: () => void; }
export function CurationSubmissionDialog({open,name,model,submission,onClose}: Props) {
  const [note,setNote]=useState("");
  useEffect(()=>{if(open)setNote("");},[open]);
  return <Modal open={open} title={submission.isAuthor?"Ajukan perubahan kurasi?":"Terbitkan susunan halaman?"} onClose={()=>{if(!model.busy)onClose();}} footer={<>
    <Button variant="secondary" disabled={model.busy} onClick={onClose}>Batal</Button>
    <Button loading={model.busy} disabled={submission.isAuthor&&!submission.canSubmit} onClick={()=>void (submission.isAuthor?submission.submit(note):model.save(true)).then(saved=>{if(saved)onClose();})}>{submission.isAuthor?"Kirim pengajuan":"Terbitkan susunan"}</Button>
  </>}>
    {submission.isAuthor?<div className="space-y-4">
      <p className="rounded-lg bg-slate-50 px-3 py-2">Halaman: <strong>{name}</strong></p>
      <p>Pengajuan akan dikirim ke Pemimpin Redaksi dan Super Admin. Susunan situs tidak berubah sebelum disetujui.</p>
      <p className="rounded-lg bg-blue-50 px-3 py-2 font-medium text-blue-900">{submission.changes.total} posisi konten diubah</p>
      {submission.latest.data?.status==="pending"&&<p className="text-sm text-slate-600">Pengajuan baru ini menggantikan pengajuan Anda yang masih menunggu untuk halaman ini.</p>}
      <Field label="Catatan untuk peninjau (opsional)" htmlFor="curation-submission-note"><Textarea id="curation-submission-note" value={note} onChange={event=>setNote(event.target.value)} disabled={model.busy} maxLength={2000} placeholder="Jelaskan alasan perubahan susunan…" /></Field>
    </div>:<p>Susunan konten untuk <strong>{name}</strong> akan tampil kepada pembaca. Halaman media lain tetap memakai susunannya sendiri.</p>}
    {model.error&&<p className="mt-4 text-sm text-red-700" role="alert">{model.error}</p>}
  </Modal>;
}
