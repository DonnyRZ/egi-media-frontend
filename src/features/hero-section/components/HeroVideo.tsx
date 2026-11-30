"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { VideoEmbed } from "@/features/videos/components/VideoEmbed";
import { VideoCardFrame } from "@/features/videos/components/VideoCardFrame";
import { SectionActionLink } from "@/shared/components/common/SectionActionLink";
import type { YoutubeVideo } from "@/shared/types/youtube.types";

export function HeroVideo({ video }: { video: YoutubeVideo }) {
  const t = useTranslations("videos");
  return <section className="editorial-gutter mx-auto p-4 md:max-w-[560px] min-[1200px]:p-5" aria-labelledby="hero-video-heading">
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 id="hero-video-heading" className="editorial-section-title text-lg font-bold text-ink">{t("title")}</h2>
      <SectionActionLink href="/videos">{t("viewAll")}</SectionActionLink>
    </div>
    <VideoCardFrame media={<VideoEmbed key={video.id} video={video} />}>
    <h3 className="editorial-card-title text-lg font-bold leading-snug tracking-tight text-ink">
      <Link className="headline-link" href={`/videos/watch/${video.id}`}>{video.title}</Link>
    </h3>
    </VideoCardFrame>
  </section>;
}
