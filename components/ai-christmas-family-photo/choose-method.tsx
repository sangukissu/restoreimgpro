import Link from "next/link"
import { METHOD_COMPARISON } from "@/lib/christmas-family-photo"

/**
 * Honest routing: one-missing-person and memorial cases go to their own pages
 * instead of being competed for here.
 */
export function ChooseMethod() {
  return (
    <section id="which-method" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Which method fits</div><h2 className="text-balance text-ink">Not every Christmas photo <span className="text-ink-6">needs to be made from scratch.</span></h2></div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">If most of the family made it into this year&apos;s photo, keep the real moment and add the missing person instead. Here&apos;s how the options compare.</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="overflow-x-auto plate-corners-sm bg-surface p-4 sm:p-6 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-border/80 text-xs uppercase tracking-wider text-ink-6">
                  <th className="py-3 pr-4 font-medium">Your situation</th>
                  <th className="py-3 pr-4 font-medium">Best option</th>
                  <th className="py-3 pr-4 font-medium">One real-looking scene?</th>
                  <th className="py-3 font-medium">Cost</th>
                </tr>
              </thead>
              <tbody>
                {METHOD_COMPARISON.map((row) => (
                  <tr key={row.situation} className="border-b border-border/80 align-top last:border-0">
                    <td className="py-4 pr-4 font-medium text-ink">{row.situation}</td>
                    <td className="py-4 pr-4 font-normal text-ink-5">
                      {row.href ? (
                        <Link href={row.href} className="font-medium text-primary underline-offset-4 hover:underline">
                          {row.method}
                        </Link>
                      ) : (
                        row.method
                      )}
                    </td>
                    <td className="py-4 pr-4 font-normal text-ink-5">{row.oneScene}</td>
                    <td className="py-4 font-normal tabular-nums text-ink-5">{row.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-base font-normal leading-relaxed text-ink-5">
          Someone missing because they have died? We&apos;ve written a{" "}
          <Link href="/christmas-memorial-family-photo" className="font-medium text-primary underline-offset-4 hover:underline">
            gentler page about including them at Christmas
          </Link>
          . Giving an old photo instead?{" "}
          <Link href="/restore-old-photo-christmas-gift" className="font-medium text-primary underline-offset-4 hover:underline">
            Restore an old family photo as a Christmas gift
          </Link>
          . Need a family portrait for any other time of year? Use the{" "}
          <Link href="/ai-family-portrait" className="font-medium text-primary underline-offset-4 hover:underline">
            AI family portrait generator
          </Link>{" "}
          with 24 year-round themes.
        </p>
      </div>
    </section>
  )
}
