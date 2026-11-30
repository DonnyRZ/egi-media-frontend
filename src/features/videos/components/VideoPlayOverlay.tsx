interface VideoPlayOverlayProps {
  duration?: string | null;
  small?: boolean;
}

/** Non-interactive decoration inside an existing button or link. */
export function VideoPlayOverlay({ duration, small = false }: VideoPlayOverlayProps) {
  return <>
    <span className="egi-video-play-overlay" aria-hidden="true">
      <span data-video-play-icon className="egi-video-play-icon" data-size={small ? "small" : "regular"}>
        <svg fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
      </span>
    </span>
    {duration && <span className="egi-video-duration">{duration}</span>}
  </>;
}
