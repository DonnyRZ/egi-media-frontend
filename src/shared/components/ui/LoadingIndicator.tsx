import { cn } from "@/shared/lib/cn";

interface SpinnerProps { className?: string; }
interface LoadingProps {
  label?: string;
  layout?: "inline" | "block" | "list" | "page";
  compact?: boolean;
}

export function ActivitySpinner({ className }: SpinnerProps) {
  return <span aria-hidden="true" data-loading-animation="spinner" className={cn("egi-activity-spinner", className)} />;
}

function PlaceholderRows({ page }: { page: boolean }) {
  return <div className={cn("egi-loading-rows", page && "egi-loading-rows--page")} aria-hidden="true">
    {Array.from({ length: page ? 4 : 3 }, (_, index) => <div className="egi-loading-row" key={index}>
      <span className="egi-loading-thumb egi-loading-shimmer" />
      <span className="egi-loading-lines"><span className="egi-loading-shimmer" /><span className="egi-loading-shimmer" /><span className="egi-loading-shimmer" /></span>
    </div>)}
  </div>;
}

/** Unknown work uses an activity indicator, never an invented percentage. */
export function LoadingIndicator({ label = "Memuat", layout = "block", compact = false }: LoadingProps) {
  return <div role="status" aria-live="polite" aria-busy="true" className={cn("egi-loading", `egi-loading--${layout}`, compact && "egi-loading--compact")}>
    <div className="egi-loading-heading"><ActivitySpinner /><span>{label.replace(/(?:…|\.{3})$/, "")}</span></div>
    {layout === "list" || layout === "page" ? <PlaceholderRows page={layout === "page"} /> : null}
    {layout === "block" ? <span className="egi-loading-track" aria-hidden="true"><span /></span> : null}
  </div>;
}
