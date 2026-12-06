"use client";

import { Badge } from "@/features/cms/components/ui/Badge";
import { Button } from "@/features/cms/components/ui/Button";
import { Icons } from "@/features/cms/components/ui/Icons";
import { CMS_ROLE_LABELS } from "@/features/cms/constants/rbac";
import type { CmsUser } from "@/features/cms/types/cms.types";

const ROLE_TONE: Record<string, "info" | "success" | "neutral" | "muted"> = {
  superadmin: "success",editor_in_chief:"success", author: "info", member: "neutral", visitor: "muted",
};

interface UserTableProps {
  users: CmsUser[];
  canManageUsers: boolean;
  currentUserId?: string;
  onEdit: (user: CmsUser) => void;
  onDelete: (user: CmsUser) => void;
}

export function UserTable({ users, canManageUsers, currentUserId, onEdit, onDelete }: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800">
          <tr><th className="px-5 py-3 font-semibold">Name</th><th className="px-5 py-3 font-semibold">Email</th><th className="px-5 py-3 font-semibold">Role</th>
            {canManageUsers && <th className="px-5 py-3 text-right font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {users.map(user => <UserRow key={user.id} user={user} manageable={canManageUsers} current={user.id === currentUserId} onEdit={onEdit} onDelete={onDelete} />)}
        </tbody>
      </table>
    </div>
  );
}

function UserRow({ user, manageable, current, onEdit, onDelete }: {
  user: CmsUser; manageable: boolean; current: boolean;
  onEdit: (user: CmsUser) => void; onDelete: (user: CmsUser) => void;
}) {
  return <tr>
    <td className="px-5 py-3 font-medium text-neutral-900 dark:text-neutral-100">{user.fullName}</td>
    <td className="px-5 py-3 text-neutral-500 dark:text-neutral-400">{user.email}</td>
    <td className="px-5 py-3"><Badge tone={ROLE_TONE[user.role] ?? "neutral"}>{CMS_ROLE_LABELS[user.role] ?? user.role}</Badge></td>
    {manageable && <td className="px-5 py-3"><div className="flex justify-end gap-1">
      <Button size="sm" variant="ghost" aria-label={`Edit ${user.fullName}`} onClick={() => onEdit(user)}><Icons.edit className="h-4 w-4" /></Button>
      <Button size="sm" variant="ghost" aria-label={`Hapus ${user.fullName}`} disabled={current} title={current ? "Akun yang sedang digunakan tidak dapat dihapus" : undefined} onClick={() => onDelete(user)}><Icons.trash className="h-4 w-4 text-error" /></Button>
    </div></td>}
  </tr>;
}
