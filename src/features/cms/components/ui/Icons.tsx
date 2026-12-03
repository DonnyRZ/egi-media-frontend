import { RasterIcon } from "./RasterIcon";
import type { ComponentProps } from "react";

type IconProps = Pick<ComponentProps<typeof RasterIcon>, "className" | "style">;

function rasterGlyph(
  index: number,
  action: boolean,
  sheet?: "auxiliary" | "editor",
) {
  return function Glyph({ className, style }: IconProps) {
    return (
      <RasterIcon
        index={index}
        action={action}
        sheet={sheet}
        className={className}
        style={style}
      />
    );
  };
}

export const Icons = {
  newsFeed: rasterGlyph(6, false),
  bold: rasterGlyph(0, false, "editor"),
  italic: rasterGlyph(1, false, "editor"),
  paragraph: rasterGlyph(2, false, "editor"),
  heading2: rasterGlyph(3, false, "editor"),
  heading3: rasterGlyph(4, false, "editor"),
  bulletList: rasterGlyph(5, false, "editor"),
  orderedList: rasterGlyph(6, false, "editor"),
  quote: rasterGlyph(7, false, "editor"),
  divider: rasterGlyph(8, false, "editor"),
  link: rasterGlyph(9, false, "editor"),
  alignLeft: rasterGlyph(10, false, "editor"),
  alignCenter: rasterGlyph(11, false, "editor"),
  alignRight: rasterGlyph(12, false, "editor"),
  underline: rasterGlyph(13, false, "editor"),
  strike: rasterGlyph(14, false, "editor"),
  code: rasterGlyph(15, false, "editor"),
  close: rasterGlyph(0, false, "auxiliary"),
  more: rasterGlyph(1, false, "auxiliary"),
  chevronLeft: rasterGlyph(2, false, "auxiliary"),
  chevronRight: rasterGlyph(3, false, "auxiliary"),
  refresh: rasterGlyph(4, false, "auxiliary"),
  upload: rasterGlyph(5, false, "auxiliary"),
  image: rasterGlyph(6, false, "auxiliary"),
  globe: rasterGlyph(7, false, "auxiliary"),
  checkCircle: rasterGlyph(8, false, "auxiliary"),
  errorCircle: rasterGlyph(9, false, "auxiliary"),
  info: rasterGlyph(10, false, "auxiliary"),
  warning: rasterGlyph(11, false, "auxiliary"),
  download: rasterGlyph(12, false, "auxiliary"),
  calendar: rasterGlyph(13, false, "auxiliary"),
  lock: rasterGlyph(14, false, "auxiliary"),
  key: rasterGlyph(15, false, "auxiliary"),
  grip: rasterGlyph(14, false),
  user: rasterGlyph(15, false),
  dashboard: rasterGlyph(0, false),
  articles: rasterGlyph(1, false),
  columns: rasterGlyph(4, false),
  category: rasterGlyph(5, false),
  topic: rasterGlyph(7, false),
  tag: rasterGlyph(14, true),
  series: rasterGlyph(15, true),
  media: rasterGlyph(3, false),
  video: rasterGlyph(2, false),
  users: rasterGlyph(8, false),
  settings: rasterGlyph(10, false),
  sun: rasterGlyph(12, true),
  moon: rasterGlyph(13, true),
  logout: rasterGlyph(6, true),
  chevronDown: rasterGlyph(4, true),
  plus: rasterGlyph(0, true),
  search: rasterGlyph(1, true),
  menu: rasterGlyph(5, true),
  edit: rasterGlyph(2, true),
  trash: rasterGlyph(3, true),
  external: rasterGlyph(7, true),
  activity: rasterGlyph(9, false),
  history: rasterGlyph(9, false),
  send: rasterGlyph(13, false),
  clock: rasterGlyph(8, true),
  check: rasterGlyph(9, true),
  bell: rasterGlyph(10, true),
  archive: rasterGlyph(11, true),
  undo: rasterGlyph(11, false),
  eye: rasterGlyph(12, false),
};

export type IconName = keyof typeof Icons;
