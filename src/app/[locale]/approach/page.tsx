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
    path: "/approach",
    title: `${dict.approachPage.eyebrow} | ${dict.common.brandName}`,
    description: dict.approachPage.subtitle,
  });
}

export default async function ApproachPage({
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
        eyebrow={dict.approachPage.eyebrow}
        title={dict.approachPage.title}
        subtitle={dict.approachPage.subtitle}
      />

      {/* Intro */}
      <section className="border-b editorial-border bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl">
                {dict.approachPage.introTitle}
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-base sm:text-lg leading-relaxed text-charcoal/85">
                {dict.approachPage.introBody}
              </p>
            </div>
          </div>

          {/* Steps */}
          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {dict.approachPage.steps.map((step, idx) => (
              <Reveal
                key={step.number}
                delay={idx * 0.08}
                className="flex flex-col justify-between border editorial-border bg-ivory-soft p-8 sm:p-9"
              >
                <div>
                  <span className="font-serif text-4xl text-gold">{step.number}</span>
                  <h3 className="mt-5 font-serif text-2xl font-medium text-forest">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs font-medium uppercase tracking-[0.16em] text-gold">
                    {step.subtitle}
                  </p>
                  <p className="mt-4 text-sm sm:text-base leading-relaxed text-charcoal/80">
                    {step.description}
                  </p>
                </div>

                <ul className="mt-6 space-y-2.5 border-t editorial-border pt-5 text-xs sm:text-sm text-charcoal/80">
                  {step.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="text-gold" aria-hidden="true">
                        —
                      </span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="bg-forest text-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <h2 className="font-serif text-3xl font-medium text-ivory sm:text-4xl">
            {dict.approachPage.principlesTitle}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {dict.approachPage.principles.map((p) => (
              <div key={p.title} className="border editorial-border-light bg-forest-deep p-8">
                <h3 className="font-serif text-2xl font-medium text-gold-light">
                  {p.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/80">{p.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <EditorialLink href={localizePath(locale, "/contact")} variant="ivory">
              {dict.common.requestConsultation}
            </EditorialLink>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
