"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useAccountIdentity } from "@/features/cms/hooks/useAccount";
import { Card, CardBody, CardHeader } from "@/features/cms/components/ui/Card";
import { Field } from "@/features/cms/components/ui/Field";
import { Input } from "@/features/cms/components/ui/Input";
import { Button } from "@/features/cms/components/ui/Button";
import { useToast } from "@/features/cms/stores/cms-toast.store";
const schema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Nama wajib diisi")
    .max(150, "Nama maksimal 150 karakter"),
});
export function AccountIdentityForm() {
  const user = useAuthStore((state) => state.user),
    save = useAccountIdentity(),
    toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: user?.fullName ?? "" },
  });
  useEffect(() => {
    reset({ fullName: user?.fullName ?? "" });
  }, [user?.fullName, reset]);
  async function submit(values: z.infer<typeof schema>) {
    try {
      await save.mutateAsync(values.fullName);
      toast.success("Profil akun tersimpan");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Profil akun belum dapat disimpan",
      );
    }
  }
  return (
    <Card className="cms-account-card">
      <CardHeader title="Profil" />
      <CardBody>
        <form className="cms-account-form" onSubmit={handleSubmit(submit)}>
          <Field
            label="Nama"
            htmlFor="account-name"
            error={errors.fullName?.message}
          >
            <Input id="account-name" {...register("fullName")} />
          </Field>
          <Field
            label="Email"
            htmlFor="account-email"
            hint="Email akun tidak dapat diubah melalui CMS."
          >
            <Input id="account-email" value={user?.email ?? ""} readOnly />
          </Field>
          <div className="cms-account-actions">
            <Button type="submit" loading={save.isPending}>
              Simpan profil akun
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}
