"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PageHeader } from "@/features/cms/components/layout/PageHeader";
import { Badge } from "@/features/cms/components/ui/Badge";
import { Button } from "@/features/cms/components/ui/Button";
import { Card } from "@/features/cms/components/ui/Card";
import { ConfirmDialog } from "@/features/cms/components/ui/ConfirmDialog";
import { Icons } from "@/features/cms/components/ui/Icons";
import { Input } from "@/features/cms/components/ui/Input";
import { Pagination } from "@/features/cms/components/ui/Pagination";
import {
  ErrorState,
  LoadingState,
} from "@/features/cms/components/ui/StateViews";
import { ContentListEmptyState } from "@/features/cms/components/ui/ContentListEmptyState";
import { VideoFormModal } from "@/features/cms/components/videos/VideoFormModal";
import { VideoThumbnail } from "@/features/videos/components/VideoThumbnail";
import { CMS_DEFAULT_PAGE_SIZE } from "@/features/cms/constants/cms.constants";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { useCmsVideos, useVideoMutations } from "@/features/cms/hooks/useCmsVideos";
import { useDebouncedValue } from "@/features/cms/hooks/useDebouncedValue";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import type { VideoFormValues } from "@/features/cms/schemas/cms.schemas";
import {
  canMutateVideo,
  getVideoStatusMeta,
  type CmsVideo,
} from "@/features/cms/services/cms-video.service";
import {
  formatAbsoluteDateTime,
} from "@/shared/utils/format";

export function VideosView() {
  const toast = useToast();
  const { canManageVideos, isElevated, isAuthor } = usePermissions();
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [format, setFormat] = useState<"" | "horizontal" | "short">("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CmsVideo | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CmsVideo | null>(null);

  const debouncedSearch = useDebouncedValue(search);
  const params = useMemo(
    () => ({ page, limit: CMS_DEFAULT_PAGE_SIZE, search: debouncedSearch, format: format || undefined }),
    [page, debouncedSearch, format],
  );
  const { data, isLoading, isError } = useCmsVideos(params);
  const { save, remove } = useVideoMutations();
  const videos = data?.items ?? [];

  async function submit(values: VideoFormValues) {
    try {
      const result = await save.mutateAsync({
        id: editing?.id,
        payload: {
          ...values,
          isActive: canManageVideos ? values.isActive : false,
          status:canManageVideos?(values.isActive?'published':'draft'):'draft',expectedVersion:editing?.editorialVersion,
        },
      });
      setPublishedId(result.status === "published" ? result.id : null);
      toast.success(
        editing
          ? "Video updated"
          : canManageVideos
            ? "Video added"
            : "Draf video tersimpan",
      );
      setFormOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save video");
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    try {
      await remove.mutateAsync(pendingDelete.id);
      toast.success("Video deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete video");
    } finally {
      setPendingDelete(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Video"
        description={isAuthor ? "Kelola video Anda dan ajukan untuk persetujuan Pemimpin Redaksi." : "Kelola video horizontal dan vertikal, beserta program dan status publikasinya."}
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Icons.plus className="h-4 w-4" /> Tambah video
          </Button>
        }
      />

      <div className="cms-video-format-tabs" aria-label="Jenis video">{([['','Semua video'],['horizontal','Horizontal · 16:9'],['short','Vertikal · 9:16']] as const).map(([value,label])=><button key={value} type="button" aria-pressed={format===value} onClick={()=>{setFormat(value);setPage(1);}}>{label}</button>)}</div>
      <div className="mb-4">
        <div className="relative max-w-md">
          <Icons.search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <Input
            className="pl-9"
            placeholder="Search videos…"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {publishedId ? <p role="status" className="my-4"><Link className="underline" href={`/id/videos/watch/${publishedId}`} target="_blank">View published video →</Link></p> : null}
      <Card>
        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState />
        ) : videos.length === 0 ? (
          <ContentListEmptyState kind="video" isAuthor={isAuthor}
            filtered={Boolean(search.trim() || format || page > 1)}
            onReset={() => { setSearch(""); setFormat(""); setPage(1); }}
            onCreate={() => { setEditing(null); setFormOpen(true); }} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 text-xs uppercase tracking-wide text-neutral-500 dark:border-neutral-800">
                <tr>
                  <th className="px-5 py-3 font-semibold">Video</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Added</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {videos.map((video) => {
                  const canMutate = canMutateVideo(video, currentUserId, isElevated);
                  const statusMeta = getVideoStatusMeta(video);
                  return (
                    <tr key={video.id}>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`relative shrink-0 overflow-hidden rounded bg-neutral-100 dark:bg-neutral-800 ${video.format === "short" ? "aspect-[9/16] w-7" : "aspect-video w-20"}`}>
                            <VideoThumbnail video={video} sizes="80px" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-neutral-900 dark:text-neutral-100">
                              {video.title}
                            </p>
                            <p className="text-xs text-neutral-500">{video.format === "short" ? "Shorts · 9:16" : "Horizontal · 16:9"}</p>
                            <p className="truncate text-xs text-neutral-400">
                              {video.url}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </td>
                      <td className="px-5 py-3 text-neutral-500">
                        {formatAbsoluteDateTime(video.createdAt) || "—"}
                      </td>
                      <td className="px-5 py-3">
                        {canMutate ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label={`Edit ${video.title}`}
                              onClick={() => {
                                setEditing(video);
                                setFormOpen(true);
                              }}
                            >
                              <Icons.edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              aria-label={`Delete ${video.title}`}
                              onClick={() => setPendingDelete(video)}
                            >
                              <Icons.trash className="h-4 w-4 text-error" />
                            </Button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <Pagination
          page={data?.page ?? 1}
          totalPages={data?.totalPages ?? 1}
          total={data?.total ?? 0}
          onPageChange={setPage}
        />
      </Card>

      <VideoFormModal
        initialFormat={format || undefined}
        open={formOpen}
        saving={save.isPending}
        video={videos.find(video=>video.id===editing?.id)??editing}
        canActivate={canManageVideos}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={submit}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete video"
        message={`Delete "${pendingDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onClose={() => setPendingDelete(null)}
      />
    </>
  );
}
