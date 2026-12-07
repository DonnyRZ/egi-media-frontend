import { API_ENDPOINTS } from "@/shared/constants/api.constants";
import { axiosClient } from "@/shared/lib/axios-client";
import type { ApiSuccessResponse } from "@/shared/types/api.types";
import type { DashboardStats } from "@/features/cms/types/cms.types";

type DashboardStatsDto = Omit<DashboardStats, "activeAds"> & { activeAds?: number };

/** A single, role-scoped database snapshot; writers never receive ad counts. */
export async function fetchDashboardStats(includeAds = true): Promise<DashboardStats> {
  const response = await axiosClient.get<ApiSuccessResponse<DashboardStatsDto>>(
    API_ENDPOINTS.articlesStats,
  );
  const data = response.data.data;
  const keys = ["total", "draft", "review", "scheduled", "published", "archived", "videos"] as const;
  const counts: (number | undefined)[] = keys.map(key => data?.[key]);
  if (includeAds) counts.push(data?.activeAds);
  if (counts.some(count => !Number.isSafeInteger(count) || (count ?? -1) < 0)) {
    throw new Error("Statistik dashboard belum dapat dimuat. Silakan coba lagi.");
  }
  return { ...data, activeAds: includeAds ? data.activeAds! : 0 };
}
