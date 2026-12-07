import type { CSSProperties } from "react";
import { getImageProps } from "next/image";

import { cn } from "@/shared/lib/cn";
import type { SharePlatform } from "@/shared/types/article.types";

export type ArticleActionIconName = SharePlatform | "bookmark";

const ICON_ASSETS: Record<ArticleActionIconName, { file: string; scale: string }> = {
  bookmark: { file: "bookmark", scale: "139%" },
  copy_link: { file: "copy-link", scale: "133%" },
  whatsapp: { file: "whatsapp", scale: "141%" },
  facebook: { file: "facebook", scale: "136%" },
  twitter: { file: "x", scale: "131%" },
  telegram: { file: "telegram", scale: "131%" },
};

interface ArticleActionIconProps {
  name: ArticleActionIconName;
  className?: string;
  outline?: boolean;
}

export function ArticleActionIcon({ name, className }: ArticleActionIconProps) {
  const asset = ICON_ASSETS[name];
  const { props } = getImageProps({
    src: `/images/article-actions/v2/${asset.file}.png`,
    alt: "", width: 28, height: 28,
  });
  // ImageGen supplies the alpha silhouette; CSS keeps every action one ink color.
  const maskImage = `url("${props.src}")`;
  const style: CSSProperties = {
    backgroundColor: "currentColor",
    maskImage, WebkitMaskImage: maskImage,
    maskSize: asset.scale, WebkitMaskSize: asset.scale,
    maskPosition: "center", WebkitMaskPosition: "center",
    maskRepeat: "no-repeat", WebkitMaskRepeat: "no-repeat",
  };

  return (
    <span
      aria-hidden="true"
      data-article-action={name}
      className={cn("editorial-action-icon block h-5 w-5 shrink-0", className)}
      style={style}
    />
  );
}
