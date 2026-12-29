import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { Locale, localizePath } from "@/lib/i18n";
import { SiteDictionary } from "@/content/types";
import { siteConfig } from "@/config/site";

export function Footer({
  locale,
  dict,
}: {
  locale: Locale;
  dict: SiteDictionary;
}) {
  const address = locale === "am" ? siteConfig.officeAddress.am : siteConfig.officeAddress.en;
  const hours = locale === "am" ? siteConfig.officeHours.am : siteConfig.officeHours.en;

  return (
    <footer className="mt-auto bg-forest text-ivory border-t border-gold/25">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <span
                className="flex h-10 w-10 items-center justify-center border border-gold/40 text-gold font-serif text-lg tracking-wider"
                aria-hidden="true"
              >
                HT
              </span>
              <div>
                <p className="font-serif text-2xl font-medium tracking-tight text-ivory">
                  {dict.common.brandName}
                </p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-ivory/70">
                  {dict.common.brandTitle}
                </p>
              </div>
            </div>

            <p className="font-serif text-lg italic text-gold-light leading-relaxed">
              {dict.footer.tagline}
            </p>
            <p className="text-xs leading-relaxed text-ivory/70 max-w-sm">
              {dict.footer.reviewNotice}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-gold-light">
              {dict.footer.navigationHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link href={localizePath(locale, "/about")} className="hover:text-gold-light transition-colors">
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/practice-areas")} className="hover:text-gold-light transition-colors">
                  {dict.nav.practiceAreas}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/approach")} className="hover:text-gold-light transition-colors">
                  {dict.nav.approach}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/insights")} className="hover:text-gold-light transition-colors">
                  {dict.nav.insights}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/faq")} className="hover:text-gold-light transition-colors">
                  {dict.nav.faq}
                </Link>
              </li>
              <li>
                <Link href={localizePath(locale, "/contact")} className="hover:text-gold-light transition-colors">
                  {dict.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-gold-light">
              {dict.footer.legalHeading}
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link
                  href={localizePath(locale, "/privacy-policy")}
                  className="hover:text-gold-light transition-colors"
                >
                  {dict.footer.privacyPolicy}
                </Link>
              </li>
              <li>
                <Link
                  href={localizePath(locale, "/legal-disclaimer")}
                  className="hover:text-gold-light transition-colors"
                >
                  {dict.footer.legalDisclaimer}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-gold-light">
              {dict.footer.contactHeading}
            </h3>
            <ul className="space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-gold-light mt-1" aria-hidden="true" />
                <div className="space-y-1">
                  <span className="block">{address}</span>
                  <a
                    href={siteConfig.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs text-gold-light underline underline-offset-4 hover:text-ivory"
                  >
                    {dict.common.viewOnMap}
                  </a>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold-light mt-1" aria-hidden="true" />
                <span>{hours}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-light mt-1" aria-hidden="true" />
                {siteConfig.contactEmail ? (
                  <a
                    href={`mailto:${siteConfig.contactEmail}`}
                    className="hover:text-gold-light transition-colors break-all"
                  >
                    {siteConfig.contactEmail}
                  </a>
                ) : (
                  <span className="text-ivory/60">{dict.contactPage.contactNotConfigured}</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-light mt-1" aria-hidden="true" />
                {siteConfig.contactPhone ? (
                  <div className="flex flex-col gap-1">
                    <a
                      href={`tel:${siteConfig.contactPhone.replace(/\s+/g, "")}`}
                      className="hover:text-gold-light transition-colors"
                    >
                      {siteConfig.contactPhone}
                    </a>
                    {siteConfig.secondaryPhone && (
                      <a
                        href={`tel:${siteConfig.secondaryPhone.replace(/\s+/g, "")}`}
                        className="hover:text-gold-light transition-colors"
                      >
                        {siteConfig.secondaryPhone}
                      </a>
                    )}
                  </div>
                ) : (
                  <span className="text-ivory/60">{dict.contactPage.contactNotConfigured}</span>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t editorial-border-light pt-8 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{dict.footer.copyright}</p>
          <p>{siteConfig.proposedDomain}</p>
        </div>
      </div>
    </footer>
  );
}
