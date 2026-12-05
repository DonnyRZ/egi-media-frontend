"use client";

import { useLocale } from "next-intl";
import { useMemo } from "react";
import { useCurationPreview } from "@/features/curation/useCurationPreview";
import { applyVideos } from "@/features/curation/selection";
import { useQuery } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/shared/constants/query-keys.constants";
import {
  QUERY_GC_TIME,
  QUERY_STALE_TIME,
} from "@/shared/constants/homepage.constants";
import { getFeaturedVideos } from "@/shared/repositories/youtube.repository";
import { toContentLocale } from "@/shared/utils/locale";

export function useFeaturedVideos() {
  const lang = toContentLocale(useLocale());

  const preview = useCurationPreview("home");
  const query = useQuery({
    queryKey: QUERY_KEYS.youtubeVideos.list({ section: "featured", format: "horizontal", lang }),
    queryFn: () => getFeaturedVideos(lang),
    staleTime: QUERY_STALE_TIME.homepage,
    gcTime: QUERY_GC_TIME.homepage,
  });
  const data = useMemo(() => query.data && preview ? { ...query.data, items: applyVideos(query.data.items, preview, true) } : query.data, [query.data, preview]);
  return { ...query, data };
}
