import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FAMILY_PLAN, FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing"
import type { LocalizedPageData } from "./types"

const animate = FEATURE_CREDIT_COSTS.animate.credits
const restore = FEATURE_CREDIT_COSTS.restore.credits

export const de: LocalizedPageData = {
  lang: "de",
  locale: "de-DE",
  slug: "/de/alte-fotos-zum-leben-erwecken",
  topic: "animation",
  ctaHref: DASHBOARD_CTA.animate,
  meta: {
    title: "Alte Fotos zum Leben erwecken: Lächeln und Blinzeln per KI",
    description:
      "Erwecken Sie alte Familienfotos mit KI zum Leben: ein Lächeln, ein Blinzeln, eine leichte Kopfbewegung. Fünf Sekunden Video aus einem einzigen Foto, 10 Credits pro Animation.",
    keywords: [
      "alte fotos zum leben erwecken",
      "fotos zum leben erwecken ki",
      "foto animieren",
      "altes foto bewegen lassen",
      "foto lächeln lassen ki",
    ],
  },
  ui: {
    before: "Vorher",
    after: "Nachher",
    step: "Schritt",
    input: "Foto",
    result: "Animation",
    seeExamples: "Beispiele ansehen",
    popular: "Beliebteste Wahl",
  },
  hero: {
    eyebrow: "Fotoanimation mit KI",
    h1: "Alte Fotos zum Leben erwecken",
    intro:
      "Aus einem einzigen Porträt wird ein kurzes Video: Die Großmutter blinzelt, der Urgroßvater lächelt, ein Kopf neigt sich leicht. BringBack erzeugt fünf Sekunden ruhige, realistische Bewegung und zeigt Ihnen das Ergebnis, bevor Sie es herunterladen.",
    cta: "Foto animieren",
    facts: [
      `${animate} Credits pro Animation`,
      "Einmal zahlen, kein Abo",
      "Läuft im Browser, ohne App",
    ],
    visual: {
      kind: "video",
      src: "/videos/blink-tilt-animation.mp4",
      poster: "/videos/thumbs/blink-tilt-animation.webp",
      alt: "Foto zweier Geschwister, per KI mit Blinzeln und leichter Kopfneigung animiert",
      title: "Blinzeln und leichte Kopfneigung",
      note: "Ein Standfoto, fünf Sekunden Bewegung.",
    },
  },
  answer: {
    question: "Wie erweckt man ein altes Foto mit KI zum Leben?",
    answer:
      "Laden Sie ein klares Porträt hoch, wählen Sie eine Bewegung wie sanftes Lächeln, Blinzeln mit Kopfneigung oder leichtes Nicken, und BringBack erzeugt daraus ein fünf Sekunden langes Video ohne Ton. Prüfen Sie Augen, Mund und Gesichtsform in der Vorschau und laden Sie dann die MP4-Datei herunter. Eine Animation kostet 10 Credits.",
  },
  examples: {
    eyebrow: "Echte Beispiele",
    heading: "So sieht das Ergebnis aus",
    intro:
      "Drei Animationen aus BringBack, jeweils mit einem ehrlichen Hinweis, worauf Sie bei Ihrem eigenen Foto achten sollten.",
    items: [
      {
        kind: "video",
        src: "/videos/gentle-smile.mp4",
        poster: "/videos/thumbs/gentle-smile.webp",
        alt: "Familienfoto mit vier Personen, per KI mit einem sanften Lächeln animiert",
        title: "Sanftes Lächeln",
        note:
          "Die zurückhaltendste Bewegung und für die meisten Familienfotos die beste Wahl. Gut ausgeleuchtete, frontale Gesichter wirken am natürlichsten.",
      },
      {
        kind: "video",
        src: "/videos/warm-gaze.mp4",
        poster: "/videos/thumbs/warm-gaze.webp",
        alt: "Porträt eines Paares, per KI mit ruhigem Blick und leichtem Lächeln animiert",
        title: "Warmer Blick bei einem Paar",
        note:
          "Bei zwei Personen bewegen sich beide Gesichter. Schauen Sie sich jedes Gesicht einzeln an: Die KI kann Zähne oder Augenpartie leicht verändern.",
      },
      {
        kind: "video",
        src: "/videos/smile-and-look.mp4",
        poster: "/videos/thumbs/smile-and-look.webp",
        alt: "Altes Hochzeitsporträt, per KI mit Lächeln und Umherschauen animiert",
        title: "Lächeln und Umherschauen beim Hochzeitspaar",
        note:
          "Die lebendigste Bewegung, aber auch die, bei der sich Blickrichtung und Ausdruck am stärksten vom Original entfernen. Für Fotos verstorbener Angehöriger wirken ruhigere Bewegungen meist respektvoller.",
      },
    ],
  },
  steps: {
    eyebrow: "So funktioniert es",
    heading: "In vier Schritten zum bewegten Foto",
    items: [
      {
        title: "Foto hochladen",
        text: "JPG, PNG oder WebP bis 10 MB. Ein deutlich sichtbares Gesicht ist wichtiger als eine große Datei.",
      },
      {
        title: "Bewegung wählen",
        text: "Neun Bewegungen stehen zur Wahl, vom sanften Lächeln bis zum leichten Sprechen ohne Ton.",
      },
      {
        title: "Video erzeugen lassen",
        text: "BringBack erzeugt aus dem Standbild ein fünf Sekunden langes Video.",
      },
      {
        title: "Prüfen und speichern",
        text: "Sehen Sie sich die Vorschau an und laden Sie die MP4-Datei herunter, wenn das Gesicht stimmt.",
      },
    ],
  },
  guide: {
    eyebrow: "Ratgeber",
    heading: "Damit die Animation natürlich wirkt",
    intro:
      "Ob eine Animation berührt oder befremdet, entscheidet sich meist schon bei der Wahl des Fotos. Diese Punkte machen den größten Unterschied.",
    sections: [
      {
        heading: "Welches Foto sich eignet",
        paragraphs: [
          "Am besten funktionieren Porträts, auf denen das Gesicht frontal oder leicht seitlich zu sehen ist, die Augen offen sind und nichts das Gesicht verdeckt. Passbilder, Studioporträts und Hochzeitsfotos sind ideal.",
          "Bei Gruppenfotos erkennt die KI das geeignetste Gesicht selbst. Wenn Sie eine bestimmte Person animieren möchten, schneiden Sie das Foto vorher auf diese Person zu.",
        ],
      },
      {
        heading: "Erst restaurieren, dann animieren",
        paragraphs: [
          `Kratzer, Knicke und Unschärfe fallen in Bewegung viel stärker auf als im Standbild. Ist das Foto beschädigt, restaurieren Sie es zuerst. Das kostet ${restore} Credit und gibt der Animation ein sauberes Gesicht als Grundlage.`,
          "Scannen Sie Abzüge mit 600 dpi oder fotografieren Sie sie flach, ohne Glas und bei gleichmäßigem Tageslicht. Spiegelungen eines Bilderrahmens lassen sich später kaum entfernen.",
        ],
      },
      {
        heading: "Respektvoll mit Fotos von Verstorbenen umgehen",
        paragraphs: [
          "Eine bewegte Erinnerung kann sehr berühren, aber nicht jeder in der Familie empfindet das so. Zeigen Sie die Animation zuerst den Menschen, die der Person am nächsten standen, bevor Sie sie in der Familiengruppe teilen.",
          "Eine Animation ist eine Interpretation der KI, keine Aufnahme. Sie zeigt, wie sich jemand bewegt haben könnte, nicht wie er sich bewegt hat. Ruhige Bewegungen wie Lächeln oder Blinzeln wirken dabei fast immer würdevoller als lebhafte.",
        ],
      },
    ],
  },
  limits: {
    heading: "Was die KI verändern kann",
    intro: "Damit Sie die Vorschau mit dem richtigen Blick prüfen:",
    items: [
      "Augen, Zähne und Gesichtsform können sich während der Bewegung leicht verändern.",
      "Bei kleinen, unscharfen oder beschädigten Gesichtern muss die KI mehr erfinden.",
      "Die Videos haben keinen Ton. Die Bewegung „Sprechen“ ahmt Mundbewegungen nach, erzeugt aber keine Stimme.",
      "Wenn die Person in der Vorschau nicht mehr wie sie selbst aussieht, laden Sie das Video nicht herunter.",
    ],
  },
  pricing: {
    eyebrow: "Preise",
    heading: "Einmal zahlen, Credits verfallen nie",
    intro: `Eine Animation kostet ${animate} Credits, eine Restaurierung ${restore} Credit. Es gibt kein Abo und keine automatische Verlängerung.`,
    plans: [
      {
        name: "Starter",
        price: STARTER_PLAN.priceDisplay,
        credits: `${STARTER_PLAN.credits} Credits`,
        covers: `${STARTER_PLAN.credits / restore} Restaurierungen, reicht nicht für eine Animation`,
      },
      {
        name: "Value",
        price: PRO_PLAN.priceDisplay,
        credits: `${PRO_PLAN.credits} Credits`,
        covers: `${Math.floor(PRO_PLAN.credits / animate)} Animationen`,
        featured: true,
      },
      {
        name: "Family",
        price: FAMILY_PLAN.priceDisplay,
        credits: `${FAMILY_PLAN.credits} Credits`,
        covers: `${Math.floor(FAMILY_PLAN.credits / animate)} Animationen, oder Restaurierungen und Animationen gemischt`,
      },
    ],
    note: "Preise in US-Dollar. Eine kostenlose Version gibt es nicht. 30 Tage Geld-zurück-Garantie; schlägt eine Erstellung durch einen Systemfehler fehl, werden die Credits automatisch erstattet.",
  },
  privacy: {
    heading: "Ihre Fotos bleiben Ihre Fotos",
    text: "Wir verarbeiten jedes Foto nur für die Funktion, die Sie anfordern. Ergebnisse bleiben in Ihrem Konto, bis Sie sie löschen, und wir verwenden Ihre Familienfotos nicht zum Training allgemeiner KI-Modelle.",
  },
  faq: {
    eyebrow: "Häufige Fragen",
    heading: "Fragen und Antworten",
    items: [
      {
        question: "Kann ich Fotos kostenlos zum Leben erwecken?",
        answer: `Nein, eine kostenlose Version gibt es nicht. Eine Animation kostet ${animate} Credits. Das kleinste Paket, für das das reicht, ist Value für ${PRO_PLAN.priceDisplay} mit ${PRO_PLAN.credits} Credits, also ${Math.floor(PRO_PLAN.credits / animate)} Animationen. Sie zahlen einmal, ohne Abo, mit 30 Tagen Geld-zurück-Garantie.`,
      },
      {
        question: "Wie lang ist das Video, und hat es Ton?",
        answer: "Jede Animation ist ein fünf Sekunden langes MP4-Video ohne Ton. Die Bewegung „Sprechen“ bewegt den Mund, erzeugt aber keine Stimme und ahmt nicht die echte Stimme einer Person nach.",
      },
      {
        question: "Kann ich ein Gruppenfoto animieren?",
        answer: "Ja, das Ergebnis ist aber weniger vorhersehbar als bei einem Einzelporträt. Die KI wählt das geeignetste Gesicht selbst. Wenn es um eine bestimmte Person geht, schneiden Sie das Foto vorher auf sie zu.",
      },
      {
        question: "Funktioniert das auch mit sehr alten oder beschädigten Fotos?",
        answer: `Ja, wenn das Gesicht noch erkennbar ist. Bei Kratzern, Knicken oder Unschärfe sollten Sie das Foto zuerst restaurieren (${restore} Credit). Das verbessert die Grundlage, garantiert aber keine perfekte Animation.`,
      },
      {
        question: "Brauche ich eine App?",
        answer: "Nein. BringBack läuft im Browser auf dem Handy, Tablet oder Computer. Sie laden das Foto aus der Galerie hoch und speichern das Video dort wieder.",
      },
      {
        question: "Darf ich die Videos geschäftlich nutzen?",
        answer: "Die Nutzungsbedingungen decken die private, nicht-kommerzielle Nutzung ab. Laden Sie nur Fotos hoch, an denen Sie die Rechte haben, und sprechen Sie uns vor einer kommerziellen Nutzung an.",
      },
      {
        question: "Was passiert mit meinen Fotos?",
        answer: "Ergebnisse bleiben in Ihrem Konto gespeichert, damit Sie sie später herunterladen können, und lassen sich jederzeit unter „My Media“ löschen. Hochgeladene Fotos löschen wir nach 30 Tagen. Wenn Sie 3 Monate lang nicht vorbeischauen, schreiben wir Ihnen eine E-Mail und löschen Ihre Ergebnisse eine Woche später. Dienstleister für Hosting, Zahlung und KI-Verarbeitung erhalten nur die Daten, die für den Dienst nötig sind. Details finden Sie in unserer Datenschutzerklärung.",
      },
    ],
  },
  cta: {
    heading: "Ein Lächeln, das Sie lange nicht gesehen haben",
    text: "Wählen Sie ein Porträt, eine ruhige Bewegung und sehen Sie sich die Vorschau an, bevor Sie etwas speichern.",
    button: "Foto zum Leben erwecken",
  },
}
