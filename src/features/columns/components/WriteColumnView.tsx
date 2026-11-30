"use client";

import { useTranslations } from "next-intl";

import { ColumnForm } from "@/features/columns/components/ColumnForm";
import { ColumnsSignInPrompt } from "@/features/columns/components/ColumnsSignInPrompt";
import { useAuthStore } from "@/features/auth/stores/auth.store";
import { Link } from "@/i18n/navigation";
import { Container } from "@/shared/components/layout/Container";
import { Section } from "@/shared/components/layout/Section";
import {usePublication} from '@/features/media/hooks/useMedia';
import {publicationColumnsPath} from '../utils/column-paths';
import { Skeleton } from "@/shared/components/ui/Skeleton";

export function WriteColumnView() {
  const t = useTranslations("columnsPage");
  const media=usePublication();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isHydrated) {
    return (
      <Section>
        <Container>
          <Skeleton className="h-64 w-full" />
        </Container>
      </Section>
    );
  }

  if (!isAuthenticated) {
    return (
      <Section>
        <Container>
          <ColumnsSignInPrompt />
        </Container>
      </Section>
    );
  }

  return (
    <Section>
      <Container className="max-w-4xl">
        <Link
          className="text-sm font-semibold text-primary-700 hover:text-accent"
          href={media?`${publicationColumnsPath(media.slug)}/saya`:"/kolom/saya"}
        >
          ← {t("backToMyColumns")}
        </Link>
        <h1 className="editorial-page-title mt-3 font-sans text-3xl font-bold text-ink">
          {t("writeHeadline")}
        </h1>
        <div className="mt-8">
          <ColumnForm mode="create" />
        </div>
      </Container>
    </Section>
  );
}
