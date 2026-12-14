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
    locale === "am"
      ? "ጠቃሚ ማስታወሻዎች | ሀና ተስፋዬ ደበሌ"
      : "Practical Notes | Hana Tesfaye";
  const description =
    locale === "am"
      ? "በሕግ ርዕሶች የተደራጁ ተግባራዊ የሕግ ማስታወሻዎች።"
      : "Practical legal notes organized by topic, documentation standards, and applicable Ethiopian legislation.";

  return buildPageMetadata({
    locale,
    path: "/practical-notes",
    title,
    description,
  });
}

export default async function PracticalNotesPublicPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const [items, dict] = await Promise.all([
    getPublicContentList({ locale, type: ContentType.PRACTICAL_NOTE }),
    getEffectiveDictionary(locale),
  ]);

  return (
    <PageTransition>
      <PageHero
        eyebrow={locale === "am" ? "ጠቃሚ ማስታወሻዎች" : "Practical Notes"}
        title={
          locale === "am"
            ? "ተግባራዊ የሕግ ማስታወሻዎች"
            : "Practical Notes & Legal Checklists"
        }
        subtitle={
          locale === "am"
            ? "ውሎችን፣ ዝግጅቶችን እና መሰረታዊ የሕግ ሂደቶችን ለመረዳት የሚረዱ ተግባራዊ ማስታወሻዎች።"
            : "Structured guidance organized by legal topic for businesses and individuals."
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
            basePath="/practical-notes"
            readLabel={dict.common.readArticle}
            emptyLabel={dict.insightsPage.emptyState}
          />
        </div>
      </section>
    </PageTransition>
  );
}
