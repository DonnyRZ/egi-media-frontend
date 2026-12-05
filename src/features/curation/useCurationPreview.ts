"use client";
import { useCallback, useSyncExternalStore } from "react";
import { PREVIEW_MESSAGE, readPreview } from "./preview-storage";

/** Storage is shared with the editor; only its same-origin parent can announce updates. */
export function useCurationPreview(page: string) {
  const subscribe = useCallback((notify: () => void) => {
    const listener = (event: MessageEvent) => {
      const token = new URLSearchParams(location.search).get("cms_preview");
      if (event.origin === location.origin && event.source === window.parent &&
        event.data?.type === PREVIEW_MESSAGE && event.data.token === token && event.data.page === page) notify();
    };
    window.addEventListener("message", listener);
    return () => window.removeEventListener("message", listener);
  }, [page]);
  return useSyncExternalStore(subscribe, useCallback(() => readPreview(page), [page]), () => null);
}
