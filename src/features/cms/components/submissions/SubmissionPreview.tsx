"use client";
import { useState } from "react";
import { useSubmissionPreview } from "@/features/cms/hooks/useSubmissionPreview";
import { Button } from "@/features/cms/components/ui/Button";
import { Modal } from "@/features/cms/components/ui/Modal";
import { LoadingState } from "@/features/cms/components/ui/StateViews";
import type { SubmissionDetail } from "@/features/cms/types/submission.types";
export function SubmissionPreview({entry}:{entry:SubmissionDetail}) {
  const [open,setOpen]=useState(false),model=useSubmissionPreview(entry,open);
  return <><Button variant="secondary" size="sm" onClick={()=>setOpen(true)}>Pratinjau pengajuan</Button><Modal open={open} title="Pratinjau susunan yang diajukan" size="lg" onClose={()=>setOpen(false)}>
    <p className="mb-3 text-sm text-slate-600">Susunan pengajuan pada struktur halaman situs. Pratinjau tidak mengubah situs.</p>
    {model.query.isError?<div role="alert"><p>{model.query.error.message}</p><Button onClick={()=>void model.query.refetch()}>Coba lagi</Button></div>:<>{!model.ready&&<LoadingState label="Memuat pratinjau pengajuan" compact />}{model.src&&<iframe title="Pratinjau pengajuan kurasi" src={model.src} onLoad={()=>model.setReady(true)} className="h-[55vh] w-full rounded-lg border border-slate-200" />}</>}
  </Modal></>;
}
