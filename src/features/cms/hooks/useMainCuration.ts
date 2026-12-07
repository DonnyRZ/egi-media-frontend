"use client";
import { useMemo } from "react";
import { ApiError } from "@/shared/lib/errors";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import { placeCuration, saveCuration, rebaseCuration } from "@/features/cms/utils/curation-actions";
import type { CurationWrite } from "@/features/curation/types";
import type { CurationItem, CurationTarget } from "@/features/cms/types/curation.types";
import { useCurationSources } from "./useCurationSources";
import { useCurationState } from "./useCurationState";
import { useCurationSnapshot } from "./useCurationSnapshot";
export type { CurationItem, CurationTarget } from "@/features/cms/types/curation.types";
export function useMainCuration(page: string) {
  const toast = useToast(), source = useCurationSources(page), state = useCurationState(source.query.data);
  const payload = useMemo<CurationWrite | null>(() => state.edit ? { slots: state.edit.slots, revision: state.edit.revision,base_revision:state.edit.baseRevision, media_version: state.edit.mediaVersion } : null, [state.edit]);
  const snapshot = useCurationSnapshot(page, payload);
  const context = { page, state, source, notify: toast.success };
  return { page, ...source, ...state, ...snapshot, payload,
    conflict: state.conflict || snapshot.preview.error instanceof ApiError && snapshot.preview.error.statusCode === 409,
    place: (item: CurationItem, target: CurationTarget) => placeCuration(context, item, target),
    save: (publish: boolean) => saveCuration(context, publish), rebase: () => rebaseCuration(context),
  };
}
export type MainCurationModel = ReturnType<typeof useMainCuration>;
