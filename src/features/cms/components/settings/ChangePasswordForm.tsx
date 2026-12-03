"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/features/cms/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/features/cms/components/ui/Card";
import { Field } from "@/features/cms/components/ui/Field";
import { PasswordInput } from "@/features/cms/components/ui/PasswordInput";
import { useAccountMutations } from "@/features/cms/hooks/useAccount";
import {
  changePasswordSchema,
  type ChangePasswordValues,
} from "@/features/cms/schemas/cms.schemas";
import { useToast } from "@/features/cms/stores/cms-toast.store";

const EMPTY: ChangePasswordValues = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function ChangePasswordForm() {
  const toast = useToast();
  const { changeUserPassword } = useAccountMutations();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: EMPTY,
  });

  async function submit(values: ChangePasswordValues) {
    try {
      await changeUserPassword.mutateAsync({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      });
      toast.success("Kata sandi diperbarui");
      reset(EMPTY);
    } catch {
      toast.error("Kata sandi belum dapat diperbarui. Periksa kata sandi saat ini.");
    }
  }

  return (
    <Card className="cms-account-card">
      <CardHeader
        title="Ganti kata sandi"
        description="Gunakan kata sandi minimal 8 karakter."
      />
      <CardBody>
        <form onSubmit={handleSubmit(submit)} className="cms-account-form">
          <Field
            label="Kata sandi saat ini"
            htmlFor="old-password"
            error={errors.oldPassword?.message}
            required
          >
            <PasswordInput
              label="Kata sandi saat ini"
              id="old-password"
              type="password"
              invalid={Boolean(errors.oldPassword)}
              {...register("oldPassword")}
            />
          </Field>
          <Field
            label="Kata sandi baru"
            htmlFor="new-password"
            error={errors.newPassword?.message}
            required
          >
            <PasswordInput
              label="Kata sandi baru"
              id="new-password"
              type="password"
              invalid={Boolean(errors.newPassword)}
              {...register("newPassword")}
            />
          </Field>
          <Field
            label="Ulangi kata sandi baru"
            htmlFor="confirm-password"
            error={errors.confirmPassword?.message}
            required
          >
            <PasswordInput
              label="Konfirmasi kata sandi baru"
              id="confirm-password"
              type="password"
              invalid={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
          </Field>
          <div className="cms-account-actions">
            <Button type="submit" loading={changeUserPassword.isPending}>
              Simpan kata sandi
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
