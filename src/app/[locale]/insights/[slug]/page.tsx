import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isValidLocale, defaultLocale, localizePath, locales, Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { buildPageMetadata } from "@/lib/metadata";
import { PageTransition } from "@/components/MotionPrimitives";
import { EditorialLink } from "@/components/EditorialButton";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    const dict = getDictionary(locale);
    for (const article of dict.insightsPage.articles) {
      params.push({ locale, slug: article.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);
  const article = dict.insightsPage.articles.find((a) => a.slug === slug);

  if (!article) {
    return buildPageMetadata({
      locale,
      path: "/insights",
      title: dict.insightsPage.title,
      description: dict.insightsPage.subtitle,
    });
  }

  return buildPageMetadata({
    locale,
    path: `/insights/${article.slug}`,
    title: `${article.title} | ${dict.common.brandName}`,
    description: article.excerpt,
  });
}

export default async function InsightDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = getDictionary(locale);
  const article = dict.insightsPage.articles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  return (
    <PageTransition>
      <article className="bg-ivory">
        <div className="border-b editorial-border bg-ivory-soft">
          <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
            <Link
              href={localizePath(locale, "/insights")}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-forest hover:text-gold transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{dict.common.backToInsights}</span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.16em] text-gold">
              <span>{article.category}</span>
              <span className="text-muted">•</span>
              <span className="text-muted">{article.publishedAt}</span>
              <span className="text-muted">•</span>
              <span className="text-muted">{article.readTime}</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-medium text-forest sm:text-5xl leading-[1.14]">
              {article.title}
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-charcoal/80">
              {article.excerpt}
            </p>
            <p className="mt-4 text-xs text-muted">{article.authorNote}</p>
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16 space-y-10">
          <div className="relative aspect-16/9 w-full overflow-hidden border editorial-border">
            <Image
              src={article.coverImage}
              alt={article.coverAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <div className="space-y-8">
            {article.sections.map((section) => (
              <section key={section.heading} className="space-y-3">
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-forest">
                  {section.heading}
                </h2>
                {section.body.map((para, idx) => (
                  <p key={idx} className="text-base sm:text-lg leading-relaxed text-charcoal/85">
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>

          <div className="border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
            {dict.insightsPage.disclaimer}
          </div>

          <div className="border-t editorial-border pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <EditorialLink href={localizePath(locale, "/insights")} variant="secondary">
              {dict.common.backToInsights}
            </EditorialLink>
            <EditorialLink href={localizePath(locale, "/contact")} variant="primary">
              {dict.common.requestConsultation}
            </EditorialLink>
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
