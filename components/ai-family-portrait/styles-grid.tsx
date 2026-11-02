import Image from "next/image"
import {
  Check,
  Download,
  Maximize2,
  Shirt,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Users,
} from "lucide-react"
import {
  FAMILY_PORTRAIT_HOW_TO,
  FAMILY_PORTRAIT_HOW_TO_STEPS,
} from "@/lib/family-portrait/how-to-steps"

const INPUT_REFS = [
  { img: "/separate-family-portrait-father.jpg", label: "Input 1: Father" },
  { img: "/separate-family-portrait-mother.jpg", label: "Input 2: Mother" },
  { img: "/separate-family-portrait-daughter.jpg", label: "Input 3: Daughter" },
  { img: "/separate-family-portrait-son.jpg", label: "Input 4: Son" },
] as const

const STEP_UI = [
  {
    icon: Upload,
    visual: (
      <div className="relative h-full w-full overflow-hidden bg-surface-2">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="absolute inset-3 grid grid-cols-2 gap-2 sm:inset-4">
          {INPUT_REFS.map((input) => (
            <figure
              key={input.img}
              className="relative h-full min-h-0 overflow-hidden plate-corners-xs border border-border/80 bg-surface shadow-xs"
            >
              <Image
                src={input.img}
                alt={input.label}
                fill
                sizes="120px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2 pb-2 pt-5">
                <span className="block truncate text-[8px] font-medium uppercase tracking-wider text-white sm:text-[9px]">
                  {input.label}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: SlidersHorizontal,
    visual: (
      <div className="relative flex h-full w-full flex-col justify-center gap-3 overflow-hidden bg-surface-2 p-4">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="relative grid grid-cols-3 gap-2">
          {[
            { name: "Studio", active: true },
            { name: "Meadow", active: false },
            { name: "Urban", active: false },
            { name: "Winter", active: false },
            { name: "Poolside", active: false },
            { name: "Rooftop", active: false },
          ].map((style) => (
            <div
              key={style.name}
              className={`flex flex-col items-center gap-1 plate-corners-xs border px-2 py-2.5 shadow-xs transition-all duration-300 ${
                style.active
                  ? "border-primary bg-surface ring-2 ring-primary/20"
                  : "border-border/80 bg-surface group-hover:border-border"
              }`}
            >
              <div
                className={`h-7 w-7 rounded-lg ${
                  style.active
                    ? "bg-primary/15 text-primary"
                    : "bg-surface-3 text-ink-6"
                } flex items-center justify-center`}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <span
                className={`text-[9px] font-medium ${
                  style.active ? "text-ink" : "text-ink-6"
                }`}
              >
                {style.name}
              </span>
            </div>
          ))}
        </div>
        <div className="relative flex items-center gap-2 plate-corners-xs border border-border/80 bg-surface px-3 py-2 shadow-xs">
          <Shirt className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-medium text-ink-5">Match outfit to style</span>
          <span className="ml-auto h-4 w-7 rounded-full bg-primary p-0.5">
            <span className="block h-3 w-3 translate-x-3 rounded-full bg-white shadow-xs" />
          </span>
        </div>
      </div>
    ),
  },
  {
    icon: Sparkles,
    visual: (
      <div className="relative flex h-full w-full flex-col justify-center gap-3 overflow-hidden bg-surface-2 p-4">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="relative flex items-center justify-between plate-corners-xs border border-border/80 bg-surface px-3 py-2.5 shadow-xs">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span className="text-[10px] font-medium text-ink-5">People</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-surface-3 text-[11px] font-medium text-ink-6">
              −
            </span>
            <span className="w-5 text-center text-sm font-medium tabular-nums text-ink">4</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-[11px] font-medium text-white">
              +
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="mb-2 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-wider text-ink-6">
            <Maximize2 className="h-3 w-3" />
            Canvas
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "1:1", w: "w-6", h: "h-6", active: false },
              { label: "3:4", w: "w-5", h: "h-7", active: false },
              { label: "4:3", w: "w-7", h: "h-5", active: true },
              { label: "16:9", w: "w-8", h: "h-4", active: false },
            ].map((ratio) => (
              <div
                key={ratio.label}
                className={`flex flex-col items-center gap-1.5 plate-corners-xs border py-2.5 shadow-xs transition-all ${
                  ratio.active
                    ? "border-primary bg-surface ring-2 ring-primary/20"
                    : "border-border/80 bg-surface"
                }`}
              >
                <div
                  className={`${ratio.w} ${ratio.h} rounded-sm ${
                    ratio.active ? "bg-primary" : "bg-surface-3"
                  }`}
                />
                <span
                  className={`text-[9px] font-medium tabular-nums ${
                    ratio.active ? "text-ink" : "text-ink-6"
                  }`}
                >
                  {ratio.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    icon: Download,
    visual: (
      <div className="relative flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden bg-surface-2 p-4">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="relative w-full plate-corners-xs border border-border/80 bg-surface p-4 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[10px] font-medium uppercase tracking-wider text-ink-6">
              Generating
            </span>
            <span className="text-[10px] font-medium tabular-nums text-primary">72%</span>
          </div>
          <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full w-[72%] rounded-full bg-primary transition-all group-hover:w-[88%]" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            <span className="text-[10px] font-normal text-ink-6">Matching lighting & likeness…</span>
          </div>
        </div>
        <div className="relative flex w-full items-center gap-2 plate-corners-xs border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 shadow-xs">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white">
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-ink">Ready to download</p>
            <p className="text-[9px] font-normal text-ink-6">Review faces, then save</p>
          </div>
          <Download className="h-4 w-4 shrink-0 text-emerald-600" />
        </div>
      </div>
    ),
  },
] as const

const STEPS = FAMILY_PORTRAIT_HOW_TO_STEPS.map((step, index) => ({
  ...step,
  ...STEP_UI[index],
}))

export function FamilyPortrait() {
  return (
    <section id="how-it-works" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">How it works</div>
            <h2 className="text-balance text-ink">How BringBack AI creates <span className="text-ink-6">believable AI family portraits.</span></h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">{FAMILY_PORTRAIT_HOW_TO.description}</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="grid grid-cols-1 gap-2 sm:gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon
              return (
                <article
                  key={step.number}
                  className="group flex min-h-[420px] flex-col plate-corners-sm bg-surface p-6 sm:p-7 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]"
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-12 w-12 items-center justify-center plate-corners-xs bg-surface-2 text-ink border border-border/80 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="select-none font-mono tabular-nums text-5xl font-medium leading-none text-ink-8 transition-colors group-hover:text-ink-6 sm:text-6xl">
                      {step.number}
                    </span>
                  </div>

                  <div className="relative z-10 mb-4">
                    <h3 className="mb-2 text-xl font-medium leading-tight text-ink sm:text-2xl">
                      {step.name}
                    </h3>
                    <p className="text-sm font-normal leading-relaxed text-ink-5">
                      {step.text}
                    </p>
                  </div>

                  <div className="mt-auto h-[200px] overflow-hidden plate-corners-xs border border-border/80 shadow-inner transition-transform duration-300 group-hover:-translate-y-1 sm:h-[220px]">
                    {step.visual}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-border/80 pt-3 text-[10px] font-medium uppercase tracking-wider text-ink-6">
                    <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                    {step.note}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
