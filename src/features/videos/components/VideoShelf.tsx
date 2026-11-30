"use client";
import { Link } from "@/i18n/navigation";
import { ScrollShelf } from "@/features/videos/components/ScrollShelf";
import { VideoThumbnail } from "@/features/videos/components/VideoThumbnail";
import { VideoCardFrame } from "@/features/videos/components/VideoCardFrame";
import { VideoPlayOverlay } from "@/features/videos/components/VideoPlayOverlay";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
export function VideoShelf({
  title,
  videos,
}: {
  title: string;
  videos: YoutubeVideo[];
}) {
  if (!videos.length) return null;
  return (
    <ScrollShelf title={title}>
      {videos.map((video) => (
        <Link
          key={video.id}
          href={`/videos/watch/${video.id}`}
          className={`egi-video-shelf-link w-[82%] shrink-0 snap-start sm:w-[45%] ${video.format === "short" ? "lg:w-[23%]" : "lg:w-[31.8%]"}`}
        >
          <VideoCardFrame as="div" format={video.format} media={<>
            <VideoThumbnail
              alt=""
              video={video}
              sizes="(max-width:767px) 80vw, 440px"
            />
            <VideoPlayOverlay duration={video.durationLabel} />
          </>}>
          <h3 className="editorial-list-title text-lg font-semibold leading-snug">
            {video.title}
          </h3>
          </VideoCardFrame>
        </Link>
      ))}
    </ScrollShelf>
  );
}
