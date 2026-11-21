import Link from "next/link"
import { Check } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"
import { INLINE_LINK } from "@/components/site/plates"

const ROWS = [
  {
    label: "Pricing model",
    bringBack: "Pay-once credit packs ($9.99 / 2 animations, $24.99 / 6). No subscription.",
    genealogy: "Recurring annual Photo or Complete subscription required after limited trial.",
    mobileApps: "Weekly app-store subscriptions ($7.99+/wk) or ad-gated free tiers.",
  },
  {
    label: "Built-in restoration",
    bringBack: "Dedicated old-photo restoration & colorization (1 credit) in the same workflow.",
    genealogy: "Includes photo repair inside the subscription suite.",
    mobileApps: "Basic beauty/selfie filters; rarely built for torn or creased prints.",
  },
  {
    label: "Motion style",
    bringBack: "9 restrained family presets (blink, gentle smile, warm gaze, soft nod).",
    genealogy: "Recorded driver sequences (Deep Nostalgia) & full-scene clips (LiveMemory).",
    mobileApps: "Often defaults to exaggerated singing, dancing, or meme effects.",
  },
  {
    label: "Device & install",
    bringBack: "Runs in Safari, Chrome, and desktop browsers—0 MB download.",
    genealogy: "Web + mobile app inside a full genealogy account.",
    mobileApps: "Heavy iOS/Android app install with camera-roll prompts.",
  },
  {
    label: "Output & privacy",
    bringBack: "Watermark-free HD MP4. Uploads deleted after 30 days; no public model training.",
    genealogy: "Broad genealogy account & tree storage policy.",
    mobileApps: "Watermarks on free clips; varies widely by app publisher.",
  },
]

const COMPARE_LINKS = [
  { href: "/compare/myheritage-alternative", label: "vs. MyHeritage Deep Nostalgia & LiveMemory" },
  { href: "/compare/cutout-pro-alternative", label: "vs. Cutout.pro" },
  { href: "/compare/revive-app-alternative", label: "vs. Revive app" },
  { href: "/compare/d-id-alternative", label: "vs. D-ID" },
]

export function AnimationComparisonStrip() {
  return (
    <section id="compare-animators" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead
          layout="center"
          eyebrow="Honest comparison"
          title={["Pay-once photo animation", "vs. subscription apps."]}
          lead="Most families only want to animate a handful of cherished portraits—not keep paying a weekly mobile subscription or annual genealogy membership."
        />

        <div className={`${BODY_GAP} plate-corners bg-surface-2 p-2 sm:p-2.5`}>
          <div className="overflow-x-auto plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-edge/[0.08] bg-surface-2/60">
                  <th className="w-[18%] px-5 py-4 text-[12px] font-medium uppercase tracking-[0.1em] text-ink-6">
                    What matters
                  </th>
                  <th className="w-[30%] px-5 py-4 text-[12px] font-medium uppercase tracking-[0.1em] text-ink">
                    BringBack AI{" "}
                    <span className="ml-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-[10.5px] font-medium normal-case tracking-normal text-primary">
                      Pay once
                    </span>
                  </th>
                  <th className="w-[26%] px-5 py-4 text-[12px] font-medium uppercase tracking-[0.1em] text-ink-6">
                    Genealogy platforms
                  </th>
                  <th className="w-[26%] px-5 py-4 text-[12px] font-medium uppercase tracking-[0.1em] text-ink-6">
                    Mobile animator apps
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row, idx) => (
                  <tr
                    key={row.label}
                    className={idx < ROWS.length - 1 ? "border-b border-edge/[0.06]" : undefined}
                  >
                    <td className="px-5 py-4 align-top text-[14px] font-medium text-ink">
                      {row.label}
                    </td>
                    <td className="bg-primary/[0.03] px-5 py-4 align-top text-[14px] leading-[1.55] text-ink">
                      <span className="flex items-start gap-2">
                        <Check className="mt-1 size-3.5 shrink-0 text-primary" strokeWidth={2.5} />
                        <span>{row.bringBack}</span>
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top text-[13.5px] leading-[1.55] text-ink-5">
                      {row.genealogy}
                    </td>
                    <td className="px-5 py-4 align-top text-[13.5px] leading-[1.55] text-ink-5">
                      {row.mobileApps}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-[14px] text-ink-5">
          <span>Detailed side-by-side reviews:</span>
          {COMPARE_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className={INLINE_LINK}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
