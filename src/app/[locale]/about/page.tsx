import type { Metadata } from "next";
import Image from "next/image";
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
    path: "/about",
    title: `${dict.about.eyebrow} | ${dict.common.brandName}`,
    description: dict.about.subtitle,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = await getEffectiveDictionary(locale);

  const credentialRows = [
    { label: dict.about.educationLabel, value: dict.about.educationValue },
    { label: dict.about.admissionsLabel, value: dict.about.admissionsValue },
    { label: dict.about.experienceLabel, value: dict.about.experienceValue },
    { label: dict.about.languagesLabel, value: dict.about.languagesValue },
  ];

  return (
    <PageTransition>
      <PageHero
        eyebrow={dict.about.eyebrow}
        title={dict.about.title}
        subtitle={dict.about.subtitle}
      />

      {/* Portrait & Biography */}
      <section className="border-b editorial-border bg-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-24">
          <Reveal className="lg:col-span-5">
            <figure className="border editorial-border bg-ivory-soft p-3 sm:p-4">
              <div className="relative aspect-3/4 w-full overflow-hidden">
                <Image
                  src="/images/hana-portrait.jpg"
                  alt={dict.common.portraitPlaceholderCaption}
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 px-1 text-xs leading-relaxed text-muted">
                {dict.common.portraitPlaceholderCaption}
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-7 space-y-6">
            <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl">
              {dict.about.introTitle}
            </h2>
            <div className="space-y-5 text-base sm:text-lg leading-relaxed text-charcoal/85">
              {dict.about.introParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    paragraph.startsWith("[")
                      ? "border-l-2 border-gold bg-ivory-soft p-4 text-sm text-charcoal/80"
                      : ""
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-10 border-t editorial-border pt-10 space-y-6">
              <div>
                <h3 className="font-serif text-2xl font-medium text-forest">
                  {dict.about.credentialsTitle}
                </h3>
                <p className="mt-2 text-xs text-muted">{dict.about.credentialsNote}</p>
              </div>

              <dl className="divide-y divide-charcoal/12 border-y editorial-border">
                {credentialRows.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-3 sm:gap-6"
                  >
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-gold">
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-2 text-sm leading-relaxed text-charcoal/85">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="border-b editorial-border bg-ivory-soft">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          <Reveal>
            <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl">
              {dict.about.valuesTitle}
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dict.about.values.map((val, idx) => (
              <Reveal
                key={val.title}
                delay={idx * 0.05}
                className="border editorial-border bg-ivory p-7"
              >
                <span className="font-serif text-lg text-gold">0{idx + 1}</span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-forest">
                  {val.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                  {val.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Consultation CTA */}
      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-6 border border-forest/20 bg-forest p-10 text-ivory sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-serif text-3xl font-medium text-ivory">
                {dict.about.ctaTitle}
              </h2>
              <p className="text-sm sm:text-base text-ivory/80">{dict.about.ctaBody}</p>
            </div>
            <EditorialLink href={localizePath(locale, "/contact")} variant="ivory">
              {dict.common.requestConsultation}
            </EditorialLink>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
