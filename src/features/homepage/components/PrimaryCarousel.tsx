"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArticleImage } from "@/shared/components/common/ArticleImage";
import { getArticleHref } from "@/shared/utils/article-path";
import type { Article } from "@/shared/types/article.types";
import { useCarouselGestures } from "../hooks/useCarouselGestures";
import { usePrimaryCarousel } from "../hooks/usePrimaryCarousel";

function CarouselControls({ index, count, move }: { index: number; count: number; move: (direction: number) => void }) {
  const t = useTranslations("homepageHighlights");
  const loop = count === 3;
  return <div className="home-carousel-controls">
    <button className="home-carousel-arrow" type="button" aria-label={t("previous")} disabled={!loop && index === 0} onClick={() => move(-1)}>‹</button>
    {Array.from({ length: count }, (_, i) => <button key={i} type="button" className="home-carousel-dot"
      aria-label={t("position", { current: i + 1, total: count })} aria-current={i === index ? "true" : undefined}
      onClick={() => move(i - index)} />)}
    <span className="sr-only" aria-live="polite" aria-atomic="true"
      aria-label={t("position", { current: index + 1, total: count })}>
      {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
    </span>
    <button className="home-carousel-arrow" type="button" aria-label={t("next")} disabled={!loop && index === count - 1} onClick={() => move(1)}>›</button>
  </div>;
}

export function PrimaryCarousel({ articles }: { articles: Article[] }) {
  const t = useTranslations("homepageHighlights");
  const { index, move } = usePrimaryCarousel(articles);
  const gestures = useCarouselGestures(move);
  const active = articles[index];
  if (!active) return null;
  const loop = articles.length === 3;
  const previous = articles[index - 1] ?? (loop ? articles.at(-1) : undefined);
  const next = articles[index + 1] ?? (loop ? articles[0] : undefined);
  return <div className="highlight-carousel" role="region" aria-roledescription="carousel" aria-label={t("carouselLabel")}
    tabIndex={articles.length > 1 ? 0 : undefined}
    onKeyDown={event => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}
    {...gestures}>
    <div className="home-carousel-track" data-count={articles.length} data-active-id={active.id}>
      {(loop ? [previous!, active, next!] : articles).map(article => <article className="home-carousel-card" key={article.id}>
        <Link className="home-carousel-photo" href={getArticleHref(article)} aria-label={article.title}>
          <ArticleImage src={article.featuredImage} alt={article.featuredImageAlt || article.title} sizes="33vw" />
          <div className="home-carousel-copy">
            {article.category && <span className="home-kicker">{article.category.name}</span>}
            <h3>{article.title}</h3>
          </div>
        </Link>
      </article>)}
    </div>
    {articles.length > 1 && <CarouselControls index={index} count={articles.length} move={move} />}
  </div>;
}
