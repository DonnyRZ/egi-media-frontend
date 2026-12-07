import { Badge } from "@/features/cms/components/ui/Badge";
import { Icons } from "@/features/cms/components/ui/Icons";
import type { SubmissionKind, SubmissionState } from "@/features/cms/types/submission.types";
export const KIND_LABEL={article:"Artikel",video:"Video",curation:"Kurasi"};
const STATE_LABEL={pending:"Menunggu",ready:"Siap diterbitkan",published:"Selesai",revision:"Perlu revisi",superseded:"Digantikan"};
export function SubmissionBadge({state}:{state:SubmissionState}) {return <Badge tone={state==="published"?"success":state==="revision"?"danger":"warning"}>{STATE_LABEL[state]}</Badge>;}
export function SubmissionIcon({kind}:{kind:SubmissionKind}) {const Icon=kind==="curation"?Icons.columns:kind==="video"?Icons.video:Icons.articles;return <span className="submission-icon"><Icon /></span>;}
export function submissionDate(value:string) {return new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));}
