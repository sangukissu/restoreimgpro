import { Metadata } from "next"
import { PreviewShell } from "@/components/preview/PreviewShell"

export const metadata: Metadata = {
  title: "OA-Design Visual Preview Showcase | RestoreImgPro",
  description: "Visual previews and rendered mockups demonstrating the OpenLabs oa-design transformation of restoreimgpro across cards, sections, dashboard, workspace, and pricing.",
}

export default function PreviewPage() {
  return <PreviewShell />
}
