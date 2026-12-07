"use client";

import { useQuery } from "@tanstack/react-query";

import { CMS_QUERY_KEYS } from "@/features/cms/constants/cms.constants";
import {
  fetchManageArticles,
  fetchMyArticles,
} from "@/features/cms/services/cms-article.service";
import { fetchDashboardStats } from "@/features/cms/services/cms-dashboard.service";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useAuthStore } from "@/features/auth/stores/auth.store";

export function useDashboardStats() {
  const { isElevated } = usePermissions();
  const userId = useAuthStore(state => state.user?.id ?? null);
  return useQuery({
    queryKey: [...CMS_QUERY_KEYS.dashboard.all, "stats", { userId, scope: isElevated ? "all" : "mine" }],
    queryFn: () => fetchDashboardStats(isElevated),
    enabled: Boolean(userId),
    staleTime: 30_000,
    refetchInterval: 30_000,
  });
}

function useRecentByStatus(status: "draft" | "published") {
  const { isElevated } = usePermissions();
  return useQuery({
    queryKey: [...CMS_QUERY_KEYS.dashboard.all, status, { scope: isElevated ? "all" : "mine" }],
    queryFn: () =>
      isElevated
        ? fetchManageArticles({ page: 1, limit: 5, status })
        : fetchMyArticles({ page: 1, limit: 5, status }),
    staleTime: 30_000,
  });
}

export function useRecentDrafts() {
  return useRecentByStatus("draft");
}

export function useRecentEditorial() {
  return useQuery({ queryKey: [...CMS_QUERY_KEYS.dashboard.all, "editorial"],
    queryFn: () => fetchManageArticles({ page: 1, limit: 6 }), staleTime: 30_000 });
}
