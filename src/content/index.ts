import { Locale } from "@/lib/i18n";
import { enDictionary } from "./en";
import { amDictionary } from "./am";
import { SiteDictionary } from "./types";

const dictionaries: Record<Locale, SiteDictionary> = {
  en: enDictionary,
  am: amDictionary,
};

export function getDictionary(locale: Locale): SiteDictionary {
  return dictionaries[locale] ?? dictionaries.en;
}
