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
import { addAuthorSchema, type AddAuthorValues } from "@/features/cms/schemas/cms.schemas";

interface AddAuthorModalProps {
  open: boolean;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: AddAuthorValues) => void;
}

const ROLE_OPTIONS = [
  { value: "author", label: "Penulis" },
  { value: "editor_in_chief", label: "Pemimpin Redaksi" },
  { value: "superadmin", label: "Super Admin" },
];

const EMPTY: AddAuthorValues = {
  fullName: "",
  email: "",
  password: "",
  role: "author",
};

export function AddAuthorModal({
  open,
  saving,
  onClose,
  onSubmit,
}: AddAuthorModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddAuthorValues>({
    resolver: zodResolver(addAuthorSchema),
    defaultValues: EMPTY,
  });

  useEffect(() => {
    reset(EMPTY);
  }, [open, reset]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tambah pengguna"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving}>
            Buat pengguna
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Nama lengkap" htmlFor="author-name" error={errors.fullName?.message} required>
          <Input id="author-name" invalid={Boolean(errors.fullName)} {...register("fullName")} />
        </Field>
        <Field label="Peran" htmlFor="author-role" error={errors.role?.message} required>
          <Select
            id="author-role"
            options={ROLE_OPTIONS}
            invalid={Boolean(errors.role)}
            {...register("role")}
          />
        </Field>
        <Field label="Email" htmlFor="author-email" error={errors.email?.message} required>
          <Input
            id="author-email"
            type="email"
            invalid={Boolean(errors.email)}
            {...register("email")}
          />
        </Field>
        <Field
          label="Kata sandi awal"
          htmlFor="author-password"
          error={errors.password?.message}
          hint="Pengguna dapat menggantinya melalui Pengaturan Akun."
          required
        >
          <PasswordInput
            id="author-password"
            key={open?"create-open":"create-closed"}
            label="Kata sandi awal"
            autoComplete="new-password"
            disabled={saving}
            invalid={Boolean(errors.password)}
            {...register("password")}
          />
        </Field>
      </div>
    </Modal>
  );
}
