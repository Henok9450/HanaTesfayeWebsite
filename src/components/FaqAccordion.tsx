"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { FAQItem } from "@/content/types";

export function FaqAccordion({
  items,
  allCategoriesLabel,
  enableFilter = true,
}: {
  items: FAQItem[];
  allCategoriesLabel?: string;
  enableFilter?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = Array.from(new Set(items.map((item) => item.category)));
  const visibleItems =
    selectedCategory === "ALL"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-8">
      {enableFilter && allCategoriesLabel && categories.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="FAQ categories">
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
      )}

      <div className="divide-y divide-charcoal/15 border-y editorial-border">
        {visibleItems.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="py-5 sm:py-6">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex w-full items-start justify-between gap-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              >
                <span className="font-serif text-xl sm:text-2xl font-medium text-forest leading-snug">
                  {item.question}
                </span>
                <span className="mt-1 shrink-0 text-gold" aria-hidden="true">
                  {isOpen ? <Minus className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                </span>
              </button>
              {isOpen && (
                <div className="mt-4 pr-8 text-sm sm:text-base leading-relaxed text-charcoal/80">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
