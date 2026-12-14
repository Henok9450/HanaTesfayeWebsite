import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { isValidLocale, defaultLocale, localizePath, Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/metadata";
import { getPublicPortfolioList } from "@/lib/public-cms";
import { PageHero } from "@/components/PageHero";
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
      ? "የተመረጡ ሥራዎች | ሀና ተስፋዬ ደበሌ"
      : "Selected Experience | Hana Tesfaye";
  const description =
    locale === "am"
      ? "የደንበኞችን ምስጢራዊነት በጠበቀ መልኩ የቀረቡ የተመረጡ የሙያ ሥራዎች።"
      : "Selected, anonymized professional engagements presented in accordance with client confidentiality.";

  return buildPageMetadata({
    locale,
    path: "/selected-experience",
    title,
    description,
  });
}

export default async function SelectedExperiencePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const items = await getPublicPortfolioList(locale);

  return (
    <PageTransition>
      <PageHero
        eyebrow={locale === "am" ? "የተመረጡ ሥራዎች" : "Selected Experience"}
        title={
          locale === "am"
            ? "የተመረጡ ሙያዊ ልምዶች"
            : "Selected Professional Experience"
        }
        subtitle={
          locale === "am"
            ? "የደንበኞችን ምስጢራዊነት በጥብቅ በመጠበቅ የተዘጋጁ የተመረጡ የሥራ ማጠቃለያዎች።"
            : "Representative engagements presented with strict adherence to client confidentiality."
        }
      />

      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-24">
          {items.length === 0 ? (
            <div className="border editorial-border bg-ivory-soft p-12 text-center text-sm text-muted">
              {locale === "am"
                ? "በአሁኑ ጊዜ የታተሙ የተመረጡ ሥራዎች የሉም።"
                : "No public experience entries are currently published."}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col border editorial-border bg-ivory-soft"
                >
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
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-gold">
                      <span>{item.categoryName || item.industry || "Legal Counsel"}</span>
                      <span className="text-muted">{item.yearOrDate}</span>
                    </div>
                    <h2 className="mt-3 font-serif text-2xl font-medium text-forest">
                      <Link href={localizePath(locale, `/selected-experience/${item.slug}`)}>
                        {item.title}
                      </Link>
                    </h2>
                    <p className="mt-3 flex-1 text-sm text-charcoal/80">{item.summary}</p>
                    <div className="mt-5 border-t editorial-border pt-4">
                      <Link
                        href={localizePath(locale, `/selected-experience/${item.slug}`)}
                        className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-forest group-hover:text-gold"
                      >
                        <span>{locale === "am" ? "ዝርዝር ይመልከቱ" : "View Summary"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageTransition>
  );
}
