"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Globe } from "lucide-react";
import { Locale, getAlternateLocale, localizePath } from "@/lib/i18n";
import { SiteDictionary } from "@/content/types";

export function Header({
  locale,
  dict,
}: {
  locale: Locale;
  dict: SiteDictionary;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const alternateLocale = getAlternateLocale(locale);
  const pathWithoutLocale = pathname.replace(/^\/(en|am)(?=\/|$)/, "") || "/";
  const alternateHref = localizePath(alternateLocale, pathWithoutLocale);

  const navItems = [
    { label: dict.nav.home, href: localizePath(locale, "/") },
    { label: dict.nav.about, href: localizePath(locale, "/about") },
    { label: dict.nav.practiceAreas, href: localizePath(locale, "/practice-areas") },
    { label: dict.nav.approach, href: localizePath(locale, "/approach") },
    { label: dict.nav.insights, href: localizePath(locale, "/insights") },
    { label: dict.nav.faq, href: localizePath(locale, "/faq") },
    { label: dict.nav.contact, href: localizePath(locale, "/contact") },
  ];

  const isActive = (href: string) => {
    if (href === `/${locale}`) return pathname === `/${locale}`;
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? "bg-ivory/95 backdrop-blur-sm border-b editorial-border shadow-xs"
          : "bg-ivory border-b editorial-border"
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-8 xl:gap-6 xl:px-10 xl:py-4">
        {/* Brand Wordmark */}
        <Link
          href={localizePath(locale, "/")}
          className="group flex shrink-0 items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
        >
          <span
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center border border-forest/25 bg-forest text-ivory font-serif text-base sm:text-lg tracking-wider transition-colors group-hover:border-gold group-hover:text-gold-light"
            aria-hidden="true"
          >
            HT
          </span>
          <div className="flex flex-col">
            <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-forest leading-none whitespace-nowrap">
              {dict.common.brandName}
            </span>
            <span className="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted whitespace-nowrap">
              {dict.common.brandTitle}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden xl:flex items-center justify-center gap-5 2xl:gap-8" aria-label="Main Navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap text-[13px] 2xl:text-sm tracking-wide transition-colors py-1 border-b ${
                isActive(item.href)
                  ? "text-forest font-medium border-gold"
                  : "text-charcoal/80 border-transparent hover:text-forest hover:border-forest/30"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden xl:flex shrink-0 items-center gap-3 2xl:gap-4">
          <Link
            href={alternateHref}
            hrefLang={alternateLocale}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${alternateLocale}; path=/; max-age=31536000; SameSite=Lax`;
            }}
            className="inline-flex whitespace-nowrap items-center gap-1.5 border border-charcoal/20 px-2.5 2xl:px-3 py-1.5 text-xs font-medium tracking-wider text-charcoal transition-colors hover:border-forest hover:bg-forest hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            aria-label={`${dict.nav.languageLabel}: ${alternateLocale === "am" ? "አማርኛ" : "English"}`}
          >
            <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className={locale === "en" ? "font-semibold" : "opacity-60"}>EN</span>
            <span className="opacity-40">/</span>
            <span className={locale === "am" ? "font-semibold" : "opacity-60"}>አማ</span>
          </Link>

          <Link
            href={localizePath(locale, "/contact")}
            className="whitespace-nowrap bg-forest px-4 2xl:px-5 py-2.5 text-[11px] 2xl:text-xs font-medium uppercase tracking-[0.14em] text-ivory transition-colors hover:bg-forest-deep hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
          >
            {dict.nav.bookConsultation}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex xl:hidden items-center gap-3">
          <Link
            href={alternateHref}
            hrefLang={alternateLocale}
            onClick={() => {
              document.cookie = `NEXT_LOCALE=${alternateLocale}; path=/; max-age=31536000; SameSite=Lax`;
            }}
            className="inline-flex items-center gap-1 border border-charcoal/20 px-2.5 py-1.5 text-xs font-medium text-charcoal"
          >
            <span>{locale === "en" ? "አማ" : "EN"}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            className="inline-flex items-center justify-center border border-charcoal/20 p-2 text-forest hover:bg-forest/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t editorial-border bg-ivory px-5 pb-8 pt-4 sm:px-8">
          <nav className="flex flex-col divide-y divide-charcoal/10" aria-label="Mobile Navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`py-3.5 text-base transition-colors ${
                  isActive(item.href)
                    ? "font-medium text-forest"
                    : "text-charcoal/80 hover:text-forest"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-6">
            <Link
              href={localizePath(locale, "/contact")}
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center bg-forest px-5 py-3.5 text-sm font-medium tracking-wider text-ivory transition-colors hover:bg-forest-deep"
            >
              {dict.nav.bookConsultation}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
