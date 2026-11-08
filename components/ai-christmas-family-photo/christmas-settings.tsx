import Image from "next/image"
import { CHRISTMAS_SETTINGS } from "@/lib/christmas-family-photo"

export function ChristmasSettings() {
  return (
    <section id="christmas-settings" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Christmas settings</div><h2 className="text-balance text-ink">One Christmas scene, <span className="text-ink-6">two quieter winter ones.</span></h2></div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Pick the scene that suits your card. Each one can coordinate everyone&apos;s outfits, which hides the fact that one photo was taken on a beach in July and another in a winter coat, or you can keep everyone&apos;s own clothes.</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="grid grid-cols-1 gap-2 sm:gap-2.5 md:grid-cols-3">
            {CHRISTMAS_SETTINGS.map((setting) => (
              <article key={setting.id} className="overflow-hidden plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <div className="relative aspect-[4/3] bg-surface-2">
                  <Image
                    src={setting.image.src}
                    alt={setting.image.alt}
                    fill
                    sizes="(max-width: 768px) 92vw, 30vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="mb-2 text-xl font-medium text-ink">{setting.name}</h3>
                  <p className="mb-4 text-sm font-normal leading-relaxed text-ink-5">{setting.description}</p>
                  <p className="border-t border-border/80 pt-4 text-sm font-medium leading-relaxed text-ink">
                    {setting.bestFor}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
