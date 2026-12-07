"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { Button } from "@/features/cms/components/ui/Button";
import { Card } from "@/features/cms/components/ui/Card";
import { ConfirmDialog } from "@/features/cms/components/ui/ConfirmDialog";
import { Icons } from "@/features/cms/components/ui/Icons";
import { Pagination } from "@/features/cms/components/ui/Pagination";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/features/cms/components/ui/StateViews";
import { AddAuthorModal } from "@/features/cms/components/users/AddAuthorModal";
import { EditUserModal } from "@/features/cms/components/users/EditUserModal";
import {
  UserFilters,
  type UserSortKey,
} from "@/features/cms/components/users/UserFilters";
import {
  UserRoleTabs,
  type UserRoleFilter,
} from "@/features/cms/components/users/UserRoleTabs";
import { CMS_DEFAULT_PAGE_SIZE } from "@/features/cms/constants/cms.constants";
import { useCmsUsers, useUserMutations } from "@/features/cms/hooks/useCmsUsers";
import { useDebouncedValue } from "@/features/cms/hooks/useDebouncedValue";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import type { AddAuthorValues,EditUserValues } from "@/features/cms/schemas/cms.schemas";
import type { CmsUser } from "@/features/cms/types/cms.types";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { UserTable } from "@/features/cms/components/users/UserTable";

export function UsersView() {
  const currentUser = useAuthStore(state => state.user);
  const toast = useToast();
  const router = useRouter();
  const { canManageUsers, canViewUsers } = usePermissions();
  const [searchInput, setSearchInput] = useState("");
  const [role, setRole] = useState<UserRoleFilter>("");
  const [sort, setSort] = useState<UserSortKey>("newest");
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<CmsUser | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CmsUser | null>(null);

  const search = useDebouncedValue(searchInput, 300);
  const params = useMemo(
    () => ({
      page,
      limit: CMS_DEFAULT_PAGE_SIZE,
      search,
      role,
      sort,
    }),
    [page, search, role, sort],
  );
  const { data, isLoading, isError } = useCmsUsers(params, canViewUsers);
  const { add, update, remove } = useUserMutations();

  const users = data?.items ?? [];

  useEffect(() => {
    if (!canViewUsers) {
      router.replace("/cms");
    }
  }, [canViewUsers, router]);

  if (!canViewUsers) {
    return null;
  }

  async function createUser(values: AddAuthorValues) {
    try {
      await add.mutateAsync(values);
      toast.success("User created");
      setAddOpen(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not create user",
      );
    }
  }

  async function saveUser(values: EditUserValues) {
    if (!editing) return;
    try {
      await update.mutateAsync({ id: editing.id, payload: values });
      if (currentUser && editing.id === currentUser.id) {
        useAuthStore.getState().setUser({ ...currentUser, fullName: values.fullName,email:values.email.trim().toLowerCase() });
      }
      toast.success("Perubahan pengguna tersimpan");
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error?error.message:"Perubahan pengguna belum dapat disimpan.");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await remove.mutateAsync(pendingDelete.id);
      toast.success("Pengguna dihapus permanen. Email dapat digunakan lagi.");
    } catch (error) {
      toast.error(error instanceof Error?error.message:"Pengguna belum dapat dihapus.");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Pengguna"
        description={
          canManageUsers
            ? "Kelola akun CMS dan tentukan perannya: Penulis, Pemimpin Redaksi, Super Admin."
            : "Tim redaksi EGI Media."
        }
        actions={
          canManageUsers ? (
            <Button onClick={() => setAddOpen(true)}>
              <Icons.plus className="h-4 w-4" /> Tambah pengguna
            </Button>
          ) : undefined
        }
      />

      <Card>
        <UserRoleTabs
          value={role}
          onChange={(value) => {
            setRole(value);
            setPage(1);
          }}
        />

        <UserFilters
          search={searchInput}
          sort={sort}
          onSearch={(value) => {
            setSearchInput(value);
            setPage(1);
          }}
          onSort={(value) => {
            setSort(value);
            setPage(1);
          }}
        />

        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : users.length === 0 ? (
          <EmptyState title="No users found" />
        ) : (
          <UserTable users={users} canManageUsers={canManageUsers} currentUserId={currentUser?.id} onEdit={setEditing} onDelete={setPendingDelete} />
        )}
        <Pagination
          page={data?.page ?? 1}
          totalPages={data?.totalPages ?? 1}
          total={data?.total ?? 0}
          onPageChange={setPage}
        />
      </Card>

      <AddAuthorModal
        open={addOpen}
        saving={add.isPending}
        onClose={() => setAddOpen(false)}
        onSubmit={createUser}
      />
      <EditUserModal
        open={Boolean(editing)}
        saving={update.isPending}
        user={editing}
        lockRole={editing?.id === currentUser?.id}
        onClose={() => setEditing(null)}
        onSubmit={saveUser}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Hapus pengguna secara permanen?"
        message={`Akun "${pendingDelete?.fullName}" akan dihapus permanen. Email dapat digunakan lagi. Artikel, video, dan riwayat audit tetap tersimpan.`}
        confirmLabel="Hapus permanen"
        cancelLabel="Batal"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
