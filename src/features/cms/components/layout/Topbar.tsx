"use client";

import { UserMenu } from "@/features/cms/components/layout/UserMenu";
import { CmsTranslationBell } from "@/features/cms/components/translation-jobs/CmsTranslationBell";
import { Icons } from "@/features/cms/components/ui/Icons";
import { useCmsLayoutStore } from "@/features/cms/stores/cms-layout.store";

export function Topbar() {
  const toggleSidebar = useCmsLayoutStore((state) => state.toggleSidebar);
  return (
    <header className="cms-topbar">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Buka menu"
          className="lg:hidden"
          onClick={toggleSidebar}
        >
          <Icons.menu />
        </button>
        <span className="text-xl font-bold tracking-tight">EGI Media</span>
      </div>
      <div className="cms-topbar-actions">
        <CmsTranslationBell />
        <UserMenu />
      </div>
    </header>
  );
}
