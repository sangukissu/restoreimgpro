import type { Metadata } from "next"
import Link from "next/link"
import { CardStudioLoader } from "@/components/christmas-card/studio-loader"

// Not linked or indexed yet: the owner is testing this in production first.
export const metadata: Metadata = {
  title: "Christmas Card Maker",
  description: "Design a Christmas card around your own family photo, then print it or send it.",
  robots: { index: false, follow: false },
}

export default function ChristmasCardMakerPage() {
  return (
    <div className="min-h-dvh bg-surface text-ink">
      <header className="mx-auto flex h-12 w-full max-w-[1180px] items-center px-3 sm:h-16 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35" aria-label="BringBack home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/bringback-logo.webp" alt="" width={28} height={28} className="size-7 rounded-full" />
          <span className="text-[16px] font-medium tracking-[-0.02em] text-ink">BringBack</span>
        </Link>
      </header>
      <CardStudioLoader />
    </div>
  )
}
