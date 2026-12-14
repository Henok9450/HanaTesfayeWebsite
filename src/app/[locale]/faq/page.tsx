import type { Metadata } from "next";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { getEffectiveDictionary } from "@/lib/public-cms";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { FaqAccordion } from "@/components/FaqAccordion";
import { EditorialLink } from "@/components/EditorialButton";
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
    path: "/faq",
    title: `${dict.faqPage.eyebrow} | ${dict.common.brandName}`,
    description: dict.faqPage.subtitle,
  });
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = await getEffectiveDictionary(locale);

  return (
    <PageTransition>
      <PageHero
        eyebrow={dict.faqPage.eyebrow}
        title={dict.faqPage.title}
        subtitle={dict.faqPage.subtitle}
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24 space-y-16">
          <FaqAccordion
            items={dict.faqPage.items}
            allCategoriesLabel={dict.faqPage.allCategories}
            enableFilter={true}
          />

          <div className="border border-forest/20 bg-ivory-soft p-8 sm:p-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-forest">
                {dict.faqPage.stillHaveQuestionsTitle}
              </h2>
              <p className="text-sm sm:text-base text-charcoal/80">
                {dict.faqPage.stillHaveQuestionsBody}
              </p>
            </div>
            <EditorialLink href={localizePath(locale, "/contact")} variant="primary">
              {dict.common.requestConsultation}
            </EditorialLink>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
