"use client";
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { QuickActions } from "@/features/cms/components/dashboard/QuickActions";
import { RecentArticles } from "@/features/cms/components/dashboard/RecentArticles";
import { StatCards } from "@/features/cms/components/dashboard/StatCards";
import {
  useRecentDrafts,
  useRecentEditorial,
} from "@/features/cms/hooks/useDashboard";

export function DashboardView() {
  const activity = useRecentEditorial();
  const drafts = useRecentDrafts();
  return (
    <div className="cms-dashboard">
      <PageHeader
        title="Dashboard"
        description="Ringkasan operasional EGI Media"
      />
      <StatCards />
      <div className="cms-dashboard-columns">
        <RecentArticles
          title="Aktivitas editorial terbaru"
          items={activity.data?.items}
          isLoading={activity.isLoading}
          emptyLabel="Belum ada aktivitas editorial"
        />
        <div className="space-y-5">
          <QuickActions />
          <RecentArticles
            title="Draf terbaru"
            items={drafts.data?.items}
            isLoading={drafts.isLoading}
            emptyLabel="Belum ada draf"
            compact
          />
        </div>
      </div>
    </div>
  );
}
