"use client";
import Link from "next/link";
import { formatAbsoluteDateTime } from "@/shared/utils/format";
import { Card, CardHeader } from "@/features/cms/components/ui/Card";
import { StatusBadge } from "@/features/cms/components/ui/Badge";
import { Icons } from "@/features/cms/components/ui/Icons";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/features/cms/components/ui/StateViews";
import type { CmsArticleListItem } from "@/features/cms/types/cms.types";
interface Props {
  title: string;
  items: CmsArticleListItem[] | undefined;
  isLoading: boolean;
  emptyLabel: string;
  emptyDescription?: string;
  isError?: boolean;
  compact?: boolean;
}
export function RecentArticles({
  title,
  items,
  isLoading,
  emptyLabel,
  emptyDescription,
  isError = false,
  compact = false,
}: Props) {
  return (
    <Card className="cms-dashboard-panel">
      <CardHeader
        title={title}
        action={
          <Link
            href={compact ? "/cms/articles?status=draft" : "/cms/articles"}
            className="cms-dashboard-more"
          >
            {compact ? "Lihat semua draf" : "Lihat semua"}
            <Icons.chevronRight className="h-4 w-4" />
          </Link>
        }
      />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState title="Data belum dapat dimuat" description="Coba muat ulang halaman untuk melihat artikel." />
      ) : !items?.length ? (
        <EmptyState title={emptyLabel} description={emptyDescription} />
      ) : (
        <ul
          className={
            compact ? "cms-editorial-list is-compact" : "cms-editorial-list"
          }
        >
          {items.slice(0, 5).map((article) => (
            <li key={article.id}>
              <Link
                href={`/cms/articles/${article.id}`}
                className="cms-editorial-row"
              >
                {article.featuredImage ? (
                  <img
                    src={article.featuredImage}
                    alt=""
                    className="cms-editorial-thumbnail"
                  />
                ) : (
                  <span className="cms-editorial-thumbnail is-empty">
                    <Icons.image />
                  </span>
                )}
                <div className="cms-editorial-copy">
                  <h3>{article.title}</h3>
                  <p>
                    <Icons.user className="h-4 w-4" />
                    {article.author.fullName} ·{" "}
                    {formatAbsoluteDateTime(
                      article.updatedAt ?? article.createdAt,
                    )}
                  </p>
                </div>
                {!compact && <StatusBadge status={article.status} />}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
