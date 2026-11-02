import { Frame, Lock, ScanFace, Wallet } from "lucide-react"
import { FEATURE_CREDIT_COSTS, STARTER_PLAN } from "@/lib/pricing"
import { PRIVACY_COPY } from "@/lib/site-copy"
import { FAMILY_PORTRAIT_THEMES } from "@/lib/family-portrait/themes"
import { SECTION, COLUMN, SectionHead } from "@/components/landing/section-head"

const THEME_COUNT = FAMILY_PORTRAIT_THEMES.length
const PORTRAIT_CREDITS = FEATURE_CREDIT_COSTS.familyPortrait.credits
const STARTER_PORTRAITS = Math.floor(STARTER_PLAN.credits / PORTRAIT_CREDITS)
const REASONS = [
  { icon: ScanFace, badge: "Likeness-first", title: "One composed scene—not a pasted collage", description: "BringBack builds true AI family photos from your references—one shared scene with unified lighting, color, and perspective. Faces stay recognizable, and the result feels like a real family sitting together, not cutouts on a background." },
  { icon: Frame, badge: "Real controls", title: `${THEME_COUNT} styles & flexible canvas ratios`, description: "Pick a tested studio, outdoor, lifestyle, seasonal, formal, retro, royal, or fine-art direction. Preserve clothing or match it to the theme, set people and pet counts, and choose 1:1, 3:4, 4:3, or 16:9 for the group." },
  { icon: Wallet, badge: "Fair pricing", title: "Studio-session quality without the session cost", description: `A multi-subject photoshoot can run hundreds of dollars. Family portrait costs ${PORTRAIT_CREDITS} credits—the ${STARTER_PLAN.priceDisplay} ${STARTER_PLAN.name} includes ${STARTER_PLAN.credits} credits (up to ${STARTER_PORTRAITS} portraits). Pay once; credits never expire.` },
  { icon: Lock, badge: "Your media", title: "Private family photos, under your control", description: PRIVACY_COPY.short },
]

export default function FamilyPortraitUseCases() {
  return (
    <section id="why-bringback" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Why BringBack" title={["One shared scene.", "Every detail considered."]} lead="Not another generic merge app. True group composition, real creative controls, transparent credits, and private results you control in My Media." />
        <div className="mt-12 grid gap-3 sm:mt-16 lg:grid-cols-12">
          {REASONS.map((item, index) => {
            const Icon = item.icon
            return (
              <article key={item.title} className={`${index === 0 || index === 3 ? "lg:col-span-7" : "lg:col-span-5"} flex min-h-[250px] flex-col justify-between plate-corners bg-surface-2 p-6 sm:p-8`}>
                <div className="flex items-center justify-between gap-4"><Icon className="size-5 text-ink-5" strokeWidth={1.6} /><span className="text-[12px] font-medium text-ink-6">{item.badge}</span></div>
                <div className="mt-10 max-w-xl"><h3 className="!text-[23px] !leading-[1.25]">{item.title}</h3><p className="bb-copy mt-3">{item.description}</p></div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
