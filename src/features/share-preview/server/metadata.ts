import type { Metadata } from "next";
import type { ContentLocale } from "@/shared/types/article.types";
import { env } from "@/shared/config/env";
import { SITE_NAME } from "@/shared/constants/site.constants";
import { readPagePreview } from "@/features/share-preview/server/store";

interface PageShareInput {
  locale: ContentLocale;
  kind: "home" | "category" | "topic";
  key: string;
  slug?: string;
  title: string;
  description: string;
}

export async function pageShareMetadata(input: PageShareInput): Promise<Metadata> {
  const { locale, kind, key, title, description, slug } = input;
  const segment = kind === "category" ? "categories" : "topics";
  const pathname = kind === "home" ? "/" + locale : "/" + locale + "/" + segment + "/" + encodeURIComponent(slug || key);
  const url = new URL(pathname, env.siteUrl).href;
  const preview = await readPagePreview(locale, kind, key);
  const imagePath = preview && "/share-previews/" + locale + "/" + kind + "/" + key + "/" + preview.hash + ".jpg";
  const images = imagePath && preview ? [{ url: new URL(imagePath, env.siteUrl).href, width: preview.width, height: preview.height, alt: title }] : [];
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: SITE_NAME,
      locale: { id: "id_ID", en: "en_US", uz: "uz_UZ" }[locale], images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
