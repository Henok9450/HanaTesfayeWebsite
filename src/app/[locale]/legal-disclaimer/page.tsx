import type { Metadata } from "next";
import { isValidLocale, defaultLocale, Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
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
    path: "/legal-disclaimer",
    title: `${dict.disclaimerPage.eyebrow} | ${dict.common.brandName}`,
    description: dict.disclaimerPage.intro,
  });
}

export default async function LegalDisclaimerPage({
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
        eyebrow={dict.disclaimerPage.eyebrow}
        title={dict.disclaimerPage.title}
        subtitle={dict.disclaimerPage.lastUpdated}
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24 space-y-10">
          <p className="text-base sm:text-lg leading-relaxed text-charcoal/85 border-b editorial-border pb-8">
            {dict.disclaimerPage.intro}
          </p>

          <div className="space-y-8">
            {dict.disclaimerPage.sections.map((section) => (
              <div key={section.heading} className="space-y-3">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-forest">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm sm:text-base leading-relaxed text-charcoal/80">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
