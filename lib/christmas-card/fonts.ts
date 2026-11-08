/** Open-licensed typefaces (see public/fonts/cards/FONT-LICENSES.txt), served from /public so exports can embed the exact same files. */
type CardFont = { family: string; weight: number; style: "normal" | "italic"; file: string }

export const FONT = {
  fraunces: "Fraunces",
  playfair: "Playfair Display",
  cormorant: "Cormorant Garamond",
  dmSerif: "DM Serif Display",
  abril: "Abril Fatface",
  pinyon: "Pinyon Script",
  caveat: "Caveat",
  apple: "Homemade Apple",
  elite: "Special Elite",
  limelight: "Limelight",
  poiret: "Poiret One",
  bebas: "Bebas Neue",
  oldStandard: "Old Standard TT",
  fraktur: "UnifrakturMaguntia",
  josefin: "Josefin Sans",
} as const

const CARD_FONTS: CardFont[] = [
  { family: FONT.fraunces, weight: 400, style: "normal", file: "fraunces-latin-400-normal" },
  { family: FONT.fraunces, weight: 600, style: "normal", file: "fraunces-latin-600-normal" },
  { family: FONT.fraunces, weight: 400, style: "italic", file: "fraunces-latin-400-italic" },
  { family: FONT.playfair, weight: 400, style: "normal", file: "playfair-display-latin-400-normal" },
  { family: FONT.playfair, weight: 700, style: "normal", file: "playfair-display-latin-700-normal" },
  { family: FONT.playfair, weight: 400, style: "italic", file: "playfair-display-latin-400-italic" },
  { family: FONT.cormorant, weight: 500, style: "normal", file: "cormorant-garamond-latin-500-normal" },
  { family: FONT.cormorant, weight: 500, style: "italic", file: "cormorant-garamond-latin-500-italic" },
  { family: FONT.dmSerif, weight: 400, style: "normal", file: "dm-serif-display-latin-400-normal" },
  { family: FONT.abril, weight: 400, style: "normal", file: "abril-fatface-latin-400-normal" },
  { family: FONT.pinyon, weight: 400, style: "normal", file: "pinyon-script-latin-400-normal" },
  { family: FONT.caveat, weight: 500, style: "normal", file: "caveat-latin-500-normal" },
  { family: FONT.apple, weight: 400, style: "normal", file: "homemade-apple-latin-400-normal" },
  { family: FONT.elite, weight: 400, style: "normal", file: "special-elite-latin-400-normal" },
  { family: FONT.limelight, weight: 400, style: "normal", file: "limelight-latin-400-normal" },
  { family: FONT.poiret, weight: 400, style: "normal", file: "poiret-one-latin-400-normal" },
  { family: FONT.bebas, weight: 400, style: "normal", file: "bebas-neue-latin-400-normal" },
  { family: FONT.oldStandard, weight: 400, style: "normal", file: "old-standard-tt-latin-400-normal" },
  { family: FONT.oldStandard, weight: 700, style: "normal", file: "old-standard-tt-latin-700-normal" },
  { family: FONT.fraktur, weight: 400, style: "normal", file: "unifrakturmaguntia-latin-400-normal" },
  { family: FONT.josefin, weight: 400, style: "normal", file: "josefin-sans-latin-400-normal" },
  { family: FONT.josefin, weight: 600, style: "normal", file: "josefin-sans-latin-600-normal" },
]

const fontUrl = (font: CardFont) => `/fonts/cards/${font.file}.woff2`
const STYLE_ID = "christmas-card-fonts"

let ready: Promise<void> | null = null

/** Loads every card typeface once. Text can only be measured and wrapped correctly after this. */
export function loadCardFonts() {
  if (ready) return ready
  const style = document.createElement("style")
  style.id = STYLE_ID
  style.textContent = CARD_FONTS.map(
    (f) => `@font-face{font-family:"${f.family}";font-weight:${f.weight};font-style:${f.style};font-display:block;src:url(${fontUrl(f)}) format("woff2")}`,
  ).join("")
  document.head.appendChild(style)
  ready = Promise.all(CARD_FONTS.map((f) => document.fonts.load(`${f.style} ${f.weight} 40px "${f.family}"`))).then(() => undefined)
  return ready
}

const base64Cache = new Map<string, Promise<string>>()

function fontAsBase64(font: CardFont) {
  const cached = base64Cache.get(font.file)
  if (cached) return cached
  const pending = fetch(fontUrl(font))
    .then((response) => response.arrayBuffer())
    .then((buffer) => {
      let binary = ""
      new Uint8Array(buffer).forEach((byte) => (binary += String.fromCharCode(byte)))
      return btoa(binary)
    })
  base64Cache.set(font.file, pending)
  return pending
}

/** An SVG drawn to an image can't see the page's fonts, so the ones it uses travel inside it. */
export async function embeddedFontCss(svgMarkup: string) {
  const used = CARD_FONTS.filter((font) => svgMarkup.includes(font.family))
  const rules = await Promise.all(
    used.map(async (font) => {
      const data = await fontAsBase64(font)
      return `@font-face{font-family:"${font.family}";font-weight:${font.weight};font-style:${font.style};src:url(data:font/woff2;base64,${data}) format("woff2")}`
    }),
  )
  return rules.join("")
}
