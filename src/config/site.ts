export const siteConfig = {
  brandName: "Hana Tesfaye",
  fullLegalName: "Hana Tesfaye Debele (LLB, LLM)",
  brandNameAm: "ሀና ተስፋዬ ደበሌ",
  proposedDomain: "hanatesfayelegal.com",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://hanatesfayelegal.com").replace(/\/+$/, ""),
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "251921077915").replace(
    /[^0-9]/g,
    ""
  ),
  telegramTarget: (
    process.env.NEXT_PUBLIC_TELEGRAM_USERNAME || "Hana410"
  ).replace(/^@/, ""),
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+251 95 533 3858",
  secondaryPhone: process.env.NEXT_PUBLIC_SECONDARY_PHONE || "+251 92 107 7915",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "info@hanatesfayelegal.com",
  googleMapsUrl:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL ||
    "https://www.google.com/maps/search/?api=1&query=Federal+First+Instance+Court+Summit+Addis+Ababa+Ethiopia",
  officeAddress: {
    en:
      process.env.NEXT_PUBLIC_OFFICE_ADDRESS_EN ||
      "Summit, next to Federal First Instance Court (on the left), Hewan Beauty Training Building, Office No. 110, Addis Ababa, Ethiopia",
    am:
      process.env.NEXT_PUBLIC_OFFICE_ADDRESS_AM ||
      "ሰሚት ከፌደራል የመጀመሪያ ደረጃ ፍ/ቤት አጠገብ (በስተግራ) ሄዋን የውበት ማሰልጠኛ ያለበት ህንፃ ቢሮ ቁጥር 110፣ አዲስ አበባ",
  },
  officeHours: {
    en: "Monday – Friday, 8:30 AM – 5:30 PM EAT (By Appointment)",
    am: "ከሰኞ – አርብ፣ ጠዋት 2:30 – ምሽት 11:30 (በቀጠሮ)",
  },
  sanity: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: "2025-01-01",
    isConfigured: Boolean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID),
  },
} as const;

export function getWhatsAppUrl(message: string): string | null {
  if (!siteConfig.whatsappNumber) {
    return null;
  }
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encoded}`;
}

export function getTelegramUrl(): string | null {
  if (!siteConfig.telegramTarget) {
    return null;
  }
  return `https://t.me/${siteConfig.telegramTarget}`;
}
