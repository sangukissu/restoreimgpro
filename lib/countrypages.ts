import { es } from "@/lib/localized/es"
import { ptBr } from "@/lib/localized/pt-br"
import { id } from "@/lib/localized/id"
import { de } from "@/lib/localized/de"
import { ru } from "@/lib/localized/ru"
import type { LocalizedPageData, LocalizedTopic, SupportedLang } from "@/lib/localized/types"

export type { LocalizedExample, LocalizedPageData, LocalizedTopic, SupportedLang } from "@/lib/localized/types"

/** Page content lives in lib/localized/<lang>.ts — one natively written file per market. */
export const countryPages: Record<SupportedLang, LocalizedPageData> = {
  es,
  "pt-br": ptBr,
  id,
  de,
  ru,
}

export const supportedLanguages = Object.keys(countryPages) as SupportedLang[]

/**
 * hreflang clusters. A localized page is only an alternate of the English page
 * with the SAME intent, so there are three clusters, not one:
 *
 *   restoration     en /old-photo-restoration  ↔ es, pt-BR
 *   animation       en /ai-photo-animation     ↔ de, ru
 *   familyPortrait  en /ai-family-portrait     ↔ id
 *
 * The same map is emitted on every page of a cluster: hreflang only counts when
 * it is reciprocal, which is why both sides build it from here.
 */
export const HREFLANG_CODES: Record<SupportedLang, string> = {
  es: "es",
  "pt-br": "pt-BR",
  id: "id",
  de: "de",
  ru: "ru",
}

export const TOPIC_ENGLISH_URL: Record<LocalizedTopic, string> = {
  restoration: "https://bringback.pro/old-photo-restoration",
  animation: "https://bringback.pro/ai-photo-animation",
  familyPortrait: "https://bringback.pro/ai-family-portrait",
}

export function hreflangAlternates(topic: LocalizedTopic): Record<string, string> {
  const english = TOPIC_ENGLISH_URL[topic]
  const languages: Record<string, string> = { en: english }
  for (const lang of supportedLanguages) {
    if (countryPages[lang].topic === topic) {
      languages[HREFLANG_CODES[lang]] = `https://bringback.pro${countryPages[lang].slug}`
    }
  }
  languages["x-default"] = english
  return languages
}
