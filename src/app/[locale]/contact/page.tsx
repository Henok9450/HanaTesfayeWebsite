import type { Metadata } from "next";
import { MapPin, Clock, Mail, Phone, MessageCircle, Send, Shield } from "lucide-react";
import { isValidLocale, defaultLocale, Locale } from "@/lib/i18n";
import { getEffectiveDictionary } from "@/lib/public-cms";
import { buildPageMetadata } from "@/lib/metadata";
import { getTelegramUrl, getWhatsAppUrl, siteConfig } from "@/config/site";
import { PageHero } from "@/components/PageHero";
import { ConsultationForm } from "@/components/ConsultationForm";
import { PageTransition } from "@/components/MotionPrimitives";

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
    path: "/contact",
    title: `${dict.contactPage.eyebrow} | ${dict.common.brandName}`,
    description: dict.contactPage.subtitle,
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isValidLocale(raw) ? raw : defaultLocale;
  const dict = await getEffectiveDictionary(locale);

  const address = locale === "am" ? siteConfig.officeAddress.am : siteConfig.officeAddress.en;
  const hours = locale === "am" ? siteConfig.officeHours.am : siteConfig.officeHours.en;
  const whatsappUrl = getWhatsAppUrl(dict.common.whatsappPrefill);
  const telegramUrl = getTelegramUrl();

  return (
    <PageTransition>
      <PageHero
        eyebrow={dict.contactPage.eyebrow}
        title={dict.contactPage.title}
        subtitle={dict.contactPage.subtitle}
      />

      <section className="bg-ivory">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-10 lg:py-24">
          {/* Left Column: Office Info & Confidentiality */}
          <div className="lg:col-span-5 space-y-8">
            <div className="border editorial-border bg-ivory-soft p-8 space-y-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-forest">
                {dict.contactPage.officeDetailsTitle}
              </h2>

              <dl className="space-y-5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 shrink-0 text-gold mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                      {dict.contactPage.addressLabel}
                    </dt>
                    <dd className="mt-1 text-charcoal space-y-1.5">
                      <span className="block">{address}</span>
                      <a
                        href={siteConfig.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-medium text-forest underline decoration-gold/60 underline-offset-4 hover:text-gold"
                      >
                        {dict.common.viewOnMap} →
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-4 w-4 shrink-0 text-gold mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                      {dict.contactPage.hoursLabel}
                    </dt>
                    <dd className="mt-1 text-charcoal">{hours}</dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-gold mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                      {dict.contactPage.emailLabel}
                    </dt>
                    <dd className="mt-1">
                      {siteConfig.contactEmail ? (
                        <a
                          href={`mailto:${siteConfig.contactEmail}`}
                          className="text-forest underline decoration-gold/50 underline-offset-4 hover:text-gold"
                        >
                          {siteConfig.contactEmail}
                        </a>
                      ) : (
                        <span className="text-muted">
                          {dict.contactPage.contactNotConfigured}
                        </span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-gold mt-1" aria-hidden="true" />
                  <div>
                    <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                      {dict.contactPage.phoneLabel}
                    </dt>
                    <dd className="mt-1 flex flex-col gap-1">
                      {siteConfig.contactPhone ? (
                        <>
                          <a
                            href={`tel:${siteConfig.contactPhone.replace(/\s+/g, "")}`}
                            className="text-forest underline decoration-gold/50 underline-offset-4 hover:text-gold"
                          >
                            {siteConfig.contactPhone}
                          </a>
                          {siteConfig.secondaryPhone && (
                            <a
                              href={`tel:${siteConfig.secondaryPhone.replace(/\s+/g, "")}`}
                              className="text-forest underline decoration-gold/50 underline-offset-4 hover:text-gold"
                            >
                              {siteConfig.secondaryPhone}
                            </a>
                          )}
                        </>
                      ) : (
                        <span className="text-muted">
                          {dict.contactPage.contactNotConfigured}
                        </span>
                      )}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="border-t editorial-border pt-6 space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted mb-3">
                    {dict.contactPage.whatsappLabel}
                  </p>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2.5 border border-[#1FAF6E] bg-[#1FAF6E] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:border-[#19995F] hover:bg-[#19995F]"
                    >
                      <MessageCircle className="h-4 w-4 text-white" aria-hidden="true" />
                      <span>{dict.common.whatsappCta}</span>
                    </a>
                  ) : (
                    <p className="border border-dashed border-charcoal/25 bg-ivory p-3.5 text-xs text-muted">
                      {dict.common.whatsappNotConfigured}
                    </p>
                  )}
                </div>

                {telegramUrl && (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted mb-3">
                      {dict.contactPage.telegramLabel}
                    </p>
                    <a
                      href={telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2.5 border border-[#0099E5] bg-[#0099E5] px-5 py-3 text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:border-[#0086C9] hover:bg-[#0086C9]"
                    >
                      <Send className="h-4 w-4 text-white" aria-hidden="true" />
                      <span>{dict.common.telegramCta}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="border-l-2 border-burgundy bg-ivory-soft p-6 space-y-2">
              <div className="flex items-center gap-2 text-burgundy">
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <h3 className="text-xs font-medium uppercase tracking-[0.16em]">
                  {dict.contactPage.confidentialityTitle}
                </h3>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-charcoal/80">
                {dict.contactPage.confidentialityBody}
              </p>
            </div>
          </div>

          {/* Right Column: Consultation Request Form */}
          <div className="lg:col-span-7">
            <div className="border editorial-border bg-ivory-soft p-7 sm:p-10">
              <h2 className="font-serif text-3xl font-medium text-forest">
                {dict.contactPage.formTitle}
              </h2>
              <p className="mt-2 mb-8 text-sm text-charcoal/80">
                {dict.contactPage.formSubtitle}
              </p>
              <ConsultationForm dict={dict.contactPage} />
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
