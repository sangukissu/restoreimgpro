/**
 * Family portrait prompt check. Builds the prompt for a set of sample families (no photos, no AI calls, no cost) and
 * fails if any prompt got longer than the saved baseline, if a protection line went missing, or if a line shows up
 * for a family that doesn't need it. Dev only: it is not part of the build or deploy.
 *
 * The baseline is each sample's prompt length on 10 Dec 2026, before the prompt was trimmed: the owner's rule is that
 * no family's prompt ever gets longer than it was then. It is not updated as prompts shrink, so a later change can
 * use words a trim freed, but never go past the old length.
 *
 *   node scripts/check-portrait-prompts.mjs            check
 *   node scripts/check-portrait-prompts.mjs --print    also print every prompt (or --print=<sample name>)
 *   node scripts/check-portrait-prompts.mjs --save     record a length for a newly added sample (existing ones are kept)
 */
import { build } from "esbuild"
import { readFileSync, writeFileSync, existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const baselineFile = path.join(root, "scripts", "portrait-prompt-baseline.json")

const bundled = await build({
  stdin: {
    contents: [
      `export { buildAdvancedFamilyPortraitPrompt } from "./lib/family-portrait/prompt-builder"`,
      `export { FAMILY_PORTRAIT_THEMES } from "./lib/family-portrait/themes"`,
      `export { isWarmLight } from "./lib/family-portrait/colour-balance"`,
      `export { parseCast } from "./lib/family-portrait/cast"`,
    ].join("\n"),
    resolveDir: root,
    loader: "ts",
    sourcefile: "check-entry.ts",
  },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  logLevel: "silent",
})
const { buildAdvancedFamilyPortraitPrompt, FAMILY_PORTRAIT_THEMES, isWarmLight, parseCast } = await import(
  `data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString("base64")}`
)

// ── Sample families ──────────────────────────────────────────────────────────
let nextId = 0
const person = (who, role, extra = {}) => ({ id: `P${++nextId}`, who, role, sunglasses: false, unclear: false, ...extra })
const photo = (p, extra = {}) => ({ faces: 1, people: [p], pets: [], ...extra })
const pet = (what) => ({ faces: 0, people: [], pets: [what] })

/** Lines every prompt must have, or must never have again. */
const ALWAYS = ["into the lens", "Add no captions, text or watermark of your own"]
const NEVER = ["not tilted as in a selfie", "head tilt,", "camera angle,"]

const SAMPLES = [
  {
    name: "5 adult siblings, studio, own clothes",
    themeId: "studio-neutral-gray",
    clothingMode: "preserve",
    cast: [
      photo(person("a person with long straight dark hair and glasses", "Sister", { facing: "right" })),
      photo(person("a person with shoulder-length wavy brown hair", "Sister")),
      photo(person("a person with long curly dark hair", "Sister", { facing: "left" })),
      photo(person("a person with short dark hair and round glasses", "Sister")),
      photo(person("a person with short dark hair and a beard", "Brother")),
    ],
    must: ["are siblings", "Never blend two people's features", "on the left side of the group", "neutral white balance"],
    never: ["child", "pet", "between their parents", "Leave out anyone else", "Nobody floats"],
  },
  {
    name: "7 adults, living room, restyle, a stranger in one photo",
    themeId: "cozy-fireplace",
    clothingMode: "restyle",
    cast: [
      photo(person("a person with short grey hair and glasses", "Grandpa")),
      photo(person("a person with white curly hair", "Grandma"), { faces: 2 }),
      photo(person("a person with a dark beard and a black cap", "Dad")),
      photo(person("a person with long blonde hair", "Mom")),
      photo(person("a person with short brown hair", "Uncle")),
      photo(person("a person with a dark bob", "Aunt")),
      photo(person("a person with long red hair", "Sister")),
    ],
    must: ["Leave out anyone else", "Mom and Dad", "only a clock and two candles on the mantel", "don't match each other"],
    never: ["child", "pet", "between their parents"],
  },
  {
    name: "parents and a sleeping newborn, living room, restyle",
    themeId: "cozy-fireplace",
    clothingMode: "restyle",
    cast: [
      photo(person("a person with long dark hair", "Mom")),
      photo(person("a person with short dark hair and a beard", "Dad")),
      photo(person("a baby with no hair, asleep", "Baby", { infant: true })),
    ],
    must: ["cradles them in both arms", "keeps what they wear in their own photo"],
    never: ["pet", "on the left side of the group"],
  },
  {
    name: "2 kids and a dog, beach, restyle",
    themeId: "beach-sunset",
    clothingMode: "restyle",
    cast: [
      photo(person("a person with long dark hair", "Mom")),
      photo(person("a person with short dark hair", "Dad")),
      photo(person("a child with short brown hair", "Son", { age: 7 })),
      photo(person("a child with long blonde hair in a ponytail", "Daughter", { age: 4 })),
      pet("a golden retriever"),
    ],
    must: ["with a hand on it", "Nobody floats", "7-year-old", "between their parents", "off to one side", "don't match each other"],
    never: ["the low sun behind them"],
  },
  {
    name: "3 generations, grandparents and grandchildren, studio, own clothes",
    themeId: "studio-matte-black",
    clothingMode: "preserve",
    cast: [
      photo(person("a person with short white hair and glasses", "Grandma")),
      photo(person("a person with a grey moustache", "Grandpa")),
      photo(person("a person with long brown hair", "Mom")),
      photo(person("a baby with fine blonde hair", "Baby", { age: 2 })),
      photo(person("a child with short brown hair", "Son", { age: 10 })),
      photo(person("a child with long brown hair", "Daughter", { age: 5 })),
    ],
    must: ["Grandma and Grandpa", "10-year-old", "Nobody floats", "matte"],
    never: ["between their parents", "pet"],
  },
  {
    name: "5 adults, one in a wheelchair, park, restyle",
    themeId: "autumn-park",
    clothingMode: "restyle",
    cast: [
      photo(person("a person with short grey hair and a beard", "Dad")),
      photo(person("a person with grey hair in a bun", "Mom")),
      photo(person("a person with short dark hair", "Son")),
      photo(person("a person with long dark hair", "Daughter", { facing: "left" })),
      photo(person("a person with a shaved head", "Partner")),
    ],
    must: ["wheelchair", "don't match each other"],
    never: ["children", "child's head", "pet"],
  },
  {
    name: "an old print with 3 phone photos, Christmas, restyle",
    themeId: "christmas-magic",
    clothingMode: "restyle",
    cast: [
      photo(person("a person with short curled hair", "Grandma"), { oldPrint: true }),
      photo(person("a person with long dark hair", "Mom")),
      photo(person("a person with short dark hair", "Dad")),
      photo(person("a person with a long fringe", "Sister")),
    ],
    must: ["Image 1 is an old print", "printed dots", "off to one side"],
    never: ["child", "pet"],
  },
  {
    name: "8 with kids and a dog, formal studio, 16:9, restyle",
    themeId: "formal-classic",
    clothingMode: "restyle",
    aspectRatio: "16:9",
    cast: [
      photo(person("a person with white hair", "Grandma")),
      photo(person("a person with a white beard", "Grandpa")),
      photo(person("a person with long dark hair", "Mom")),
      photo(person("a person with short dark hair", "Dad")),
      photo(person("a child with short dark hair", "Son", { age: 12 })),
      photo(person("a child with long dark hair", "Daughter", { age: 9 })),
      photo(person("a child with curly dark hair", "Son", { age: 6 })),
      pet("a black labrador"),
    ],
    must: ["with a hand on it", "between their parents", "12-year-old", "matte"],
    never: [],
  },
  {
    name: "photo check failed, 4 people, living room",
    themeId: "cozy-fireplace",
    clothingMode: "restyle",
    personCount: 4,
    cast: null,
    must: ["Leave out anyone else", "child's head", "wheelchair"],
    never: [],
  },
  {
    name: "photo check failed, roles only, studio, own clothes",
    themeId: "studio-warm-beige",
    clothingMode: "preserve",
    cast: [
      photo(person("", "Mom"), { faces: 1 }),
      photo(person("", "Dad"), { faces: 1 }),
      photo(person("", "Son"), { faces: 1 }),
      photo(person("", "Daughter"), { faces: 1 }),
    ],
    must: ["between their parents"],
    never: ["pet"],
  },
]

// ── Run ──────────────────────────────────────────────────────────────────────
const args = process.argv.slice(2)
const printArg = args.find((a) => a.startsWith("--print"))
const printOnly = printArg?.includes("=") ? printArg.split("=")[1] : null
const save = args.includes("--save")

const words = (text) => text.split(/\s+/).filter(Boolean).length
// Matched from the start of a word, so "pet" finds "pets" but not "carpet".
const has = (text, phrase) => new RegExp(`(^|[^a-z])${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(text)

const baseline = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, "utf8")) : null
const now = { words: {}, warmLight: {} }
const failures = []

for (const sample of SAMPLES) {
  const imageCount = sample.cast ? sample.cast.length : sample.personCount
  const cast = sample.cast ? parseCast(sample.cast, imageCount) : null
  if (sample.cast && !cast) failures.push(`${sample.name}: the sample cast didn't parse`)
  const people = cast ? new Set(cast.flatMap((p) => p.people.map((x) => x.id))).size : sample.personCount
  const pets = cast ? cast.reduce((n, p) => n + p.pets.length, 0) : 0
  const prompt = buildAdvancedFamilyPortraitPrompt({
    themeId: sample.themeId,
    personCount: people,
    petCount: pets,
    aspectRatio: sample.aspectRatio ?? "4:3",
    clothingMode: sample.clothingMode,
    imageCount,
    cast,
  })
  now.words[sample.name] = words(prompt)

  const missing = [...ALWAYS, ...sample.must].filter((phrase) => !has(prompt, phrase))
  const unwanted = [...NEVER, ...sample.never].filter((phrase) => has(prompt, phrase))
  for (const phrase of missing) failures.push(`${sample.name}: missing "${phrase}"`)
  for (const phrase of unwanted) failures.push(`${sample.name}: should not say "${phrase}"`)
  const before = baseline?.words?.[sample.name]
  if (before !== undefined && now.words[sample.name] > before) {
    failures.push(`${sample.name}: ${now.words[sample.name]} words, longer than the baseline's ${before}`)
  }

  if (printArg && (!printOnly || sample.name.includes(printOnly))) {
    console.log(`\n━━ ${sample.name} (${now.words[sample.name]} words) ━━\n${prompt}\n`)
  }
}

// The colour fix after each render is skipped for warm light; a theme's light wording must not flip it by accident.
for (const theme of FAMILY_PORTRAIT_THEMES) {
  now.warmLight[theme.id] = isWarmLight(theme.lighting)
  const before = baseline?.warmLight?.[theme.id]
  if (before !== undefined && before !== now.warmLight[theme.id]) {
    failures.push(`theme ${theme.id}: warm-light colour handling changed from ${before} to ${now.warmLight[theme.id]}`)
  }
}

console.log("\nWords per prompt (baseline → now):")
for (const sample of SAMPLES) {
  const before = baseline?.words?.[sample.name]
  const after = now.words[sample.name]
  const change = before === undefined ? "new" : after === before ? "same" : `${after < before ? "" : "+"}${after - before}`
  console.log(`  ${String(before ?? "-").padStart(4)} → ${String(after).padStart(4)}  ${change.padEnd(5)} ${sample.name}`)
}

if (save) {
  // Only samples without a length yet are added; existing lengths and warm-light flags are never changed here.
  const merged = {
    words: { ...now.words, ...(baseline?.words ?? {}) },
    warmLight: { ...now.warmLight, ...(baseline?.warmLight ?? {}) },
  }
  writeFileSync(baselineFile, `${JSON.stringify(merged, null, 2)}\n`)
  console.log(`\nBaseline saved to ${path.relative(root, baselineFile)} (new samples only).`)
}

if (failures.length) {
  console.log(`\n${failures.length} problem(s):`)
  for (const f of failures) console.log(`  ✗ ${f}`)
  if (!save) process.exit(1)
} else {
  console.log("\nAll checks passed.")
}
