import Link from "next/link"
import { SeasonalNote } from "@/components/site/seasonal-note"
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Download,
  Heart,
  Palette,
  Image as ImageIcon,
  Camera,
  Layers,
  History,
  Gift,
  Printer,
  Globe,
  Sun,
  Wallet,
  Minimize,
  Grid,
  Mouse,
  Maximize,
  Layout,
  Users,
  Shield,
  Smartphone,
  Star,
  Upload,
  XCircle,
  Zap,
} from "lucide-react"
import type { AppPageData } from "@/lib/appdata"
import type { FeaturePageData } from "@/lib/featuresdata"
import { FAQ } from "@/components/landing/FAQ"
import { Pricing } from "@/components/landing/Pricing"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { ArrowChip, PRIMARY } from "@/components/site/plates"
import { ProofSection } from "@/components/proof/proof-section"
import type { ProofToolId } from "@/lib/proof-videos"

/** Feature pages that show a tool's real-run video under How it works. */
const PROOF_BY_SLUG: Record<string, ProofToolId> = {
  "/features/add-deceased-loved-one-to-photo": "add-person",
  "/features/animate-deceased-loved-one-photo": "animate",
  "/app/back-to-life-photo-app": "animate",
}

const iconMap: Record<string, React.ElementType> = {
  Heart,
  Palette,
  Image: ImageIcon,
  Camera,
  Layers,
  History,
  Gift,
  Printer,
  Cloud,
  Globe,
  Sun,
  Wallet,
  Minimize,
  Grid,
  Mouse,
  Maximize,
  Layout,
  Zap,
  Clock,
  Shield,
  Users,
}

const fallbackVideoBySlug: Record<string, string> = {
  "back-to-life-photo-app": "/videos/gentle-smile.mp4",
  "make-pictures-smile": "/videos/smile-and-look.mp4",
  "animate-old-photos": "/videos/blink-tilt-animation.mp4",
  "sharpen-wedding-photos": "/videos/warm-gaze.mp4",
}

type MarketingPageData = FeaturePageData | AppPageData

type MediaProps = {
  src: string
  label: string
  video?: boolean
  poster?: string
  className?: string
}

function Media({ src, label, video = src.endsWith(".mp4"), poster, className = "aspect-[4/3]" }: MediaProps) {
  return (
    <figure className="min-w-0">
      <div className={`relative overflow-hidden plate-corners-sm bg-surface-2 ${className}`}>
        {video ? (
          <video src={src} poster={poster} controls preload="metadata" playsInline className="absolute inset-0 size-full object-cover" />
        ) : (
          <img src={src} alt={label} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        )}
      </div>
      <figcaption className="mt-2.5 text-center text-[13px] font-medium text-ink-6">{label}</figcaption>
    </figure>
  )
}

function QualitySection({ page, variant }: { page: MarketingPageData; variant: "feature" | "app" }) {
  const quality = page.qualityAnalysis
  if (!quality) {
    return (
      <section id="quality-analysis" className={SECTION}>
        <div className={COLUMN}>
          <SectionHead eyebrow="Professional quality" title={["Real results.", "Reviewed carefully."]} lead="See how BringBack brings elements together naturally, then compare the result with your original." />
          <div className={`${BODY_GAP} grid gap-3 sm:grid-cols-2 sm:gap-4`}>
            {page.showcaseCaptions.map((item) => (
              <article key={item.caption} className="plate-corners bg-surface-2 p-6 sm:p-7">
                <div className="mb-3 text-[13px] font-medium text-ink-6">{item.beforeLabel} → {item.afterLabel}</div>
                <h3>{item.caption}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>
    )
  }

  const slug = page.slug.split("/").filter(Boolean).at(-1) || ""
  const isWeddingSharpenPage = slug === "sharpen-wedding-photos"
  const outputIsVideo = quality.visuals.output.src.endsWith(".mp4")
  const videoSrc = variant === "app" && !isWeddingSharpenPage
    ? outputIsVideo
      ? quality.visuals.output.src
      : fallbackVideoBySlug[slug] || "/videos/video-animation.mp4"
    : null
  const outputSrc = videoSrc || quality.visuals.output.src
  const outputPoster = "poster" in quality.visuals.output ? quality.visuals.output.poster : undefined
  const relatedLink = "relatedLink" in quality ? quality.relatedLink : undefined

  return (
    <section id="quality-analysis" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          eyebrow={variant === "app" ? "Feature deep dive" : outputIsVideo ? "Restrained memorial motion" : "Professional spatial harmonization"}
          title={[quality.heading, ""]}
          lead={quality.subheading}
        />

        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-3 sm:p-5`}>
          <div className={`grid items-start gap-4 sm:grid-cols-2 ${quality.visuals.inputs.length > 2 ? "lg:grid-cols-4" : ""}`}>
            {quality.visuals.inputs.map((input) => {
              const ratio = "aspectRatio" in input ? input.aspectRatio : undefined
              return (
                <Media
                  key={`${input.src}-${input.label}`}
                  src={input.src}
                  label={input.label}
                  className={ratio === "3/4" ? "aspect-[3/4]" : ratio === "1/1" ? "aspect-square" : ratio === "16/9" ? "aspect-video" : "aspect-[4/3]"}
                />
              )
            })}
          </div>
          <div className="my-6 flex items-center gap-3 sm:my-8">
            <div className="h-px flex-1 bg-edge/15" />
            <span className="inline-flex items-center gap-2 text-[13px] font-medium text-ink-6">{variant === "app" || outputIsVideo ? "Generated result" : "Harmonized result"} <ArrowRight className="size-3.5 rotate-90 text-primary" /></span>
            <div className="h-px flex-1 bg-edge/15" />
          </div>
          <Media
            src={outputSrc}
            label={quality.visuals.output.label}
            video={Boolean(videoSrc) || outputIsVideo}
            poster={outputPoster}
            className={variant === "feature" && "aspectRatio" in quality.visuals.output && quality.visuals.output.aspectRatio === "4/3" ? "aspect-[4/3]" : "aspect-video"}
          />
          {videoSrc || outputIsVideo ? <p className="mt-3 text-center text-[13px] text-ink-6">Use the play button to preview motion quality before you continue.</p> : null}
        </div>

        <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {quality.features.map((feature, index) => (
            <article key={feature.title} className="plate-corners bg-surface-2 p-6">
              <div className="mb-8 flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Check className="size-4" /></span>
                <span className="text-[13px] tabular-nums text-ink-7">0{index + 1}</span>
              </div>
              <h3>{feature.title}</h3>
              <p className="bb-copy bb-copy-sm mt-2">{feature.description}</p>
            </article>
          ))}
        </div>
        {relatedLink ? (
          <p className="mt-8 text-center text-[14px] leading-relaxed text-ink-6">
            {relatedLink.lead}{" "}
            <Link href={relatedLink.href} className="font-medium text-ink underline decoration-edge/30 underline-offset-4">{relatedLink.label} →</Link>
          </p>
        ) : null}
      </div>
    </section>
  )
}

function AppStoreSection({
  friction,
  ctaHref = "/dashboard/animate",
}: {
  friction: NonNullable<AppPageData["appStoreFriction"]>
  ctaHref?: string
}) {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="No install required" title={[friction.heading, ""]} lead={friction.body} />
        <div className={`${BODY_GAP} grid gap-3 md:grid-cols-2 sm:gap-4`}>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <Smartphone className="mb-8 size-5 text-ink-6" strokeWidth={1.6} />
            <h3>Typical App Store friction</h3>
            <ul className="mt-5 list-none space-y-4 p-0">
              <li className="flex items-start justify-between gap-5 border-b border-edge/10 pb-4 text-[14px] text-ink-5"><span>Download, install, open account</span><span className="shrink-0 text-ink-6">Slow start</span></li>
              <li className="flex items-start justify-between gap-5 border-b border-edge/10 pb-4 text-[14px] text-ink-5"><span>Storage + battery drain from heavy app</span><span className="shrink-0 text-ink-6">Device cost</span></li>
              <li className="flex items-start justify-between gap-5 text-[14px] text-ink-5"><span>More ads, more taps before first result</span><span className="shrink-0 text-ink-6">Lower completion</span></li>
            </ul>
          </article>
          <article className="plate-corners bg-surface-2 p-6 sm:p-8">
            <Cloud className="mb-8 size-5 text-ink-6" strokeWidth={1.6} />
            <h3>BringBack web app advantage</h3>
            <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-6">
              <div><dt className="text-[13px] text-ink-6">Speed</dt><dd className="mt-1 text-[15px] font-medium text-ink">Ready in seconds</dd></div>
              <div><dt className="text-[13px] text-ink-6">Compatibility</dt><dd className="mt-1 text-[15px] font-medium text-ink">iPhone + Android</dd></div>
              <div><dt className="text-[13px] text-ink-6">Privacy</dt><dd className="mt-1 text-[15px] font-medium text-ink">Secure processing</dd></div>
              <div><dt className="text-[13px] text-ink-6">Storage</dt><dd className="mt-1 text-[15px] font-medium text-ink">No install needed</dd></div>
            </dl>
            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-edge/10 pt-6">
              <Link href={ctaHref} className={PRIMARY}>Open BringBack app <ArrowChip /></Link>
              <span className="text-[13px] text-ink-6">Live in under 10 seconds</span>
            </div>
          </article>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-ink-6">
          <span className="inline-flex items-center gap-2"><Cloud className="size-4" /> Instant access</span>
          <span className="inline-flex items-center gap-2"><Download className="size-4" /> 0 MB download</span>
        </div>
      </div>
    </section>
  )
}

function PhotoGuide({ page }: { page: FeaturePageData }) {
  if (!page.photoGuide) return null
  const groups = [
    { title: "Recommended photo guidelines", note: "Practices that yield natural, high-likeness portraits", items: page.photoGuide.dos, icon: CheckCircle2 },
    { title: "What to avoid", note: "Common photo traps that compromise the final result", items: page.photoGuide.donts, icon: XCircle },
  ]
  return (
    <section id="photo-guidelines" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Photo selection" title={[page.photoGuide.heading, ""]} lead={page.photoGuide.subheading} />
        <div className={`${BODY_GAP} grid gap-3 md:grid-cols-2 sm:gap-4`}>
          {groups.map((group) => (
            <article key={group.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
              <group.icon className="mb-6 size-5 text-ink-6" strokeWidth={1.7} />
              <h3>{group.title}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-6">{group.note}</p>
              <ul className="mt-7 list-none space-y-5 p-0">
                {group.items.map((item) => (
                  <li key={item.title}>
                    <h4 className="text-[15px] font-medium text-ink">{item.title}</h4>
                    <p className="bb-copy bb-copy-sm mt-1.5">{item.desc}</p>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function MarketingFeaturePage({ page, variant }: { page: MarketingPageData; variant: "feature" | "app" }) {
  const highlights = "trustHighlights" in page.hero && page.hero.trustHighlights?.length
    ? page.hero.trustHighlights
    : variant === "feature"
      ? ["2 credits per generation", "No subscription required", "Private account storage", "Full likeness preview"]
      : ["No subscription required", "Private account storage"]

  return (
    <>
      <section className={`relative overflow-hidden pb-16 sm:pb-24 ${variant === "feature" ? "pt-12 sm:pt-16" : "pt-32 sm:pt-40"}`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[540px] bg-[radial-gradient(circle,color-mix(in_srgb,var(--ink)_8%,transparent)_1px,transparent_1.4px)] bg-[length:12px_12px] [mask-image:radial-gradient(ellipse_70%_65%_at_50%_20%,black,transparent_75%)]" />
        <div className={`${COLUMN} relative text-center`}>
          <SectionHead
            as="h1"
            eyebrow={page.hero.trustBadge}
            title={[page.hero.heading?.primary || page.hero.h1, page.hero.heading?.secondary || ""]}
            lead={page.hero.subheadline}
            action={<Link href={"ctaHref" in page.hero && page.hero.ctaHref ? page.hero.ctaHref : "/dashboard"} className={PRIMARY}>{page.hero.ctaText}<ArrowChip /></Link>}
          />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[13px] text-ink-6">
            {highlights.map((highlight) => <span key={highlight} className="inline-flex items-center gap-2"><CheckCircle2 className="size-4 text-ink-6" />{highlight}</span>)}
          </div>
          {variant === "app" ? <p className="mx-auto mt-8 max-w-xl text-[13px] leading-relaxed text-ink-6">Always compare the result to your original. AI may reconstruct missing detail rather than recover it.</p> : null}
        </div>
      </section>

      {variant === "app" && "appStoreFriction" in page && page.appStoreFriction ? (
        <AppStoreSection
          friction={page.appStoreFriction}
          ctaHref={"ctaHref" in page.hero && page.hero.ctaHref ? page.hero.ctaHref : "/dashboard/animate"}
        />
      ) : null}
      <QualitySection page={page} variant={variant} />
      {variant === "feature" ? <PhotoGuide page={page as FeaturePageData} /> : null}
      {"seasonalNote" in page && page.seasonalNote ? <SeasonalNote {...page.seasonalNote} /> : null}

      <section id="how-it-works" className={SECTION}>
        <div className={COLUMN}>
          <SectionHead eyebrow="How it works" title={[page.howItWorks.heading, ""]} lead={page.howItWorks.subheading} />
          <ol className={`${BODY_GAP} grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3`}>
            {page.howItWorks.steps.map((step, index) => {
              const icons = [Upload, Zap, ArrowRight]
              const Icon = icons[index] || ArrowRight
              return (
                <li key={step.title} className="plate-corners bg-surface-2 p-6 sm:p-7">
                  <div className="mb-10 flex items-center justify-between text-[13px] tabular-nums text-ink-7"><span>{String(step.step).padStart(2, "0")}</span><span className="grid size-9 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" /></span></div>
                  <h3>{step.title}</h3>
                  <p className="bb-copy mt-3">{step.description}</p>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {"slug" in page && PROOF_BY_SLUG[page.slug] ? <ProofSection tool={PROOF_BY_SLUG[page.slug]} /> : null}

      <section id="emotional-benefits" className={SECTION}>
        <div className={COLUMN}>
          <SectionHead eyebrow="Why it matters" title={[page.benefits.heading, ""]} lead={page.benefits.subheading} />
          <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
            {page.benefits.items.map((benefit) => {
              const Icon = iconMap[benefit.icon] || Star
              return (
                <article key={benefit.title} className="flex min-h-[240px] flex-col plate-corners bg-surface-2 p-6 sm:p-7">
                  <span className="grid size-10 place-items-center rounded-full bg-surface text-ink-5 shadow-[var(--plate-shadow)]"><Icon className="size-4" strokeWidth={1.6} /></span>
                  <div className="mt-auto pt-10"><h3>{benefit.title}</h3><p className="bb-copy mt-2">{benefit.description}</p></div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section id="trust-privacy" className={SECTION}>
        <div className={COLUMN}>
          <SectionHead eyebrow="Security & privacy" title={["Your privacy is", "non-negotiable."]} lead={variant === "app" ? "BringBack processes photos to deliver the feature you request. Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. We do not use family photos to train general-purpose AI models." : "Results stay in My Media while you use your account, and the photos you upload are deleted after 30 days. We do not use your family photos to train general-purpose AI models."} />
          <div className={`${BODY_GAP} grid gap-3 sm:gap-4 md:grid-cols-3`}>
            <article className="plate-corners bg-surface-2 p-6 sm:p-7"><Clock className="mb-10 size-5 text-ink-6" strokeWidth={1.6} /><h3>You control media</h3><p className="bb-copy mt-2">{variant === "app" ? "Results stay in My Media while you use your account. Delete them there anytime." : "Results stay in My Media while you use your account, so you can download them later. Delete anytime."}</p></article>
            <article className="plate-corners bg-surface-2 p-6 sm:p-7"><Shield className="mb-10 size-5 text-ink-6" strokeWidth={1.6} /><h3>Secure processing</h3><p className="bb-copy mt-2">Uploads are transmitted over HTTPS and processed only to deliver the feature you request. See our Privacy Policy for processors.</p></article>
            <article className="plate-corners bg-surface-2 p-6 sm:p-7"><Users className="mb-10 size-5 text-ink-6" strokeWidth={1.6} /><h3>{variant === "app" ? "No AI training" : "No public model training"}</h3><p className="bb-copy mt-2">{variant === "app" ? "We strictly do NOT use your private photos to train our public AI models. Your memories remain yours, and yours alone." : "We do not use your private family photos to train general-purpose AI models for public release."}</p></article>
          </div>
        </div>
      </section>

      <Pricing />
      <FAQ items={page.faq} title={<>Common <span className="text-ink-6">questions.</span></>} subtitle="Everything you need to know about the product and billing." badge="FAQ" />
    </>
  )
}
