"use client";

import { Button } from "@/features/cms/components/ui/Button";
import { Icons } from "@/features/cms/components/ui/Icons";
import { StatusBadge } from "@/features/cms/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/features/cms/components/ui/Card";
import { ALLOWED_STATUS_TRANSITIONS } from "@/features/cms/constants/cms.constants";
import type { ArticleStatus } from "@/features/cms/types/cms.types";
import { routing } from "@/i18n/routing";

interface ArticleActionBarProps {
  mode: "new" | "edit";
  status: ArticleStatus;
  canPublish: boolean;
  canArchive: boolean;
  saving: boolean;
  feedback?: { tone: "success" | "error"; message: string } | null;
  onSave: () => void;
  onPreview: () => void;
  onSubmitReview: () => void;
  onPublish: () => void;
  onSchedule: () => void;
  onArchive: () => void;
}

export function ArticleActionBar({
  mode,
  status,
  canPublish,
  canArchive,
  saving,
  feedback,
  onSave,
  onPreview,
  onSubmitReview,
  onPublish,
  onSchedule,
  onArchive,
}: ArticleActionBarProps) {
  const transitions =
    mode === "new"
      ? (["review", "scheduled", "published"] as ArticleStatus[])
      : ALLOWED_STATUS_TRANSITIONS[status];

  const show = (target: ArticleStatus) => transitions.includes(target);

  return (
    <Card>
      <CardHeader
        title="Publikasi"
        action={mode === "edit" ? <StatusBadge status={status} /> : undefined}
      />
      <CardBody className="space-y-2">
        <Button type="button" className="w-full" variant="secondary" onClick={onPreview} disabled={saving}><Icons.eye />Pratinjau</Button>
        <Button type="button" className="w-full" variant="secondary" onClick={onSave} loading={saving}>
          {mode === "edit" && status === "published"
            ? "Update article"
            : mode === "edit" && status !== "draft"
              ? "Save changes"
            : "Simpan draf"}
        </Button>

        {feedback ? (
          <p
            role={feedback.tone === "error" ? "alert" : "status"}
            className={feedback.tone === "error" ? "text-sm text-error" : "text-sm text-emerald-600 dark:text-emerald-400"}
          >
            {feedback.message}
          </p>
        ) : null}
        {status === "published" || feedback?.tone === "success" ? (
          <a className="block py-2 text-center text-sm font-semibold text-accent underline underline-offset-4"
            href={`/${routing.defaultLocale}`} target="_blank" rel="noopener noreferrer">
            View homepage ↗
          </a>
        ) : null}

        {!canPublish && show("review") ? (
          <Button type="button" className="w-full" variant="secondary" onClick={onSubmitReview} disabled={saving}>
            Ajukan persetujuan
          </Button>
        ) : null}

        {canPublish&&show("scheduled") ? (
          <Button type="button" className="w-full" variant="secondary" onClick={onSchedule} disabled={saving}>
            Jadwalkan
          </Button>
        ) : null}

        {canPublish && show("published") ? (
          <Button type="button" className="w-full" onClick={onPublish} disabled={saving}>
            Terbitkan
          </Button>
        ) : null}

        {canArchive&&show("archived") ? (
          <Button type="button" className="w-full" variant="ghost" onClick={onArchive} disabled={saving}>
            Archive
          </Button>
        ) : null}
      </CardBody>
    </Card>
  );
}
