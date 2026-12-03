/** Restore the editor viewport while the public page loads its lower sections. */
export function restoreFrameScroll(frame: HTMLIFrameElement | null, top: number) {
  const window = frame?.contentWindow, document = frame?.contentDocument;
  if (!window || !document || top <= 0) return () => {};
  const events = ["wheel", "pointerdown", "touchstart", "keydown"];
  const stop = () => {
    observer.disconnect(); clearTimeout(timer);
    events.forEach(event => document.removeEventListener(event, stop, true));
  };
  const restore = () => { window.scrollTo(0, top); };
  const observer = new ResizeObserver(restore);
  const timer = setTimeout(stop, 10_000);
  events.forEach(event => document.addEventListener(event, stop, true));
  observer.observe(document.body); restore();
  return stop;
}
