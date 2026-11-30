import type { ReactNode } from "react";

import { cn } from "@/shared/lib/cn";

interface VideoCardFrameProps {
  media: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  format?: "horizontal" | "short" | "program";
  as?: "article" | "div";
}

/** Shared video card surface; playback and navigation remain with each caller. */
export function VideoCardFrame({ media, children, className, bodyClassName, format = "horizontal", as: Root = "article" }: VideoCardFrameProps) {
  return <Root className={cn("egi-video-card", className)} data-video-card data-format={format}>
    <div className="egi-video-card-media">{media}</div>
    <div className={cn("egi-video-card-copy", bodyClassName)}>{children}</div>
  </Root>;
}
