import type { Metadata } from "next";
import { resolvePageShareInput } from "@/features/share-preview/server/resolve";
import { pageShareMetadata } from "@/features/share-preview/server/metadata";
import { toContentLocale } from "@/shared/utils/locale";
import { setRequestLocale } from "next-intl/server";

import { EditorialHomepage } from "@/features/homepage/components/EditorialHomepage";
import { PageFrame } from "@/shared/components/layout/PageFrame";


interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const input = await resolvePageShareInput({ locale: toContentLocale(locale), kind: "home", slug: "index" });
  return input ? pageShareMetadata(input) : {};
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <PageFrame className="homepage-frame homepage-redesign">
      <EditorialHomepage />
    </PageFrame>
  );
}
