import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isValidLocale, locales, Locale } from "@/lib/i18n";
import { getDictionary } from "@/content";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { LangSync } from "@/components/MotionPrimitives";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;

  if (!isValidLocale(rawLocale)) {
    notFound();
  }

  const locale: Locale = rawLocale;
  const dict = getDictionary(locale);

  return (
    <div lang={locale} className="flex min-h-screen flex-col bg-ivory text-charcoal">
      <LangSync locale={locale} />
      <Suspense fallback={<div className="h-[73px] border-b editorial-border bg-ivory" />}>
        <Header locale={locale} dict={dict} />
      </Suspense>
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-5 py-24 text-sm text-muted">
              Loading...
            </div>
          }
        >
          {children}
        </Suspense>
      </main>
      <Footer locale={locale} dict={dict} />
      <FloatingWhatsApp
        locale={locale}
        label={dict.common.whatsappCta}
        telegramLabel={dict.common.telegramCta}
        prefillMessage={dict.common.whatsappPrefill}
        fallbackNote={dict.common.whatsappNotConfigured}
      />
    </div>
  );
}
