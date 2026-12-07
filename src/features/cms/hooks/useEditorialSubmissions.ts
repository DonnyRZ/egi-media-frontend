"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { fetchSubmissions, fetchSubmission, decideSubmission } from "@/features/cms/services/editorial-submission.service";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import type { SubmissionFilters, SubmissionKind } from "@/features/cms/types/submission.types";

export interface SubmissionSelection {kind: SubmissionKind; id: string;}
export function useEditorialSubmissions(initial: SubmissionSelection|null) {
  const userId=useAuthStore(state=>state.user?.id), client=useQueryClient(), toast=useToast();
  const [filters,setFilters]=useState<SubmissionFilters>({kind:"all",state:"pending",search:"",page:1,limit:20});
  const [selected,setSelected]=useState(initial),[note,setNote]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const list=useQuery({queryKey:["cms","submissions",userId,filters],queryFn:()=>fetchSubmissions(filters),enabled:!!userId,refetchInterval:15000});
  const detail=useQuery({queryKey:["cms","submission",userId,selected],queryFn:()=>fetchSubmission(selected!.kind,selected!.id),enabled:!!userId&&!!selected,staleTime:0});
  function select(value: SubmissionSelection|null) {setSelected(value);setNote("");setError("");}
  function filter(value: Partial<SubmissionFilters>) {setFilters(current=>({...current,...value,page:value.page??1}));select(null);}
  async function decide(action: "publish"|"revision") {
    if(!detail.data||busy)return false;
    if(action==="revision"&&!note.trim()){setError("Tulis catatan revisi untuk Penulis.");return false;}
    setBusy(true);setError("");
    try {
      const result=await decideSubmission(detail.data,action,note.trim());
      toast.success(action==="revision"?"Catatan revisi dikirim ke Penulis.":result.translation_status==="pending"?"Disetujui. Penerbitan sedang diproses bersama terjemahan.":"Pengajuan disetujui dan diterbitkan.");
      await Promise.all([client.invalidateQueries({queryKey:["cms","submissions"]}),client.invalidateQueries({queryKey:["cms","submission"]}),client.invalidateQueries({queryKey:["notifications"]})]);
      return true;
    }catch(cause){setError(cause instanceof Error?cause.message:"Tindakan belum berhasil. Muat ulang rincian dan coba lagi.");return false;}
    finally{setBusy(false);}
  }
  return {filters,filter,selected,select,list,detail,note,setNote,busy,error,decide};
}
export type EditorialSubmissionsModel=ReturnType<typeof useEditorialSubmissions>;
