import type { TranslationJob } from "@/features/cms/types/cms.types";

type RetryState = Pick<TranslationJob, "jobStatus" | "translationStatus" | "entityType" | "articleStatus">;

export function canRetryTranslationJob(job: RetryState): boolean {
  if (job.jobStatus !== "failed" || job.translationStatus !== "failed") return false;
  return job.entityType === "column"
    ? job.articleStatus === "published"
    : ["published", "scheduled"].includes(job.articleStatus);
}

export function countRetryableTranslations(jobs: TranslationJob[]): number {
  return new Set(jobs.filter(canRetryTranslationJob).map(job => `${job.entityType}:${job.entityId}`)).size;
}
