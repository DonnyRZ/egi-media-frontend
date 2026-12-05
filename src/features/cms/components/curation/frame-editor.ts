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
function contentId(node: HTMLElement, video: boolean) {
  const selector = video ? 'a[href*="/videos/watch/"]' : 'a[href*="/articles/"]';
  const link = node.matches(selector) ? node as HTMLAnchorElement : node.querySelector<HTMLAnchorElement>(selector);
  return link?.pathname.split("/").at(-1) ?? null;
}
function decorate(document: Document, options: Options) {
  const targets = new Map<HTMLElement, CurationTarget>();
  for (const group of Object.keys(options.slots)) {
    const selector = group === "videos" && !options.home ? ".media-video-slide" : selectors[group as keyof typeof selectors];
    if (!selector || !options.editable) continue;
    document.querySelectorAll<HTMLElement>(selector).forEach((node, index) => {
      const position = group === "videos" && !options.home ? options.slots.videos.indexOf(contentId(node, true) ?? "") : index;
      if (position < 0) return;
      targets.set(node, { group, position });
      node.dataset.cmsPosition = `${CURATION_LABELS[group]} · ${position + 1}`;
      node.draggable = true;
      node.querySelectorAll("img").forEach(image => { image.draggable = false; });
    });
  }
  document.querySelectorAll<HTMLElement>("[data-cms-position]").forEach(node => {
    if (!targets.has(node)) { delete node.dataset.cmsPosition; delete node.dataset.cmsOver; node.draggable = false; }
  });
  return targets;
}
function editorEvents(document: Document, getOptions: () => Options, refresh: () => Map<HTMLElement, CurationTarget>) {
  const handle = (event: Event) => {
    const options = getOptions(), element = (event.target as Element)?.closest?.<HTMLElement>("[data-cms-position]");
    if (event.type === "click" && (event.target as Element)?.closest?.("a")) event.preventDefault();
    if (!options.editable || !element) return;
    // Native content dragging must not also swipe the public video carousel.
    if (event.type === "pointerdown") { event.stopPropagation(); return; }
    const target = refresh().get(element);
    if (!target) return;
    const drag = event as DragEvent;
    if (event.type === "click") { event.preventDefault(); event.stopImmediatePropagation(); options.select(target); }
    if (event.type === "dragstart") {
      const kind = ["featuredVideo", "videos"].includes(target.group) ? "video" : "article", id = contentId(element, kind === "video");
      if (id) { event.stopPropagation(); drag.dataTransfer?.setData(CURATION_MIME, JSON.stringify({ id, kind, source: target })); }
    }
    if (event.type === "dragover" && drag.dataTransfer?.types.includes(CURATION_MIME)) { event.preventDefault(); element.dataset.cmsOver = "true"; }
    if (event.type === "dragleave" || event.type === "drop") delete element.dataset.cmsOver;
    if (event.type === "drop") { event.preventDefault(); event.stopPropagation(); const item = readDrag(drag.dataTransfer); if (item) options.place(item, target); }
  };
  const events = ["click", "pointerdown", "dragstart", "dragover", "dragleave", "drop"];
  events.forEach(type => document.addEventListener(type, handle, true));
  return () => events.forEach(type => document.removeEventListener(type, handle, true));
}
export function installFrameEditor(document: Document, getOptions: () => Options) {
  let installed = false;
  const style = document.createElement("style");
  style.textContent = `html,body{overflow-anchor:none}
    [data-cms-position]{position:relative;cursor:grab;outline:1px dashed #3156a566;outline-offset:2px}
    [data-cms-position]:hover,[data-cms-over]{outline:3px solid #3156a5;outline-offset:2px}
    [data-cms-position]::before{content:attr(data-cms-position);position:absolute;z-index:20;top:4px;left:4px;padding:4px 9px;border-radius:4px;color:white;background:#214db4;font:600 12px Arial;pointer-events:none}
    [data-cms-over]{box-shadow:inset 0 0 0 2000px #3156a520}`;
  document.head.append(style);
  const refresh = () => {
    const options = getOptions(), opening = document.querySelector(".home-opening");
    const populated = options.home ? opening && !opening.querySelector('[aria-busy="true"]') : document.querySelector(".media-opening .media-story");
    if (!installed && populated) { installed = true; options.ready(); }
    return decorate(document, options);
  };
  const stopEvents = editorEvents(document, getOptions, refresh);
  const observer = new document.defaultView!.MutationObserver(refresh);
  observer.observe(document.body, { childList: true, subtree: true }); refresh();
  const timer = setTimeout(() => { if (!installed && document.querySelector("[data-publication-content]")) { installed = true; getOptions().ready(); } }, 4000);
  return { refresh, dispose: () => { observer.disconnect(); clearTimeout(timer); stopEvents(); decorate(document, { ...getOptions(), editable: false }); style.remove(); } };
}
