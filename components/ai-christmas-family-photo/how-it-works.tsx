import { SectionLabel } from "@/components/ai-christmas-family-photo/section-label"
import { CopyMessage } from "@/components/ai-christmas-family-photo/copy-message"
import { CHRISTMAS_STEPS, FAMILY_PHOTO_REQUEST_MESSAGE } from "@/lib/christmas-family-photo"

export function ChristmasHowItWorks() {
  return (
    <section id="how-it-works" className="w-full bg-brand-bg px-4 py-20 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-[1320px]">
        <div className="mb-12 max-w-4xl">
          <SectionLabel>How It Works</SectionLabel>
          <h2 className="text-[2.25rem] font-[850] leading-[1.05] tracking-tighter text-brand-black sm:text-[3.25rem] sm:leading-[0.95] lg:text-[3.75rem]">
            Four steps from the group chat
            <br />
            <span className="text-gray-400">to the Christmas card.</span>
          </h2>
        </div>

        <div className="rounded-[2.2rem] bg-brand-surface p-2 sm:p-3">
          <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            {CHRISTMAS_STEPS.map((step, index) => (
              <li key={step.title} className="rounded-[1.8rem] border border-gray-100 bg-white p-7 shadow-sm">
                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-orange text-lg font-extrabold text-white">
                  {index + 1}
                </span>
                <h3 className="mb-3 text-lg font-extrabold leading-tight text-brand-black">{step.title}</h3>
                <p className="text-sm font-medium leading-relaxed text-gray-600">{step.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-3">
            <CopyMessage message={FAMILY_PHOTO_REQUEST_MESSAGE} />
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-base font-medium leading-relaxed text-gray-600">
          Most bad results start with one bad photo: a tiny profile picture, sunglasses, or a
          beauty filter. Asking everyone for the same kind of photo is the single biggest thing you
          can do for a natural result. Children change fast, so use this year&apos;s photo for them.
        </p>
      </div>
    </section>
  )
}
