import type { Metadata } from "next";
import type { ContentLocale } from "@/shared/types/article.types";
import type { LandingPageKind } from "@/shared/types/share-preview.types";
import { env } from "@/shared/config/env";
import { SITE_NAME } from "@/shared/constants/site.constants";
import { readPagePreview } from "@/features/share-preview/server/store";

export interface PageShareInput {
  locale: ContentLocale;
  kind: LandingPageKind;
  key: string;
  slug?: string;
  title: string;
  description: string;
}

export async function getPageShareData(input: PageShareInput) {
  const { locale, kind, key, title, description, slug } = input;
  const segment = kind === "category" ? "categories" : "topics";
  const pathname = kind === "home" ? "/" + locale : "/" + locale + "/" + segment + "/" + encodeURIComponent(slug || key);
  const url = new URL(pathname, env.siteUrl).href;
  const preview = await readPagePreview(locale, kind, key);
  const imagePath = preview && "/share-previews/" + locale + "/" + kind + "/" + key + "/" + preview.hash + ".jpg";
  const image = imagePath && preview ? { url: new URL(imagePath, env.siteUrl).href, width: preview.width, height: preview.height, alt: title } : null;
  return { locale, title, description, url, image, graphLocale: { id: "id_ID", en: "en_US", uz: "uz_UZ" }[locale] };
}

export type PageShareData = Awaited<ReturnType<typeof getPageShareData>>;

export async function pageShareMetadata(input: PageShareInput): Promise<Metadata> {
  const { title, description, url, image, graphLocale } = await getPageShareData(input);
  const images = image ? [image] : [];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: SITE_NAME,
      locale: graphLocale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
