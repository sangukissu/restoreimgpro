/**
 * Localized landing pages. Each page is written natively for its market and
 * targets the intent of its own slug — it is NOT a translation of another
 * localized page:
 *
 *   es    /es/recrear-fotos-con-ai            restoration
 *   pt-br /pt-br/restaurar-fotos-antigas      restoration
 *   id    /id/ai-foto-keluarga                familyPortrait ("buat foto keluarga ai")
 *   de    /de/alte-fotos-zum-leben-erwecken   animation ("zum Leben erwecken")
 *   ru    /ru/ozhivit-foto                    animation ("оживить фото")
 *
 * Everything here is passed to a client component, so it must stay plain,
 * serializable data (no functions, no JSX).
 */

export type SupportedLang = "es" | "pt-br" | "id" | "de" | "ru"

export type LocalizedTopic = "restoration" | "animation" | "familyPortrait"

export type LocalizedExample =
  | {
      kind: "pair"
      before: string
      after: string
      alt: string
      title: string
      note: string
    }
  | {
      kind: "video"
      src: string
      poster: string
      alt: string
      title: string
      note: string
    }
  | {
      kind: "merge"
      inputs: string[]
      output: string
      alt: string
      title: string
      note: string
    }

export interface LocalizedPageData {
  lang: SupportedLang
  /** BCP 47 locale for <html lang>, og:locale and schema inLanguage. */
  locale: string
  slug: string
  topic: LocalizedTopic
  /** Dashboard route the primary CTA opens. */
  ctaHref: string
  meta: {
    title: string
    description: string
    keywords: string[]
  }
  /** Interface strings that are not part of a section's own copy. */
  ui: {
    before: string
    after: string
    step: string
    input: string
    result: string
    seeExamples: string
    popular: string
  }
  hero: {
    eyebrow: string
    h1: string
    intro: string
    cta: string
    facts: string[]
    visual: LocalizedExample
  }
  /** Question-shaped H2 + 40–60 word direct answer (the passage AI answers quote). */
  answer: {
    question: string
    answer: string
  }
  examples: {
    eyebrow: string
    heading: string
    intro: string
    items: LocalizedExample[]
  }
  steps: {
    eyebrow: string
    heading: string
    items: { title: string; text: string }[]
  }
  guide: {
    eyebrow: string
    heading: string
    intro: string
    sections: { heading: string; paragraphs: string[] }[]
  }
  limits: {
    heading: string
    intro: string
    items: string[]
  }
  pricing: {
    eyebrow: string
    heading: string
    intro: string
    plans: {
      name: string
      price: string
      credits: string
      covers: string
      featured?: boolean
    }[]
    note: string
  }
  privacy: {
    heading: string
    text: string
  }
  faq: {
    eyebrow: string
    heading: string
    items: { question: string; answer: string }[]
  }
  cta: {
    heading: string
    text: string
    button: string
  }
}
