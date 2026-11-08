import { CheckCircle2 } from "lucide-react"
import {
  CARD_GREETINGS,
  CARD_SHAPES,
  CHRISTMAS_TIMELINE,
  POSTING_DATES,
  POSTING_DATES_CHECKED,
  PRINT_PARTNER,
  PRINT_SIZES,
  REVIEW_CHECKLIST,
} from "@/lib/christmas-family-photo"

export function ChristmasCardGuide() {
  return (
    <section id="christmas-card-guide" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Christmas card guide</div><h2 className="text-balance text-ink">From separate family photos <span className="text-ink-6">to a printed Christmas card.</span></h2></div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Choose the card shape before you create the photo, because cropping a group afterwards usually cuts someone off. Then choose your words and post before your last date.</div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 lg:grid-cols-2">
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="h-full plate-corners-sm bg-surface p-6 sm:p-8 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <h3 className="mb-5 text-xl font-medium tracking-tight text-ink">Which shape for your card</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-edge/10 text-xs font-mono uppercase tracking-wider text-ink-4">
                      <th className="py-3 pr-4 font-medium">Shape</th>
                      <th className="py-3 pr-4 font-medium">Best for</th>
                      <th className="py-3 font-medium">Why</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CARD_SHAPES.map((shape) => (
                      <tr key={shape.ratio} className="border-b border-edge/10 last:border-0 align-top">
                        <td className="py-3 pr-4 font-mono font-medium text-ink tabular-nums">{shape.ratio}</td>
                        <td className="py-3 pr-4 font-medium text-ink">{shape.use}</td>
                        <td className="py-3 font-normal text-ink-5">{shape.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 className="mb-3 mt-8 text-xl font-medium tracking-tight text-ink">Common card and print sizes</h3>
              <p className="mb-4 text-sm font-normal leading-relaxed text-ink-5">
                Look at your printer&apos;s preview before you order, because every printer trims a little differently.
              </p>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PRINT_SIZES.map((print) => (
                  <li key={print.size} className="plate-corners-sm bg-surface-2 p-3 sm:p-3.5">
                    <p className="text-sm font-medium text-ink">{print.size}</p>
                    <p className="text-sm text-ink-5">{print.use}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
              <div className="plate-corners-sm bg-surface p-6 sm:p-8 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <h3 className="mb-5 text-xl font-medium tracking-tight text-ink">A December timeline that works</h3>
                <ol className="space-y-4">
                  {CHRISTMAS_TIMELINE.map((item) => (
                    <li key={item.when} className="grid grid-cols-[8.5rem_1fr] gap-3 text-sm">
                      <span className="font-mono font-medium text-primary tabular-nums">{item.when}</span>
                      <span className="font-normal leading-relaxed text-ink-2">{item.what}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
              <div className="plate-corners-sm bg-surface p-6 sm:p-8 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
                <h3 className="mb-5 text-xl font-medium tracking-tight text-ink">Check before you print</h3>
                <ul className="space-y-3">
                  {REVIEW_CHECKLIST.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm font-normal leading-relaxed text-ink-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-5 text-sm font-normal leading-relaxed text-ink-5">
                  AI can subtly change a face, especially from a small or filtered photo. Let each
                  person approve their own face before the cards go out.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="h-full plate-corners-sm bg-surface p-6 sm:p-8 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <h3 className="mb-5 text-xl font-medium tracking-tight text-ink">Words for the card</h3>
              <ul className="space-y-3">
                {CARD_GREETINGS.map((greeting) => (
                  <li key={greeting} className="border-b border-edge/10 pb-3 text-[15px] leading-relaxed text-ink-2 last:border-0 last:pb-0">{greeting}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5">
            <div className="h-full plate-corners-sm bg-surface p-6 sm:p-8 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <h3 className="mb-5 text-xl font-medium tracking-tight text-ink">Last posting dates</h3>
              <div className="space-y-5">
                {POSTING_DATES.map((group) => (
                  <div key={group.country}>
                    <p className="mb-1.5 text-sm font-medium text-ink">
                      {group.country},{" "}
                      <a href={group.href} target="_blank" rel="noopener noreferrer" className="text-primary underline-offset-4 hover:underline">{group.carrier}</a>
                    </p>
                    <ul>
                      {group.services.map((service) => (
                        <li key={service.name} className="flex items-baseline justify-between gap-4 py-1 text-sm text-ink-5">
                          <span>{service.name}</span>
                          <span className="shrink-0 font-medium tabular-nums text-ink">{service.date}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-sm font-normal leading-relaxed text-ink-5">
                These are each carrier&apos;s own recommended dates for this Christmas, checked on {POSTING_DATES_CHECKED}. They can change, and rural addresses may need longer. Anywhere else, please check with your own post office.
              </p>
            </div>
          </div>
        </div>

        {PRINT_PARTNER ? (
          <p className="mt-6 text-center text-[15px] leading-relaxed text-ink-5">
            {PRINT_PARTNER.note}{" "}
            <a href={PRINT_PARTNER.href} target="_blank" rel="nofollow noopener noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">
              Print with {PRINT_PARTNER.name}
            </a>
          </p>
        ) : null}
      </div>
    </section>
  )
}
