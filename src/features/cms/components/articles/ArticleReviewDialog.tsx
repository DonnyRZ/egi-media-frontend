"use client";
import { Modal } from "@/features/cms/components/ui/Modal";
import { Button } from "@/features/cms/components/ui/Button";
import type { ArticleFormValues } from "@/features/cms/schemas/cms.schemas";
const escaped = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
interface Props { kind: "preview" | "publish" | null; values: ArticleFormValues; saving: boolean; onClose: () => void; onConfirm: () => void; }
export function ArticleReviewDialog({ kind, values, saving, onClose, onConfirm }: Props) {
  const document = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src https: http: data:; style-src 'unsafe-inline'"><style>body{margin:0;color:#17212d;font:17px/1.9 Georgia,serif}img{width:100%;height:auto}h2,h3{line-height:1.35}blockquote{border-left:3px solid #3156a5;margin:24px 0;padding-left:20px}a{color:#214db4}</style></head><body>${values.featuredImage ? `<img alt="${escaped(values.featuredImageAlt ?? "")}" src="${escaped(values.featuredImage)}">` : ""}${values.content}</body></html>`;
  return <Modal open={Boolean(kind)} title={kind === "publish" ? "Terbitkan artikel?" : "Pratinjau artikel"} size="lg" onClose={() => { if (!saving) onClose(); }} footer={<>
    <Button variant="secondary" disabled={saving} onClick={onClose}>Kembali ke editor</Button>
    {kind === "publish" && <Button loading={saving} onClick={onConfirm}>Terbitkan artikel</Button>}
  </>}>
    <article className="space-y-4"><h2 className="font-serif text-3xl font-bold leading-tight">{values.title || "Judul artikel"}</h2>
      <p className="text-sm text-slate-500">Tim Redaksi · {kind === "publish" ? "Siap diterbitkan" : "Draf"}</p>
      {values.summary && <p className="text-base leading-relaxed text-slate-600">{values.summary}</p>}
      <iframe title="Isi pratinjau artikel" sandbox="" className="h-[52vh] w-full border-0" srcDoc={document} />
    </article>
  </Modal>;
}
