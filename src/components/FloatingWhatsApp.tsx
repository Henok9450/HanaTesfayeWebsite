"use client";

import Link from "next/link";
import { MessageCircle, Send } from "lucide-react";
import { Locale, localizePath } from "@/lib/i18n";
import { getTelegramUrl, getWhatsAppUrl } from "@/config/site";

export function FloatingWhatsApp({
  locale,
  label,
  telegramLabel,
  prefillMessage,
  fallbackNote,
}: {
  locale: Locale;
  label: string;
  telegramLabel: string;
  prefillMessage: string;
  fallbackNote: string;
}) {
  const whatsappUrl = getWhatsAppUrl(prefillMessage);
  const telegramUrl = getTelegramUrl();

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2.5">
      {telegramUrl && (
        <a
          href={telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={telegramLabel}
          title={telegramLabel}
          className="inline-flex items-center gap-2.5 border border-gold/40 bg-ivory-soft px-4 py-3 text-xs font-medium tracking-wider text-forest shadow-lg transition-all duration-300 hover:border-forest hover:bg-forest hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <Send className="h-4 w-4 text-gold" aria-hidden="true" />
          <span className="hidden sm:inline">{telegramLabel}</span>
        </a>
      )}

      {whatsappUrl ? (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          className="inline-flex items-center gap-2.5 border border-gold/40 bg-forest px-4 py-3 text-xs font-medium tracking-wider text-ivory shadow-lg transition-all duration-300 hover:border-gold hover:bg-forest-deep hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </a>
      ) : (
        <Link
          href={localizePath(locale, "/contact")}
          aria-label={`${label} — ${fallbackNote}`}
          title={fallbackNote}
          className="inline-flex items-center gap-2.5 border border-gold/40 bg-forest px-4 py-3 text-xs font-medium tracking-wider text-ivory shadow-lg transition-all duration-300 hover:border-gold hover:bg-forest-deep hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
        >
          <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
          <span className="hidden sm:inline">{label}</span>
        </Link>
      )}
    </div>
  );
}
