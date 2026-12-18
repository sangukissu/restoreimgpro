export type ThemeCategory =
  | "All"
  | "Studio"
  | "Formal"
  | "Cozy"
  | "Outdoor"
  | "Lifestyle"
  | "Retro"
  | "Christmas"
  | "Royal"
  | "Fine Art"

export type ClothingMode = "preserve" | "restyle"

/**
 * How the finished picture should read. "phone" for anything that happens at home or outdoors, "pro" for studio
 * and formal sessions; the rest are deliberate styles. The wording for each lives in prompt-builder.ts.
 */
export type PortraitLook = "phone" | "pro" | "mono" | "film-studio" | "film-snapshot" | "painting"

/** Most people and pets one portrait can hold, in total. The UI and /api/family-portrait both enforce it. */
export const MAX_PORTRAIT_SUBJECTS = 8

/**
 * Up to this many people and pets, faces hold up well. Past it, customers flag about twice as often (30 days to
 * 18 Dec 2026: 17% for 2-6, 37% for 7-8; 56% when 7-8 sat on a rug). So bigger groups always stand (prompt-builder),
 * and the page, pricing and payment notes say so before anyone pays.
 */
export const BEST_LIKENESS_MAX = 6

/**
 * The prompt fields are pasted into one sentence each, so keep them short and plain. Write them as a real family
 * would describe the photo, never as an advert: words like "breathtaking", "vibrant", "dramatic", "high-end",
 * "professional" or "editorial" are what make results look AI-made.
 */
export interface FamilyPortraitTheme {
  id: string
  name: string
  category: ThemeCategory
  description: string
  badge?: string
  previewColor: string
  defaultClothingMode: ClothingMode
  /** Where the photo is taken, continuing "Create one new picture of this family together, ...". */
  environment: string
  /** Used when the customer picks "Match the setting". Every theme needs one. */
  outfit: string
  /** The light, as a short phrase. */
  lighting: string
  /** How the group is arranged, as one sentence without a final full stop. Empty uses the default group. */
  compositionHint: string
  /**
   * With children or pets in the group, the scene is staged so nobody floats: on a seated scene the adults sit on
   * this, with the little ones on their laps; leave it out for a standing scene (beach, street, snow), where the
   * adults stand at their true height and carry the little ones. A bench belongs in a studio, never on a beach.
   */
  seatedOn?: string
  /** The setting without its seat, for groups past BEST_LIKENESS_MAX, who stand. Only where `environment` names one. */
  standingEnvironment?: string
  look: PortraitLook
  /**
   * Taken outside. A phone's deep focus keeps a room behind the family sharp, which reads as real; outdoors the same
   * words gave a beach whose sea was sharper than the faces (10 Dec 2026), so distance is softened instead.
   */
  outdoors?: boolean
}

const STUDIO_LIGHT = "soft studio light from the front-left, with gentle fill."

export const FAMILY_PORTRAIT_THEMES: FamilyPortraitTheme[] = [
  // ── Original Studio Backgrounds (proven high face-match) ──────────────
  {
    id: "studio-matte-black",
    name: "Matte Black",
    category: "Studio",
    description: "Classic matte charcoal seamless backdrop with soft falloff — your proven studio favourite.",
    badge: "Proven",
    previewColor: "from-gray-950 via-gray-900 to-black",
    defaultClothingMode: "preserve",
    environment: "in front of a plain charcoal studio backdrop that fades to near-black at the edges",
    outfit: "Coordinated clothes in solid black, white, grey and denim, with no logos.",
    lighting: STUDIO_LIGHT,
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "studio-neutral-gray",
    name: "Neutral Gray",
    category: "Studio",
    description: "Even-toned mid-gray seamless paper with slight vignette.",
    previewColor: "from-gray-700 via-gray-600 to-gray-800",
    defaultClothingMode: "preserve",
    environment: "in front of a plain mid-grey studio paper backdrop, slightly darker at the corners",
    outfit: "Coordinated clothes in solid navy, white, grey and denim, with no logos.",
    lighting: STUDIO_LIGHT,
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "studio-warm-beige",
    name: "Warm Beige",
    category: "Studio",
    description: "Light warm beige high-key look with soft shadows.",
    previewColor: "from-amber-200 via-orange-100 to-yellow-100",
    defaultClothingMode: "preserve",
    environment: "in front of a plain light warm-beige studio backdrop",
    outfit: "Soft neutral clothes in cream, oatmeal, white and light denim, with no logos.",
    lighting: "bright, soft studio light with very gentle shadows.",
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "studio-gradient",
    name: "Subtle Gradient",
    category: "Studio",
    description: "Faint center-weighted gradient from dark to light.",
    previewColor: "from-slate-800 via-slate-500 to-slate-300",
    defaultClothingMode: "preserve",
    environment: "in front of a plain grey studio backdrop, a little lighter behind them and darker towards the edges",
    outfit: "Coordinated clothes in solid navy, grey, cream and denim, with no logos.",
    lighting: STUDIO_LIGHT,
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "studio-dark-brown",
    name: "Dark Brown Vignette",
    category: "Studio",
    description: "Classic dark brown background with a gentle vignette.",
    badge: "Original",
    previewColor: "from-amber-950 via-yellow-950 to-stone-950",
    defaultClothingMode: "preserve",
    environment: "in front of a plain dark-brown painted studio backdrop, darker towards the edges",
    outfit: "Warm neutral clothes in cream, camel, brown and denim, with no logos.",
    lighting: STUDIO_LIGHT,
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "studio-bokeh",
    name: "Gentle Bokeh",
    category: "Studio",
    description: "Abstract shallow depth-of-field bokeh with soft circular highlights.",
    previewColor: "from-emerald-950 via-teal-900 to-cyan-950",
    defaultClothingMode: "preserve",
    environment: "with small warm lights and dark greenery far behind them, blurred into soft round dots",
    outfit: "Coordinated casual clothes in cream, olive and denim, with no logos.",
    lighting: STUDIO_LIGHT,
    compositionHint: "",
    seatedOn: "a low wooden bench",
    look: "pro",
  },

  // ── Themed Presets ────────────────────────────────────────────────────
  {
    id: "formal-classic",
    name: "Classic Studio Formal",
    category: "Formal",
    description: "Tailored dark suits and formal evening gowns against a timeless seamless studio backdrop.",
    badge: "Popular",
    previewColor: "from-slate-900 via-slate-800 to-zinc-900",
    defaultClothingMode: "restyle",
    environment: "in front of a plain dark-grey studio backdrop",
    outfit: "Formal clothes: dark suits with ties for men and boys, simple dark evening dresses or trouser suits for women and girls.",
    lighting: STUDIO_LIGHT,
    compositionHint: "Older people and anyone holding a little one sit; everyone else stands close around them",
    seatedOn: "a low upholstered bench",
    look: "pro",
  },
  {
    id: "cozy-fireplace",
    name: "Cozy Living Room",
    category: "Cozy",
    description: "Warm cable-knit sweaters gathered around a glowing fireplace in a cozy timber home.",
    badge: "Trending",
    previewColor: "from-orange-950 via-amber-900 to-stone-900",
    defaultClothingMode: "restyle",
    environment: "in their lived-in living room, with a worn sofa and a lit fireplace to one side, only a clock and two candles on the mantel",
    outfit: "Cosy knitwear and jeans in everyday colours that don't match each other.",
    lighting: "warm lamp light and the glow of the fire.",
    compositionHint: "They sit close together on and around the sofa",
    seatedOn: "the sofa",
    standingEnvironment: "in their lived-in living room, with a lit fireplace to one side, only a clock and two candles on the mantel",
    look: "phone",
  },
  {
    id: "kitchen-baking",
    name: "Kitchen Baking",
    category: "Lifestyle",
    description: "Baking together at a sunlit marble kitchen island in matching linen aprons.",
    previewColor: "from-stone-700 via-stone-800 to-neutral-900",
    defaultClothingMode: "restyle",
    environment: "in a bright home kitchen, with a marble counter, mixing bowls, a little spilt flour and a tray of cookies",
    outfit: "Casual clothes with plain linen aprons.",
    lighting: "morning daylight from the kitchen window.",
    compositionHint: "They stand together behind the kitchen counter, a couple of them holding a whisk or rolling pin",
    look: "phone",
  },
  {
    id: "bed-jump",
    name: "Bed Jump Fun",
    category: "Lifestyle",
    description: "Playful morning energy jumping on a plush white bed in matching pajamas.",
    previewColor: "from-blue-950 via-indigo-900 to-slate-900",
    defaultClothingMode: "restyle",
    environment: "on a big bed with a rumpled white duvet and pillows in a bright bedroom",
    outfit: "Matching cotton pyjama sets.",
    lighting: "morning daylight through thin white curtains.",
    compositionHint: "They sit and kneel together on the bed in the middle of a playful pillow fight",
    seatedOn: "the bed",
    standingEnvironment: "in a bright bedroom, beside a big bed with a rumpled white duvet and pillows",
    look: "phone",
  },
  {
    id: "autumn-park",
    name: "Autumn Park Walk",
    category: "Outdoor",
    description: "Golden hour foliage under oak trees with fall trench coats and plaid scarves.",
    badge: "Popular",
    previewColor: "from-amber-900 via-orange-950 to-stone-900",
    defaultClothingMode: "restyle",
    environment: "on a park path in autumn, with orange and yellow trees and fallen leaves",
    outfit: "Autumn coats, jumpers and scarves in everyday colours that don't match each other, with boots.",
    lighting: "late-afternoon sun low behind the trees.",
    compositionHint: "They gather close together on the path",
    look: "phone",
    outdoors: true,
  },
  {
    id: "beach-sunset",
    name: "Golden Beach Sunset",
    category: "Outdoor",
    description: "Linen outfits and ocean breeze against a glowing pink and gold coastal sky.",
    previewColor: "from-rose-950 via-orange-900 to-amber-950",
    defaultClothingMode: "restyle",
    environment: "on a sandy beach at sunset, with small waves behind them",
    outfit: "Light linen and cotton summer clothes in everyday colours that don't match each other, barefoot.",
    lighting: "the low sunset sun off to one side: warm light on one side of their faces and hair, soft shadow on the other, and the sky a little washed out, the way a phone exposes for faces.",
    compositionHint: "They gather close together on the sand in a moment between poses, not a line-up",
    look: "phone",
    outdoors: true,
  },
  {
    id: "wildflower-meadow",
    name: "Wildflower Meadow",
    category: "Outdoor",
    description: "A relaxed family portrait among soft meadow flowers in warm late-afternoon light.",
    previewColor: "from-amber-700 via-rose-700 to-emerald-900",
    defaultClothingMode: "restyle",
    environment: "in an open meadow with wildflowers and trees in the distance",
    outfit: "Simple casual clothes in everyday colours that don't match each other.",
    lighting: "warm late-afternoon sun.",
    compositionHint: "They stand and sit close together in the grass",
    seatedOn: "a blanket in the grass",
    look: "phone",
    outdoors: true,
  },
  {
    id: "boho-meadow",
    name: "Boho Meadow",
    category: "Outdoor",
    description: "Earth-toned bohemian styling in a quiet sunlit grassland setting.",
    previewColor: "from-stone-700 via-amber-800 to-olive-950",
    defaultClothingMode: "restyle",
    environment: "in a field of tall pale grass with trees in the distance",
    outfit: "Loose, earthy clothes in rust, ivory, olive and brown, with no hats.",
    lighting: "soft golden daylight.",
    compositionHint: "They gather close together in the grass",
    look: "phone",
    outdoors: true,
  },
  {
    id: "poolside-summer",
    name: "Poolside Summer",
    category: "Lifestyle",
    description: "Bright family poolside energy with clean water tones and natural summer smiles.",
    previewColor: "from-cyan-500 via-sky-700 to-teal-900",
    defaultClothingMode: "restyle",
    environment: "beside a backyard swimming pool with a stone edge and a green garden behind",
    outfit: "Swimwear with light cover-ups in everyday colours that don't match each other.",
    lighting: "bright midday daylight.",
    compositionHint: "They sit close together on the pool edge",
    seatedOn: "the pool edge",
    look: "phone",
    outdoors: true,
  },
  {
    id: "urban-street",
    name: "Urban Street",
    category: "Lifestyle",
    description: "Polished city style on a quiet street with softly blurred architecture.",
    previewColor: "from-zinc-700 via-stone-600 to-slate-900",
    defaultClothingMode: "restyle",
    environment: "on a quiet city sidewalk lined with old brick buildings",
    outfit: "Smart-casual city clothes.",
    lighting: "soft daylight on an overcast day.",
    compositionHint: "They gather close together on the sidewalk",
    look: "phone",
    outdoors: true,
  },
  {
    id: "scenic-road-trip",
    name: "Scenic Road Trip",
    category: "Lifestyle",
    description: "A relaxed travel portrait beside a parked vintage car at a scenic overlook.",
    previewColor: "from-sky-700 via-orange-700 to-stone-900",
    defaultClothingMode: "restyle",
    environment: "at a roadside viewpoint, with desert mountains and a parked vintage convertible behind them",
    outfit: "Casual travel clothes in everyday colours that don't match each other.",
    lighting: "clear late-morning daylight.",
    compositionHint: "They gather close together in front of the parked car",
    look: "phone",
    outdoors: true,
  },
  {
    id: "rooftop-evening",
    name: "Rooftop Evening",
    category: "Lifestyle",
    description: "An intimate twilight gathering under warm string lights and a distant skyline.",
    previewColor: "from-violet-950 via-orange-900 to-slate-950",
    defaultClothingMode: "restyle",
    environment: "on a rooftop terrace at dusk, with string lights overhead and a city skyline in the distance",
    outfit: "Evening smart-casual clothes in everyday colours that don't match each other.",
    lighting: "warm string lights and the last of the daylight.",
    compositionHint: "They stand and sit together around a small table",
    seatedOn: "the chairs around the small table",
    look: "phone",
    outdoors: true,
  },
  // ── Christmas (listed first from 1 Nov to 31 Dec, see getOrderedThemes) ──
  {
    id: "christmas-pajamas",
    name: "Christmas Morning Pajamas",
    category: "Christmas",
    description: "Matching plaid pajamas by the tree on Christmas morning, presents half-opened in soft window light.",
    previewColor: "from-red-900 via-rose-950 to-emerald-950",
    defaultClothingMode: "restyle",
    environment: "in their living room on Christmas morning, with a lit tree, presents and torn wrapping paper on the rug",
    outfit: "Matching red-and-green tartan flannel pyjamas; a pet may wear a matching plaid bandana.",
    lighting: "morning window light and the tree lights.",
    compositionHint: "They sit close together on the rug in front of the tree, children in front",
    seatedOn: "the rug in front of the tree",
    look: "phone",
  },
  {
    id: "christmas-magic",
    name: "Christmas Holiday",
    category: "Christmas",
    description: "Festive red & green holiday sweaters beside a towering decorated pine tree with fairy lights.",
    badge: "Seasonal",
    previewColor: "from-emerald-950 via-red-950 to-stone-900",
    defaultClothingMode: "restyle",
    environment: "in their own lived-in living room at Christmas, with a decorated tree off to one side, a few wrapped presents and a worn sofa",
    outfit: "Red and dark-green Christmas jumpers or tartan shirts.",
    lighting: "warm lamp light and the tree lights.",
    compositionHint: "They sit and stand together beside the tree",
    seatedOn: "the rug beside the tree",
    standingEnvironment: "in their own lived-in living room at Christmas, with a decorated tree off to one side and a few wrapped presents",
    look: "phone",
  },
  {
    id: "christmas-studio-card",
    name: "Christmas Card Studio",
    category: "Christmas",
    description: "A clean studio set with a small lit tree and smart holiday clothes, composed to print on a card.",
    previewColor: "from-emerald-950 via-stone-800 to-red-950",
    defaultClothingMode: "restyle",
    environment: "in front of a cream studio backdrop, with a small lit Christmas tree and a few presents to one side",
    outfit: "Smart holiday clothes in deep green, burgundy, cream and charcoal.",
    lighting: STUDIO_LIGHT,
    compositionHint: "Older people and anyone holding a little one sit; everyone else stands close around them",
    seatedOn: "a low wooden bench",
    look: "pro",
  },
  {
    id: "christmas-tree-farm",
    name: "Christmas Tree Farm",
    category: "Christmas",
    description: "Flannel, boots and rows of fir trees, choosing this year's Christmas tree together.",
    previewColor: "from-emerald-900 via-green-950 to-stone-900",
    defaultClothingMode: "restyle",
    environment: "at a Christmas tree farm on a cold afternoon, with rows of fir trees, frost on the ground and a freshly cut tree beside them",
    outfit: "Flannel shirts, quilted vests, wool coats, jeans and boots, in everyday colours that don't match each other.",
    lighting: "low winter sun behind the trees.",
    compositionHint: "They gather close together between the rows of trees",
    look: "phone",
    outdoors: true,
  },
  {
    id: "winter-snow-day",
    name: "Winter Snow Day",
    category: "Christmas",
    description: "A cheerful snowy portrait beside a classic family-built snowman.",
    previewColor: "from-slate-300 via-blue-600 to-indigo-950",
    defaultClothingMode: "restyle",
    environment: "in a snowy park, with a snowman beside them and evergreen trees in the distance",
    outfit: "Winter coats in everyday colours that don't match each other, with scarves and hats kept off the face.",
    lighting: "soft overcast winter daylight.",
    compositionHint: "They gather close together next to the snowman",
    look: "phone",
    outdoors: true,
  },
  // ── End of Christmas ──
  {
    id: "black-white-fineart",
    name: "Fine Art Monochrome",
    category: "Fine Art",
    description: "Dramatic high-contrast black and white portrait photography with deep shadows.",
    previewColor: "from-black via-zinc-900 to-neutral-900",
    defaultClothingMode: "restyle",
    environment: "in front of a plain black backdrop",
    outfit: "Simple black and charcoal tops.",
    lighting: "one large soft light from the side, with deep shadows on the other side.",
    compositionHint: "They are in a close group, heads near each other",
    seatedOn: "a low wooden bench",
    look: "mono",
  },
  {
    id: "vintage-oil-painting",
    name: "Vintage Oil Canvas",
    category: "Fine Art",
    description: "Classic Renaissance oil painting style with textured canvas brushwork and rich tones.",
    previewColor: "from-yellow-950 via-stone-900 to-amber-950",
    defaultClothingMode: "restyle",
    environment: "in front of a dark brown painted background",
    outfit: "19th-century clothes: waistcoats, linen blouses and tailored jackets.",
    lighting: "warm light from one side, as in an old master portrait.",
    compositionHint: "They are arranged in a classic triangular group",
    seatedOn: "an upholstered settee",
    look: "painting",
  },
]

/**
 * Retired from the picker on 2026-11-18: modern faces in a period setting always read as a costume. Kept so
 * old saved settings and links still resolve.
 */
const RETIRED_THEMES: FamilyPortraitTheme[] = [
  // Retired 2026-12-10 for the same reason: customers said velvet gowns in a palace looked fake.
  {
    id: "royal-palace",
    name: "European Royal",
    category: "Royal",
    description: "Opulent mahogany palace hall with velvet gowns, golden chandeliers, and oil-painting warmth.",
    badge: "Premium",
    previewColor: "from-amber-950 via-amber-900 to-yellow-950",
    defaultClothingMode: "restyle",
    environment: "in the old drawing room of a historic country house, with wood panelling, gilt-framed landscape paintings and heavy curtains",
    outfit: "Formal velvet jackets and waistcoats for men and boys, long velvet or silk gowns for women and girls, in deep blue, green and burgundy.",
    lighting: "daylight from a tall window on one side, plus a warm chandelier.",
    compositionHint: "Older family members sit in two armchairs and everyone else stands close behind them",
    seatedOn: "two armchairs",
    look: "pro",
  },
  {
    id: "christmas-retro-morning",
    name: "Retro Christmas Morning",
    category: "Christmas",
    description: "A 1980s Christmas-morning snapshot: on-camera flash, a tinsel tree and wood-panelled walls.",
    previewColor: "from-orange-900 via-amber-950 to-red-950",
    defaultClothingMode: "restyle",
    environment: "in a 1980s living room on Christmas morning, with wood-panelled walls, a tinsel tree with big coloured bulbs, a plaid sofa and wrapping paper on the carpet",
    outfit: "1980s Christmas jumpers, corduroy and flannel pyjamas.",
    lighting: "direct on-camera flash.",
    compositionHint: "They sit together on the sofa and the floor by the tree",
    seatedOn: "the sofa",
    standingEnvironment: "in a 1980s living room on Christmas morning, with wood-panelled walls, a tinsel tree with big coloured bulbs and wrapping paper on the carpet",
    look: "film-snapshot",
  },
  {
    id: "retro-80s",
    name: "Retro Vintage 80s",
    category: "Retro",
    description: "Vintage 1980s studio portrait aesthetic with soft laser background effects and classic denim.",
    previewColor: "from-purple-950 via-indigo-950 to-blue-950",
    defaultClothingMode: "restyle",
    environment: "in front of a 1980s portrait-studio backdrop with a mottled blue and pink cloud pattern",
    outfit: "1980s clothes: denim jackets, patterned jumpers and shoulder-padded suits.",
    lighting: "soft studio light.",
    compositionHint: "They pose in a classic stacked studio group, heads at different heights",
    seatedOn: "a carpeted posing bench",
    look: "film-studio",
  },
]

/** November and December: the weeks people make Christmas cards and photos. */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth()
  return month === 10 || month === 11
}

/**
 * Themes in picker order. During the Christmas season the Christmas themes move to the front
 * (keeping their own order), which also puts the Christmas chip right after "All". The rest of the
 * year the list is unchanged, so nothing needs reverting after the holidays.
 */
export function getOrderedThemes(date: Date = new Date()): FamilyPortraitTheme[] {
  if (!isChristmasSeason(date)) return FAMILY_PORTRAIT_THEMES
  return [
    ...FAMILY_PORTRAIT_THEMES.filter((t) => t.category === "Christmas"),
    ...FAMILY_PORTRAIT_THEMES.filter((t) => t.category !== "Christmas"),
  ]
}

export function getThemeById(id: string): FamilyPortraitTheme {
  return FAMILY_PORTRAIT_THEMES.find((t) => t.id === id) || RETIRED_THEMES.find((t) => t.id === id) || FAMILY_PORTRAIT_THEMES[0]
}
