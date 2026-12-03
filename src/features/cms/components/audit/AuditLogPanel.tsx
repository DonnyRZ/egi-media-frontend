"use client";
import Link from "next/link";
import { SidePanel } from "@/features/cms/components/ui/SidePanel";
import { Badge } from "@/features/cms/components/ui/Badge";
import { Button } from "@/features/cms/components/ui/Button";
import { Icons } from "@/features/cms/components/ui/Icons";
import {
  LoadingState,
  ErrorState,
  EmptyState,
} from "@/features/cms/components/ui/StateViews";
import { useCmsAuditLog } from "@/features/cms/hooks/useCmsAuditLogs";
import {
  getAuditActionLabel,
  getAuditActionTone,
} from "@/features/cms/utils/audit-action";
import { AUDIT_FIELDS, auditValue } from "@/features/cms/utils/audit-detail";
import { formatAbsoluteDateTime } from "@/shared/utils/format";
export function AuditLogPanel({
  id,
  onClose,
}: {
  id: string | null;
  onClose: () => void;
}) {
  const query = useCmsAuditLog(id),
    log = query.data;
  const keys = log
    ? [...new Set([...Object.keys(log.oldData), ...Object.keys(log.newData)])]
    : [];
  const changes = log
    ? keys.filter(
        (key) =>
          !(
            key === "article_title" &&
            log.oldData.article_title === log.oldData.title &&
            log.newData.article_title === log.newData.title
          ) &&
          JSON.stringify(log.oldData[key]) !== JSON.stringify(log.newData[key]),
      )
    : [];
  return (
    <SidePanel open={Boolean(id)} title="Detail log" onClose={onClose}>
      {query.isLoading ? (
        <LoadingState />
      ) : query.isError ? (
        <ErrorState
          action={
            <Button variant="secondary" onClick={() => void query.refetch()}>
              Coba lagi
            </Button>
          }
        />
      ) : log ? (
        <div className="cms-audit-detail">
          <h3>{log.recordLabel ?? log.resourceType}</h3>
          {log.tableName === "articles" && log.recordId && (
            <Link
              className="cms-audit-record-link"
              href={`/cms/articles/${encodeURIComponent(log.recordId)}`}
            >
              Buka artikel
              <Icons.external className="h-4 w-4" />
            </Link>
          )}
          <dl>
            <dt>Waktu</dt>
            <dd>{formatAbsoluteDateTime(log.createdAt)}</dd>
            <dt>Akun</dt>
            <dd>{log.actorName ?? "Sistem"}</dd>
            <dt>Tindakan</dt>
            <dd>
              <Badge tone={getAuditActionTone(log.action)}>
                {getAuditActionLabel(log.action)}
              </Badge>
            </dd>
            <dt>Objek</dt>
            <dd>{log.resourceType}</dd>
            <dt>ID</dt>
            <dd className="break-all text-xs">{log.recordId ?? "—"}</dd>
          </dl>
          <h3>Perubahan</h3>
          {changes.length ? (
            changes.map((key) => (
              <section key={key} className="cms-audit-change">
                <h4>{AUDIT_FIELDS[key] ?? key}</h4>
                <div>
                  <span>Sebelum</span>
                  <pre>{auditValue(log.oldData[key])}</pre>
                  <span>Sesudah</span>
                  <pre>{auditValue(log.newData[key])}</pre>
                </div>
              </section>
            ))
          ) : (
            <EmptyState compact title="Tidak ada rincian perubahan tersimpan" />
          )}
        </div>
      ) : null}
    </SidePanel>
  );
}
