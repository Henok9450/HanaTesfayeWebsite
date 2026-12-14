import type { Metadata } from "next";
import { isValidLocale, defaultLocale, Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { InsightsFilter } from "@/components/InsightsFilter";
import { PageTransition } from "@/components/MotionPrimitives";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);

  return buildPageMetadata({
    locale,
    path: "/insights",
    title: `${dict.insightsPage.eyebrow} | ${dict.common.brandName}`,
    description: dict.insightsPage.subtitle,
  });
}

export default async function InsightsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);

  return (
    <PageTransition>
      <PageHero
        eyebrow={dict.insightsPage.eyebrow}
        title={dict.insightsPage.title}
        subtitle={dict.insightsPage.subtitle}
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24 space-y-10">
          <p className="border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
            {dict.insightsPage.disclaimer}
          </p>

          <InsightsFilter
            locale={locale}
            articles={dict.insightsPage.articles}
            allCategoriesLabel={dict.insightsPage.allCategories}
            emptyStateLabel={dict.insightsPage.emptyState}
            readArticleLabel={dict.common.readArticle}
          />
        </div>
      </section>
    </PageTransition>
  );
}
