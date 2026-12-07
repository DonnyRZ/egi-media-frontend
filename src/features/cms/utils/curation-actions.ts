import { fetchCurationDocument, writeCuration } from "@/features/curation/service";
import { fetchMediaProfile } from "@/features/media/services/media.service";
import { ApiError } from "@/shared/lib/errors";
import type { CurationItem, CurationTarget } from "@/features/cms/types/curation.types";
import type { useCurationState } from "@/features/cms/hooks/useCurationState";
import type { useCurationSources } from "@/features/cms/hooks/useCurationSources";
interface Context { page: string; state: ReturnType<typeof useCurationState>; source: ReturnType<typeof useCurationSources>; notify: (message: string) => void; }
export function placeCuration({ state, source }: Context, item: CurationItem, destination: CurationTarget) {
  const { edit, busy, setEdit, setError } = state;
  if (!edit || busy) return;
  const video = ["featuredVideo", "videos"].includes(destination.group);
  if (video !== (item.kind === "video")) { setError("Posisi ini hanya menerima " + (video ? "video horizontal." : "artikel.")); return; }
  if (!Object.hasOwn(edit.slots, destination.group)) return;
  const next = structuredClone(edit.slots), previous = next[destination.group][destination.position] ?? null;
  for (const [group, ids] of Object.entries(next)) ids.forEach((id, index) => { if (id === item.id) next[group][index] = previous; });
  next[destination.group][destination.position] = item.id;
  source.retain(item); setEdit({ ...edit, slots: next, history: [...edit.history, edit.slots] }); setError("");
}
export async function saveCuration({ page, state, source, notify }: Context, publish: boolean) {
  const { edit, busy, setBusy, setError, setEdit, setConflict } = state;
  if (!edit || busy) return;
  setBusy(true); setError("");
  try {
    const result = await writeCuration(page, { slots: edit.slots, revision: edit.revision,base_revision:edit.baseRevision, media_version: edit.mediaVersion }, publish);
    setEdit(current => current && ({ ...current, revision: result.revision, saved: JSON.stringify(current.slots), history: [], hasDraft: !publish }));
    notify(publish ? "Susunan berhasil diterbitkan" : "Draf susunan tersimpan");
    if (publish) await source.query.refetch();
    return true;
  } catch (e) { setError(e instanceof Error ? e.message : "Susunan belum tersimpan. Coba lagi."); setConflict(e instanceof ApiError && e.statusCode === 409); return false; }
  finally { setBusy(false); }
}
export async function rebaseCuration({ page, state, notify }: Context) {
  const { edit, busy, setBusy, setEdit, setError, setConflict } = state;
  if (!edit || busy) return;
  setBusy(true);
  try {
    const [document, profile] = await Promise.all([fetchCurationDocument(page), page === "home" ? null : fetchMediaProfile(page, true)]);
    setEdit(current => current && ({ ...current, revision: document.revision,baseSlots:document.published??current.baseSlots,baseRevision:document.actual_published_revision??document.published_revision??0, mediaVersion: profile?.version ?? null, saved: "" }));
    setError(""); setConflict(false); notify("Versi terbaru dimuat. Tinjau pratinjau draf sebelum menerbitkan.");
  } catch (e) { setError(e instanceof Error ? e.message : "Versi terbaru belum dapat dimuat."); }
  finally { setBusy(false); }
}
