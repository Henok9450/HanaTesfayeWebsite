import type { Metadata } from "next";
import { Locale, localizePath } from "./i18n";
import { siteConfig } from "@/config/site";

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  keywords?: string[];
}): Metadata {
  const canonicalPath = localizePath(locale, path);
  const enPath = localizePath("en", path);
  const amPath = localizePath("am", path);

  return {
    title: { absolute: title },
    description,
    keywords,
    metadataBase: new URL(siteConfig.siteUrl),
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: enPath,
        am: amPath,
      },
    },
    openGraph: {
      title,
      description,
      url: `${siteConfig.siteUrl}${canonicalPath}`,
      siteName: siteConfig.brandName,
      locale: locale === "am" ? "am_ET" : "en_US",
      type: "website",
      images: [
        {
          url: "/images/office-placeholder.jpg",
          width: 1200,
          height: 675,
          alt: `${siteConfig.brandName} — ${title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/images/office-placeholder.jpg"],
    },
  };
}
