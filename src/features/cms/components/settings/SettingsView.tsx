"use client";
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { AccountIdentityForm } from "@/features/cms/components/settings/AccountIdentityForm";
import { ChangePasswordForm } from "@/features/cms/components/settings/ChangePasswordForm";
import { ProfileForm } from "@/features/cms/components/settings/ProfileForm";
export function SettingsView() {
  return (
    <div className="cms-settings">
      <PageHeader title="Pengaturan Akun" />
      <div className="space-y-7">
        <AccountIdentityForm />
        <ChangePasswordForm />
        <details className="cms-editor-optional">
          <summary>Detail profil tambahan (opsional)</summary>
          <ProfileForm />
        </details>
      </div>
    </div>
  );
}
