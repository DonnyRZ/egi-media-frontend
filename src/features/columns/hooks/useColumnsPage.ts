"use client";

import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { fetchColumns } from "@/features/columns/services/column.service";
import { useQuery } from "@tanstack/react-query";

import {
  QUERY_GC_TIME,
  QUERY_STALE_TIME,
} from "@/shared/constants/homepage.constants";
import { QUERY_KEYS } from "@/shared/constants/query-keys.constants";
import { toContentLocale } from "@/shared/utils/locale";

export function useColumnsPage(page = 1, categoryId?:string) {
  const lang = toContentLocale(useLocale());
  const params=useSearchParams();
  const author=params.get("author_id")||undefined;
  const sort=params.get('sort')==='oldest'?'oldest':'latest';
  return useQuery({
    queryKey: QUERY_KEYS.columns.list({ section: "publication", lang, page, author, categoryId, sort }),
    queryFn: () => fetchColumns({lang,page,author_id:author,category_id:categoryId,sort,limit:12}),
    enabled:Boolean(categoryId),
    staleTime: QUERY_STALE_TIME.homepage,
    gcTime: QUERY_GC_TIME.homepage,
  });
}
