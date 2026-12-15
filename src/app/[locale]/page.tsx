import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { getEffectiveDictionary, getPublicContentList } from "@/lib/public-cms";
import { buildPageMetadata } from "@/lib/metadata";
import { EditorialLink } from "@/components/EditorialButton";
import { PageTransition, Reveal } from "@/components/MotionPrimitives";
import { FaqAccordion } from "@/components/FaqAccordion";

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
    path: "/",
    title: dict.meta.siteTitle,
    description: dict.meta.siteDescription,
    keywords: dict.meta.keywords,
  });
}

export default async function HomePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const { locale: raw } = await params;
  const { preview } = await searchParams;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const [dict, cmsItems] = await Promise.all([
    getEffectiveDictionary(locale, preview === "1" ? "home" : undefined),
    getPublicContentList({ locale }),
  ]);

  return (
    <PageTransition>
      {/* 1. Editorial Hero */}
      <section className="border-b editorial-border bg-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-14 lg:px-10 lg:py-24">
          <div className="lg:col-span-7 space-y-8">
            <div className="inline-flex items-center gap-3 border-b border-gold/40 pb-2">
              <span className="h-1.5 w-1.5 bg-gold" aria-hidden="true" />
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                {dict.home.heroEyebrow}
              </p>
            </div>

            <h1 className="font-serif text-3xl font-medium tracking-tight text-forest sm:text-5xl lg:text-[3.75rem] xl:text-[4.25rem] leading-[1.1]">
              {dict.home.heroHeadline}
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-charcoal/80">
              {dict.home.heroSubheadline}
            </p>

            <div className="flex flex-col gap-3 sm:gap-4 pt-2 sm:flex-row sm:items-center">
              <EditorialLink href={localizePath(locale, "/contact")} variant="primary">
                {dict.home.heroPrimaryCta}
              </EditorialLink>
              <EditorialLink href={localizePath(locale, "/practice-areas")} variant="secondary">
                {dict.home.heroSecondaryCta}
              </EditorialLink>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6 border-t editorial-border pt-6 sm:pt-8 max-w-lg">
              <div>
                <p className="font-serif text-xl font-medium text-forest">{dict.common.location}</p>
                <p className="mt-1 text-xs text-muted">{dict.common.brandTitle}</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-forest">EN / አማ</p>
                <p className="mt-1 text-xs text-muted">{dict.nav.languageLabel}</p>
              </div>
              <div>
                <p className="font-serif text-xl font-medium text-forest">04</p>
                <p className="mt-1 text-xs text-muted">{dict.nav.practiceAreas}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="relative border editorial-border bg-ivory-soft p-3 sm:p-4">
              <div className="relative aspect-3/4 w-full overflow-hidden">
                <Image
                  src="/images/hana-portrait.jpg"
                  alt={dict.common.portraitPlaceholderCaption}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 px-1 text-xs leading-relaxed text-muted">
                {dict.common.portraitPlaceholderCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 2. Brand Philosophy & Five Core Values */}
      <section className="border-b editorial-border bg-ivory-soft">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <Reveal>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {dict.home.philosophyEyebrow}
                </p>
                <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl lg:text-5xl leading-[1.15]">
                  {dict.home.philosophyTitle}
                </h2>
              </div>
              <div className="lg:col-span-7">
                <p className="text-base sm:text-lg leading-relaxed text-charcoal/80">
                  {dict.home.philosophyBody}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-px bg-charcoal/12 border editorial-border sm:grid-cols-2 lg:grid-cols-5">
            {dict.home.values.map((val, idx) => (
              <Reveal key={val.title} delay={idx * 0.05} className="bg-ivory-soft p-6 sm:p-7">
                <span className="font-serif text-sm text-gold">0{idx + 1}</span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-forest">
                  {val.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/75">
                  {val.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Practice Areas */}
      <section className="border-b editorial-border bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {dict.home.practiceEyebrow}
                </p>
                <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl lg:text-5xl leading-[1.15]">
                  {dict.home.practiceTitle}
                </h2>
                <p className="text-base leading-relaxed text-charcoal/80">
                  {dict.home.practiceIntro}
                </p>
              </div>
              <EditorialLink href={localizePath(locale, "/practice-areas")} variant="secondary">
                {dict.common.viewAll}
              </EditorialLink>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {dict.practicePage.items.map((area, idx) => (
              <Reveal key={area.id} delay={idx * 0.06}>
                <Link
                  href={localizePath(locale, `/practice-areas#${area.id}`)}
                  className="group flex h-full flex-col justify-between border editorial-border bg-ivory-soft p-8 sm:p-10 transition-colors duration-300 hover:border-forest hover:bg-forest hover:text-ivory"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-2xl text-gold">{area.number}</span>
                      <ArrowRight
                        className="h-5 w-5 text-gold transition-transform duration-300 group-hover:translate-x-1.5"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-6 font-serif text-3xl font-medium text-forest group-hover:text-ivory transition-colors">
                      {area.title}
                    </h3>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-gold">
                      {area.subtitle}
                    </p>
                    <p className="mt-4 text-sm sm:text-base leading-relaxed text-charcoal/80 group-hover:text-ivory/85 transition-colors">
                      {area.summary}
                    </p>
                  </div>

                  <div className="mt-8 border-t border-charcoal/10 pt-5 group-hover:border-ivory/20">
                    <span className="text-xs font-medium uppercase tracking-[0.16em] text-forest group-hover:text-gold-light">
                      {dict.common.learnMore}
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. About Hana Preview */}
      <section className="border-b editorial-border bg-ivory-soft">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-16 lg:px-10 lg:py-28">
          <Reveal className="lg:col-span-6">
            <figure className="border editorial-border bg-ivory p-3">
              <div className="relative aspect-16/10 w-full overflow-hidden">
                <Image
                  src="/images/office-placeholder.jpg"
                  alt={dict.common.officePlaceholderCaption}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute left-3 top-3 border border-ivory/40 bg-forest/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-ivory">
                  {dict.common.placeholderTag}
                </span>
              </div>
              <figcaption className="mt-3 px-1 text-xs text-muted">
                {dict.common.officePlaceholderCaption}
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6 space-y-6">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
              {dict.home.aboutPreviewEyebrow}
            </p>
            <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl lg:text-5xl leading-[1.15]">
              {dict.home.aboutPreviewTitle}
            </h2>
            <p className="text-base sm:text-lg leading-relaxed text-charcoal/80">
              {dict.home.aboutPreviewBody}
            </p>
            <div className="pt-2">
              <EditorialLink href={localizePath(locale, "/about")} variant="primary">
                {dict.home.aboutPreviewCta}
              </EditorialLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Three-Step Consultation Process */}
      <section className="bg-forest text-ivory border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <Reveal>
            <div className="max-w-2xl space-y-4">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-light">
                {dict.home.approachEyebrow}
              </p>
              <h2 className="font-serif text-3xl font-medium text-ivory sm:text-4xl lg:text-5xl leading-[1.15]">
                {dict.home.approachTitle}
              </h2>
              <p className="text-base leading-relaxed text-ivory/80">
                {dict.home.approachIntro}
              </p>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {dict.approachPage.steps.map((step, idx) => (
              <Reveal
                key={step.number}
                delay={idx * 0.08}
                className="flex flex-col justify-between border editorial-border-light bg-forest-deep p-8 sm:p-9"
              >
                <div>
                  <span className="font-serif text-3xl text-gold-light">{step.number}</span>
                  <h3 className="mt-5 font-serif text-2xl font-medium text-ivory">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-gold-light/80">
                    {step.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-ivory/80">
                    {step.description}
                  </p>
                </div>
                <ul className="mt-6 space-y-2 border-t editorial-border-light pt-5 text-xs text-ivory/75">
                  {step.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-gold-light" aria-hidden="true">
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>

          <div className="mt-12">
            <EditorialLink href={localizePath(locale, "/approach")} variant="ivory">
              {dict.common.learnMore}
            </EditorialLink>
          </div>
        </div>
      </section>

      {/* 6. Legal Insights Preview */}
      <section className="border-b editorial-border bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {dict.home.insightsEyebrow}
                </p>
                <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl lg:text-5xl leading-[1.15]">
                  {dict.home.insightsTitle}
                </h2>
                <p className="text-base leading-relaxed text-charcoal/80">
                  {dict.home.insightsIntro}
                </p>
              </div>
              <EditorialLink href={localizePath(locale, "/insights")} variant="secondary">
                {dict.common.viewAll}
              </EditorialLink>
            </div>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            {cmsItems.slice(0, 3).map((item, idx) => {
              const targetPath =
                item.type === "PERSPECTIVE"
                  ? `/perspectives/${item.slug}`
                  : item.type === "PRACTICAL_NOTE"
                    ? `/practical-notes/${item.slug}`
                    : `/articles/${item.slug}`;
              return (
                <Reveal key={item.id} delay={idx * 0.06}>
                  <article className="group flex h-full flex-col border editorial-border bg-ivory-soft">
                    <div className="relative aspect-16/10 w-full overflow-hidden border-b editorial-border">
                      <Image
                        src={item.coverImage}
                        alt={item.coverAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-gold">
                        <span>{item.categoryName || item.type.replace(/_/g, " ")}</span>
                        <span className="text-muted">{item.readTimeMinutes} min</span>
                      </div>
                      <h3 className="mt-3 font-serif text-2xl font-medium text-forest leading-snug group-hover:text-burgundy transition-colors">
                        <Link href={localizePath(locale, targetPath)}>
                          {item.title}
                        </Link>
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/80">
                        {item.excerpt}
                      </p>
                      <div className="mt-5 pt-4 border-t editorial-border">
                        <Link
                          href={localizePath(locale, targetPath)}
                          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-forest group-hover:text-gold"
                        >
                          <span>{dict.common.readArticle}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. FAQ Preview */}
      <section className="border-b editorial-border bg-ivory-soft">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
          <Reveal>
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12">
              <div className="max-w-2xl space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                  {dict.home.faqEyebrow}
                </p>
                <h2 className="font-serif text-3xl font-medium text-forest sm:text-4xl lg:text-5xl leading-[1.15]">
                  {dict.home.faqTitle}
                </h2>
                <p className="text-base leading-relaxed text-charcoal/80">
                  {dict.home.faqIntro}
                </p>
              </div>
              <EditorialLink href={localizePath(locale, "/faq")} variant="secondary">
                {dict.common.viewAll}
              </EditorialLink>
            </div>
          </Reveal>

          <FaqAccordion items={dict.faqPage.items.slice(0, 4)} enableFilter={false} />
        </div>
      </section>

      {/* 8. Strong Consultation CTA Band */}
      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
          <Reveal>
            <div className="border border-forest/20 bg-forest p-10 text-ivory sm:p-14 lg:p-16">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8 space-y-4">
                  <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold-light">
                    {dict.home.ctaBandEyebrow}
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-ivory sm:text-4xl lg:text-5xl leading-[1.15]">
                    {dict.home.ctaBandTitle}
                  </h2>
                  <p className="max-w-2xl text-base leading-relaxed text-ivory/80">
                    {dict.home.ctaBandBody}
                  </p>
                </div>
                <div className="lg:col-span-4 lg:flex lg:justify-end">
                  <EditorialLink href={localizePath(locale, "/contact")} variant="ivory">
                    {dict.home.ctaBandButton}
                  </EditorialLink>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </PageTransition>
  );
}
