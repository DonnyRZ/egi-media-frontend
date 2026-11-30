"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { NativeAdSlot } from "@/features/ads/components/NativeAdSlot";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { usePersonalizedFeed } from "@/features/for-you/hooks/usePersonalizedFeed";
import { VideoEmbed } from "@/features/videos/components/VideoEmbed";
import { VideoCardFrame } from "@/features/videos/components/VideoCardFrame";
import { SectionActionLink } from "@/shared/components/common/SectionActionLink";
import { ArticleImage } from "@/shared/components/common/ArticleImage";
import { HorizontalArticleCard } from "@/shared/components/common/HorizontalArticleCard";
import { ErrorState } from "@/shared/components/common/ErrorState";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { PUBLIC_ARTICLE_AUTHOR_NAME } from "@/shared/constants/article.constants";
import type { Article } from "@/shared/types/article.types";
import type { YoutubeVideo } from "@/shared/types/youtube.types";
import { getArticleHref } from "@/shared/utils/article-path";
import { editorialDate } from "@/shared/utils/editorial-date";
import { useHomepageNews } from "../hooks/useHomepageNews";
import { useFeaturedVideos } from "../hooks/useFeaturedVideos";
import { HomepageHighlightsSection } from "./HomepageHighlightsSection";
import { HomepageSectionNotice } from "./HomepageSectionNotice";

function Heading({ id, children, href }: { id: string; children: ReactNode; href?: string }) {
  const t = useTranslations("common");
  return <div className="home-section-heading"><h2 id={id}>{children}</h2>
    {href && <SectionActionLink href={href}>{t("viewAll")}</SectionActionLink>}
  </div>;
}

function Byline({ article, dateOnly = false }: { article: Article; dateOnly?: boolean }) {
  const locale = useLocale();
  const date = article.publishedAt ? new Date(article.publishedAt) : null;
  return <p className="home-byline">
    {!dateOnly && <span>{PUBLIC_ARTICLE_AUTHOR_NAME}</span>}
    {date && Number.isFinite(date.getTime()) && <time dateTime={article.publishedAt!}>{editorialDate(date, locale, { year: true })}</time>}
  </p>;
}

function Photo({ article, priority = false, sizes = "(max-width: 1023px) 100vw, (max-width: 1600px) 45vw, 680px" }: { article: Article; priority?: boolean; sizes?: string }) {
  return <Link className="home-photo" href={getArticleHref(article)} aria-label={article.title}>
    <ArticleImage src={article.featuredImage} alt={article.featuredImageAlt || article.title} priority={priority}
      sizes={sizes} />
  </Link>;
}

function Story({ article, lead = false }: { article: Article; lead?: boolean }) {
  return <article className={lead ? "home-story home-lead-card" : "home-story"}>
    <Photo article={article} priority={lead} />
    <div className="home-story-copy">
      {article.category && <p className="home-kicker">{article.category.name}</p>}
      {lead ? <h1><Link href={getArticleHref(article)}>{article.title}</Link></h1>
        : <h3><Link href={getArticleHref(article)}>{article.title}</Link></h3>}
      {lead && article.summary && <p className="home-dek">{article.summary}</p>}
      <Byline article={article} />
    </div>
  </article>;
}

function NewsRow({ article, metadata = false, showCategory = true }: { article: Article; metadata?: boolean; showCategory?: boolean }) {
  return <article className="home-news-row">
    <Photo article={article} sizes="(max-width: 1023px) 30vw, 128px" />
    <div className="home-news-row-copy">
      {showCategory && article.category && <p className="home-kicker">{article.category.name}</p>}
      <h3><Link href={getArticleHref(article)}>{article.title}</Link></h3>
      {metadata && <Byline article={article} dateOnly />}
    </div>
  </article>;
}

function VideoCard({ video, featured = false }: { video: YoutubeVideo; featured?: boolean }) {
  return <VideoCardFrame className={`home-video${featured ? " home-featured-video" : ""}`}
    media={<VideoEmbed key={video.id} video={video} posterSizes="(max-width: 1023px) 100vw, 25vw" />}>
    <h3><Link href={`/videos/watch/${video.id}`}>{video.title}</Link></h3>
  </VideoCardFrame>;
}

function LoadingCards({ count = 5 }: { count?: number }) {
  return <div className="home-loading-grid" aria-busy="true">{Array.from({ length: count }, (_, i) =>
    <div key={i}><Skeleton className="aspect-video w-full" /><Skeleton className="mt-3 h-5 w-full" /><Skeleton className="mt-2 h-4 w-3/4" /></div>)}</div>;
}

function Personalization() {
  const t = useTranslations("forYou");
  const d = useTranslations("homepageDesign");
  const authenticated = useAuthStore(state => state.isAuthenticated);
  const feed = usePersonalizedFeed();
  const items = feed.data?.items ?? [];
  return <section className="home-for-you" aria-labelledby="home-for-you-heading">
    <Heading id="home-for-you-heading" href={authenticated && items.length ? "/for-you" : undefined}>{t("title")}</Heading>
    {authenticated && items.length ? <div className="home-personalized-grid">{items.slice(0, 4).map(article => <Story key={article.id} article={article} />)}</div>
      : <div className="home-personalization-strip">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="6" r="4" /><path d="M4 22v-5a8 8 0 0 1 16 0v5H4Z" /></svg>
        <p>{authenticated ? t("emptyMessage") : d("signInPrompt")}</p>
        <Link href={authenticated ? "/settings/topics" : "/login"}>{authenticated ? t("emptyCta") : d("signInNow")}</Link>
      </div>}
  </section>;
}

export function EditorialHomepage() {
  const query = useHomepageNews();
  const videos = useFeaturedVideos();
  const latest = useTranslations("latest");
  const videoLabels = useTranslations("videos");
  const breaking = useTranslations("breaking");
  const design = useTranslations("homepageDesign");
  const data = query.data;
  const categoryOrder = ["egi-news", "berita-egi-s", "politics", "politik", "entertainment", "hiburan"];
  const categoryRank = (slug: string) => { const index = categoryOrder.indexOf(slug); return index < 0 ? categoryOrder.length : index; };
  const categories = [...(data?.categories ?? [])].sort((a, b) => categoryRank(a.category.slug) - categoryRank(b.category.slug));
  const videoItems = videos.data?.items.filter(item => item.format !== "short") ?? [];
  const featuredVideo = videoItems[0];
  const latestVideos = videoItems.slice(1, 7);
  const trending = data?.breaking.slice(0, 3) ?? [];
  const showTrending = query.isPending || trending.length > 0 || data?.failedSections.includes("breaking");
  const topics = (data?.topics ?? []).flatMap(group => {
    const image = group.articles.find(article => article.featuredImage)?.featuredImage;
    return image ? [{ id: `topic-${group.topic.id}`, title: group.topic.name, href: `/topics/${group.topic.slug}`, image }] : [];
  });
  const topicCards = topics.slice(0, 5);

  return <>
    <section className="home-opening" data-has-trending={Boolean(showTrending)} aria-label={design("topStories")}>
      <div className="home-opening-lead">
        <HomepageSectionNotice section="hero" />
        {query.isPending ? <LoadingCards count={1} /> : data?.hero.featured ? <Story article={data.hero.featured} lead /> : null}
        {query.isError && <ErrorState onRetry={() => void query.refetch()} />}
      </div>
      <aside className="home-opening-sidebar">
        {(featuredVideo || videos.isPending || videos.isError) && <section aria-labelledby="home-featured-video-heading">
          <Heading id="home-featured-video-heading" href="/videos">{videoLabels("title")}</Heading>
          {videos.isPending ? <LoadingCards count={1} /> : featuredVideo ? <VideoCard video={featuredVideo} featured /> : null}
          {videos.isError && <ErrorState onRetry={() => void videos.refetch()} />}
        </section>}
        <NativeAdSlot placement="HERO_BELOW" className="home-sidebar-ad" />
      </aside>
      {showTrending && <section className="home-trending" aria-labelledby="home-trending-heading">
        <Heading id="home-trending-heading">{breaking("title")}</Heading>
        <HomepageSectionNotice section="breaking" />
        {query.isPending ? <div className="home-trending-rows" aria-busy="true">{Array.from({ length: 3 }, (_, index) =>
          <div className="home-news-row" key={index}><Skeleton className="aspect-square w-full" /><div><Skeleton className="h-5 w-full" /><Skeleton className="mt-2 h-5 w-full" /><Skeleton className="mt-2 h-5 w-3/4" /></div></div>)}</div>
          : <div className="home-trending-rows">{trending.map(article => <NewsRow key={article.id} article={article} showCategory={false} />)}</div>}
      </section>}
    </section>

    <section className="home-latest" aria-labelledby="home-latest-heading">
      <Heading id="home-latest-heading" href="/latest">{latest("title")}</Heading>
      <HomepageSectionNotice section="latest" />
      {query.isPending ? <LoadingCards /> : <div className="home-latest-grid">
        {data?.latest.slice(0, 5).map(article => <div className="home-latest-item" key={article.id}>
          <div className="home-desktop-story"><Story article={article} /></div>
          <div className="home-mobile-story"><HorizontalArticleCard article={article} /></div>
        </div>)}
        <NativeAdSlot placement="IN_FEED" className="home-latest-ad" />
      </div>}
    </section>

    <HomepageHighlightsSection />

    <section className="home-latest-videos" aria-labelledby="home-videos-heading">
      <Heading id="home-videos-heading" href="/videos">{videoLabels("latestTitle")}</Heading>
      {videos.isError && <ErrorState onRetry={() => void videos.refetch()} />}
      {videos.isPending ? <LoadingCards count={6} /> : <div className="home-videos-layout">
        <div className="home-videos-grid">{latestVideos.map(video => <VideoCard key={video.id} video={video} />)}</div>
        <NativeAdSlot placement="LATEST_VIDEOS" className="home-videos-ad" />
      </div>}
    </section>

    {!!data?.categories.length && <section className="home-categories" aria-label={design("categoryCoverage")}>
      {categories.slice(0, 3).map(group => <section className="home-category-column" key={group.category.id}>
        <Heading id={`home-category-${group.category.id}`} href={`/categories/${group.category.slug}`}>{group.category.name}</Heading>
        {group.articles.slice(0, 2).map(article => <NewsRow key={article.id} article={article} metadata />)}
      </section>)}
    </section>}

    {!!topicCards.length && <section className="home-topics" aria-labelledby="home-topics-heading">
      <Heading id="home-topics-heading" href="/topics">{design("topics")}</Heading>
      <div className="home-topics-grid">{topicCards.map(item => <Link href={item.href} key={item.id}>
        <div className="home-photo"><ArticleImage src={item.image} alt={item.title} sizes="(max-width: 1023px) 50vw, 20vw" /></div>
        <h3>{item.title}</h3>
      </Link>)}</div>
    </section>}
    <Personalization />
  </>;
}
