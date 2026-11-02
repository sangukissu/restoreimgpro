import Image from "next/image"
import { ArrowDown, ArrowRight } from "lucide-react"
import { CHRISTMAS_ANSWER, CHRISTMAS_EXAMPLE } from "@/lib/christmas-family-photo"

/** Question-style H2 + 40–60 word direct answer (the passage AI Overviews quote), then the visual proof. */
export function SeparatePhotosExample() {
  return (
    <section id="from-separate-photos" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">From separate photos</div><h2 className="text-balance text-ink">How do you make a Christmas family photo <span className="text-ink-6">from separate photos?</span></h2></div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">{CHRISTMAS_ANSWER.answer}</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="grid grid-cols-1 items-center gap-3 plate-corners-sm bg-surface p-4 sm:p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] lg:grid-cols-[1fr_auto_1.15fr] lg:gap-6">
            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-ink-6 tabular-nums">
                {CHRISTMAS_EXAMPLE.inputs.length} separate photos
              </p>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {CHRISTMAS_EXAMPLE.inputs.map((input) => (
                  <figure key={input.src} className="relative aspect-square overflow-hidden plate-corners-xs bg-surface-2 border border-border/80">
                    <Image src={input.src} alt={input.alt} fill sizes="(max-width: 1024px) 45vw, 18vw" className="object-cover" />
                    <figcaption className="absolute bottom-2 left-2 plate-corners-xs bg-ink/75 px-2.5 py-0.5 text-xs font-medium text-white">
                      {input.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="flex justify-center text-primary" aria-hidden="true">
              <ArrowDown className="h-8 w-8 lg:hidden" strokeWidth={2} />
              <ArrowRight className="hidden h-10 w-10 lg:block" strokeWidth={2} />
            </div>

            <div>
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.14em] text-primary">
                One family photo
              </p>
              <figure className="relative aspect-[4/3] overflow-hidden plate-corners-xs bg-surface-2 border border-border/80">
                <Image
                  src={CHRISTMAS_EXAMPLE.output.src}
                  alt={CHRISTMAS_EXAMPLE.output.alt}
                  fill
                  sizes="(max-width: 1024px) 92vw, 40vw"
                  className="object-cover"
                />
              </figure>
            </div>
          </div>
        </div>
        <p className="mt-4 max-w-3xl text-sm font-normal text-ink-6">{CHRISTMAS_EXAMPLE.note}</p>
      </div>
    </section>
  )
}
