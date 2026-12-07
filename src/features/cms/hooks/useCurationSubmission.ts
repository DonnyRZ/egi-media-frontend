"use client";
import { useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { fetchOwnCurationSubmission, submitCuration } from "@/features/cms/services/editorial-submission.service";
import { countCurationChanges } from "@/features/cms/utils/curation-changes";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import { ApiError } from "@/shared/lib/errors";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";

export function useCurationSubmission(model: MainCurationModel) {
  const {isAuthor}=usePermissions(),userId=useAuthStore(state=>state.user?.id),toast=useToast();
  const client=useQueryClient(),key=["cms","submissions","mine",model.page,userId];
  const identity=useRef<{id:string;fingerprint:string}|null>(null);
  const latest=useQuery({queryKey:key,queryFn:()=>fetchOwnCurationSubmission(model.page),enabled:isAuthor&&Boolean(userId),refetchInterval:15000,refetchOnWindowFocus:"always"});
  const changes=model.edit?countCurationChanges(model.edit.slots,model.edit.baseSlots):{articles:0,videos:0,total:0};
  const samePending=latest.data?.status==="pending"&&latest.data.draft_revision===model.edit?.revision&&!model.dirty;
  async function submit(note: string) {
    if(!model.edit||model.busy||changes.total===0||samePending)return false;
    model.setBusy(true);model.setError("");
    const payload={slots:model.edit.slots,revision:model.edit.revision,base_revision:model.edit.baseRevision,media_version:model.edit.mediaVersion};
    const fingerprint=JSON.stringify({payload,note});
    if(identity.current?.fingerprint!==fingerprint)identity.current={id:crypto.randomUUID(),fingerprint};
    try {
      const result=await submitCuration(model.page,payload,identity.current.id,note);
      model.setEdit(current=>current&&({...current,revision:result.draft_revision,saved:JSON.stringify(payload.slots),history:[],hasDraft:true}));
      client.setQueryData(key,{...result,note,review_note:null,created_at:new Date().toISOString(),reviewed_at:null});
      identity.current=null;await latest.refetch();toast.success("Pengajuan terkirim ke Pemimpin Redaksi dan Super Admin.");return true;
    }catch(error){model.setError(error instanceof Error?error.message:"Pengajuan belum terkirim. Coba lagi.");model.setConflict(error instanceof ApiError&&error.statusCode===409);return false;}
    finally{model.setBusy(false);}
  }
  return {isAuthor,latest,changes,samePending,submit,canSubmit:changes.total>0&&!samePending&&!model.conflict&&!latest.isPending&&!latest.isError};
}
