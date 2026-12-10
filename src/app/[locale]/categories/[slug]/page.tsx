import type { Metadata } from "next";
import { resolvePageShareInput } from "@/features/share-preview/server/resolve";
import { pageShareMetadata } from "@/features/share-preview/server/metadata";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { CategoryDetailView } from "@/features/categories/components/CategoryDetailView";
import { FrameModule } from "@/shared/components/layout/FrameModule";
import { PageFrame } from "@/shared/components/layout/PageFrame";
import { Skeleton } from "@/shared/components/ui/Skeleton";
import { toContentLocale } from "@/shared/utils/locale";

interface CategoryDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: CategoryDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const input = await resolvePageShareInput({ locale: toContentLocale(locale), kind: "category", slug });
  if (input) return pageShareMetadata(input);
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("categoriesTitle"), description: t("categoriesDescription") };
}

function DetailFallback() {
  return (
    <PageFrame>
      <FrameModule>
        <div className="editorial-gutter space-y-3 bg-white px-4 py-5 md:p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </FrameModule>
      <FrameModule>
        <div className="grid gap-px bg-neutral-200 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="editorial-gutter space-y-3 bg-white px-4 py-5 md:p-5">
              <Skeleton className="aspect-[16/9] w-full" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-3/4" />
            </div>
          ))}
        </div>
      </FrameModule>
    </PageFrame>
  );
}

export default async function CategoryDetailPage({
  params,
}: CategoryDetailPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  return (
    <Suspense fallback={<DetailFallback />}>
      <CategoryDetailView slug={slug} />
    </Suspense>
  );
}
