import { CopyMessage } from "@/components/ai-christmas-family-photo/copy-message"
import { CHRISTMAS_STEPS, FAMILY_PHOTO_REQUEST_MESSAGE } from "@/lib/christmas-family-photo"

export function ChristmasHowItWorks() {
  return (
    <section id="how-it-works" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl"><div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">How it works</div><h2 className="text-balance text-ink">Four steps from the group chat <span className="text-ink-6">to the Christmas card.</span></h2></div>
        </div>

        <ol className="mt-12 grid list-none grid-cols-1 gap-3 p-0 sm:mt-16 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CHRISTMAS_STEPS.map((step, index) => (
            <li key={step.title} className="plate-corners bg-surface-2 p-6 transition-colors duration-150 hover:bg-surface-3 sm:p-7">
              <div className="mb-8 flex items-center justify-between">{/* Drawn by CSS, not page text: with the badge's own number, search snippets read "01 1" as "011." */}
                <span aria-hidden="true" data-step={`0${index + 1}`} className="text-[13px] tabular-nums text-ink-7 before:content-[attr(data-step)]" /><span className="grid size-9 place-items-center rounded-full bg-surface text-[13px] tabular-nums text-ink-5 shadow-[var(--plate-shadow)]">{index + 1}</span></div>
              <h3>{step.title}</h3>
              <p className="bb-copy bb-copy-sm mt-3">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-4"><CopyMessage message={FAMILY_PHOTO_REQUEST_MESSAGE} /></div>

        <p className="mt-6 max-w-3xl text-base font-normal leading-relaxed text-ink-5">
          Most bad results start with one bad photo: a tiny profile picture, sunglasses, or a
          beauty filter. Asking everyone for the same kind of photo is the single biggest thing you
          can do for a natural result. Children change fast, so use this year&apos;s photo for them.
        </p>
      </div>
    </section>
  )
}
