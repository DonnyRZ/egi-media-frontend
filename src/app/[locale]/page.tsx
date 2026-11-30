import { setRequestLocale } from "next-intl/server";

import { EditorialHomepage } from "@/features/homepage/components/EditorialHomepage";
import { PageFrame } from "@/shared/components/layout/PageFrame";


interface HomePageProps {
  params: Promise<{ locale: string }>;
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
