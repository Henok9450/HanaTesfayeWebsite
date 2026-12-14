import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
  const [dict, item] = await Promise.all([
    getEffectiveDictionary(locale),
    getPublicContentBySlug({ locale, slug, forMetadata: true }),
  ]);

  if (!item) {
    return buildPageMetadata({
      locale,
      path: "/insights",
      title: dict.insightsPage.title,
      description: dict.insightsPage.subtitle,
    });
  }

  return buildPageMetadata({
    locale,
    path: `/insights/${item.slug}`,
    title: `${item.seoTitle || item.title} | ${dict.common.brandName}`,
    description: item.seoDescription || item.excerpt,
  });
}

export default async function InsightDetailPage({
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
    getPublicContentBySlug({ locale, slug, allowPreview: preview === "1" }),
    getEffectiveDictionary(locale),
  ]);

  if (!item) {
    notFound();
  }

  return (
    <PageTransition>
      <CmsDetailView
        locale={locale}
        item={item}
        backHref="/insights"
        backLabel={dict.common.backToInsights}
        disclaimer={dict.insightsPage.disclaimer}
        consultationLabel={dict.common.requestConsultation}
      />
    </PageTransition>
  );
}
