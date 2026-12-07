"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/features/cms/components/ui/Button";
import { Field } from "@/features/cms/components/ui/Field";
import { Input } from "@/features/cms/components/ui/Input";
import { PasswordInput } from "@/features/cms/components/ui/PasswordInput";
import { Modal } from "@/features/cms/components/ui/Modal";
import { Select } from "@/features/cms/components/ui/Select";
import { editUserSchema, type EditUserValues } from "@/features/cms/schemas/cms.schemas";
import type { CmsUser } from "@/features/cms/types/cms.types";

const ROLE_OPTIONS = [
  { value: "superadmin", label: "Super Admin" },
  { value: "author", label: "Penulis" },
  {value:"editor_in_chief",label:"Pemimpin Redaksi"},
  { value: "member", label: "Member" },
  { value: "visitor", label: "Visitor" },
];

interface EditUserModalProps {
  open: boolean;
  saving: boolean;
  user: CmsUser | null;
  lockRole?: boolean;
  onClose: () => void;
  onSubmit: (values: EditUserValues) => void;
}

export function EditUserModal({
  open,
  saving,
  user,
  lockRole = false,
  onClose,
  onSubmit,
}: EditUserModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditUserValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: { fullName: "", role: "author",email:"",password:"" },
  });

  useEffect(() => {
    if(!open){reset({fullName:"",role:"author",email:"",password:""});return;}
    if (open && user) {
      reset({
        fullName: user.fullName,
        email:user.email,password:"",
        role: (user.role as EditUserValues["role"]) ?? "author",
      });
    }
  }, [open, user, reset]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit pengguna"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Simpan perubahan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nama lengkap" htmlFor="user-name" error={errors.fullName?.message} required>
          <Input id="user-name" invalid={Boolean(errors.fullName)} {...register("fullName")} />
        </Field>
        <Field label="Peran" htmlFor="user-role" error={errors.role?.message} required>
          {lockRole ? <>
            <Select id="user-role" options={ROLE_OPTIONS} value={user?.role ?? "superadmin"} disabled />
            <input type="hidden" {...register("role")} />
            <p className="text-xs text-neutral-500">Peran akun yang sedang digunakan tidak dapat diubah.</p>
          </> : <Select id="user-role" options={ROLE_OPTIONS} {...register("role")} />}
        </Field>
        <Field label="Email" htmlFor="user-email" error={errors.email?.message} required>
          <Input id="user-email" type="email" autoComplete="off" disabled={saving} invalid={Boolean(errors.email)} {...register("email")} />
        </Field>
        <Field label="Kata sandi baru" htmlFor="user-password" error={errors.password?.message} hint="Kata sandi tersimpan sebagai hash satu arah dan tidak dapat ditampilkan kembali. Isi untuk menggantinya; kosongkan agar tetap.">
          <PasswordInput id="user-password" key={open?user?.id:"edit-closed"} label="Kata sandi baru" autoComplete="new-password" disabled={saving} invalid={Boolean(errors.password)} {...register("password")} />
        </Field>
      </div>
    </Modal>
  );
}
