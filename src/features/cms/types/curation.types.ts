import type { CurationSlots } from "@/features/curation/types";
export interface CurationTarget { group: string; position: number; }
export interface CurationItem { id: string; kind: "article" | "video"; source?: CurationTarget; }
export interface EditingCuration {
  slots: CurationSlots; baseSlots: CurationSlots; revision: number; baseRevision: number; mediaVersion: number | null; saved: string;
  history: CurationSlots[]; hasDraft: boolean;
}
