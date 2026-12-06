"use client";
import { LoadingState } from '@/features/cms/components/ui/StateViews';
import { useEffect, useRef, useState } from "react";
import { useCurationFramePreview } from "@/features/cms/hooks/useCurationFramePreview";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";
import { Button } from "@/features/cms/components/ui/Button";
import { installFrameEditor } from "./frame-editor";
function connectFrame(frame: HTMLIFrameElement | null, getModel: () => MainCurationModel, getReadOnly: () => boolean, ready: () => void) {
  const document = frame?.contentDocument;
  if (!document) return null;
  return installFrameEditor(document, () => ({ slots: getModel().edit?.slots ?? {}, home: getModel().page === "home", editable: !getReadOnly(), ready,
    place: (item, target) => getModel().place(item, target),
    select: target => { getModel().setTarget(target); getModel().setTab(["videos", "featuredVideo"].includes(target.group) ? "video" : "article"); } }));
}
export function MainCurationFrame({ model, name, readOnly }: { model: MainCurationModel; name: string; readOnly: boolean }) {
  const viewport = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null), editor = useRef<ReturnType<typeof installFrameEditor> | null>(null);
  const latest = useRef(model); latest.current = model;
  const mode = useRef(readOnly); mode.current = readOnly;
  const token = useCurationFramePreview(model, frame);
  const [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [size, setSize] = useState({ scale: 1, height: 650 });
  useEffect(() => { editor.current?.refresh(); }, [readOnly, model.edit?.slots]);
  useEffect(() => () => editor.current?.dispose(), []);
  useEffect(() => {
    if (!viewport.current) return;
    const observer = new ResizeObserver(([entry]) => setSize({ scale: entry.contentRect.width / 1517, height: entry.contentRect.height }));
    observer.observe(viewport.current); return () => observer.disconnect();
  }, []);
  useEffect(() => { if (!token || ready) return; const timer = setTimeout(() => setFailed(true), 30_000); return () => clearTimeout(timer); }, [token, ready]);
  function loaded() {
    editor.current?.dispose();
    editor.current = connectFrame(frame.current, () => latest.current, () => mode.current, () => {
      setReady(true); setFailed(false);
    });
  }
  const url = model.page === "home" ? "/id" : `/id/categories/${model.query.data?.profile?.slug ?? ""}`;
  return <section className="main-curation-canvas cms-card">
    <header><h2>Pratinjau Halaman — {name}</h2><span>Desktop · struktur tetap</span></header>
    <div ref={viewport} className="main-curation-viewport" aria-busy={!ready}>
      {token && <iframe key={token} ref={frame} title={`Kurasi halaman publik ${name}`} onLoad={loaded}
        src={`${url}?cms_preview=${token}&preview=1`} style={{ width: 1517, height: size.height / size.scale, transform: `scale(${size.scale})`, visibility: ready ? "visible" : "hidden" }} />}
      {!ready && !failed && !model.preview.isError && <div className="main-curation-frame-status"><LoadingState label={`Memuat halaman publik ${name}`} variant="page" /></div>}
      {(!ready && (failed || model.preview.isError)) && <div className="main-curation-frame-status" role="alert"><p>Pratinjau belum dapat dimuat. Draf tetap ada.</p><Button onClick={() => { setFailed(false); if (model.preview.isError) { void model.preview.refetch(); return; } setReady(false); if (frame.current) frame.current.src = `${url}?cms_preview=${token}&preview=1&retry=${Date.now()}`; }}>Coba lagi</Button></div>}
    </div>
    <footer>Geser konten ke posisi yang tersedia, atau pilih posisi lalu klik “Tempatkan”. Struktur dan ukuran iklan mengikuti halaman publik.</footer>
  </section>;
}
