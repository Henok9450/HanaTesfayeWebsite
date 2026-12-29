import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Locale, localizePath } from "@/lib/i18n";
import { PublicContentItem } from "@/lib/public-cms";
import { sanitizeHtml } from "@/lib/sanitize";
import { EditorialLink } from "./EditorialButton";

export function CmsListView({
  locale,
  items,
  basePath,
  readLabel,
  emptyLabel,
}: {
  locale: Locale;
  items: PublicContentItem[];
  basePath: string;
  readLabel: string;
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return (
      <div className="border editorial-border bg-ivory-soft p-12 text-center text-sm text-muted">
        {emptyLabel}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <article
          key={item.id}
          className="group flex flex-col border editorial-border bg-ivory-soft transition-colors hover:border-forest/40"
        >
          <div className="relative aspect-16/10 w-full overflow-hidden border-b editorial-border">
            <Image
              src={item.coverImage}
              alt={item.coverAlt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>

          <div className="flex flex-1 flex-col p-6 sm:p-7">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-gold">
              <span>{item.categoryName || item.legalTopic || item.type.replace(/_/g, " ")}</span>
              <span className="text-muted">{item.readTimeMinutes} min</span>
            </div>

            <h2 className="mt-3 font-serif text-2xl font-medium text-forest leading-snug group-hover:text-burgundy transition-colors">
              <Link href={localizePath(locale, `${basePath}/${item.slug}`)}>
                {item.title}
              </Link>
            </h2>

            <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/80">
              {item.excerpt}
            </p>
            <p className="mt-4 text-[11px] text-muted">
              {item.authorName} • {item.publishedAt}
            </p>

            <div className="mt-6 pt-4 border-t editorial-border">
              <Link
                href={localizePath(locale, `${basePath}/${item.slug}`)}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-forest group-hover:text-gold transition-colors"
              >
                <span>{readLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function CmsDetailView({
  locale,
  item,
  backHref,
  backLabel,
  disclaimer,
  consultationLabel,
}: {
  locale: Locale;
  item: PublicContentItem;
  backHref: string;
  backLabel: string;
  disclaimer: string;
  consultationLabel: string;
}) {
  return (
    <article className="bg-ivory">
      <div className="border-b editorial-border bg-ivory-soft">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:py-20">
          {item.status !== "PUBLISHED" && (
            <div className="mb-6 border border-burgundy/40 bg-burgundy/5 px-4 py-2 text-xs font-medium uppercase tracking-wider text-burgundy">
              Admin Preview Mode ({item.status}) — Not visible to public visitors
            </div>
          )}

          <Link
            href={localizePath(locale, backHref)}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-forest hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.16em] text-gold">
            <span>{item.categoryName || item.type.replace(/_/g, " ")}</span>
            {item.legalTopic && (
              <>
                <span className="text-muted">•</span>
                <span>{item.legalTopic}</span>
              </>
            )}
            <span className="text-muted">•</span>
            <span className="text-muted">{item.publishedAt}</span>
            <span className="text-muted">•</span>
            <span className="text-muted">{item.readTimeMinutes} min</span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-medium text-forest sm:text-5xl leading-[1.14]">
            {item.title}
          </h1>

          {item.excerpt && (
            <p className="mt-6 text-lg leading-relaxed text-charcoal/80">
              {item.excerpt}
            </p>
          )}
          <p className="mt-4 text-xs text-muted">{item.authorName}</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8 lg:py-16 space-y-10">
        <div className="relative aspect-16/9 w-full overflow-hidden border editorial-border">
          <Image
            src={item.coverImage}
            alt={item.coverAlt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <div
          className="prose max-w-none text-base sm:text-lg leading-relaxed text-charcoal/85 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:font-medium [&_h2]:text-forest [&_h2]:mt-8 [&_h2]:mb-3 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:text-forest [&_h3]:mt-6 [&_blockquote]:border-l-2 [&_blockquote]:border-gold [&_blockquote]:pl-5 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-5"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(item.bodyHtml) }}
        />

        {item.quotations && (
          <blockquote className="border-l-2 border-gold bg-ivory-soft p-6 font-serif text-xl italic text-forest">
            {item.quotations}
          </blockquote>
        )}

        {item.references && (
          <div className="border editorial-border bg-ivory-soft p-6 space-y-2">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-gold">
              {locale === "am" ? "ማጣቀሻዎች እና ተያያዥ ሕጎች" : "References & Related Legislation"}
            </p>
            <p className="text-sm leading-relaxed text-charcoal/85 whitespace-pre-line">
              {item.references}
            </p>
          </div>
        )}

        <div className="border-l-2 border-gold bg-ivory-soft p-5 text-sm leading-relaxed text-charcoal/80">
          {disclaimer}
        </div>

        <div className="border-t editorial-border pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <EditorialLink href={localizePath(locale, backHref)} variant="secondary">
            {backLabel}
          </EditorialLink>
          <EditorialLink href={localizePath(locale, "/contact")} variant="primary">
            {consultationLabel}
          </EditorialLink>
        </div>
      </div>
    </article>
  );
}
