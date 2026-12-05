"use client";
import { useEffect, useRef, useState } from "react";
import { PREVIEW_MESSAGE, PREVIEW_PREFIX } from "@/features/curation/preview-storage";
import type { MainCurationModel } from "./useMainCuration";
import type { CurationPreview } from "@/features/curation/types";

/** One token per workspace. Server validation runs separately from immediate local placement. */
export function useCurationFramePreview(model: MainCurationModel, frame: React.RefObject<HTMLIFrameElement | null>) {
  const [token, setToken] = useState("");
  const key = useRef("");
  const media = useRef(model.preview.data);
  if (model.preview.data) media.current = model.preview.data;
  const snapshot = JSON.stringify({ slots: model.edit?.slots, articles: model.articles, videos: model.videos, media: media.current });
  const initialized = Boolean(model.edit && (model.page === "home" || media.current));
  useEffect(() => {
    if (!initialized) return;
    if (!key.current) key.current = crypto.randomUUID();
    const data: CurationPreview = { ...JSON.parse(snapshot), page: model.page, createdAt: Date.now() };
    sessionStorage.setItem(PREVIEW_PREFIX + key.current, JSON.stringify(data));
    setToken(key.current);
    frame.current?.contentWindow?.postMessage({ type: PREVIEW_MESSAGE, token: key.current, page: model.page }, location.origin);
  }, [snapshot, initialized, model.page, frame]);
  useEffect(() => () => { if (key.current) sessionStorage.removeItem(PREVIEW_PREFIX + key.current); }, []);
  return token;
}
