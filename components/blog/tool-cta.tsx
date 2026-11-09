import Image from "next/image"
import Link from "next/link"
import { ArrowChip, PRIMARY, PRIMARY_SM } from "@/components/site/plates"
import { CompareVisual, PhotoVisual } from "@/components/site/photo-plate"
import type { BlogTool } from "@/lib/blog-cta"

const TITLE = "text-[18px] font-medium leading-[1.3] tracking-[-0.02em] text-ink"
const TEXT = "mt-1.5 text-pretty text-[15px] leading-[1.55] text-ink-5"

/** The main call to action inside an article: the tool's real result, then one action. */
export function ToolCtaLarge({ tool }: { tool: BlogTool }) {
  return (
    <aside aria-label={tool.title} className="my-12 overflow-hidden plate-corners bg-surface-2 sm:my-14">
      <div className="p-2 sm:p-2.5">
        {tool.compare ? <CompareVisual {...tool.compare} aspect="aspect-[16/10]" /> : <PhotoVisual src={tool.image} alt={tool.alt} aspect="aspect-[16/10]" sizes="(max-width: 768px) 92vw, 720px" />}
      </div>
      <div className="flex flex-col gap-4 px-5 pb-6 pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-6 sm:pb-7">
        <div className="min-w-0">
          <div className={TITLE}>{tool.title}</div>
          <div className={TEXT}>{tool.text}</div>
        </div>
        <Link href={tool.href} className={`${PRIMARY} self-start sm:shrink-0 sm:self-center`}>
          <span>{tool.label}</span>
          <ArrowChip />
        </Link>
      </div>
    </aside>
  )
}

/** A lighter one further down, so the article stays an article. */
export function ToolCtaSlim({ tool }: { tool: BlogTool }) {
  return (
    <aside aria-label={tool.title} className="my-12 flex items-center gap-4 plate-corners bg-surface-2 p-2.5 pr-4 sm:my-14 sm:gap-5 sm:pr-5">
      <div className="relative size-[84px] shrink-0 overflow-hidden plate-corners-sm bg-surface sm:size-[104px]">
        <Image src={tool.image} alt="" fill sizes="104px" className="object-cover" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0 text-[15.5px] font-medium leading-[1.35] tracking-[-0.015em] text-ink">{tool.title}</div>
        <Link href={tool.href} className={`${PRIMARY_SM} self-start sm:shrink-0 sm:self-center`}>
          <span>{tool.label}</span>
          <ArrowChip small />
        </Link>
      </div>
    </aside>
  )
}

/** Stays beside the article on desktop. */
export function ToolCtaRail({ tool }: { tool: BlogTool }) {
  return (
    <div className="overflow-hidden plate-corners bg-surface-2">
      <div className="p-2">
        <PhotoVisual src={tool.image} alt={tool.alt} aspect="aspect-[3/2]" sizes="272px" />
      </div>
      <div className="px-4 pb-4 pt-1.5">
        <div className="text-[15.5px] font-medium leading-[1.3] tracking-[-0.015em] text-ink">{tool.title}</div>
        <Link href={tool.href} className={`${PRIMARY_SM} mt-3`}>
          <span>{tool.label}</span>
          <ArrowChip small />
        </Link>
      </div>
    </div>
  )
}
