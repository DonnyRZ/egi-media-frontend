"use client";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { QuickActions } from "@/features/cms/components/dashboard/QuickActions";
import { RecentArticles } from "@/features/cms/components/dashboard/RecentArticles";
import { StatCards } from "@/features/cms/components/dashboard/StatCards";
import {
  useRecentDrafts,
  useRecentEditorial,
} from "@/features/cms/hooks/useDashboard";

export function DashboardView() {
  const { isAuthor } = usePermissions();
  const activity = useRecentEditorial();
  const drafts = useRecentDrafts();
  return (
    <div className="cms-dashboard">
      <PageHeader
        title="Dashboard"
        description={isAuthor ? "Ringkasan artikel dan video milik Anda." : "Ringkasan operasional EGI Media"}
      />
      <StatCards />
      <div className="cms-dashboard-columns">
        <RecentArticles
          title={isAuthor ? "Aktivitas artikel Anda" : "Aktivitas editorial terbaru"}
          items={activity.data?.items}
          isLoading={activity.isLoading}
          isError={activity.isError}
          emptyLabel={isAuthor ? "Belum ada aktivitas artikel Anda" : "Belum ada aktivitas artikel dalam daftar ini"}
          emptyDescription={isAuthor ? "Aktivitas akan muncul setelah Anda membuat artikel. Artikel penulis lain tidak ditampilkan di sini." : undefined}
        />
        <div className="space-y-5">
          <QuickActions />
          <RecentArticles
            title={isAuthor ? "Draf artikel Anda" : "Draf terbaru"}
            items={drafts.data?.items}
            isLoading={drafts.isLoading}
            isError={drafts.isError}
            emptyLabel={isAuthor ? "Belum ada draf artikel Anda" : "Belum ada draf dalam daftar ini"}
            emptyDescription={isAuthor ? "Draf artikel yang Anda simpan akan tampil di sini." : undefined}
            compact
          />
        </div>
      </div>
    </div>
  );
}
