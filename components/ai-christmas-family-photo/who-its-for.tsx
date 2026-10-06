import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { CHRISTMAS_SITUATIONS } from "@/lib/christmas-family-photo"

export function WhoItsFor() {
  return (
    <section id="when-family-lives-apart" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div className="max-w-3xl">
            <SectionLabel>When Family Lives Apart</SectionLabel>
            <h2 className="text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
              A Christmas photo for families
              <br />
              <span className="text-gray-400">who can&apos;t be in one room.</span>
            </h2>
          </div>
          <p className="max-w-sm text-lg font-medium leading-relaxed text-gray-600">
            Every year, someone is missing from the tree. These are the families who use separate
            photos instead of waiting for a year when everyone is home.
          </p>
        </div>

        <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {CHRISTMAS_SITUATIONS.map((item) => (
              <article key={item.title} className="rounded-[1.8rem] border border-gray-100 bg-white p-7 shadow-sm sm:p-8">
                <h3 className="mb-3 text-xl font-extrabold leading-tight text-brand-black">{item.title}</h3>
                <p className="text-base font-medium leading-relaxed text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
