import { CheckCircle2 } from "lucide-react"
import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import {
  CARD_SHAPES,
  CHRISTMAS_TIMELINE,
  PRINT_SIZES,
  REVIEW_CHECKLIST,
} from "@/lib/christmas-family-photo"

export function ChristmasCardGuide() {
  return (
    <section id="christmas-card-guide" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 max-w-4xl">
          <SectionLabel>Christmas Card Guide</SectionLabel>
          <h2 className="mb-6 text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
            From separate family photos
            <br />
            <span className="text-gray-400">to a printed Christmas card.</span>
          </h2>
          <p className="max-w-3xl text-lg font-medium leading-relaxed text-gray-600">
            Choose the card shape before you create the photo, because cropping a group afterwards
            usually cuts someone off. Then check the file is big enough for the print size.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
            <div className="h-full rounded-[1.8rem] bg-white p-6 sm:p-8">
              <h3 className="mb-5 text-xl font-extrabold text-brand-black">Which shape for your card</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                      <th className="py-3 pr-4 font-extrabold">Shape</th>
                      <th className="py-3 pr-4 font-extrabold">Best for</th>
                      <th className="py-3 font-extrabold">Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CARD_SHAPES.map((shape) => (
                      <tr key={shape.ratio} className="border-b border-gray-100 last:border-0 align-top">
                        <td className="py-3 pr-4 font-extrabold text-brand-black">{shape.ratio}</td>
                        <td className="py-3 pr-4 font-semibold text-brand-black">{shape.use}</td>
                        <td className="py-3 font-medium text-gray-600">{shape.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mb-3 mt-8 text-xl font-extrabold text-brand-black">Pixels you need to print sharply</h3>
              <p className="mb-4 text-sm font-medium leading-relaxed text-gray-600">
                About 300 pixels per inch. Check the downloaded file&apos;s dimensions before ordering.
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {PRINT_SIZES.map((print) => (
                  <li key={print.size} className="rounded-2xl bg-brand-surface px-4 py-3">
                    <p className="text-sm font-extrabold text-brand-black">{print.size}</p>
                    <p className="text-sm font-medium text-gray-600">{print.pixels}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
              <div className="rounded-[1.8rem] bg-white p-6 sm:p-8">
                <h3 className="mb-5 text-xl font-extrabold text-brand-black">A December timeline that works</h3>
                <ol className="space-y-4">
                  {CHRISTMAS_TIMELINE.map((item) => (
                    <li key={item.when} className="grid grid-cols-[8.5rem_1fr] gap-3 text-sm">
                      <span className="font-extrabold text-brand-orange">{item.when}</span>
                      <span className="font-medium leading-relaxed text-gray-700">{item.what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
              <div className="rounded-[1.8rem] bg-white p-6 sm:p-8">
                <h3 className="mb-5 text-xl font-extrabold text-brand-black">Check before you print</h3>
                <ul className="space-y-3">
                  {REVIEW_CHECKLIST.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm font-medium leading-relaxed text-gray-700">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm font-medium leading-relaxed text-gray-600">
                  AI can subtly change a face, especially from a small or filtered photo. Let each
                  person approve their own face before the cards go out.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
