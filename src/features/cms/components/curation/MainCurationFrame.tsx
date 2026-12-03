"use client";
import { useEffect, useRef, useState } from "react";
import { PREVIEW_PREFIX } from "@/features/curation/preview-storage";
import type { CurationPreview } from "@/features/curation/types";
import type { MainCurationModel } from "@/features/cms/hooks/useMainCuration";
import { Button } from "@/features/cms/components/ui/Button";
import { installFrameEditor } from "./frame-editor";
import { restoreFrameScroll } from "./frame-scroll";
function connectFrame(frame: HTMLIFrameElement | null, token: string, readOnly: boolean, getModel: () => MainCurationModel, ready: () => void) {
  const document = frame?.contentDocument;
  if (!document) return null;
  const stored: CurationPreview | null = JSON.parse(sessionStorage.getItem(PREVIEW_PREFIX + token) ?? "null");
  if (!stored?.slots) return null;
  return installFrameEditor(document, { slots: stored.slots, home: getModel().page === "home", editable: !readOnly, ready,
    place: (item, target) => getModel().place(item, target),
    select: target => { getModel().setTarget(target); getModel().setTab(["videos", "featuredVideo"].includes(target.group) ? "video" : "article"); } });
}
export function MainCurationFrame({ model, name, readOnly }: { model: MainCurationModel; name: string; readOnly: boolean }) {
  const viewport = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement>(null), dispose = useRef<(() => void) | null>(null);
  const latest = useRef(model); latest.current = model;
  const scroll = useRef(0), frameReady = useRef(false);
  const previousPage = useRef(model.page);
  const stopScroll = useRef<(() => void) | null>(null);
  const [token, setToken] = useState(""), [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [size, setSize] = useState({ scale: 1, height: 650 });
  const snapshot = JSON.stringify({ slots: model.settled?.slots, articles: model.articles, videos: model.videos, media: model.preview.data });
  const initialized = Boolean(model.settled);
  useEffect(() => {
    if (!initialized || (model.page !== "home" && !model.preview.isSuccess)) return;
    if (previousPage.current !== model.page) scroll.current = 0;
    else if (frameReady.current && frame.current?.contentWindow) scroll.current = frame.current.contentWindow.scrollY;
    previousPage.current = model.page;
    frameReady.current = false;
    const key = crypto.randomUUID();
    const data: CurationPreview = { ...JSON.parse(snapshot), page: model.page, createdAt: Date.now() };
    sessionStorage.setItem(PREVIEW_PREFIX + key, JSON.stringify(data)); setToken(key); setReady(false); setFailed(false);
    return () => { sessionStorage.removeItem(PREVIEW_PREFIX + key); dispose.current?.(); stopScroll.current?.(); };
  }, [snapshot, initialized, model.page, model.preview.isSuccess, readOnly]);
  useEffect(() => {
    if (!viewport.current) return;
    const observer = new ResizeObserver(([entry]) => setSize({ scale: entry.contentRect.width / 1517, height: entry.contentRect.height }));
    observer.observe(viewport.current); return () => observer.disconnect();
  }, []);
  useEffect(() => { if (!token || ready) return; const timer = setTimeout(() => setFailed(true), 30_000); return () => clearTimeout(timer); }, [token, ready]);
  function loaded() {
    dispose.current?.();
    dispose.current = connectFrame(frame.current, token, readOnly, () => latest.current, () => {
      stopScroll.current?.(); stopScroll.current = restoreFrameScroll(frame.current, scroll.current);
      frameReady.current = true; setReady(true); setFailed(false);
    });
  }
  const url = model.page === "home" ? "/id" : `/id/categories/${model.query.data?.profile?.slug ?? ""}`;
  return <section className="main-curation-canvas cms-card">
    <header><h2>Pratinjau Halaman — {name}</h2><span>Desktop · struktur tetap</span></header>
    <div ref={viewport} className="main-curation-viewport" aria-busy={!ready}>
      {token && <iframe key={token} ref={frame} title={`Kurasi halaman publik ${name}`} onLoad={loaded}
        src={`${url}?cms_preview=${token}&preview=1`} style={{ width: 1517, height: size.height / size.scale, transform: `scale(${size.scale})`, visibility: ready ? "visible" : "hidden" }} />}
      {!ready && !failed && !model.preview.isError && <div className="main-curation-frame-status" role="status">Memuat halaman publik {name}…</div>}
      {(failed || model.preview.isError) && <div className="main-curation-frame-status" role="alert"><p>Pratinjau belum dapat dimuat. Draf tetap ada.</p><Button onClick={() => { setFailed(false); if (model.preview.isError) { void model.preview.refetch(); return; } setReady(false); if (frame.current) frame.current.src = `${url}?cms_preview=${token}&preview=1&retry=${Date.now()}`; }}>Coba lagi</Button></div>}
    </div>
    <footer>Geser konten ke posisi yang tersedia, atau pilih posisi lalu klik “Tempatkan”. Struktur dan ukuran iklan mengikuti halaman publik.</footer>
  </section>;
}
