"use client";

import { VideoThumbnail } from "@/features/videos/components/VideoThumbnail";
import { VideoPlayOverlay } from "@/features/videos/components/VideoPlayOverlay";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
import { cn } from "@/shared/lib/cn";

interface VideoPosterProps {
  video: YoutubeVideo;
  label: string;
  onPlay: () => void;
  className?: string;
  sizes?: string;
}

export function VideoPoster({ video, label, onPlay, className, sizes = "(max-width: 767px) 100vw, 480px" }: VideoPosterProps) {
  return <button type="button" aria-label={label}
    className={cn("relative flex h-full w-full items-center justify-center overflow-hidden bg-ink bg-cover bg-center text-white focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-white", className)}
    onClick={onPlay}>
    <VideoThumbnail video={video} sizes={sizes} priority />
    <VideoPlayOverlay duration={video.durationLabel} />
  </button>;
}
