import type { Metadata } from "next";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { getEffectiveDictionary } from "@/lib/public-cms";
import { buildPageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/PageHero";
import { EditorialLink } from "@/components/EditorialButton";
import { PageTransition, Reveal } from "@/components/MotionPrimitives";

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
    path: "/practice-areas",
    title: `${dict.practicePage.eyebrow} | ${dict.common.brandName}`,
    description: dict.practicePage.subtitle,
  });
}

export default async function PracticeAreasPage({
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
        eyebrow={dict.practicePage.eyebrow}
        title={dict.practicePage.title}
        subtitle={dict.practicePage.subtitle}
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <p className="mb-12 border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
            {dict.practicePage.scopeDisclaimer}
          </p>

          <div className="space-y-10">
            {dict.practicePage.items.map((area, idx) => (
              <Reveal key={area.id} delay={idx * 0.05}>
                <article
                  id={area.id}
                  className="scroll-mt-28 border editorial-border bg-ivory-soft p-8 sm:p-10 lg:p-12"
                >
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-5 space-y-4">
                      <span className="font-serif text-3xl text-gold">{area.number}</span>
                      <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl">
                        {area.title}
                      </h2>
                      <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold">
                        {area.subtitle}
                      </p>
                      <p className="pt-2 text-xs leading-relaxed text-muted">
                        {area.scopeNote}
                      </p>
                    </div>

                    <div className="lg:col-span-7 space-y-6">
                      <p className="text-base sm:text-lg leading-relaxed text-charcoal/85">
                        {area.description}
                      </p>

                      <div className="border-t editorial-border pt-6">
                        <h3 className="text-xs font-medium uppercase tracking-[0.16em] text-forest">
                          {dict.practicePage.keyMattersHeading}
                        </h3>
                        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {area.keyMatters.map((matter) => (
                            <li
                              key={matter}
                              className="flex items-start gap-2.5 text-sm text-charcoal/80"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-gold" aria-hidden="true" />
                              <span>{matter}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-2">
                        <EditorialLink href={localizePath(locale, "/contact")} variant="secondary">
                          {dict.common.requestConsultation}
                        </EditorialLink>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
