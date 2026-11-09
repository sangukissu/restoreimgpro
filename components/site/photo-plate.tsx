import Image from "next/image"
import { CARD_VISUAL } from "@/components/landing/section-head"
import { Compare } from "@/components/ui/compare"
import { cn } from "@/lib/utils"

/** A real photo in the inset frame every card uses. */
export function PhotoVisual({
  src,
  alt,
  aspect = "aspect-[4/3]",
  sizes = "(max-width: 768px) 92vw, 380px",
  position,
  priority,
  className,
}: {
  src: string
  alt: string
  aspect?: string
  sizes?: string
  position?: string
  priority?: boolean
  className?: string
}) {
  return (
    <div className={cn(CARD_VISUAL, aspect, className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} style={position ? { objectPosition: position } : undefined} className="object-cover" />
    </div>
  )
}

/** The owner's before/after slider in the same inset frame. */
export function CompareVisual({
  before,
  after,
  beforeAlt,
  afterAlt,
  beforeLabel,
  afterLabel,
  aspect = "aspect-[4/3]",
  className,
}: {
  before: string
  after: string
  beforeAlt: string
  afterAlt: string
  beforeLabel?: string
  afterLabel?: string
  aspect?: string
  className?: string
}) {
  return (
    <div className={cn(CARD_VISUAL, aspect, className)}>
      <Compare
        firstImage={before}
        secondImage={after}
        firstImageAlt={beforeAlt}
        secondImageAlt={afterAlt}
        firstImageClassName="object-cover"
        secondImageClassname="object-cover"
        beforeLabel={beforeLabel}
        afterLabel={afterLabel}
        className="h-full w-full"
      />
    </div>
  )
}
