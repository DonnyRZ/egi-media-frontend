"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardBody } from "@/features/cms/components/ui/Card";
import {ContentReviewPanel} from '@/features/cms/components/editorial/ContentReviewPanel';
import { ArticleActionBar } from "@/features/cms/components/articles/ArticleActionBar";
import { ArticleReviewDialog } from "@/features/cms/components/articles/ArticleReviewDialog";
import { ArticleLocaleFields } from "@/features/cms/components/articles/ArticleLocaleFields";
import { ArticleSettingsSidebar } from "@/features/cms/components/articles/ArticleSettingsSidebar";
import { ScheduleModal } from "@/features/cms/components/articles/ScheduleModal";
import {
  articleFormSchema,
  getMissingTranslationErrors,
  type ArticleFormValues,
} from "@/features/cms/schemas/cms.schemas";
import { useArticleMutations } from "@/features/cms/hooks/useArticleMutations";
import {
  toCategoryOptions,
  toTagOptions,
  toTopicOptions,
} from "@/features/cms/hooks/useCascadingTaxonomyOptions";
import {
  useCmsCategories,
  useCmsTags,
  useCmsTopics,
} from "@/features/cms/hooks/useCmsTaxonomy";
import { usePermissions } from "@/features/cms/hooks/usePermissions";
import { useToast } from "@/features/cms/stores/cms-toast.store";
import { ApiError } from "@/shared/lib/errors";
import {buildArticlePayload} from '@/features/cms/utils/article-form-payload';
import type {
  ArticleStatus,
  ArticleWritePayload,
} from "@/features/cms/types/cms.types";

interface ArticleFormProps {
  mode: "new" | "edit";
  articleId?: string;
  status: ArticleStatus;
  editorialVersion?:number;approvedVersion?:number|null;reviewNote?:string|null;
  defaultValues: ArticleFormValues;
}

const FIELD_LABELS: Record<keyof ArticleFormValues, string> = {
  mediaSlot:'Penempatan media',mediaVersion:'Versi media',mediaCategoryId:'Media',
  title: "Indonesian title", summary: "Indonesian summary", content: "Indonesian content",
  titleEn: "English title", summaryEn: "English summary", contentEn: "English content",
  titleUz: "Uzbek title", summaryUz: "Uzbek summary", contentUz: "Uzbek content",
  featuredImageAlt:"Alternative text",featuredImageCaption:"Caption",featuredImageCredit:"Credit",
  featuredImage: "Featured image", categoryId: "Category",
  topicId: "Topic", tagIds: "Tags", placements: "Placement", headlinePosition: "Headline position",
};

export function ArticleForm({
  mode,
  articleId,
  status,editorialVersion=1,approvedVersion,reviewNote,
  defaultValues,
}: ArticleFormProps) {
  const router = useRouter();
  const toast = useToast();
  const {canPublish:canPublishDirect,isAuthor}=usePermissions();
  const [reviewDialog, setReviewDialog] = useState<"preview" | "publish" | null>(null);
  const { create, update, changeStatus, updatePlacements } = useArticleMutations();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const submitLock = useRef(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    tone: "success" | "error"; message: string;
  } | null>(null);

  const categories = useCmsCategories();
  const topics = useCmsTopics();
  const tags = useCmsTags();

  const {
    control,
    register,
    handleSubmit,
    watch,
    setError,
    setValue,
    getValues,reset,
    formState: { errors, isSubmitting,isDirty },
  } = useForm<ArticleFormValues>({
    resolver: zodResolver(articleFormSchema),
    defaultValues,
  });

  const canPublish=canPublishDirect||(status==='approved'&&approvedVersion===editorialVersion&&!isDirty);
  const saving = isSubmitting || create.isPending || update.isPending ||
    changeStatus.isPending || updatePlacements.isPending;
  const title = watch("title");

  async function persist(
    values: ArticleFormValues,
    nextStatus?: ArticleStatus,
    publishedAt?: string,
  ): Promise<string> {
    if(canPublishDirect && values.categoryId && (values.mediaCategoryId!==values.categoryId || values.mediaVersion===undefined))throw new Error('Tunggu pengaturan media selesai dimuat, lalu coba simpan lagi.');
    if(mode==='edit'&&isAuthor&&(nextStatus==='published'||nextStatus==='scheduled')){
      if(isDirty||status!=='approved'||approvedVersion!==editorialVersion)throw new Error('Simpan perubahan dan ajukan persetujuan ulang sebelum menerbitkan.');
      await changeStatus.mutateAsync({id:articleId!,status:nextStatus,publishedAt,expectedVersion:editorialVersion});return articleId!;
    }
    const payload={...buildArticlePayload(values,canPublishDirect),...(mode==='edit'?{expectedVersion:editorialVersion}:{})};
    let id: string;
    if (mode === "new") {
      id = await create.mutateAsync({
        ...payload,
        status: nextStatus ?? "draft",
        publishedAt,
      });
    } else {
      id = articleId as string;
      await update.mutateAsync({ id, payload:{...payload,...(nextStatus?{status:nextStatus}:{}),...(publishedAt?{publishedAt}:{})} });
    }


    return id;
  }

  /** Review / publish / schedule only require Indonesian; EN/UZ stay optional in the editor. */
  function requireIndonesianContent(nextStatus?: ArticleStatus): boolean {
    const needsIndonesian =
      nextStatus === "review" ||
      nextStatus === "published" ||
      nextStatus === "scheduled";
    if (!needsIndonesian) return true;

    const missing = getMissingTranslationErrors(getValues());
    const keys = Object.keys(missing) as (keyof ArticleFormValues)[];
    if (keys.length === 0) return true;

    for (const key of keys) {
      const message = missing[key];
      if (message) setError(key, { type: "manual", message });
    }
    const message = "Fill Indonesian title and content before continuing.";
    setSaveFeedback({ tone: "error", message });
    toast.error(message);
    return false;
  }

  function reportValidationErrors(validationErrors: FieldErrors<ArticleFormValues>) {
    const details = (Object.keys(validationErrors) as (keyof ArticleFormValues)[])
      .map((key) => `${FIELD_LABELS[key] ?? key}: ${validationErrors[key]?.message ?? "Check this field"}`);
    const message = `Not saved. ${details.join("; ")}`;
    setSaveFeedback({ tone: "error", message });
    toast.error(message);
  }

  function run(nextStatus: ArticleStatus | undefined, message: string, toList: boolean, publishedAt?: string) {
    if (saving || submitLock.current) return;
    setSaveFeedback(null);
    if (!requireIndonesianContent(nextStatus)) return;
    submitLock.current = true;
    return handleSubmit(async (values) => {
      try {
        const id = await persist(values, nextStatus, publishedAt);
        if(canPublishDirect && values.categoryId){const {fetchMediaProfile}=await import('@/features/media/services/media.service');await fetchMediaProfile(values.categoryId,true).then(current=>setValue('mediaVersion',current.version)).catch(()=>undefined);}
        reset(values);
        setSaveFeedback({ tone: "success", message });
        toast.success(message);
        router.push(toList ? "/cms/articles" : `/cms/articles/${id}`);
      } catch (error) {
        const message = error instanceof ApiError ? error.message : "Could not complete save. Please try again.";
        setSaveFeedback({ tone: "error", message });
        toast.error(message);
      }
    }, reportValidationErrors)().finally(() => {
      submitLock.current = false;
    });
  }

  return (
    <form className="cms-article-editor grid gap-6 lg:grid-cols-3" onSubmit={(e) => e.preventDefault()}>
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <CardBody>
            <ArticleLocaleFields
              control={control}
              register={register}
              errors={errors}
              title={title}
            />
          </CardBody>
        </Card>
      </div>

      <div className="space-y-6">
        {articleId&&<ContentReviewPanel kind="article" id={articleId} status={status} version={editorialVersion} approvedVersion={approvedVersion} reviewNote={reviewNote} disabled={isDirty}/>}
        <ArticleActionBar
          mode={mode}
          status={status}
          canPublish={canPublish}
          canArchive={canPublishDirect}
          saving={saving}
          feedback={saveFeedback}
          onSave={() => run(undefined, mode === "edit" ? "Article updated" : "Draft saved", false)}
          onPreview={() => setReviewDialog("preview")}
          onSubmitReview={() => run("review", "Submitted for review", true)}
          onPublish={() => { if (requireIndonesianContent("published")) setReviewDialog("publish"); }}
          onSchedule={() => setScheduleOpen(true)}
          onArchive={() => run("archived", "Article archived", true)}
        />

        <ArticleSettingsSidebar
            articleId={articleId}
          control={control}
          errors={errors}
          setValue={setValue}
          categories={toCategoryOptions(categories.data ?? [])}
          topics={toTopicOptions(topics.data ?? [])}
          topicsLoading={topics.isLoading}
          tags={toTagOptions(tags.data ?? [])}
        />
      </div>

      <ArticleReviewDialog kind={reviewDialog} values={watch()} saving={saving} onClose={() => setReviewDialog(null)}
        onConfirm={() => { setReviewDialog(null); run("published", "Penerbitan dimulai. Pantau terjemahan melalui notifikasi.", true, mode === "new" ? new Date().toISOString() : undefined); }} />
      <ScheduleModal
        open={scheduleOpen}
        loading={saving}
        onClose={() => setScheduleOpen(false)}
        onConfirm={(iso) => {
          setScheduleOpen(false);
          run(
            "scheduled",
            "Schedule set — translation started; track progress in the bell.",
            true,
            iso,
          );
        }}
      />
    </form>
  );
}
