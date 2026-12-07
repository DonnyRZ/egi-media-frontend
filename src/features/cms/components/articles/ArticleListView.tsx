"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { Card } from "@/features/cms/components/ui/Card";
import { ErrorState, LoadingState } from "@/features/cms/components/ui/StateViews";
import { ContentListEmptyState } from "@/features/cms/components/ui/ContentListEmptyState";
import { Pagination } from "@/features/cms/components/ui/Pagination";
import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { ArticleFilters, type ArticleSortKey } from "@/features/cms/components/articles/ArticleFilters";
import { ArticleStatusTabs } from "@/features/cms/components/articles/ArticleStatusTabs";
import { ArticleTable } from "@/features/cms/components/articles/ArticleTable";
import { BulkActionsBar } from "@/features/cms/components/articles/BulkActionsBar";
import { ConfirmDialog } from "@/features/cms/components/ui/ConfirmDialog";
import { ScheduleModal } from "@/features/cms/components/articles/ScheduleModal";
import { PlacementModal } from "@/features/cms/components/articles/PlacementModal";
import { Icons } from "@/features/cms/components/ui/Icons";
import { ARTICLE_STATUSES, CMS_DEFAULT_PAGE_SIZE } from "@/features/cms/constants/cms.constants";
import { useCmsArticles } from "@/features/cms/hooks/useCmsArticles";
import { useArticleMutations } from "@/features/cms/hooks/useArticleMutations";
import { useDebouncedValue } from "@/features/cms/hooks/useDebouncedValue";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import type {
  ArticlePlacement,
  ArticleStatus,
  CmsArticleListItem,
  ArticleWritePayload,
} from "@/features/cms/types/cms.types";

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

export function ArticleListView() {
  const searchParams = useSearchParams();
  const statusQuery = searchParams.get("status");
  const requestedStatus: ArticleStatus | "" = ARTICLE_STATUSES.includes(statusQuery as ArticleStatus)
    ? statusQuery as ArticleStatus : "";
  const toast = useToast();
  const { canPublish, isElevated, isAuthor } = usePermissions();
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);
  const { changeStatus, remove, update } = useArticleMutations();

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<ArticleStatus | "">(requestedStatus);
  const [searchInput, setSearchInput] = useState("");
  const [sort, setSort] = useState<ArticleSortKey>("newest");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pendingDelete, setPendingDelete] = useState<CmsArticleListItem | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [scheduleIds, setScheduleIds] = useState<string[] | null>(null);
  const [placementArticle, setPlacementArticle] =
    useState<CmsArticleListItem | null>(null);

  useEffect(() => {
    setStatus(requestedStatus);
    setPage(1);
    setSelected(new Set());
  }, [requestedStatus]);

  const search = useDebouncedValue(searchInput, 300);
  const { data, isLoading, isError } = useCmsArticles({
    page,
    limit: CMS_DEFAULT_PAGE_SIZE,
    status,
    search,
    sort,
  });

  const visible = useMemo(() => data?.items ?? [], [data?.items]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const editableIds = useMemo(
    () =>
      visible
        .filter((a) => isElevated || a.author.id === currentUserId)
        .map((a) => a.id),
    [visible, isElevated, currentUserId],
  );

  const toggleAll = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      const allSelected = editableIds.every((id) => prev.has(id));
      editableIds.forEach((id) => allSelected ? next.delete(id) : next.add(id));
      return next;
    });

  async function applyStatus(
    ids: string[],
    next: ArticleStatus,
    publishedAt?: string,
  ) {
    const results = await Promise.allSettled(
      ids.map((id) => changeStatus.mutateAsync({ id, status: next, publishedAt })),
    );
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const rejected = results.find((r) => r.status === "rejected") as
      | PromiseRejectedResult
      | undefined;
    const failed = results.length - ok;
    if (ok) {
      toast.success(`${ok} article(s) updated.`);
    }
    if (failed) {
      toast.error(
        errorMessage(rejected?.reason, `${failed} article(s) could not be updated`),
      );
    }
    setSelected(new Set());
  }

  function handleRowStatus(article: CmsArticleListItem, next: ArticleStatus) {
    if (next === "scheduled") {
      setScheduleIds([article.id]);
      return;
    }
    void applyStatus([article.id], next);
  }

  async function confirmPlacements(
    placements: ArticlePlacement[],
    headlinePosition: number | null,
    media:Pick<ArticleWritePayload,'mediaPlacement'|'mediaVersion'>,
  ) {
    if (!placementArticle) return;
    try {
      await update.mutateAsync({
        id: placementArticle.id,
        payload:{
        placements,
        headlinePosition,
        ...media},
      });
      toast.success("Placements updated");
      setPlacementArticle(null);
    } catch (error) {
      toast.error(errorMessage(error, "Could not update placements"));
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await remove.mutateAsync(pendingDelete.id);
      toast.success("Article deleted");
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete article"));
    } finally {
      setPendingDelete(null);
    }
  }

  async function confirmBulkDelete() {
    const ids = [...selected];
    const results = await Promise.allSettled(ids.map((id) => remove.mutateAsync(id)));
    const failedIds = ids.filter((_, index) => results[index].status === "rejected");
    const deletedCount = ids.length - failedIds.length;
    if (deletedCount) toast.success(`${deletedCount} article(s) deleted`);
    const rejected = results.find((result) => result.status === "rejected");
    if (rejected?.status === "rejected") {
      toast.error(errorMessage(rejected.reason, `${failedIds.length} article(s) could not be deleted`));
    }
    setSelected(new Set(failedIds));
    setBulkDeleteOpen(false);
  }

  return (
    <>
      <PageHeader
        title="Artikel"
        description={isAuthor ? "Kelola artikel Anda dari draf hingga pengajuan ke Pemimpin Redaksi." : "Tulis, simpan draf, pratinjau, dan terbitkan artikel redaksi."}
        actions={
          <Link
            href="/cms/articles/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent/90"
          >
            <Icons.plus className="h-4 w-4" /> Artikel baru
          </Link>
        }
      />

      <Card>
        <ArticleStatusTabs
          value={status}
          onChange={(value) => {
            setStatus(value);
            setPage(1);
            setSelected(new Set());
          }}
        />

        <ArticleFilters
          search={searchInput}
          sort={sort}
          onSearch={(value) => { setSearchInput(value); setPage(1); setSelected(new Set()); }}
          onSort={(value) => { setSort(value); setPage(1); setSelected(new Set()); }}
        />

        <BulkActionsBar
          count={selected.size}
          canPublish={canPublish}
          onPublish={() => applyStatus([...selected], "published")}
          onArchive={() => applyStatus([...selected], "archived")}
          onDelete={() => setBulkDeleteOpen(true)}
          onClear={() => setSelected(new Set())}
        />

        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : visible.length === 0 ? (
          <ContentListEmptyState kind="article" isAuthor={isAuthor}
            filtered={Boolean(searchInput.trim() || status || page > 1)}
            onReset={() => { setSearchInput(""); setStatus(""); setPage(1); setSelected(new Set()); }} />
        ) : (
          <>
            <ArticleTable
              articles={visible}
              selectedIds={selected}
              currentUserId={currentUserId}
              isSuperadmin={isElevated}
              onToggle={toggle}
              onToggleAll={toggleAll}
              onChangeStatus={handleRowStatus}
              onManagePlacement={setPlacementArticle}
              onDelete={setPendingDelete}
            />
            <Pagination
              page={page}
              totalPages={data?.totalPages ?? 1}
              total={data?.total ?? 0}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete article"
        message={`Delete "${pendingDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        title="Delete selected articles"
        message={`Delete ${selected.size} selected article(s)? This cannot be undone.`}
        confirmLabel="Delete all"
        danger
        loading={remove.isPending}
        onConfirm={confirmBulkDelete}
        onClose={() => setBulkDeleteOpen(false)}
      />

      <ScheduleModal
        open={Boolean(scheduleIds)}
        loading={changeStatus.isPending}
        onClose={() => setScheduleIds(null)}
        onConfirm={(iso) => {
          if (scheduleIds) void applyStatus(scheduleIds, "scheduled", iso);
          setScheduleIds(null);
        }}
      />

      <PlacementModal
        key={placementArticle?.id||'closed'}
        articleId={placementArticle?.id}
        categoryId={placementArticle?.category?.id}
        open={Boolean(placementArticle)}
        title={placementArticle?.title ?? ""}
        initialPlacements={placementArticle?.placements ?? ["latest_news"]}
        initialHeadlinePosition={placementArticle?.headlinePosition ?? null}
        loading={update.isPending}
        onClose={() => setPlacementArticle(null)}
        onConfirm={confirmPlacements}
      />
    </>
  );
}
