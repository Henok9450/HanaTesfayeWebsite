import type { Metadata } from "next";
import { ContentType } from "@prisma/client";
import { isValidLocale, defaultLocale, Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/metadata";
import { getPublicContentList, getEffectiveDictionary } from "@/lib/public-cms";
import { PageHero } from "@/components/PageHero";
import { CmsListView } from "@/components/CmsContentView";
import { PageTransition } from "@/components/MotionPrimitives";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const title =
    locale === "am" ? "ዕይታዎች | ሀና ተስፋዬ ደበሌ" : "Perspectives | Hana Tesfaye";
  const description =
    locale === "am"
      ? "በኢትዮጵያ የሕግ ጉዳዮች ላይ የተዘጋጁ ትንተናዎች እና ዕይታዎች።"
      : "Analytical legal perspectives on corporate, commercial, and regulatory developments in Ethiopia.";

  return buildPageMetadata({
    locale,
    path: "/perspectives",
    title,
    description,
  });
}

export default async function PerspectivesPublicPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const [items, dict] = await Promise.all([
    getPublicContentList({ locale, type: ContentType.PERSPECTIVE }),
    getEffectiveDictionary(locale),
  ]);

  return (
    <PageTransition>
      <PageHero
        eyebrow={locale === "am" ? "ዕይታዎች" : "Perspectives"}
        title={
          locale === "am"
            ? "የሕግ ዕይታዎች እና ትንተናዎች"
            : "Legal Perspectives & Commentary"
        }
        subtitle={
          locale === "am"
            ? "በኢትዮጵያ የንግድ እና የኩባንያዎች ሕግ ላይ አጠቃላይ መረጃ ሰጪ ዕይታዎች።"
            : "Informational commentary on legal frameworks, governance, and commercial practice in Ethiopia."
        }
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24 space-y-10">
          <p className="border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
            {dict.insightsPage.disclaimer}
          </p>

          <CmsListView
            locale={locale}
            items={items}
            basePath="/perspectives"
            readLabel={dict.common.readArticle}
            emptyLabel={dict.insightsPage.emptyState}
          />
        </div>
      </section>
    </PageTransition>
  );
}
