import { axiosClient } from "@/shared/lib/axios-client";
import { EDITORIAL_API } from "@/shared/constants/editorial-api.constants";
import { mapCurationSnapshot, type SnapshotDto } from "@/features/curation/service";
import type { CurationWrite } from "@/features/curation/types";
import type { CurationSubmission, CurationSubmissionReceipt, OwnCurationSubmission, ReviewArticle, ReviewVideo, SubmissionDecision, SubmissionDetail, SubmissionFilters, SubmissionItem, SubmissionKind, SubmissionPage, SubmissionState } from "@/features/cms/types/submission.types";

interface ItemDto {
  id: string; kind: SubmissionKind; title: string; state: SubmissionState; version: number;
  requester_id: string | null; requester_name: string; submitted_at: string; page_key: string | null;
  note: string; review_note: string | null;
}
interface PageDto { items: ItemDto[]; total: number; global_total: number; counts: SubmissionPage["counts"]; page: number; total_pages: number; }
interface DetailDto extends ItemDto { request?: CurationSubmission; before?: SnapshotDto; after?: SnapshotDto; content?: ReviewArticle | ReviewVideo; }
function item(dto: ItemDto): SubmissionItem {
  return {id:dto.id,kind:dto.kind,title:dto.title,state:dto.state,version:dto.version,requesterId:dto.requester_id,requesterName:dto.requester_name,submittedAt:dto.submitted_at,pageKey:dto.page_key,note:dto.note,reviewNote:dto.review_note};
}
const resource=(kind: SubmissionKind,id: string)=>`${EDITORIAL_API.submissions}/${kind}/${encodeURIComponent(id)}`;
export async function fetchSubmissions(params: SubmissionFilters): Promise<SubmissionPage> {
  const {data}=await axiosClient.get<{data:PageDto}>(EDITORIAL_API.submissions,{params});
  return {items:data.data.items.map(item),total:data.data.total,globalTotal:data.data.global_total,counts:data.data.counts,page:data.data.page,totalPages:data.data.total_pages};
}
export async function fetchSubmission(kind: SubmissionKind,id: string): Promise<SubmissionDetail> {
  const {data}=await axiosClient.get<{data:DetailDto}>(resource(kind,id)),dto=data.data;
  return {...item(dto),request:dto.request,before:dto.before?mapCurationSnapshot(dto.before):undefined,after:dto.after?mapCurationSnapshot(dto.after):undefined,article:dto.kind==="article"?dto.content as ReviewArticle:undefined,video:dto.kind==="video"?dto.content as ReviewVideo:undefined};
}
export async function decideSubmission(entry: SubmissionItem,action: "publish" | "revision",note: string): Promise<SubmissionDecision> {
  const {data}=await axiosClient.post<{data:SubmissionDecision}>(resource(entry.kind,entry.id)+"/decision",{action,note,expected_version:entry.version});return data.data;
}
export async function submitCuration(page: string,payload: CurationWrite,clientId: string,note: string): Promise<CurationSubmissionReceipt> {
  const {data}=await axiosClient.post<{data:CurationSubmissionReceipt}>(EDITORIAL_API.curationSubmit(page),{...payload,client_request_id:clientId,note});return data.data;
}
export async function fetchOwnCurationSubmission(page: string): Promise<OwnCurationSubmission | null> {
  const {data}=await axiosClient.get<{data:OwnCurationSubmission|null}>(EDITORIAL_API.curationSubmission(page));return data.data;
}
