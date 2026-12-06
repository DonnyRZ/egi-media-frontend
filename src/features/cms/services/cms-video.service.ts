import { EDITORIAL_API } from "@/shared/constants/editorial-api.constants";
import { API_ENDPOINTS } from "@/shared/constants/api.constants";
import { axiosClient } from "@/shared/lib/axios-client";
import type { ApiSuccessResponse, PaginatedMeta } from "@/shared/types/api.types";

export type CmsVideoStatus = "draft" | "review" | "approved" | "published";

export interface CmsVideoMetadata {
  format?: "horizontal" | "short";
  posterLandscape?: string | null;
  posterPortrait?: string | null;
  durationSeconds?: number | null;
  categoryId?: string | null;
  programId?: string | null;
  episodeNumber?: number | null;
}
export interface CmsVideo extends CmsVideoMetadata {
  editorialVersion?:number;approvedVersion?:number|null;reviewNote?:string|null;
  id: string;
  title: string;
  description: string | null;
  url: string;
  isActive: boolean;
  authorId: string | null;
  status: CmsVideoStatus;
  createdAt: string | null;
}

interface CmsVideoDto {
  editorial_version?:number;approved_version?:number|null;review_note?:string|null;
  format?: "horizontal" | "short";
  poster_landscape?: string | null;
  poster_portrait?: string | null;
  duration_seconds?: number | null;
  category_id?: string | null;
  program_id?: string | null;
  episode_number?: number | null;
  id: string;
  title: string;
  description: string | null;
  url: string;
  is_active?: boolean;
  author_id?: string | null;
  status?: CmsVideoStatus | null;
  created_at?: string | null;
}

function mapVideo(dto: CmsVideoDto): CmsVideo {
  const isActive = dto.is_active !== false;
  return {
    id: dto.id,
    format: dto.format || "horizontal",
    posterLandscape: dto.poster_landscape || null,
    posterPortrait: dto.poster_portrait || null,
    durationSeconds: dto.duration_seconds || null,
    categoryId: dto.category_id || null,
    programId: dto.program_id || null,
    episodeNumber: dto.episode_number || null,
    title: dto.title,
    description: dto.description,
    url: dto.url,
    isActive,
    authorId: dto.author_id ?? null,
    status:dto.status??(isActive?'published':'draft'),
    editorialVersion:dto.editorial_version??1,approvedVersion:dto.approved_version??null,reviewNote:dto.review_note??null,
    createdAt: dto.created_at ?? null,
  };
}

export function getVideoStatusMeta(video: CmsVideo): {
  tone: "info" | "success" | "muted" | "neutral";
  label: string;
} {
  if(video.status==='draft')return {tone:'neutral',label:'Draf'};
  if(video.status==='approved')return {tone:'success',label:'Disetujui'};
  if (video.status === "review") return { tone: "info", label: "Menunggu Persetujuan" };
  if (video.isActive) return { tone: "success", label: "Active" };
  return { tone: "muted", label: "Inactive" };
}

export function canMutateVideo(
  video: CmsVideo,
  currentUserId: string | null,
  isElevated: boolean,
): boolean {
  if (isElevated) return true;
  if (!currentUserId || !video.authorId) return false;
  return video.authorId === currentUserId;
}

export interface CmsVideosParams {
  format?: "horizontal" | "short";
  page?: number;
  limit?: number;
  search?: string;
}

export interface CmsVideoListResult {
  items: CmsVideo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function fetchCmsVideos(
  params: CmsVideosParams,
): Promise<CmsVideoListResult> {
  const response = await axiosClient.get<{
    data: CmsVideoDto[];
    meta: PaginatedMeta;
  }>(EDITORIAL_API.cmsVideos, {
    params: {
      page: params.page,
      limit: params.limit,
      search: params.search || undefined,
      active: "all",
      format: params.format,
    },
  });

  const items = response.data.data ?? [];
  const meta = response.data.meta;
  return {
    items: items.map(mapVideo),
    total: meta?.total ?? items.length,
    page: meta?.page ?? 1,
    limit: meta?.limit ?? 20,
    totalPages: meta?.total_pages ?? 1,
  };
}

export interface CmsVideoWritePayload extends CmsVideoMetadata {
  status?:CmsVideoStatus;expectedVersion?:number;
  title: string;
  description?: string;
  url: string;
  isActive: boolean;
}

function videoMetadata(p: CmsVideoWritePayload) {
  const fields = {format:p.format,poster_landscape:p.posterLandscape,poster_portrait:p.posterPortrait,duration_seconds:p.durationSeconds,category_id:p.categoryId,program_id:p.programId,episode_number:p.episodeNumber};
  return Object.fromEntries(Object.entries(fields).filter(([,v])=>v!==undefined).map(([k,v])=>[k,v===""?null:v]));
}

export async function createCmsVideo(
  payload: CmsVideoWritePayload,
): Promise<CmsVideo> {
  const response = await axiosClient.post<ApiSuccessResponse<CmsVideoDto>>(
    API_ENDPOINTS.youtubeVideos,
    {
      ...videoMetadata(payload),
      title: payload.title,
      description: payload.description || null,
      url: payload.url,
      is_active: payload.isActive,status:payload.status,expected_version:payload.expectedVersion,
    },
  );
  return mapVideo(response.data.data);
}

export async function updateCmsVideo(
  id: string,
  payload: CmsVideoWritePayload,
): Promise<CmsVideo> {
  const response = await axiosClient.put<ApiSuccessResponse<CmsVideoDto>>(
    API_ENDPOINTS.youtubeVideoById(id),
    {
      ...videoMetadata(payload),
      title: payload.title,
      description: payload.description || null,
      url: payload.url,
      is_active: payload.isActive,status:payload.status,expected_version:payload.expectedVersion,
    },
  );
  return mapVideo(response.data.data);
}

export async function deleteCmsVideo(id: string): Promise<void> {
  await axiosClient.delete(API_ENDPOINTS.youtubeVideoById(id));
}

export async function fetchCmsVideoById(id:string):Promise<CmsVideo> {
  const response=await axiosClient.get<ApiSuccessResponse<CmsVideoDto>>(`${EDITORIAL_API.cmsVideos}/${id}`);
  return mapVideo(response.data.data);
}
