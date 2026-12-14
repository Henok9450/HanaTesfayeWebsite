"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Locale, localizePath } from "@/lib/i18n";
import { getWhatsAppUrl } from "@/config/site";

export function FloatingWhatsApp({
  locale,
  label,
  prefillMessage,
  fallbackNote,
}: {
  locale: Locale;
  label: string;
  prefillMessage: string;
  fallbackNote: string;
}) {
  const whatsappUrl = getWhatsAppUrl(prefillMessage);

  if (whatsappUrl) {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 border border-gold/40 bg-forest px-4 py-3 text-xs font-medium tracking-wider text-ivory shadow-lg transition-all duration-300 hover:border-gold hover:bg-forest-deep hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
        <span className="hidden sm:inline">{label}</span>
      </a>
    );
  }

  return (
    <Link
      href={localizePath(locale, "/contact")}
      aria-label={`${label} — ${fallbackNote}`}
      title={fallbackNote}
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 border border-gold/40 bg-forest px-4 py-3 text-xs font-medium tracking-wider text-ivory shadow-lg transition-all duration-300 hover:border-gold hover:bg-forest-deep hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2"
    >
      <MessageCircle className="h-4 w-4 text-gold-light" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
