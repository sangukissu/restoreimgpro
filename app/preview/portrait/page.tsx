import type { Metadata } from "next"
import { PortraitPreview } from "./preview-client"

// Temporary: the real frame and Family portrait tool, for design review.
export const metadata: Metadata = { title: "Portrait preview", robots: { index: false, follow: false } }

export default function Page() {
  return <PortraitPreview />
}
