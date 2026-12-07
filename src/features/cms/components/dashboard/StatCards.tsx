"use client";
import { Card } from "@/features/cms/components/ui/Card";
import { Icons, type IconName } from "@/features/cms/components/ui/Icons";
import { useDashboardStats } from "@/features/cms/hooks/useDashboard";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import type { DashboardStats } from "@/features/cms/types/cms.types";

const STATS: {
  key: keyof DashboardStats;
  label: string;
  icon: IconName;
  tone: string;
}[] = [
  { key: "draft", label: "Draf artikel", icon: "articles", tone: "blue" },
  {
    key: "published",
    label: "Artikel terbit",
    icon: "articles",
    tone: "green",
  },
  { key: "videos", label: "Video terbit", icon: "video", tone: "purple" },
  { key: "activeAds", label: "Iklan aktif", icon: "media", tone: "amber" },
];
export function StatCards() {
  const { canManageAds, isAuthor } = usePermissions();
  const { data, isLoading, isError, refetch } = useDashboardStats();
  return (
    <div className="cms-dashboard-stats">
      {STATS.map((stat) => {
        const Icon = Icons[stat.icon];
        const scopeOnly = stat.key === "activeAds" && !canManageAds;
        return (
          <Card key={stat.key} className="cms-stat-card">
            <span className={`cms-stat-icon cms-stat-icon--${stat.tone}`}>
              <Icon className="h-7 w-7" />
            </span>
            <div>
              <p className="cms-stat-label">{scopeOnly ? "Iklan" : isAuthor ? (stat.key === "videos" ? "Video Anda" : `${stat.label} Anda`) : stat.label}</p>
              {scopeOnly ? (
                <p className="mt-2 max-w-44 text-xs leading-relaxed text-slate-600">Dikelola Super Admin dan Pemimpin Redaksi.</p>
              ) : isLoading ? (
                <div className="mt-2 h-9 w-20 animate-pulse rounded bg-slate-100" />
              ) : isError ? (
                <button
                  onClick={() => void refetch()}
                  className="text-sm text-blue-700"
                >
                  Muat ulang
                </button>
              ) : (
                <p className="cms-stat-value">
                  {data?.[stat.key]?.toLocaleString("id-ID") ?? "—"}
                </p>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
