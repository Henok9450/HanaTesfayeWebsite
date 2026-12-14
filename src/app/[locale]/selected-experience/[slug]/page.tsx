import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/metadata";
import { getPublicPortfolioBySlug, getEffectiveDictionary } from "@/lib/public-cms";
import { sanitizeHtml } from "@/lib/sanitize";
import { EditorialLink } from "@/components/EditorialButton";
import { PageTransition } from "@/components/MotionPrimitives";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const item = await getPublicPortfolioBySlug(locale, slug);

  if (!item) {
    return buildPageMetadata({
      locale,
      path: "/selected-experience",
      title: "Selected Experience | Hana Tesfaye",
      description: "Selected Experience",
    });
  }

  return buildPageMetadata({
    locale,
    path: `/selected-experience/${item.slug}`,
    title: `${item.seoTitle || item.title} | Hana Tesfaye`,
    description: item.seoDescription || item.summary,
  });
}

export default async function SelectedExperienceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const [item, dict] = await Promise.all([
    getPublicPortfolioBySlug(locale, slug),
    getEffectiveDictionary(locale),
  ]);

  if (!item) notFound();

  return (
    <PageTransition>
      <article className="bg-ivory">
        <div className="border-b editorial-border bg-ivory-soft">
          <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
            <Link
              href={localizePath(locale, "/selected-experience")}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-forest hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>
                {locale === "am" ? "ወደ የተመረጡ ሥራዎች ይመለሱ" : "Back to Selected Experience"}
              </span>
            </Link>

            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-gold">
              {item.categoryName && <span>{item.categoryName}</span>}
              {item.industry && <span>• {item.industry}</span>}
              {item.yearOrDate && <span className="text-muted">• {item.yearOrDate}</span>}
            </div>

            <h1 className="mt-4 font-serif text-3xl font-medium text-forest sm:text-5xl leading-[1.14]">
              {item.title}
            </h1>
            {item.summary && (
              <p className="mt-6 text-lg leading-relaxed text-charcoal/80">{item.summary}</p>
            )}
          </div>
        </div>

        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16 space-y-10">
          <div className="relative aspect-16/9 w-full overflow-hidden border editorial-border">
            <Image
              src={item.coverImage}
              alt={item.coverAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <dl className="grid grid-cols-1 gap-4 border editorial-border bg-ivory-soft p-6 sm:grid-cols-3 text-xs">
            <div>
              <dt className="uppercase tracking-wider text-muted">Industry</dt>
              <dd className="mt-1 font-medium text-forest">{item.industry || "—"}</dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider text-muted">Services Involved</dt>
              <dd className="mt-1 font-medium text-forest">
                {item.servicesInvolved || "—"}
              </dd>
            </div>
            <div>
              <dt className="uppercase tracking-wider text-muted">Client</dt>
              <dd className="mt-1 font-medium text-forest">
                {item.clientDisplay || "Confidential / Anonymized"}
              </dd>
            </div>
          </dl>

          <div
            className="prose max-w-none text-base sm:text-lg leading-relaxed text-charcoal/85 [&_p]:mb-5"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.description) }}
          />

          <div className="border-t editorial-border pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <EditorialLink
              href={localizePath(locale, "/selected-experience")}
              variant="secondary"
            >
              {locale === "am" ? "ሁሉንም ይመልከቱ" : "All Selected Experience"}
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
