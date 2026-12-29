"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { InsightArticle } from "@/content/types";
import { Locale, localizePath } from "@/lib/i18n";

export function InsightsFilter({
  locale,
  articles,
  allCategoriesLabel,
  emptyStateLabel,
  readArticleLabel,
}: {
  locale: Locale;
  articles: InsightArticle[];
  allCategoriesLabel: string;
  emptyStateLabel: string;
  readArticleLabel: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const categories = Array.from(new Set(articles.map((a) => a.category)));

  const filtered =
    selectedCategory === "ALL"
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("ALL")}
          className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
            selectedCategory === "ALL"
              ? "border-forest bg-forest text-ivory"
              : "border-charcoal/20 text-charcoal hover:border-forest"
          }`}
        >
          {allCategoriesLabel}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
              selectedCategory === cat
                ? "border-forest bg-forest text-ivory"
                : "border-charcoal/20 text-charcoal hover:border-forest"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border editorial-border bg-ivory-soft p-10 text-center text-sm text-muted">
          {emptyStateLabel}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col border editorial-border bg-ivory-soft transition-colors hover:border-forest/40"
            >
              <div className="relative aspect-16/10 w-full overflow-hidden border-b editorial-border">
                <Image
                  src={article.coverImage}
                  alt={article.coverAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-gold">
                  <span>{article.category}</span>
                  <span className="text-muted">{article.readTime}</span>
                </div>

                <h2 className="mt-3 font-serif text-2xl font-medium text-forest leading-snug group-hover:text-burgundy transition-colors">
                  <Link href={localizePath(locale, `/insights/${article.slug}`)}>
                    {article.title}
                  </Link>
                </h2>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-charcoal/80">
                  {article.excerpt}
                </p>
                <p className="mt-4 text-[11px] text-muted">
                  {article.authorNote} • {article.publishedAt}
                </p>

                <div className="mt-6 pt-4 border-t editorial-border">
                  <Link
                    href={localizePath(locale, `/insights/${article.slug}`)}
                    className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-forest group-hover:text-gold transition-colors"
                  >
                    <span>{readArticleLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
