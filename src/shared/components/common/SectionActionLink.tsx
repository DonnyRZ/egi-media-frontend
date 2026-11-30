import type { ReactNode } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/shared/lib/cn";

interface SectionActionLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
}

export function SectionActionLink({ href, children, className }: SectionActionLinkProps) {
  return <Link href={href} className={cn("egi-section-action", className)}>
    {children}
  </Link>;
}
