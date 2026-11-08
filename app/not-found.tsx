import type { Metadata } from "next"
import { NotFoundHero } from "@/components/site/missing-print"

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
}

/** A single quiet screen: no site chrome, just the missing print and the way back. */
export default function NotFound() {
  return <NotFoundHero />
}
