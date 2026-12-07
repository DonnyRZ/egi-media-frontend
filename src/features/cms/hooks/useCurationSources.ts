"use client";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useMediaDirectory } from "@/features/media/hooks/useMedia";
import { loadCurationWorkspace } from "@/features/cms/services/cms-curation.service";
import { fetchArticles } from "@/shared/services/article.service";
import { fetchYoutubeVideos } from "@/shared/services/youtube.service";
import type { Article } from "@/shared/types/article.types";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
import type { CurationItem } from "@/features/cms/types/curation.types";
import { useDebouncedValue } from "./useDebouncedValue";
interface LibraryResult { items: (Article | YoutubeVideo)[]; totalPages: number; total: number; }
const unique = <T extends { id: string }>(items: T[]) => [...new Map(items.map(item => [item.id, item])).values()];
export function useCurationSources(page: string) {
  const directory = useMediaDirectory();
  const userId=useAuthStore(state=>state.user?.id),role=useAuthStore(state=>state.user?.role);
  const query = useQuery({ queryKey: ["cms", "main-curation", page,{userId,role}], queryFn: () => loadCurationWorkspace(page),enabled:Boolean(userId), refetchOnWindowFocus: false, refetchOnReconnect: false });
  const [search, setSearch] = useState(""), [listPage, setListPage] = useState(1), [tab, setTab] = useState<"article" | "video">("article");
  const delayedSearch = useDebouncedValue(search);
  const [selectedArticles, setSelectedArticles] = useState<Article[]>([]), [selectedVideos, setSelectedVideos] = useState<YoutubeVideo[]>([]);
  const library = useQuery<LibraryResult>({ queryKey: ["cms", "curation-library", page, tab, delayedSearch, listPage], queryFn: () => tab === "article"
    ? fetchArticles({ page: listPage, limit: 12, category_id: page === "home" ? undefined : page, search: delayedSearch, lang: "id" })
    : fetchYoutubeVideos({ page: listPage, limit: 12, category_id: page === "home" ? undefined : page, format: "horizontal", search: delayedSearch, lang: "id" }) });
  const articles = useMemo(() => unique([...(query.data?.articles ?? []), ...selectedArticles]), [query.data, selectedArticles]);
  const videos = useMemo(() => unique([...(query.data?.videos ?? []), ...selectedVideos]), [query.data, selectedVideos]);
  function retain(item: CurationItem) {
    const content = library.data?.items.find(value => value.id === item.id);
    if (!content) return;
    if (item.kind === "article") setSelectedArticles(values => unique([...values, content as Article]));
    else setSelectedVideos(values => unique([...values, content as YoutubeVideo]));
  }
  return { query, directory, search, tab, listPage, library, articles, videos, retain, setListPage,
    setTab: (value: typeof tab) => { setTab(value); setListPage(1); },
    setSearch: (value: string) => { setSearch(value); setListPage(1); },
  };
}
