"use client";

import { LoadingState } from "@/features/cms/components/ui/StateViews";
import { Controller, useWatch, type Control, type FieldErrors, type UseFormSetValue } from "react-hook-form";

import { ImageMetadataFields } from "@/features/cms/components/media/ImageMetadataFields";
import { PlacementCheckboxes } from "@/features/cms/components/articles/PlacementCheckboxes";
import { Card, CardBody, CardHeader } from "@/features/cms/components/ui/Card";
import { Field } from "@/features/cms/components/ui/Field";
import { Select } from "@/features/cms/components/ui/Select";
import { MultiSelect, type Option } from "@/features/cms/components/ui/MultiSelect";
import { FeaturedImagePicker } from "@/features/cms/components/media/FeaturedImagePicker";
import {
  useCascadingTaxonomyOptions,
  type TopicOption,
} from "@/features/cms/hooks/useCascadingTaxonomyOptions";
import type { ArticleFormValues } from "@/features/cms/schemas/cms.schemas";
import {ArticleMediaFields} from './ArticleMediaFields';

interface ArticleSettingsSidebarProps {
  articleId?:string;
  control: Control<ArticleFormValues>;
  errors: FieldErrors<ArticleFormValues>;
  setValue: UseFormSetValue<ArticleFormValues>;
  categories: Option[];
  topics: TopicOption[];
  topicsLoading?: boolean;
  tags: Option[];
}

export function ArticleSettingsSidebar({
  articleId,
  control,
  errors,
  setValue,
  categories,
  topics,
  topicsLoading=false,
  tags,
}: ArticleSettingsSidebarProps) {
  const mediaValues=useWatch({control});
  const categoryId = useWatch({ control, name: "categoryId" });
  const selectedTopic=useWatch({control,name:"topicId"});
  const headlinePosition = useWatch({ control, name: "headlinePosition" });
  const {
    filteredTopics,
    topicsDisabled,
  } = useCascadingTaxonomyOptions({
    categoryId,
    topics,
  });

  return (
    <>



      <Card>
        <CardHeader title="Media & konten" />
        <CardBody className="space-y-5">



          <Field label="Media" htmlFor="category">
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select
                  id="category"
                  placeholder="Pilih media"
                  options={categories}
                  value={field.value ?? ""}
                  onChange={(event) => {
                    if(articleId&&field.value&&field.value!==event.target.value&&!window.confirm('Pindah media akan menghapus penempatan editorial lama setelah disimpan. Lanjutkan?'))return;
                    field.onChange(event.target.value);
                    setValue("topicId", "");
                    setValue('mediaSlot',undefined);setValue('mediaVersion',undefined);
                  }}
                />
              )}
            />
          </Field>

          <Field
            label="Topik"
            htmlFor="topic"
            hint={
              topicsDisabled
                ? "Pilih media terlebih dahulu"
                : "Hanya topik aktif dari media yang dipilih"
            }
          >
            <Controller
              control={control}
              name="topicId"
              render={({ field }) => (
                <Select
                  id="topic"
                  disabled={topicsDisabled||topicsLoading||filteredTopics.length===0}
                  placeholder={
                    topicsDisabled ? "Pilih media terlebih dahulu" : topicsLoading ? "Memuat topik" : filteredTopics.length ? "Pilih topik" : "Tidak ada topik aktif"
                  }
                  options={filteredTopics}
                  value={field.value ?? ""}
                  onChange={(event) => field.onChange(event.target.value)}
                />
              )}
            />
          </Field>

          {topicsLoading?<LoadingState label="Memuat topik aktif" compact variant="block"/>:articleId&&selectedTopic&&!filteredTopics.some(topic=>topic.value===selectedTopic)?<p className="text-xs text-neutral-500">Topik sebelumnya tidak aktif. Pilih topik aktif untuk menggantinya; data lama tetap tersimpan sampai pilihan diubah.</p>:null}
          <Field label="Tags">
            <Controller
              control={control}
              name="tagIds"
              render={({ field }) => (
                <MultiSelect
                  options={tags}
                  value={field.value ?? []}
                  onChange={field.onChange}
                  placeholder="Select tags…"
                  emptyLabel="No tags yet — ask a superadmin to add some"
                />
              )}
            />
          </Field>

          <Field label="Gambar sampul" error={errors.featuredImage?.message}>
            <Controller
              control={control}
              name="featuredImage"
              render={({ field }) => (
                <FeaturedImagePicker
                  value={field.value}
                  onChange={(url) => field.onChange(url ?? "")}
                />
              )}
            />
          </Field>
          <ImageMetadataFields compact values={mediaValues} onChange={(key,value)=>setValue(key,value,{shouldDirty:true,shouldValidate:true})} src={mediaValues.featuredImage||null} title={mediaValues.title||""} summary={mediaValues.summary}/>
        </CardBody>
      </Card>
      <details className="cms-editor-optional"><summary>Penempatan langsung di media</summary>
      <ArticleMediaFields control={control} setValue={setValue} articleId={articleId}/>
      </details>
      <details className="cms-editor-optional">
        <summary>Penanda beranda lanjutan</summary>
      <Card>
        <CardHeader title="Cadangan beranda EGI" />
        <CardBody>
          <Field
            label="Where this article appears"
            error={errors.headlinePosition?.message ?? errors.placements?.message}
          >
            <Controller
              control={control}
              name="placements"
              render={({ field }) => (
                <PlacementCheckboxes
                  idPrefix="form-placement"
                  value={field.value ?? ["latest_news"]}
                  headlinePosition={headlinePosition ?? null}
                  onChange={field.onChange}
                  onHeadlinePositionChange={(position) =>
                    setValue("headlinePosition", position)
                  }
                />
              )}
            />
          </Field>
        </CardBody>
      </Card>
      </details>
    </>
  );
}
