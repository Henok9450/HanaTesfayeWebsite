import type { Metadata } from "next";
import Link from "next/link";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/metadata";
import { getPublicContentList, getEffectiveDictionary } from "@/lib/public-cms";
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
  const dict = await getEffectiveDictionary(locale);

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
  const [dict, cmsItems] = await Promise.all([
    getEffectiveDictionary(locale),
    getPublicContentList({ locale }),
  ]);

  const mappedArticles = cmsItems.map((item) => ({
    slug: item.slug,
    category: item.categoryName || item.type.replace(/_/g, " "),
    publishedAt: item.publishedAt,
    readTime: `${item.readTimeMinutes} min`,
    title: item.title,
    excerpt: item.excerpt,
    coverImage: item.coverImage,
    coverAlt: item.coverAlt,
    authorNote: item.authorName,
    sections: [],
  }));

  return (
    <PageTransition>
      <PageHero
        eyebrow={dict.insightsPage.eyebrow}
        title={dict.insightsPage.title}
        subtitle={dict.insightsPage.subtitle}
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24 space-y-10">
          <div className="flex flex-wrap items-center gap-3 border-b editorial-border pb-6">
            <Link
              href={localizePath(locale, "/perspectives")}
              className="border border-forest/25 px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory transition-colors"
            >
              {locale === "am" ? "ዕይታዎች (Perspectives)" : "Perspectives"}
            </Link>
            <Link
              href={localizePath(locale, "/practical-notes")}
              className="border border-forest/25 px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory transition-colors"
            >
              {locale === "am" ? "ጠቃሚ ማስታወሻዎች (Practical Notes)" : "Practical Notes"}
            </Link>
            <Link
              href={localizePath(locale, "/articles")}
              className="border border-forest/25 px-4 py-2 text-xs font-medium uppercase tracking-wider text-forest hover:bg-forest hover:text-ivory transition-colors"
            >
              {locale === "am" ? "ጽሑፎች (Articles)" : "Articles"}
            </Link>
          </div>

          <p className="border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
            {dict.insightsPage.disclaimer}
          </p>

          <InsightsFilter
            locale={locale}
            articles={mappedArticles}
            allCategoriesLabel={dict.insightsPage.allCategories}
            emptyStateLabel={dict.insightsPage.emptyState}
            readArticleLabel={dict.common.readArticle}
          />
        </div>
      </section>
    </PageTransition>
  );
}
