"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {ContentReviewPanel} from '@/features/cms/components/editorial/ContentReviewPanel';
import { VideoMetadataFields } from "@/features/cms/components/videos/VideoMetadataFields";
import Link from "next/link";
import { Button } from "@/features/cms/components/ui/Button";
import { Field } from "@/features/cms/components/ui/Field";
import { Input } from "@/features/cms/components/ui/Input";
import { SidePanel } from "@/features/cms/components/ui/SidePanel";
import { Switch } from "@/features/cms/components/ui/Switch";
import { Textarea } from "@/features/cms/components/ui/Textarea";
import {
  videoFormSchema,
  type VideoFormValues,
} from "@/features/cms/schemas/cms.schemas";
import type { CmsVideo } from "@/features/cms/services/cms-video.service";

interface VideoFormModalProps {
  open: boolean;
  saving: boolean;
  video: CmsVideo | null;
  canActivate: boolean;
  initialFormat?: "horizontal" | "short";
  onClose: () => void;
  onSubmit: (values: VideoFormValues) => void;
}

const EMPTY: VideoFormValues = {
  format: "horizontal",
  posterLandscape:"",posterPortrait:"",categoryId:"",programId:"",durationSeconds:null,episodeNumber:null,
  title: "",
  description: "",
  url: "",
  isActive: true,
};

export function VideoFormModal({
  open,
  saving,
  video,
  canActivate,
  initialFormat = "horizontal",
  onClose,
  onSubmit,
}: VideoFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors,isDirty },
  } = useForm<VideoFormValues>({
    resolver: zodResolver(videoFormSchema),
    defaultValues: EMPTY,
  });

  const [uploadBusy, setUploadBusy] = useState<Record<string, boolean>>({});
  const isActive = watch("isActive");

  useEffect(() => {
    if (!open) return;
    setUploadBusy({});
    reset(
      video
        ? {
            format:video.format || "horizontal", posterLandscape:video.posterLandscape||"",posterPortrait:video.posterPortrait||"",
            categoryId:video.categoryId||"",programId:video.programId||"",durationSeconds:video.durationSeconds||null,episodeNumber:video.episodeNumber||null,
            title: video.title,
            description: video.description ?? "",
            url: video.url,
            isActive: canActivate ? video.isActive : false,
          }
        : { ...EMPTY, format: initialFormat, isActive: canActivate },
    );
  }, [open, video, canActivate, reset, initialFormat]);

  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title={video ? "Edit video" : "Tambah video"}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={saving} disabled={Object.values(uploadBusy).some(Boolean)}>
            {video ? "Simpan perubahan" : "Tambah video"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Judul video" htmlFor="video-title" error={errors.title?.message} required>
          <Input id="video-title" invalid={Boolean(errors.title)} {...register("title")} />
        </Field>
        <Field label="YouTube URL" htmlFor="video-url" error={errors.url?.message} required>
          <Input
            id="video-url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=…"
            invalid={Boolean(errors.url)}
            {...register("url", {onChange:(e)=>{if(!video&&String(e.target.value).includes("/shorts/"))setValue("format","short");}})}
          />
        </Field>
        {video&&<ContentReviewPanel kind="video" id={video.id} status={video.status} version={video.editorialVersion??1} approvedVersion={video.approvedVersion} reviewNote={video.reviewNote} disabled={isDirty}/>}
        <Field label="Deskripsi" htmlFor="video-desc" error={errors.description?.message}>
          <Textarea id="video-desc" {...register("description")} />
        </Field>
        <VideoMetadataFields onUploadBusyChange={(key,busy)=>setUploadBusy(v=>({...v,[key]:busy}))} register={register} values={watch()} setValue={setValue} errors={errors}/>
        {video?.status === "published" ? <Link className="text-sm underline" href={`/id/videos/watch/${video.id}`} target="_blank">View published video →</Link> : null}
        {canActivate ? (
          <div className="flex items-center justify-between gap-3 text-sm"><span>Tampilkan di situs publik</span><Switch label="Tampilkan di situs publik" checked={isActive} disabled={saving} onCheckedChange={value => setValue("isActive",value,{shouldDirty:true})}/></div>
        ) : (
          <p className="text-sm text-neutral-500">
            Simpan draf, lalu ajukan persetujuan Pemimpin Redaksi sebelum video diterbitkan.
          </p>
        )}
      </div>
    </SidePanel>
  );
}
