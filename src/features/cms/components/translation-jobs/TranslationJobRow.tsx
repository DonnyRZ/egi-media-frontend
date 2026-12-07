"use client";
import {LoadingIndicator} from "@/shared/components/ui/LoadingIndicator";



import Link from "next/link";

import { Icons } from "@/features/cms/components/ui/Icons";
import { Badge } from "@/features/cms/components/ui/Badge";


import type {
  TranslationJob,
  TranslationJobStatus,
} from "@/features/cms/types/cms.types";
import { formatRelativeTime } from "@/shared/utils/format";


import { canRetryTranslationJob } from "@/features/cms/utils/translation-retry";


const JOB_LABEL: Record<TranslationJobStatus, string> = {
  queued: "Queued",
  processing: "Translating",
  succeeded: "Ready",
  failed: "Failed",
};

const JOB_TONE: Record<
  TranslationJobStatus,
  "neutral" | "info" | "success" | "danger" | "warning"
> = {
  queued: "warning",
  processing: "info",
  succeeded: "success",
  failed: "danger",
};

export function TranslationJobRow({
  job,
  onRetry,
  retrying,
}: {
  job: TranslationJob;
  onRetry: (job: TranslationJob) => void;
  retrying: boolean;
}) {
  const isActive = job.jobStatus === "queued" || job.jobStatus === "processing";
  const href =
    job.entityType === "column"
      ? `/cms/columns/${job.entityId}`
      : `/cms/articles/${job.entityId}`;
  const kindLabel = job.entityType === "column" ? "Column" : "Article";

  return (
    <li className="border-b border-neutral-100 px-3 py-3 last:border-0 dark:border-neutral-800">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <Link
            href={href}
            className="block truncate text-sm font-medium text-neutral-900 hover:text-accent dark:text-neutral-100"
          >
            {job.entityTitle || job.articleTitle || "Untitled"}
          </Link>
          <p className="mt-0.5 text-[11px] text-neutral-400">
            {kindLabel}
            {" · "}
            {job.targetStatus === "scheduled" ? "Schedule" : "Publish"}
            {" · "}
            {formatRelativeTime(job.createdAt)}
          </p>
        </div>
        <Badge tone={JOB_TONE[job.jobStatus]} className="shrink-0">
          {isActive ? (
            <span className="relative mr-1 inline-flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
          ) : null}
          {JOB_LABEL[job.jobStatus]}
        </Badge>
      </div>

      {isActive ? (
        <LoadingIndicator compact label={job.jobStatus==="queued"?"Menunggu giliran terjemahan":"Menerjemahkan konten"} />
      ) : null}

      {job.jobStatus === "failed" ? (
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="line-clamp-2 text-[11px] text-red-600 dark:text-red-400">
            {job.errorMessage || "Translation failed"}
          </p>
          {canRetryTranslationJob(job) && <button
            type="button"
            disabled={retrying}
            onClick={() => onRetry(job)}
            className="shrink-0 rounded-md bg-accent px-2 py-1 text-[11px] font-semibold text-white hover:bg-accent/90 disabled:opacity-50"
          >
            Retry
          </button>}
        </div>
      ) : null}

      {job.jobStatus === "succeeded" ? (
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400">
          <Icons.check className="h-3.5 w-3.5" />
          EN + UZ ready
        </p>
      ) : null}
    </li>
  );
}

