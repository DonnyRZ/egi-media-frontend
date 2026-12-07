"use client";
import { useRetryTranslation, useTranslationJobs } from "@/features/cms/hooks/useTranslationJobs";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import { LoadingState } from "@/features/cms/components/ui/StateViews";
import { Button } from "@/features/cms/components/ui/Button";
import { TranslationJobRow } from "./TranslationJobRow";
import type { TranslationJob } from "@/features/cms/types/cms.types";
export function TranslationJobsContent() {
  const query=useTranslationJobs(),retry=useRetryTranslation(),toast=useToast();
  async function restart(job:TranslationJob) {try {await retry.mutateAsync({entityType:job.entityType,entityId:job.entityId});toast.success("Proses terjemahan dimulai ulang.");}catch(error){toast.error(error instanceof Error?error.message:"Terjemahan belum dapat diulang.");}}
  return <ul className="max-h-96 overflow-y-auto">{query.isLoading?<li><LoadingState label="Memuat proses terjemahan" compact /></li>:query.isError?<li className="p-5 text-sm">Proses terjemahan belum dapat dimuat. <Button variant="ghost" size="sm" onClick={()=>void query.refetch()}>Coba lagi</Button></li>:query.jobs.length===0?<li className="p-8 text-center text-sm text-slate-500">Belum ada proses terjemahan.</li>:query.jobs.map(job=><TranslationJobRow key={job.id} job={job} onRetry={restart} retrying={retry.isPending} />)}</ul>;
}
