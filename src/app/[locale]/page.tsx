import type { Metadata } from "next";
import { pageShareMetadata } from "@/features/share-preview/server/metadata";
import { toContentLocale } from "@/shared/utils/locale";
import { SITE_NAME } from "@/shared/constants/site.constants";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { EditorialHomepage } from "@/features/homepage/components/EditorialHomepage";
import { PageFrame } from "@/shared/components/layout/PageFrame";


interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return pageShareMetadata({ locale: toContentLocale(locale), kind: "home", key: "index", title: SITE_NAME, description: t("siteDescription") });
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
