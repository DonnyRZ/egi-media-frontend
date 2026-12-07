"use client";
import { useEffect, useState } from "react";
import type { loadCurationWorkspace } from "@/features/cms/services/cms-curation.service";
import type { CurationTarget, EditingCuration } from "@/features/cms/types/curation.types";
type Workspace = Awaited<ReturnType<typeof loadCurationWorkspace>>;
export function useCurationState(data: Workspace | undefined) {
  const [edit, setEdit] = useState<EditingCuration | null>(null), [error, setError] = useState("");
  const [busy, setBusy] = useState(false), [conflict, setConflict] = useState(false), [target, setTarget] = useState<CurationTarget | null>(null);
  useEffect(() => {
    if (!data) return;
    setEdit({ slots: data.slots,baseSlots:data.publishedSlots, revision: data.document.revision,baseRevision:data.document.published_revision??0,
      mediaVersion: data.document.draft ? data.document.base_media_version : data.profile?.version ?? null,
      saved: JSON.stringify(data.slots), history: [], hasDraft: Boolean(data.document.draft) });
    setError(data.document.needs_rebase ? "Susunan situs sudah berubah. Tinjau versi terbaru sebelum menyimpan atau mengajukan." : ""); setTarget(null); setConflict(Boolean(data.document.needs_rebase));
  }, [data]);
  return { edit, setEdit, error, setError, busy, setBusy, conflict, setConflict, target, setTarget,
    dirty: Boolean(edit && JSON.stringify(edit.slots) !== edit.saved),
    undo: () => setEdit(current => current?.history.length ? { ...current, slots: current.history.at(-1)!, history: current.history.slice(0, -1) } : current),
  };
}
