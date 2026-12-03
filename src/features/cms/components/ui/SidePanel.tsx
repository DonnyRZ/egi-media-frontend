"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icons } from "@/features/cms/components/ui/Icons";
interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}
export function SidePanel({ open, title, onClose, children, footer }: Props) {
  const heading = useId(),
    panel = useRef<HTMLElement>(null),
    close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") close.current();
    };
    document.addEventListener("keydown", key);
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      trigger?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <section
      ref={panel}
      tabIndex={-1}
      className="cms-side-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby={heading}
    >
      <header>
        <h2 id={heading}>{title}</h2>
        <button type="button" aria-label="Tutup panel" onClick={onClose}>
          <Icons.close />
        </button>
      </header>
      <div className="cms-side-panel-body">{children}</div>
      {footer && <footer>{footer}</footer>}
    </section>
  );
}
