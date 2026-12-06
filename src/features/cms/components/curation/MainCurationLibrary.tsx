"use client";
import { LoadingState } from '@/features/cms/components/ui/StateViews';
import { Icons } from "@/features/cms/components/ui/Icons";
import { Input } from "@/features/cms/components/ui/Input";
import { Button } from "@/features/cms/components/ui/Button";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";
import { CURATION_MIME, CURATION_LABELS } from "./slot-config";
export function MainCurationLibrary({ model }: { model: MainCurationModel }) {
  const { library, target, tab } = model;
  return <aside className="main-curation-library cms-card">
    <header><h2>Pustaka Konten</h2><p>Konten terbit yang siap ditempatkan</p></header>
    <div className="main-curation-tabs" role="tablist" aria-label="Jenis konten">{(["article", "video"] as const).map(kind =>
      <button key={kind} role="tab" aria-selected={kind === tab} className={kind === tab ? "is-active" : ""} onClick={() => model.setTab(kind)}>{kind === "article" ? "Artikel" : "Video horizontal"}</button>)}</div>
    <label className="main-curation-search"><Icons.search /><span className="sr-only">Cari konten terbit</span>
      <Input value={model.search} placeholder="Cari judul atau kata kunci…" onChange={event => model.setSearch(event.target.value)} /></label>
    {target && <p className="main-curation-destination">Tempatkan ke <strong>{CURATION_LABELS[target.group]} · {target.position + 1}</strong></p>}
    <div className="main-curation-items" aria-busy={library.isFetching}>
      {library.isPending && <LoadingState label="Memuat pustaka" compact />}
      {library.isError && <div role="alert"><p>Pustaka belum dapat dimuat.</p><Button variant="secondary" onClick={() => void library.refetch()}>Coba lagi</Button></div>}
      {library.data?.items.map(item => {
        const image = "featuredImage" in item ? item.featuredImage : item.thumbnailUrl;
        return <article key={item.id} draggable onDragStart={event => event.dataTransfer.setData(CURATION_MIME, JSON.stringify({ id: item.id, kind: tab }))}>
          <img draggable={false} src={image || "/images/Logo_EGI-Media.webp"} alt="" />
          <div><h3>{item.title}</h3><p>{"category" in item ? item.category?.name ?? "Artikel" : item.durationLabel ?? "Video horizontal"}</p>
            <button disabled={!target || model.busy} onClick={() => target && model.place({ id: item.id, kind: tab }, target)}>Tempatkan</button></div>
          <Icons.grip className="h-4 w-4" />
        </article>;
      })}
      {library.data?.items.length === 0 && <p>Tidak ada konten yang cocok. Coba kata kunci lain.</p>}
    </div>
    <footer><Button variant="ghost" disabled={model.listPage <= 1 || library.isFetching} onClick={() => model.setListPage(model.listPage - 1)}>Sebelumnya</Button>
      <span>{model.listPage} / {library.data?.totalPages || 1}</span>
      <Button variant="ghost" disabled={model.listPage >= (library.data?.totalPages ?? 1) || library.isFetching} onClick={() => model.setListPage(model.listPage + 1)}>Berikutnya</Button></footer>
  </aside>;
}
