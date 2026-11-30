"use client";
import { useVideoMetadataOptions } from "@/features/cms/hooks/useVideoMetadataOptions";
import {
  VideoFormatField,
  VideoTaxonomyFields,
  VideoNumberFields,
  VideoPosterFields,
  type VideoMetadataProps,
} from "@/features/cms/components/videos/VideoMetadataInputs";
import { MediaPreview } from "@/features/cms/components/media/MediaPreview";
export function VideoMetadataFields(props: VideoMetadataProps) {
  const options = useVideoMetadataOptions();
  const values = props.values;
  return (
    <div className="space-y-4">
      <VideoFormatField {...props} />
      <div className="grid gap-4 sm:grid-cols-2">
        <VideoTaxonomyFields {...props} options={options} />
        <VideoNumberFields {...props} />
      </div>
      <VideoPosterFields {...props} />
      {options.programs.isError || options.categories.isError ? (
        <p role="alert" className="text-sm text-error">
          Tidak dapat memuat pilihan media/program. Buka kembali form untuk mencoba lagi.
        </p>
      ) : null}
      <MediaPreview
        title={values.title}
        summary={values.description}
        src={null}
        video={values}
        ratio={values.format === "short" ? "9:16" : "16:9"}
      />
    </div>
  );
}
