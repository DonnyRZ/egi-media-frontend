import type { CSSProperties } from "react";
import { cn } from "@/shared/lib/cn";
import { ICON_METRICS } from "./icon-metrics";

export function RasterIcon({
  index,
  action = false,
  sheet,
  size,
  className = "",
  style,
}: {
  index: number;
  action?: boolean;
  sheet?: keyof typeof ICON_METRICS;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const asset = sheet ?? (action ? "actions" : "navigation");
  const file = asset === "navigation" ? "controls" : asset;
  const [scale, x, y] = ICON_METRICS[asset][index];
  return (
    <span
      aria-hidden="true"
      className={cn("h-6 w-6", className)}
      style={{
        display: "inline-block",
        width: size,
        height: size,
        flexShrink: 0,
        backgroundColor: "currentColor",
        maskImage: `url('/images/cms/${file}.png?v=proper-3')`,
        maskSize: `${scale}% ${scale}%`,
        maskPosition: `${x}% ${y}%`,
        maskRepeat: "no-repeat",
        maskMode: "alpha",
        ...style,
      }}
    />
  );
}
