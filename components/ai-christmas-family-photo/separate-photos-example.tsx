import Image from "next/image"
import { ArrowDown, ArrowRight } from "lucide-react"
import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { CHRISTMAS_ANSWER, CHRISTMAS_EXAMPLE } from "@/lib/christmas-family-photo"

/** Question-style H2 + 40–60 word direct answer (the passage AI Overviews quote), then the visual proof. */
export function SeparatePhotosExample() {
  return (
    <section id="from-separate-photos" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 max-w-4xl">
          <SectionLabel>From Separate Photos</SectionLabel>
          <h2 className="mb-6 text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
            {CHRISTMAS_ANSWER.question}
          </h2>
          <p className="max-w-3xl text-lg font-medium leading-relaxed text-gray-600">
            {CHRISTMAS_ANSWER.answer}
          </p>
        </div>

        <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
          <div className="grid grid-cols-1 items-center gap-3 rounded-[1.8rem] bg-white p-4 sm:p-6 lg:grid-cols-[1fr_auto_1.15fr] lg:gap-6">
            <div>
              <p className="mb-3 text-sm font-extrabold uppercase tracking-[0.14em] text-gray-500">
                {CHRISTMAS_EXAMPLE.inputs.length} separate photos
              </p>
              <div className="grid grid-cols-2 gap-2 sm:gap-3">
                {CHRISTMAS_EXAMPLE.inputs.map((input) => (
                  <figure key={input.src} className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
                    <Image src={input.src} alt={input.alt} fill sizes="(max-width: 1024px) 45vw, 18vw" className="object-cover" />
                    <figcaption className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-bold text-white">
                      {input.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="flex justify-center text-brand-orange" aria-hidden="true">
              <ArrowDown className="h-8 w-8 lg:hidden" strokeWidth={2.5} />
              <ArrowRight className="hidden h-10 w-10 lg:block" strokeWidth={2.5} />
            </div>

            <div>
              <p className="mb-3 text-sm font-extrabold uppercase tracking-[0.14em] text-brand-orange">
                One family photo
              </p>
              <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100">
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
        <p className="mt-4 max-w-3xl text-sm font-medium text-gray-500">{CHRISTMAS_EXAMPLE.note}</p>
      </div>
    </section>
  )
}
