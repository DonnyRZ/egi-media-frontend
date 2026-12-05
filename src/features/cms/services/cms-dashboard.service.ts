import { API_ENDPOINTS } from "@/shared/constants/api.constants";
import { axiosClient } from "@/shared/lib/axios-client";
import type { ApiSuccessResponse } from "@/shared/types/api.types";
import {
  mapCmsArticleListItem,
  type CmsArticleListItemDto,
} from "@/features/cms/mappers/cms.mapper";
import type {
  CmsArticleListItem,
  DashboardStats,
} from "@/features/cms/types/cms.types";

interface ArticleStatsDto {
  total: number;
  draft: number;
  review: number;
  scheduled: number;
  published: number;
  archived: number;
}

interface TopArticlesDto {
  items: CmsArticleListItemDto[];
}

/**
 * Dashboard status counts from `GET /api/v1/articles/stats`.
 * Superadmin → newsroom-wide; author → own articles only (enforced by backend).
 * Only superadmins request ad counters; author views omit that card.
 */
export async function fetchDashboardStats(includeAds = true): Promise<DashboardStats> {
  const [response, videos, ads] = await Promise.all([
    axiosClient.get<ApiSuccessResponse<ArticleStatsDto>>(API_ENDPOINTS.articlesStats),
    axiosClient.get<{meta?:{total:number}}>(API_ENDPOINTS.youtubeVideos,{params:{limit:1}}),
    includeAds
      ? axiosClient.get<{meta?:{total:number}}>(API_ENDPOINTS.ads,{params:{active:true,scope:"homepage",limit:1}})
      : Promise.resolve({data:{meta:{total:0}}}),
  ]);
  const data = response.data.data;
  return {
    videos: videos.data.meta?.total ?? 0,
    activeAds: ads.data.meta?.total ?? 0,
    total: data.total ?? 0,
    draft: data.draft ?? 0,
    review: data.review ?? 0,
    scheduled: data.scheduled ?? 0,
    published: data.published ?? 0,
    archived: data.archived ?? 0,
  };
}

/**
 * Top published articles by view count from `GET /api/v1/articles/top-viewed`.
 * Superadmin → newsroom-wide; author → own articles only (enforced by backend).
 */
export async function fetchTopArticlesByViews(
  limit = 5,
): Promise<CmsArticleListItem[]> {
  const response = await axiosClient.get<ApiSuccessResponse<TopArticlesDto>>(
    API_ENDPOINTS.articlesTopViewed,
    { params: { limit } },
  );
  return (response.data.data.items ?? []).map(mapCmsArticleListItem);
}
