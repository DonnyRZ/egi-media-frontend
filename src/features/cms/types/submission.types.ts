import type { CurationSlots, CurationSnapshot } from "@/features/curation/types";

export type SubmissionKind = "article" | "video" | "curation";
export type SubmissionState = "pending" | "ready" | "published" | "revision" | "superseded";
export interface SubmissionFilters {
  kind: SubmissionKind | "all";
  state: "pending" | "published" | "revision";
  search: string;
  page: number;
  limit: number;
}
export interface SubmissionItem {
  id: string; kind: SubmissionKind; title: string; state: SubmissionState; version: number;
  requesterId: string | null; requesterName: string; submittedAt: string;
  note: string; reviewNote: string | null; pageKey: string | null;
}
export interface SubmissionPage {
  items: SubmissionItem[]; total: number; globalTotal: number;
  counts: Partial<Record<SubmissionFilters["state"],number>>;
  page: number; totalPages: number;
}
export interface ReviewArticle {
  id: string; title: string; summary: string | null; content: string;
  featured_image: string | null; featured_image_alt: string | null;
  category_name: string | null; topic_name: string | null; translation_status: string;
}
export interface ReviewVideo {
  id: string; title: string; description: string | null; url: string;
  format: "horizontal" | "short"; poster_landscape: string | null; poster_portrait: string | null;
  duration_seconds: number | null; category_name: string | null; program_name: string | null;
}
export interface CurationSubmission {
  page_key: string; slots: CurationSlots; base_published_revision: number; base_media_version: number | null;
  reviewed_at: string | null; review_note: string | null;
}
export interface SubmissionDetail extends SubmissionItem {
  request?: CurationSubmission;
  before?: CurationSnapshot;
  after?: CurationSnapshot;
  article?: ReviewArticle;
  video?: ReviewVideo;
}
export interface CurationSubmissionReceipt { id: string; status: SubmissionState; draft_revision: number; }
export interface OwnCurationSubmission {
  id: string; status: SubmissionState; draft_revision: number; note: string;
  review_note: string | null; created_at: string; reviewed_at: string | null;
}
export interface SubmissionDecision { status?: string; translation_status?: string; }
