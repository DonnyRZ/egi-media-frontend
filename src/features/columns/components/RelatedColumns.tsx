"use client";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { fetchColumns } from "@/features/columns/services/column.service";
import {PublicationColumnCard} from './PublicationColumnCard';
import { ErrorState } from "@/shared/components/common/ErrorState";
import type { ContentLocale } from "@/shared/types/article.types";
import {usePublication} from '@/features/media/hooks/useMedia';
export function RelatedColumns({
  id,
  authorId,
  categoryId,
}: {
  id: string;
  authorId: string | null;
  categoryId?: string | null;
}) {
  const lang = useLocale() as ContentLocale;
  const t = useTranslations("editorial");
  const media=usePublication();
  const category=categoryId||media?.id;
  const query = useQuery({
    queryKey: ["related-columns", authorId, category, lang],
    queryFn: () => fetchColumns({ author_id: authorId??undefined, category_id:category, lang, limit: 5 }),
    enabled:Boolean(category),
  });
  const items = query.data?.items.filter((c) => c.id !== id).slice(0, 4) || [];
  if (query.isError)
    return (
      <div className="editorial-gutter px-4 py-5 md:p-5">
        <ErrorState onRetry={() => void query.refetch()} />
      </div>
    );
  if (!items.length) return null;
  return (
    <section className="editorial-gutter border-t border-neutral-200 px-4 py-5 md:p-5 lg:p-8">
      <h2 className="editorial-section-title mb-5 text-xl font-bold">{t("moreColumns")}</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {items.map((column) => (
            <PublicationColumnCard key={column.id} column={column} variant="support" />
        ))}
      </div>
    </section>
  );
}
