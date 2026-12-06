"use client";

import { Badge } from "@/features/cms/components/ui/Badge";
import { Button } from "@/features/cms/components/ui/Button";
import { SidePanel } from "@/features/cms/components/ui/SidePanel";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/features/cms/components/ui/StateViews";
import { useCmsTopicSubscribers } from "@/features/cms/hooks/useCmsTopicSubscriptionStats";
import { formatAbsoluteDateTime } from "@/shared/utils/format";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { AccessDenied } from "@/features/cms/components/auth/AccessDenied";

interface TopicSubscribersModalProps {
  topicId: string | null;
  topicName: string;
  onClose: () => void;
}

export function TopicSubscribersModal({
  topicId,
  topicName,
  onClose,
}: TopicSubscribersModalProps) {
  const { role, isSuperadmin } = usePermissions();
  const { data, isLoading, isError, refetch } = useCmsTopicSubscribers(topicId, isSuperadmin);
  const items = data?.items ?? [];

  return (
    <SidePanel
      open={Boolean(topicId)}
      onClose={onClose}
      title={`Daftar pelanggan · ${topicName}`}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {!isSuperadmin ? <AccessDenied role={role} page="Identitas pelanggan topik" required="Super Admin" /> : <>
      {isLoading ? <LoadingState /> : null}
      {isError ? <ErrorState action={<Button variant="secondary" onClick={() => void refetch()}>Coba lagi</Button>} /> : null}
      {!isLoading && !isError && items.length === 0 ? (
        <EmptyState title="Belum ada pelanggan" />
      ) : null}
      {!isLoading && !isError && items.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800">
              <tr>
                <th className="px-2 py-2 font-semibold">Email</th>
                <th className="px-2 py-2 font-semibold">Nama</th>
                <th className="px-2 py-2 font-semibold">Peran</th>
                <th className="px-2 py-2 font-semibold">Mulai mengikuti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {items.map((item) => (
                <tr key={item.userId}>
                  <td className="px-2 py-2 font-medium text-neutral-900 dark:text-neutral-100">
                    {item.email}
                  </td>
                  <td className="px-2 py-2 text-neutral-600 dark:text-neutral-300">
                    {item.fullName || "—"}
                  </td>
                  <td className="px-2 py-2">
                    <Badge tone="muted">{item.role}</Badge>
                  </td>
                  <td className="px-2 py-2 text-neutral-500">
                    {item.subscribedAt
                      ? formatAbsoluteDateTime(item.subscribedAt)
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      </>}
    </SidePanel>
  );
}
