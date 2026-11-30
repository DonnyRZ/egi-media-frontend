"use client";

import { useTranslations } from "next-intl";

import { VideoThumbnail } from "@/features/videos/components/VideoThumbnail";
import { VideoPlayOverlay } from "@/features/videos/components/VideoPlayOverlay";
import { ContentMetadata } from "@/shared/components/common/ContentMetadata";
import { HorizontalMediaRow } from "@/shared/components/common/HorizontalMediaRow";
import { cn } from "@/shared/lib/cn";
import type { YoutubeVideo } from "@/shared/types/youtube.types";

interface VideoPlaylistItemProps {
  video: YoutubeVideo;
  isActive: boolean;
  onSelect: (video: YoutubeVideo) => void;
}

export function VideoPlaylistItem({ video, isActive, onSelect }: VideoPlaylistItemProps) {
  const t = useTranslations("videosPage");
  return <li className="egi-video-playlist-item">
    <button type="button" aria-current={isActive ? "true" : undefined} onClick={() => onSelect(video)}
      className={cn("egi-video-playlist-action media-row-action w-full px-3 py-3 text-left transition-colors", isActive ? "bg-primary-100" : "hover:bg-neutral-50")}>
      <HorizontalMediaRow
        media={<>
          <VideoThumbnail video={{ ...video, format: "horizontal", posterLandscape: video.posterLandscape || video.posterPortrait }}
            sizes="(max-width: 1023px) 42vw, 152px" />
          <VideoPlayOverlay small />
        </>}
        kicker={t("watchKicker")}
        title={<span className="media-row-heading">{video.title}</span>}
        metadata={<ContentMetadata durationLabel={video.durationLabel} />}
      />
    </button>
  </li>;
}
