import { EditorialSubmissionsView } from "@/features/cms/components/submissions/EditorialSubmissionsView";
import type { SubmissionKind } from "@/features/cms/types/submission.types";
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params=await searchParams,kind=params.kind,id=params.id;
  const initial=typeof kind==="string"&&["article","video","curation"].includes(kind)&&typeof id==="string"&&/^[a-f0-9-]{36}$/i.test(id)?{kind:kind as SubmissionKind,id}:null;
  return <EditorialSubmissionsView initial={initial} />;
}
