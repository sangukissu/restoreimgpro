import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

const AVATARS = ["/avatar1.webp", "/avatar2.webp", "/avatar3.webp"]
const TILT = ["left-0 z-30 -rotate-6", "left-7 z-20 rotate-6", "left-14 z-10 -rotate-3"]

/** Squircle avatar stack + five stars, shared by every product hero. */
export function SocialProof({ className }: { className?: string }) {
  return (
    <div className={cn("mt-7 flex items-center justify-center gap-6", className)}>
      <div className="relative flex h-12 w-[140px] items-center">
        {AVATARS.map((src, i) => (
          <div key={src} className={`absolute top-0 size-11 overflow-hidden rounded-2xl border-2 border-edge/15 shadow-sm transition-transform duration-300 hover:z-50 hover:scale-110 ${TILT[i]}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="BringBack customer" className="size-full object-cover" loading="lazy" width={44} height={44} />
          </div>
        ))}
        <div className="absolute left-[84px] top-0 flex size-11 rotate-12 items-center justify-center rounded-2xl border-2 border-edge/15 bg-surface-2 text-[12px] font-medium tabular-nums text-ink shadow-sm transition-transform hover:rotate-0">3.1K+</div>
      </div>
      <div className="flex flex-col justify-center text-left">
        <div className="mb-1 flex gap-0.5">{[1, 2, 3, 4, 5].map((s) => <Star key={s} size={14} className="fill-primary text-primary" />)}</div>
        <span className="text-[12px] font-medium uppercase tracking-wide text-ink-6">Trusted by 3.1K+ Families</span>
      </div>
    </div>
  )
}
