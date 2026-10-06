import Link from "next/link"
import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { METHOD_COMPARISON } from "@/lib/christmas-family-photo"

/**
 * Honest routing: one-missing-person and memorial cases go to their own pages
 * instead of being competed for here.
 */
export function ChooseMethod() {
  return (
    <section id="which-method" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 max-w-4xl">
          <SectionLabel>Which Method Fits</SectionLabel>
          <h2 className="mb-6 text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
            Not every Christmas photo
            <br />
            <span className="text-gray-400">needs to be made from scratch.</span>
          </h2>
          <p className="max-w-3xl text-lg font-medium leading-relaxed text-gray-600">
            If most of the family made it into this year&apos;s photo, keep the real moment and add
            the missing person instead. Here&apos;s how the options compare.
          </p>
        </div>

        <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
          <div className="overflow-x-auto rounded-[1.8rem] bg-white p-4 sm:p-6">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                  <th className="py-3 pr-4 font-extrabold">Your situation</th>
                  <th className="py-3 pr-4 font-extrabold">Best option</th>
                  <th className="py-3 pr-4 font-extrabold">One real-looking scene?</th>
                  <th className="py-3 font-extrabold">Cost</th>
                </tr>
              </thead>
              <tbody>
                {METHOD_COMPARISON.map((row) => (
                  <tr key={row.situation} className="border-b border-gray-100 align-top last:border-0">
                    <td className="py-4 pr-4 font-semibold text-brand-black">{row.situation}</td>
                    <td className="py-4 pr-4 font-medium text-gray-700">
                      {row.href ? (
                        <Link href={row.href} className="font-bold text-brand-orange underline-offset-4 hover:underline">
                          {row.method}
                        </Link>
                      ) : (
                        row.method
                      )}
                    </td>
                    <td className="py-4 pr-4 font-medium text-gray-700">{row.oneScene}</td>
                    <td className="py-4 font-medium text-gray-700">{row.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-base font-medium leading-relaxed text-gray-600">
          Remembering someone who has passed this Christmas? You can{" "}
          <Link href="/features/add-deceased-loved-one-to-photo" className="font-bold text-brand-orange underline-offset-4 hover:underline">
            add a deceased loved one to a family photo
          </Link>{" "}
          you already took. Need a family portrait for any other time of year? Use the{" "}
          <Link href="/ai-family-portrait" className="font-bold text-brand-orange underline-offset-4 hover:underline">
            AI family portrait generator
          </Link>{" "}
          with 24 year-round themes.
        </p>
      </div>
    </section>
  )
}
