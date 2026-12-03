import type { CurationItem, CurationTarget } from "@/features/cms/hooks/useMainCuration";
import type { CurationSlots } from "@/features/curation/types";
import { CURATION_MIME, CURATION_LABELS } from "./slot-config";
interface Options { slots: CurationSlots; home: boolean; editable: boolean; select: (target: CurationTarget) => void; place: (item: CurationItem, target: CurationTarget) => void; ready: () => void; }
const selectors = {
  hero: ".home-opening-lead .home-lead-card", trending: ".home-trending-rows .home-news-row",
  featuredVideo: ".home-opening-sidebar .home-video", videos: ".home-videos-grid .home-video",
  lead: ".media-opening > .media-story", supporting: ".media-supporting > .media-story", viral: ".media-viral-list > .media-story",
};
export function readDrag(data: DataTransfer | null): CurationItem | null {
  try { const item: CurationItem = JSON.parse(data?.getData(CURATION_MIME) ?? "null");
    return item && /^[0-9a-f-]{36}$/i.test(item.id) && ["article", "video"].includes(item.kind) ? item : null;
  } catch { return null; }
}
function bindSlot(node: HTMLElement, target: CurationTarget, options: Options) {
  const id = options.slots[target.group]?.[target.position];
  if (!id) return;
  node.dataset.cmsPosition = `${CURATION_LABELS[target.group]} · ${target.position + 1}`;
  node.draggable = true;
  node.querySelectorAll("img").forEach(image => { image.draggable = false; });
  const kind = ["featuredVideo", "videos"].includes(target.group) ? "video" : "article";
  node.addEventListener("dragstart", event => {
    event.stopPropagation(); event.dataTransfer?.setData(CURATION_MIME, JSON.stringify({ id, kind, source: target }));
  });
  node.addEventListener("dragover", event => { if (event.dataTransfer?.types.includes(CURATION_MIME)) { event.preventDefault(); node.dataset.cmsOver = "true"; } });
  node.addEventListener("dragleave", () => { delete node.dataset.cmsOver; });
  node.addEventListener("drop", event => { event.preventDefault(); event.stopPropagation(); delete node.dataset.cmsOver; const item = readDrag(event.dataTransfer); if (item) options.place(item, target); });
  node.addEventListener("click", event => { event.preventDefault(); event.stopImmediatePropagation(); options.select(target); }, true);
}
export function installFrameEditor(document: Document, options: Options) {
  let installed = false;
  const style = document.createElement("style");
  style.textContent = `[data-cms-position]{position:relative;cursor:grab;outline:1px dashed #3156a566;outline-offset:2px}
    [data-cms-position]:hover,[data-cms-over]{outline:3px solid #3156a5;outline-offset:2px}
    [data-cms-position]::before{content:attr(data-cms-position);position:absolute;z-index:20;top:4px;left:4px;padding:4px 9px;border-radius:4px;color:white;background:#214db4;font:600 12px Arial;pointer-events:none}
    [data-cms-over]{box-shadow:inset 0 0 0 2000px #3156a520}`;
  document.head.append(style);
  const stopLinks = (event: Event) => { if ((event.target as Element).closest("a")) event.preventDefault(); };
  document.addEventListener("click", stopLinks, true);
  const bind = () => {
    const opening = document.querySelector(".home-opening");
    const emptyHome = options.home && opening && !opening.querySelector('[aria-busy="true"]');
    if (!emptyHome && !document.querySelector(options.home ? ".home-opening .home-story" : ".media-opening .media-story")) return;
    if (!installed) { installed = true; options.ready(); }
    if (!options.editable) return;
    for (const group of Object.keys(options.slots)) {
      const selector = group === "videos" && !options.home ? ".media-video-slide" : selectors[group as keyof typeof selectors];
      if (!selector) continue;
      document.querySelectorAll<HTMLElement>(selector).forEach((node, index) => {
        if (node.dataset.cmsPosition) return;
        const href = group === "videos" && !options.home ? node.querySelector<HTMLAnchorElement>('a[href*="/videos/watch/"]')?.href : null;
        const position = href ? options.slots.videos.indexOf(href.split("/").at(-1) ?? "") : index;
        if (position >= 0) bindSlot(node, { group, position }, options);
      });
    }
  };
  const Observer = document.defaultView!.MutationObserver;
  const observer = new Observer(bind); observer.observe(document.body, { childList: true, subtree: true }); bind();
  const timer = setTimeout(() => { if (!installed && document.querySelector("[data-publication-content]")) options.ready(); }, 4000);
  return () => { observer.disconnect(); clearTimeout(timer); style.remove(); document.removeEventListener("click", stopLinks, true); };
}
