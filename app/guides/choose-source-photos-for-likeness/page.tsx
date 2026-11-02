import type { Metadata } from "next"
import { GuideLayout } from "@/components/guides/guide-layout"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { INLINE_LINK } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Choose Source Photos for AI Family Portraits & Add-Person (Likeness Checklist)",
  description:
    "Choose source photos for AI family portraits, memorial composites, and add-person edits. Check face angle, resolution, lighting, obstructions, expression, and when to rescan.",
  alternates: { canonical: "/guides/choose-source-photos-for-likeness" },
}

const TOC_ITEMS = [
  { id: "intended-result", title: "Choose for the intended result" },
  { id: "why-selection-matters", title: "Why selection caps likeness" },
  { id: "angle", title: "Rule 1: Camera Angle" },
  { id: "resolution", title: "Rule 2: Face Resolution" },
  { id: "lighting", title: "Rule 3: Lighting" },
  { id: "obstructions", title: "Rule 4: No Obstructions" },
  { id: "expression", title: "Rule 5: Expression" },
  { id: "by-outcome", title: "Checklists by outcome" },
  { id: "vintage-modern", title: "Mixing Vintage & Modern Photos" },
  { id: "quick-reference", title: "Quick Reference Table" },
  { id: "faq", title: "FAQ" },
]

export default function SourcePhotosGuidePage() {
  return (
    <GuideLayout
      title="Choose source photos for AI family portraits & add-person (likeness checklist)"
      description="A practical source-photo checklist for family portraits, memorial composites, add-person edits, and photo animation. Better references improve the chance of a recognizable result."
      updated="August 12, 2026"
      crumbs={[{ name: "Source photos for likeness" }]}
      toc={TOC_ITEMS}
    >
      <div className="space-y-12 text-ink">

        <section id="intended-result" className="scroll-mt-36 space-y-5">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Choose photos for the intended result
          </h2>
          <p className="text-ink-5 font-normal text-base sm:text-lg leading-relaxed">
            The best reference depends on what you are creating:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-ink-5 font-normal">
            <li>
              <Link href="/ai-family-portrait" className={INLINE_LINK}>
                AI family portrait
              </Link>{" "}
              — separate people into one photoreal group (including multi-generation).
            </li>
            <li>
              <Link href="/add-person-to-photo" className={INLINE_LINK}>
                Add person to photo
              </Link>{" "}
              — place someone (often memorial) into an existing scene.
            </li>
            <li>
              A clear single-face source for{" "}
              <Link href="/ai-photo-animation" className={INLINE_LINK}>
                animation
              </Link>{" "}
              after restoring the still, because motion makes blur and facial errors more visible.
            </li>
          </ul>
          <p className="text-ink-5 font-normal leading-relaxed tabular-nums">
            A BringBack studio family portrait or add-person edit uses <strong className="font-medium text-ink">2 credits</strong>.
            If the face is very small, blurred, covered, or shown at an extreme angle, choose a
            better source or rescan before generating.
          </p>
        </section>

        {/* 1. Why Selection Matters */}
        <section id="why-selection-matters" className="scroll-mt-36 space-y-5">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Why the source image limits likeness
          </h2>
          <p className="text-ink-5 font-normal text-base sm:text-lg leading-relaxed">
            When you upload a reference for{" "}
            <Link
              href="/ai-family-portrait"
              className={INLINE_LINK}
            >
              AI family portrait generation
            </Link>{" "}
            or{" "}
            <Link
              href="/add-person-to-photo"
              className={INLINE_LINK}
            >
              adding someone into a photo
            </Link>,
            the model needs visible facial structure: eyes, nose bridge, mouth corners, jawline,
            and brows. Face-alignment research illustrates why those structures matter (for example,{" "}
            <a
              href="https://ibug.doc.ic.ac.uk/resources/300-W/"
              target="_blank"
              rel="noopener noreferrer"
              className={INLINE_LINK}
            >
              300-W / 68-point schemes
            </a>
            ). When the source does not contain enough usable detail, generated features can depart
            from the person in the reference, a failure known as{" "}
            <Link
              href="/guides/why-ai-changes-faces"
              className={INLINE_LINK}
            >
              identity drift
            </Link>
            .
          </p>
          <p className="text-ink-5 font-normal leading-relaxed tabular-nums">
            <strong className="font-medium text-ink">Practical check:</strong> aim for a face at least 200 pixels tall in the source.
            Smaller faces may work, but the risk of identity drift rises quickly as real detail
            disappears. If possible, rescan the original or choose a closer portrait first (see{" "}
            <Link href="/guides/scan-family-photos-safely" className={INLINE_LINK}>
              scan family photos safely
            </Link>
            ).
          </p>
        </section>

        {/* 2. Rule 1: Angle */}
        <section id="angle" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Rule 1: Camera Angle — Front or Three-Quarter View
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            The AI needs to see <strong className="font-medium text-ink">both eyes, the nose bridge, and both mouth
            corners</strong> in the same frame. This is only possible in two angle ranges:
          </p>
          <div className="space-y-4 pt-2">
            <div>
              <p className="text-ink font-medium">Front-facing (0° yaw)</p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-1">
                Both eyes are equally visible. The nose appears centered. This gives the AI
                maximum data and produces the most accurate likeness.
              </p>
            </div>
            <div>
              <p className="text-ink font-medium">Three-quarter view (15–45° yaw)</p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-1">
                One ear may be hidden, but both eyes and the full nose bridge are still visible.
                This is the most common angle in casual portraits and works well. Beyond 45°,
                one eye starts to disappear behind the nose bridge, and the AI must hallucinate
                the hidden side.
              </p>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-medium text-ink pt-4">
            Angles to avoid
          </h3>
          <div className="space-y-3 pl-1">
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="font-medium text-ink">Full profile (90°)</strong> — only one eye visible. The AI has to invent
              the entire hidden half of the face. The result will look like a plausible face, but
              it won&apos;t be <em>their</em> face.
            </p>
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="font-medium text-ink">Extreme upward or downward tilt (&gt;30° pitch)</strong> — distorts the
              apparent distance between eyes and mouth. The AI may reconstruct a face with
              proportions that feel &ldquo;off&rdquo; because it learned from mostly level photos.
            </p>
          </div>
        </section>

        {/* 3. Rule 2: Resolution */}
        <section id="resolution" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Rule 2: Face Resolution — The 200px Minimum
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            The face in your reference photo needs to be large enough for the AI to detect
            individual features — not just &ldquo;there is a face here&rdquo; but the specific
            shape of <em>this person&apos;s</em> iris, nose tip, and lip contour.
          </p>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm border-collapse mt-2">
              <thead>
                <tr className="border-b border-border/80">
                  <th className="text-left py-3 pr-4 font-medium text-xs uppercase tracking-wider text-ink">Face Width</th>
                  <th className="text-left py-3 pr-4 font-medium text-xs uppercase tracking-wider text-ink">What the AI Sees</th>
                  <th className="text-left py-3 font-medium text-xs uppercase tracking-wider text-ink">Likeness Quality</th>
                </tr>
              </thead>
              <tbody className="text-ink-5 font-normal">
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">400px+</td>
                  <td className="py-3 pr-4">Individual pores, iris texture, eyelash direction</td>
                  <td className="py-3">
                    <span className="inline-block bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-600/20">Excellent</span>
                  </td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">200–400px</td>
                  <td className="py-3 pr-4">Eye shape, nose profile, mouth contour, skin texture</td>
                  <td className="py-3">
                    <span className="inline-block bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-emerald-600/20">Good</span>
                  </td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">80–200px</td>
                  <td className="py-3 pr-4">General face shape and eye position, but features are blurred</td>
                  <td className="py-3">
                    <span className="inline-block bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full text-xs font-medium border border-amber-600/20">Usable</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">Under 80px</td>
                  <td className="py-3 pr-4">A blob with eye-socket shadows — AI will generate features</td>
                  <td className="py-3">
                    <span className="inline-block bg-[#8b3d2b]/10 text-[#8b3d2b] px-2.5 py-0.5 rounded-full text-xs font-medium border border-[#8b3d2b]/20">High drift risk</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-ink-5 font-normal leading-relaxed text-sm pt-2">
            <strong className="font-medium text-ink">How to check:</strong> Open the photo on your computer, zoom to 100%, and look
            at the face. Can you clearly see the shape of each individual eye? Can you
            distinguish the upper lip from the lower lip? If yes, the resolution is sufficient.
            If the face is a soft blur of skin tone, scan or photograph the source again at
            higher resolution. See our{" "}
            <Link
              href="/guides/scan-family-photos-safely"
              className={INLINE_LINK}
            >
              scanning guide
            </Link>{" "}
            for DPI recommendations.
          </p>
        </section>

        {/* 4. Rule 3: Lighting */}
        <section id="lighting" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Rule 3: Lighting — Even and Soft
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            Lighting directly affects how the AI interprets facial geometry. The model reads
            brightness transitions to understand where the nose protrudes, where the cheekbones
            sit, and where the jawline ends. Bad lighting creates false signals.
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <p className="text-ink font-medium">What works</p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-1">
                Soft, diffused light from a window or overcast sky. Even studio lighting with
                minimal shadows. Indoor photos taken without flash. The face should be evenly
                illuminated with no more than a gentle gradient from one side to the other.
              </p>
            </div>
            <div>
              <p className="text-ink font-medium">What causes problems</p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-1">
                <strong className="font-medium text-ink">Hard direct sunlight</strong> — creates deep, sharp-edged shadows under the
                nose and brow that the AI may interpret as actual facial contours. A harsh noon
                shadow under the nose can make the AI think the upper lip is much thicker than it
                actually is.
              </p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-2">
                <strong className="font-medium text-ink">Side-lit dramatic portraits</strong> — half the face is in deep shadow. The
                AI cannot see the landmarks on the dark side and must hallucinate them, which
                increases drift risk.
              </p>
              <p className="text-ink-5 font-normal text-sm leading-relaxed mt-2">
                <strong className="font-medium text-ink">Direct camera flash</strong> — flattens the face and blows out skin texture.
                The AI loses the subtle depth cues (cheekbone shadows, nose bridge gradient) that
                help it distinguish one person from another.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Rule 4: No Obstructions */}
        <section id="obstructions" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Rule 4: Clear Face — No Obstructions Over Key Landmarks
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            The AI prioritizes five landmark regions. If any of these are covered, it will
            generate that region from its training data instead of from your actual photo:
          </p>

          <ol className="list-decimal list-outside ml-5 space-y-2.5 text-ink-5 font-normal leading-relaxed pt-2">
            <li><strong className="font-medium text-ink">Eyes</strong> — the most identity-carrying feature. Sunglasses, heavy
            shadows, or hair strands across the eyes force the model to guess eye shape,
            color, and gaze direction.</li>
            <li><strong className="font-medium text-ink">Eyebrows</strong> — shape and thickness are highly individual. Wide-brim
            hats or heavy bangs that cover the brows lose critical identity data.</li>
            <li><strong className="font-medium text-ink">Nose bridge and tip</strong> — defines the central axis of the face. A
            hand resting against the cheek or a scarf pulled up to the nose removes this anchor
            point.</li>
            <li><strong className="font-medium text-ink">Mouth and lip contour</strong> — especially the Cupid&apos;s bow shape
            and commissure (corner) angles. Avoid photos where the person is mid-bite,
            mid-yawn, or holding something in their teeth.</li>
            <li><strong className="font-medium text-ink">Jawline</strong> — defines face shape (oval, square, heart). Turtlenecks,
            scarves, or a hand cupping the chin obscure this boundary.</li>
          </ol>

          <div className="border-l-2 border-primary/40 pl-4 py-2 mt-4">
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="font-medium text-ink">Glasses are usually fine.</strong> Standard prescription glasses with clear
              lenses do not obstruct eye landmarks. The AI can see through them. Dark sunglasses
              or reflective lenses are the problem — they hide the iris and eye shape entirely.
            </p>
          </div>
        </section>

        {/* 6. Rule 5: Expression */}
        <section id="expression" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Rule 5: Neutral or Gentle Expression
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            Extreme expressions distort facial geometry in ways that confuse AI landmark
            mapping:
          </p>
          <ul className="list-disc list-outside ml-5 space-y-2 text-ink-5 font-normal leading-relaxed pt-2">
            <li>
              <strong className="font-medium text-ink">Wide-open laughing</strong> — stretches the mouth, squints the eyes, and
              raises the cheeks. The AI may reconstruct a face that looks permanently
              &ldquo;squished.&rdquo;
            </li>
            <li>
              <strong className="font-medium text-ink">Squinting in bright sun</strong> — narrows the eyes so much that iris
              shape is lost. The AI guesses a generic eye shape.
            </li>
            <li>
              <strong className="font-medium text-ink">Crying or extreme emotion</strong> — redness, tear streaks, and contorted
              features add noise that the model may interpret as skin texture or facial contours.
            </li>
          </ul>
          <p className="text-ink-5 font-normal leading-relaxed pt-2">
            The ideal expression is a <strong className="font-medium text-ink">relaxed neutral face</strong> or a <strong className="font-medium text-ink">gentle
            closed-mouth smile</strong>. This keeps all 68 landmark points in their natural
            resting positions, giving the AI the most accurate map of the person&apos;s actual
            facial structure.
          </p>
        </section>

        {/* By outcome */}
        <section id="by-outcome" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Checklists by outcome (so you do not waste credits)
          </h2>
          <div className="space-y-4">
            <div className="plate-corners-sm border border-border/80 p-5 bg-surface-2/40 shadow-xs">
              <h3 className="font-medium text-ink text-base sm:text-lg">Memorial composite / person who passed</h3>
              <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-ink-5 font-normal">
                <li>One clear face photo of the deceased (not a tiny crop from a crowd).</li>
                <li>Restore scratched/faded prints before merge.</li>
                <li>Prefer neutral expression; avoid funeral candids with extreme emotion if you have alternatives.</li>
                <li>Path: restore →{" "}
                  <Link href="/ai-family-portrait" className={INLINE_LINK}>portrait</Link>
                  {" "}or{" "}
                  <Link href="/add-person-to-photo" className={INLINE_LINK}>add person</Link>
                  {" "}(<span className="tabular-nums">2 credits</span> per result).</li>
              </ul>
            </div>
            <div className="plate-corners-sm border border-border/80 p-5 bg-surface-2/40 shadow-xs">
              <h3 className="font-medium text-ink text-base sm:text-lg">Multi-generation group</h3>
              <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-ink-5 font-normal">
                <li>Each person gets their own best face source (do not crop five faces from one blurry picnic).</li>
                <li>Match approximate life stage when possible (do not force “everyone at 25” from mixed decades unless intentional).</li>
                <li>Kids: use recent clear photos; avoid heavy filters and stickers.</li>
              </ul>
            </div>
            <div className="plate-corners-sm border border-border/80 p-5 bg-surface-2/40 shadow-xs">
              <h3 className="font-medium text-ink text-base sm:text-lg">Animate after restore</h3>
              <ul className="mt-2.5 list-disc pl-5 space-y-1.5 text-sm text-ink-5 font-normal">
                <li>Restore first; animation amplifies scratches and blur.</li>
                <li>Need a single clear face, front-ish, eyes visible (animation is <span className="tabular-nums">10 credits</span>).</li>
                <li>See{" "}
                  <Link href="/guides/subtle-vs-exaggerated-animation" className={INLINE_LINK}>
                    subtle vs exaggerated animation for old family photos
                  </Link>.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 7. Mixing Vintage & Modern */}
        <section id="vintage-modern" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Mixing Vintage Prints and Modern Phone Photos
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed">
            Family portrait composites often combine a 1960s B&amp;W print with a 2024
            smartphone selfie. The AI handles the lighting and color matching, but it cannot fix
            fundamental problems in the source material. Here is the workflow:
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex gap-3.5">
              <span className="shrink-0 size-8 rounded-full bg-surface-2 border border-border/80 text-ink flex items-center justify-center text-sm font-medium tabular-nums shadow-xs">1</span>
              <div>
                <p className="font-medium text-ink">Restore damaged vintage prints first</p>
                <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1">
                  If the old photo has scratches, tears, or fading across the face, run it
                  through{" "}
                  <Link
                    href="/old-photo-restoration"
                    className={INLINE_LINK}
                  >
                    old photo restoration
                  </Link>{" "}
                  before using it as a portrait reference. The portrait model needs clean
                  landmarks — it is not designed to repair damage.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <span className="shrink-0 size-8 rounded-full bg-surface-2 border border-border/80 text-ink flex items-center justify-center text-sm font-medium tabular-nums shadow-xs">2</span>
              <div>
                <p className="font-medium text-ink">Match the era if possible</p>
                <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1">
                  If you want a portrait of the family &ldquo;as they were&rdquo; in the 1970s,
                  use photos from that era for everyone — not a mix of 1970s prints and 2024
                  selfies. Age differences in the same person across decades will confuse the
                  AI&apos;s age estimation.
                </p>
              </div>
            </div>

            <div className="flex gap-3.5">
              <span className="shrink-0 size-8 rounded-full bg-surface-2 border border-border/80 text-ink flex items-center justify-center text-sm font-medium tabular-nums shadow-xs">3</span>
              <div>
                <p className="font-medium text-ink">Use the highest-quality version available</p>
                <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1 tabular-nums">
                  If you have both a wallet-sized print and the original 4×6&rdquo; version,
                  always scan the larger one. More pixels = more facial data = better likeness.
                  A 4×6&rdquo; print scanned at 600 DPI gives you a 2400×3600px image — far
                  more data than a phone snapshot of a wallet photo.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Quick Reference Table */}
        <section id="quick-reference" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Quick Reference
          </h2>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm border-collapse mt-2">
              <thead>
                <tr className="border-b border-border/80">
                  <th className="text-left py-3 pr-4 font-medium text-xs uppercase tracking-wider text-ink">Factor</th>
                  <th className="text-left py-3 pr-4 font-medium text-xs uppercase tracking-wider text-ink">Use</th>
                  <th className="text-left py-3 font-medium text-xs uppercase tracking-wider text-ink">Avoid</th>
                </tr>
              </thead>
              <tbody className="text-ink-5 font-normal">
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">Angle</td>
                  <td className="py-3 pr-4">Front-facing or three-quarter (0–45°)</td>
                  <td className="py-3">Full profile, extreme up/down tilt</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">Face size</td>
                  <td className="py-3 pr-4 tabular-nums">200px+ across the face</td>
                  <td className="py-3 tabular-nums">Tiny crops from group photos (&lt;80px)</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">Lighting</td>
                  <td className="py-3 pr-4">Soft diffused, window light, overcast</td>
                  <td className="py-3">Hard sun, half-face shadow, direct flash</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">Face visibility</td>
                  <td className="py-3 pr-4">All 5 landmarks clear (eyes, brows, nose, mouth, jaw)</td>
                  <td className="py-3">Sunglasses, hand on face, hair across eyes</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">Expression</td>
                  <td className="py-3 pr-4">Neutral or gentle smile</td>
                  <td className="py-3">Wide laugh, squinting, crying</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-ink">Source quality</td>
                  <td className="py-3 pr-4 tabular-nums">Original camera file or 600 DPI scan</td>
                  <td className="py-3">Screenshot of a screenshot, social media thumbnail</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section id="faq" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            FAQ
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-ink text-base">Can I use a group photo as a source for one person?</h3>
              <p className="text-ink-5 font-normal text-sm mt-1 tabular-nums">Only if their face is large and sharp when cropped (ideally 200px+). Otherwise find a dedicated portrait.</p>
            </div>
            <div>
              <h3 className="font-medium text-ink text-base">Should I upscale a tiny face before uploading?</h3>
              <p className="text-ink-5 font-normal text-sm mt-1">Upscaling cannot invent true identity detail. Prefer a better original or rescan. Blind upscale often adds plastic texture that still drifts.</p>
            </div>
            <div>
              <h3 className="font-medium text-ink text-base">How many credits if likeness fails?</h3>
              <p className="text-ink-5 font-normal text-sm mt-1 tabular-nums">Each studio portrait attempt uses 2 credits. If repeated results miss the likeness, change the reference photo rather than repeating the same input.</p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/60 pt-10">
          <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
            <Link
              href="/ai-family-portrait"
              className="inline-flex items-center justify-between w-full bg-surface hover:bg-surface-2 px-5 py-3.5 plate-corners-xs text-sm font-medium text-ink transition-colors border border-border/80 shadow-xs"
            >
              <span>Create AI family portrait</span>
              <ArrowRight size={16} className="text-primary" />
            </Link>
            <Link
              href="/add-person-to-photo"
              className="inline-flex items-center justify-between w-full bg-surface hover:bg-surface-2 px-5 py-3.5 plate-corners-xs text-sm font-medium text-ink transition-colors border border-border/80 shadow-xs"
            >
              <span>Add person to a photo</span>
              <ArrowRight size={16} className="text-primary" />
            </Link>
            <Link
              href="/guides/why-ai-changes-faces"
              className="inline-flex items-center justify-between w-full bg-surface hover:bg-surface-2 px-5 py-3.5 plate-corners-xs text-sm font-medium text-ink transition-colors border border-border/80 shadow-xs sm:col-span-2"
            >
              <span>Why AI changes faces (identity drift)</span>
              <ArrowRight size={16} className="text-primary" />
            </Link>
          </div>
        </section>

      </div>
    </GuideLayout>
  )
}
