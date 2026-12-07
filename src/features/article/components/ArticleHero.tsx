import { ArticleImage } from "@/shared/components/common/ArticleImage";
import type { ArticleDetail } from "@/shared/types/article.types";

interface ArticleHeroProps {
  article: ArticleDetail;
}

export function ArticleHero({ article }: ArticleHeroProps) {
  return (
    <figure><div className="relative mx-auto aspect-[16/9] w-full overflow-hidden bg-neutral-100">
      <ArticleImage
        alt={article.featuredImageAlt||article.title}
        priority
        sizes="(max-width: 639px) calc(100vw - 40px), (max-width: 1023px) calc(100vw - 64px), 960px"
        src={article.featuredImage}
      />
    </div>{article.featuredImageCaption||article.featuredImageCredit?<figcaption className="editorial-caption mt-2 text-xs leading-5 text-neutral-600">{article.featuredImageCaption}{article.featuredImageCaption && article.featuredImageCredit ? ' · ' : null}{article.featuredImageCredit?<span>{article.featuredImageCredit}</span>:null}</figcaption>:null}</figure>
  );
}
