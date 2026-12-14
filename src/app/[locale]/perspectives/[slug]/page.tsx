import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentType } from "@prisma/client";
import { isValidLocale, defaultLocale, Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/metadata";
import { getPublicContentBySlug, getEffectiveDictionary } from "@/lib/public-cms";
import { CmsDetailView } from "@/components/CmsContentView";
import { PageTransition } from "@/components/MotionPrimitives";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const item = await getPublicContentBySlug({
    locale,
    slug,
    type: ContentType.PERSPECTIVE,
    forMetadata: true,
  });

  if (!item) {
    return buildPageMetadata({
      locale,
      path: "/perspectives",
      title: "Perspectives | Hana Tesfaye",
      description: "Legal Perspectives",
    });
  }

  return buildPageMetadata({
    locale,
    path: `/perspectives/${item.slug}`,
    title: `${item.seoTitle || item.title} | Hana Tesfaye`,
    description: item.seoDescription || item.excerpt,
  });
}

export default async function PerspectiveDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { locale: raw, slug } = await params;
  const { preview } = await searchParams;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;

  const [item, dict] = await Promise.all([
    getPublicContentBySlug({
      locale,
      slug,
      type: ContentType.PERSPECTIVE,
      allowPreview: preview === "1",
    }),
    getEffectiveDictionary(locale),
  ]);

  if (!item) notFound();

  return (
    <PageTransition>
      <CmsDetailView
        locale={locale}
        item={item}
        backHref="/perspectives"
        backLabel={locale === "am" ? "ወደ ዕይታዎች ይመለሱ" : "Back to Perspectives"}
        disclaimer={dict.insightsPage.disclaimer}
        consultationLabel={dict.common.requestConsultation}
      />
    </PageTransition>
  );
}
