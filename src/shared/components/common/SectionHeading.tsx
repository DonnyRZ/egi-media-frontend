import { useTranslations } from "next-intl";

import { SectionActionLink } from "@/shared/components/common/SectionActionLink";
import { cn } from "@/shared/lib/cn";

interface SectionHeadingProps {
  title: string;
  id: string;
  className?: string;
  actionHref?: string;
  actionLabel?: string;
}

export function SectionHeading({
  title,
  id,
  className,
  actionHref,
  actionLabel,
}: SectionHeadingProps) {
  const t = useTranslations("common");

  return (
    <div className={cn("mb-4 lg:mb-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          id={id}
          className="editorial-section-title text-lg font-bold uppercase tracking-wide text-ink sm:text-xl"
        >
          {title}
        </h2>
        {actionHref ? (
          <SectionActionLink href={actionHref}>{actionLabel ?? t("viewAll")}</SectionActionLink>
        ) : null}
      </div>
    </div>
  );
}
