import type { Metadata } from "next"
import { GuideLayout } from "@/components/guides/guide-layout"
import Link from "next/link"
import { PRIMARY, INLINE_LINK, ArrowChip } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Why AI Changes Faces & How to Prevent Identity Drift | BringBack Guide",
  description:
    "Understand why AI photo restoration can alter faces — from facial hallucination to training data bias — and learn practical techniques to verify that a restored photo still looks like the person you remember.",
  alternates: { canonical: "/guides/why-ai-changes-faces" },
}

const TOC_ITEMS = [
  { id: "the-real-fear", title: "The Real Fear" },
  { id: "reconstruction-not-recovery", title: "Reconstruction, Not Recovery" },
  { id: "five-causes", title: "5 Causes of Identity Drift" },
  { id: "uncanny-valley", title: "The Uncanny Valley Effect" },
  { id: "how-to-verify", title: "How to Verify Likeness" },
  { id: "input-quality", title: "Input Quality Makes the Difference" },
  { id: "when-ai-cant-help", title: "When AI Can't Help" },
]

export default function WhyAiChangesFacesPage() {
  return (
    <GuideLayout
      title="Why AI Changes Faces — And How to Prevent Identity Drift"
      description="The central fear in family photo restoration isn't resolution — it's whether the restored face still looks like the person you remember. Here's why it happens and what you can do about it."
      updated="July 22, 2026"
      crumbs={[{ name: "Why AI changes faces" }]}
      toc={TOC_ITEMS}
    >
      <div className="space-y-12 text-ink">

        {/* 1. The Real Fear */}
        <section id="the-real-fear" className="scroll-mt-36 space-y-5">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            The Real Fear Behind Every Restoration Project
          </h2>
          <p className="text-ink-5 font-normal text-base sm:text-lg leading-relaxed">
            Nobody worries about megapixels. The actual fear — the one that stops people from
            clicking &ldquo;restore&rdquo; — is: <em>&ldquo;Will this tool change the person I
            remember?&rdquo;</em>
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            It is a legitimate concern. AI restoration models can and sometimes do alter facial
            features in subtle ways: narrowing a jawline, smoothing out a distinctive nose
            shape, making eyes slightly more symmetrical than they were in life. These changes
            are small enough that the photo still looks &ldquo;good&rdquo; — but the person no
            longer looks quite like your grandmother. Researchers call this phenomenon
            {" "}<strong>identity drift</strong>.
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            This guide explains <em>why</em> it happens at a technical level, how to spot it,
            and what practical steps you can take to minimize it.
          </p>
        </section>

        {/* 2. Reconstruction, Not Recovery */}
        <section id="reconstruction-not-recovery" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Reconstruction, Not Recovery: How AI Restoration Actually Works
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            When a photograph has severe blur, grain, or physical tears across a face, the original
            pixel data is <strong>destroyed</strong>. It does not exist anymore. There is no hidden
            layer of information waiting to be unlocked — the silver halide crystals that formed the
            image are physically gone.
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            What AI restoration models do instead is <strong>reconstruct</strong> — they predict what
            the missing pixels probably looked like based on two inputs:
          </p>
          <ol className="list-decimal list-outside ml-5 space-y-3 text-ink-5 font-normal leading-relaxed text-[15.5px]">
            <li>
              <strong className="text-ink font-medium">The surviving pixels in your photo.</strong> The intact parts of the face (an
              undamaged left eye, a clear jawline on one side) provide reference data that the model
              uses to infer the damaged areas.
            </li>
            <li>
              <strong className="text-ink font-medium">A generative prior — millions of other faces.</strong> Models like{" "}
              <a
                href="https://github.com/TencentARC/GFPGAN"
                target="_blank"
                rel="noopener noreferrer"
                className={INLINE_LINK}
              >
                GFPGAN
              </a>{" "}
              and{" "}
              <a
                href="https://github.com/sczhou/CodeFormer"
                target="_blank"
                rel="noopener noreferrer"
                className={INLINE_LINK}
              >
                CodeFormer
              </a>{" "}
              are trained on large datasets of high-quality face photographs. When your photo is
              missing detail, the model fills the gap with patterns it learned from these other
              faces — not from your grandmother&apos;s actual face.
            </li>
          </ol>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            This is the core tension: the more damaged the input, the more the AI has to rely on
            its training data (other people&apos;s faces) rather than your actual photo. And the more
            it relies on training data, the higher the risk of identity drift.
          </p>
        </section>

        {/* 3. Five Causes of Identity Drift */}
        <section id="five-causes" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            The 5 Causes of Identity Drift
          </h2>

          <div className="space-y-8 pt-2">
            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                1. Extreme low input resolution
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-2">
                When a face occupies fewer than roughly <span className="tabular-nums">64×64</span> pixels in the source image, the AI has
                so little reference data that it must generate up to <span className="tabular-nums">90%</span> of the facial structure from
                its training prior. At this point, the model is essentially <em>painting a new
                face</em> that is statistically plausible — not restoring the original one. This is
                the single biggest cause of identity drift, and it is why{" "}
                <Link
                  href="/guides/scan-family-photos-safely"
                  className={INLINE_LINK}
                >
                  scanning at high DPI
                </Link>{" "}
                matters so much.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                2. Physical damage directly over key facial landmarks
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-2">
                There are specific facial features that carry most of your identity signal: the
                inter-pupillary distance (space between your eyes), the nose bridge width, the
                lip contour, and the jawline angle. When a scratch, tear, or water stain cuts
                directly through one of these landmarks, the model has to hallucinate that geometry.
                Researchers at{" "}
                <a
                  href="https://arxiv.org/abs/2109.07161"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={INLINE_LINK}
                >
                  Tencent ARC
                </a>{" "}
                documented this as a core limitation of GAN-based face restoration — the generator
                prioritizes producing a &ldquo;plausible-looking&rdquo; face over an accurate one.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                3. Over-aggressive face enhancement (&ldquo;beautification bias&rdquo;)
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-2">
                Many AI restoration tools optimize for <strong>perceptual quality</strong> — how
                &ldquo;good&rdquo; the output looks to a human viewer — rather than pixel-level
                accuracy to the original. This creates a systematic bias toward smoothing skin,
                straightening noses, and making faces more symmetrical. The result looks impressive
                as a photograph, but it no longer looks like the specific person. Wrinkles, moles,
                scars, and unique asymmetries that made your grandfather&apos;s face <em>his</em> face
                get quietly erased.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                4. Training data demographic bias
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-2">
                AI face models are trained predominantly on contemporary, well-lit photographs of
                younger adults. When the input is a 1940s portrait of an elderly person with deep
                wrinkles, strong light-and-shadow contrast, or non-Western facial structures, the
                model has fewer reference examples to draw from. This can cause it to subtly shift
                features toward the &ldquo;average face&rdquo; in its training set — a documented
                problem in{" "}
                <a
                  href="https://pubmed.ncbi.nlm.nih.gov/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={INLINE_LINK}
                >
                  NIH-published research
                </a>{" "}
                on AI facial recognition bias.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                5. Colorization-induced skin tone shift
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-2">
                When restoration and colorization are applied simultaneously, the AI is performing
                two generative tasks at once. The color layer can alter the perceived shape of facial
                features — warm skin tones can make cheekbones appear flatter, cool tones can make a
                jawline look sharper. This is why the{" "}
                <Link
                  href="/guides/restore-only-vs-colorize"
                  className={INLINE_LINK}
                >
                  restore-first, colorize-second
                </Link>{" "}
                workflow produces better identity preservation than a single combined pass.
              </p>
            </div>
          </div>
        </section>

        {/* 4. The Uncanny Valley Effect */}
        <section id="uncanny-valley" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            The Uncanny Valley Effect in Restoration
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            The{" "}
            <a
              href="https://en.wikipedia.org/wiki/Uncanny_valley"
              target="_blank"
              rel="noopener noreferrer"
              className={INLINE_LINK}
            >
              uncanny valley
            </a>{" "}
            is a well-documented psychological phenomenon: when a face looks <em>almost</em> real
            but has subtle imperfections, our brains register discomfort rather than simply noticing
            &ldquo;low quality.&rdquo;
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            In AI restoration, this often shows up as:
          </p>
          <ul className="list-disc list-outside ml-5 space-y-2 text-ink-5 font-normal leading-relaxed text-[15.5px]">
            <li>
              <strong className="text-ink font-medium">Skin that looks &ldquo;waxy&rdquo; or plastic</strong> — the AI removed
              natural texture (pores, fine lines) and replaced it with a smooth, synthetic surface.
            </li>
            <li>
              <strong className="text-ink font-medium">Eyes that feel &ldquo;dead&rdquo; or vacant</strong> — the AI reconstructed
              iris detail and specular highlights that are technically correct but lack the micro-asymmetry
              of real eyes.
            </li>
            <li>
              <strong className="text-ink font-medium">Teeth that are too perfect</strong> — generic AI face priors default to
              straight, white teeth because that is what appears most frequently in modern training
              data. A 1950s portrait subject likely did not have Hollywood-perfect teeth.
            </li>
          </ul>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            When a family member sees the restored version and says &ldquo;something feels
            off&rdquo; without being able to pinpoint what, they are likely experiencing the uncanny
            valley. The photo is <em>too perfect</em> to feel authentic.
          </p>
          <div className="border-l-2 border-primary/40 pl-4 py-2 mt-4">
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="text-ink font-medium">High-motion animation increases drift too:</strong>{" "}
              Identity holds best on still restorations and restrained facial movement (a soft blink
              or small nod), but drifts rapidly when an animation tool forces large head turns or
              wide laughs that reveal unseen angles. If you plan to animate a restored portrait, read
              our{" "}
              <Link href="/guides/subtle-vs-exaggerated-animation" className={INLINE_LINK}>
                subtle vs. exaggerated animation guide
              </Link>{" "}
              or explore BringBack&apos;s restrained{" "}
              <Link href="/ai-photo-animation" className={INLINE_LINK}>
                AI photo animation presets
              </Link>
              .
            </p>
          </div>
        </section>

        {/* 5. How to Verify Likeness */}
        <section id="how-to-verify" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            How to Verify Likeness After Restoration
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            You do not need specialized software to check for identity drift. Here are practical
            techniques anyone can use:
          </p>

          <div className="space-y-6 pt-2">
            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                The side-by-side test
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-1">
                Open the original scan and the restored version next to each other at <span className="tabular-nums">100%</span> zoom.
                Focus specifically on these five invariant landmarks — features that should
                <em> not</em> change during restoration:
              </p>
              <ol className="list-decimal list-outside ml-5 space-y-1 text-ink-5 font-normal leading-relaxed text-sm mt-2">
                <li><strong className="text-ink font-medium">Inter-pupillary distance</strong> — the space between the centers of both eyes</li>
                <li><strong className="text-ink font-medium">Nose bridge width</strong> — measured at the narrowest point between the eyes</li>
                <li><strong className="text-ink font-medium">Lip contour shape</strong> — the Cupid&apos;s bow and commissure angles</li>
                <li><strong className="text-ink font-medium">Ear shape and attachment angle</strong> — often overlooked, but highly individual</li>
                <li><strong className="text-ink font-medium">Jawline asymmetry</strong> — real faces are never perfectly symmetrical</li>
              </ol>
              <p className="text-ink-6 font-normal leading-relaxed text-sm mt-2">
                If any of these five landmarks shifted noticeably, the AI introduced identity drift.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                The family member test
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-1">
                Show the restored photo — without the original beside it — to a family member who
                knew the person. Do not prompt them. Simply ask: &ldquo;Does this look like
                [name]?&rdquo; If they hesitate, furrow their brow, or say &ldquo;something&apos;s
                different,&rdquo; the AI likely drifted. Human facial memory is remarkably specific,
                especially for loved ones.
              </p>
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-medium text-ink">
                The second reference photo test
              </h3>
              <p className="text-ink-5 font-normal leading-relaxed text-sm mt-1">
                If you have a second photograph of the same person from a different angle or era,
                compare it against the restored version. Consistent facial proportions across multiple
                source photos is a strong signal that the restoration preserved identity accurately.
                This is particularly useful for{" "}
                <Link
                  href="/add-person-to-photo"
                  className={INLINE_LINK}
                >
                  composite projects
                </Link>{" "}
                where you are working with reference photos of the same person.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Input Quality */}
        <section id="input-quality" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            Input Quality Makes the Difference
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            The single most effective way to prevent identity drift is to give the AI more data to
            work with. Here is a practical breakdown:
          </p>

          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm font-normal border-collapse mt-2">
              <thead>
                <tr className="border-b border-border/80">
                  <th className="text-left py-3 pr-4 font-medium text-ink">Face Size in Scan</th>
                  <th className="text-left py-3 pr-4 font-medium text-ink">AI Reliance on Prior</th>
                  <th className="text-left py-3 font-medium text-ink">Identity Drift Risk</th>
                </tr>
              </thead>
              <tbody className="text-ink-5">
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">256px+ across face</td>
                  <td className="py-3 pr-4">Low — uses mostly your actual pixels</td>
                  <td className="py-3">
                    <span className="inline-block bg-emerald-500/10 text-emerald-800 px-2 py-0.5 rounded plate-corners-xs text-xs font-medium">Minimal</span>
                  </td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">128–256px</td>
                  <td className="py-3 pr-4">Moderate — blends your pixels with prior</td>
                  <td className="py-3">
                    <span className="inline-block bg-surface-3 text-ink px-2 py-0.5 rounded plate-corners-xs text-xs font-medium">Moderate</span>
                  </td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">64–128px</td>
                  <td className="py-3 pr-4">High — prior dominates reconstruction</td>
                  <td className="py-3">
                    <span className="inline-block bg-surface-2 text-ink-6 border border-border/60 px-2 py-0.5 rounded plate-corners-xs text-xs font-medium">High</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-ink tabular-nums">Under 64px</td>
                  <td className="py-3 pr-4">Near-total — essentially generating a new face</td>
                  <td className="py-3">
                    <span className="inline-block bg-surface-2 text-ink-6 border border-border/60 px-2 py-0.5 rounded plate-corners-xs text-xs font-medium">Very high</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-ink-5 font-normal leading-relaxed text-sm pt-2">
            To maximize the face pixel count, scan at <span className="tabular-nums">600 DPI</span> or higher. A 4×6&rdquo; print
            scanned at <span className="tabular-nums">600 DPI</span> produces a <span className="tabular-nums">2400×3600px</span> image — giving even a small face in a group
            photo enough resolution for faithful reconstruction. See our{" "}
            <Link
              href="/guides/scan-family-photos-safely"
              className={INLINE_LINK}
            >
              complete scanning guide
            </Link>{" "}
            for DPI recommendations by print size.
          </p>
        </section>

        {/* 7. When AI Can't Help */}
        <section id="when-ai-cant-help" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            When AI Can&apos;t Help: Knowing the Limits
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Honesty about limitations is more valuable than false promises. There are situations
            where no AI tool — including BringBack — can restore a face without significant identity
            drift:
          </p>

          <div className="space-y-3 pl-1 pt-2 text-[15.5px]">
            <p className="text-ink-5 font-normal leading-relaxed">
              <strong className="text-ink font-medium">Face is a tiny speck in a large group photo</strong> — if the face is under
              ~<span className="tabular-nums">40</span> pixels across in the scan, even <span className="tabular-nums">1200 DPI</span> rescanning won&apos;t provide enough
              data. The AI will produce something that looks like a face, but it will be a generated
              face, not the original person.
            </p>
            <p className="text-ink-5 font-normal leading-relaxed">
              <strong className="text-ink font-medium">The entire face area is physically missing</strong> — a hole in the print, a
              burn, or a water stain that dissolved the emulsion across the full face. With zero
              surviving reference pixels, the AI has nothing to anchor reconstruction to.
            </p>
            <p className="text-ink-5 font-normal leading-relaxed">
              <strong className="text-ink font-medium">Heavy motion blur on the only copy</strong> — motion blur is directional
              information loss. Unlike grain or noise (which is random), motion blur systematically
              smears facial geometry in one direction, and the model cannot reliably reverse it
              without introducing drift.
            </p>
          </div>

          <div className="border-l-2 border-primary/40 pl-4 py-2 mt-4">
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="text-ink font-medium">What to do instead:</strong> In these extreme cases, consider using the{" "}
              <Link
                href="/add-person-to-photo"
                className={INLINE_LINK}
              >
                add person to photo
              </Link>{" "}
              tool with a separate, clearer reference photo of the same person. This lets you place
              their likeness from a better source into the scene, rather than asking AI to invent
              facial detail from almost nothing.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/60 pt-10">
          <div className="space-y-4">
            <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
              Ready to try restoration with identity-aware processing? BringBack&apos;s side-by-side
              comparison tool lets you inspect original vs. restored pixels at full zoom before
              downloading — so you can verify likeness before committing.
            </p>
            <Link
              href="/old-photo-restoration"
              className={PRIMARY}
            >
              <span>Try the Restoration Tool</span>
              <ArrowChip />
            </Link>
          </div>
        </section>

      </div>
    </GuideLayout>
  )
}
