#!/usr/bin/env node
/**
 * Regenerates config/sitemap-lastmod.json — the per-page "last modified" dates
 * that app/sitemap.ts emits for static pages.
 *
 *   npm run sitemap:lastmod
 *
 * Each sitemap path maps to the source files that hold that page's CONTENT.
 * The date written is the most recent commit touching any of them. Shared
 * chrome (Navbar, Footer, layout) is deliberately excluded: a footer tweak is
 * not a content change, and Google stops trusting lastmod that moves without
 * the page meaningfully changing.
 *
 * Run it before committing page content changes. It needs full git history,
 * which is why the dates are committed as JSON instead of computed during the
 * Vercel build (Vercel clones shallowly).
 *
 * Not covered here, because they carry their own dates:
 *   - blog posts      → WordPress `modifiedGmt` (fetched at request time)
 *   - compare pages   → `lastUpdated` in lib/comparedata.ts (shown on the page)
 */
import { execFileSync } from "node:child_process"
import { writeFileSync } from "node:fs"

const LANDING_HOME = [
  "app/page.tsx",
  "components/landing/Hero.tsx",
  "components/landing/HeroFilm.tsx",
  "components/landing/Benefits.tsx",
  "components/landing/Comparison.tsx",
  "components/landing/FAQ.tsx",
  "components/landing/FeatureDirectory.tsx",
  "components/landing/HowItWorks.tsx",
  "components/landing/NostalgicHug.tsx",
  "components/landing/PhotoAnimation.tsx",
  "components/landing/Pricing.tsx",
  "components/landing/Services.tsx",
  "components/landing/Showcase.tsx",
  "components/landing/WhyUs.tsx",
]

const KEYWORD_PAGE_SOURCES = [
  ":(literal)app/features/[slug]/page.tsx",
  "lib/featuresdata.ts",
  ":(literal)app/app/[slug]/page.tsx",
  "lib/appdata.ts",
]

const LOCALIZED_SOURCES = [":(literal)app/[lang]", "lib/countrypages.ts", "lib/localized"]

/** sitemap path → content source pathspecs (git wildcards allowed). */
const ROUTE_SOURCES = {
  "/": LANDING_HOME,
  "/old-photo-restoration": ["app/old-photo-restoration", "components/old-photo-restoration"],
  "/ai-photo-animation": ["app/ai-photo-animation", "components/ai-photo-animation", "components/pages/animate-*", "lib/animation-videos.ts", "public/videos/thumbs"],
  "/ai-family-portrait": ["app/ai-family-portrait", "components/ai-family-portrait"],
  "/ai-christmas-family-photo": ["app/ai-christmas-family-photo", "components/ai-christmas-family-photo", "lib/christmas-family-photo.ts"],
  "/christmas-memorial-family-photo": ["app/christmas-memorial-family-photo", "lib/christmas-memorial-page.ts"],
  "/christmas-card-maker": ["app/christmas-card-maker", "components/christmas-card", "lib/christmas-card"],
  "/restore-old-photo-christmas-gift": ["app/restore-old-photo-christmas-gift", "lib/restore-christmas-gift-page.ts", "public/christmas-gift-note.pdf"],
  "/christmas-offer": ["app/christmas-offer", "lib/christmas-offer.ts", "lib/pricing.ts"],
  "/add-person-to-photo": ["app/add-person-to-photo", "components/add-person"],
  "/remove-person-from-photo": ["app/remove-person-from-photo", "components/remove-person"],
  "/colorize-photos": ["app/colorize-photos", "components/pages/colorize-*"],
  "/denoise-photos": ["app/denoise-photos", "components/pages/denoise-*", "components/pages/deblur-*"],
  "/pricing": ["app/pricing", "lib/pricing.ts"],
  "/features": ["app/features/page.tsx"],
  "/examples": ["app/examples"],
  "/compare": ["app/compare/page.tsx"],
  "/guides": ["app/guides/page.tsx"],
  "/guides/scan-family-photos-safely": ["app/guides/scan-family-photos-safely"],
  "/guides/restore-only-vs-colorize": ["app/guides/restore-only-vs-colorize"],
  "/guides/why-ai-changes-faces": ["app/guides/why-ai-changes-faces"],
  "/guides/choose-source-photos-for-likeness": ["app/guides/choose-source-photos-for-likeness"],
  "/guides/subtle-vs-exaggerated-animation": ["app/guides/subtle-vs-exaggerated-animation"],
  "/guides/family-photo-metadata-checklist": ["app/guides/family-photo-metadata-checklist"],
  "/restoration-benchmark": ["app/restoration-benchmark"],
  "/methodology": ["app/methodology"],
  "/about": ["app/about"],
  "/editorial-policy": ["app/editorial-policy"],
  "/privacy": ["app/privacy"],
  "/terms": ["app/terms"],
  "/refunds": ["app/refunds"],
  // Shared-source groups: every page in the group gets the group's date.
  "@keyword-pages": KEYWORD_PAGE_SOURCES,
  "@localized-pages": LOCALIZED_SOURCES,
}

function lastCommitDate(pathspecs) {
  // Uncommitted content (including a brand-new page) ships with the next commit.
  const pending = execFileSync("git", ["status", "--porcelain", "--", ...pathspecs], { encoding: "utf8" }).trim()
  if (pending) return new Date().toLocaleDateString("en-CA")

  const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...pathspecs], {
    encoding: "utf8",
  }).trim()
  if (!out) throw new Error(`No git history for: ${pathspecs.join(", ")}`)
  return out
}

const isShallow =
  execFileSync("git", ["rev-parse", "--is-shallow-repository"], { encoding: "utf8" }).trim() === "true"
if (isShallow) {
  console.error("Refusing to run on a shallow clone — dates would be wrong. Run `git fetch --unshallow` first.")
  process.exit(1)
}

const dates = {}
for (const [route, sources] of Object.entries(ROUTE_SOURCES)) {
  dates[route] = lastCommitDate(sources)
}

const output = {
  _readme:
    "Generated by scripts/update-sitemap-lastmod.mjs (npm run sitemap:lastmod). Do not hand-edit; re-run after changing page content.",
  pages: dates,
}

writeFileSync(new URL("../config/sitemap-lastmod.json", import.meta.url), JSON.stringify(output, null, 2) + "\n")
console.log(`Wrote ${Object.keys(dates).length} entries to config/sitemap-lastmod.json`)
