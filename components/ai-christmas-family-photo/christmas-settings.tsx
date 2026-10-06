import Image from "next/image"
import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { CHRISTMAS_SETTINGS } from "@/lib/christmas-family-photo"

export function ChristmasSettings() {
  return (
    <section id="christmas-settings" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 max-w-4xl">
          <SectionLabel>Christmas Settings</SectionLabel>
          <h2 className="mb-6 text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
            Three Christmas scenes,
            <br />
            <span className="text-gray-400">one family in each.</span>
          </h2>
          <p className="max-w-3xl text-lg font-medium leading-relaxed text-gray-600">
            Pick the scene that suits your card. Each one can coordinate everyone&apos;s outfits,
            which hides the fact that one photo was taken on a beach in July and another in a
            winter coat, or you can keep everyone&apos;s own clothes.
          </p>
        </div>

        <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {CHRISTMAS_SETTINGS.map((setting) => (
              <article key={setting.id} className="overflow-hidden rounded-[1.8rem] border border-gray-100 bg-white shadow-sm">
                <div className="relative aspect-[4/3] bg-gray-100">
                  <Image
                    src={setting.image.src}
                    alt={setting.image.alt}
                    fill
                    sizes="(max-width: 768px) 92vw, 30vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="mb-2 text-xl font-extrabold text-brand-black">{setting.name}</h3>
                  <p className="mb-4 text-sm font-medium leading-relaxed text-gray-600">{setting.description}</p>
                  <p className="border-t border-gray-100 pt-4 text-sm font-semibold leading-relaxed text-brand-black">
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
