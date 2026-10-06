import Link from "next/link"
import { CheckCircle2, AlertTriangle } from "lucide-react"
import { FEATURE_CREDIT_COSTS } from "@/lib/pricing"

/**
 * Before/after case studies built from BringBack demo outputs in /public
 * (the same set /restoration-benchmark scores).
 * Every note below was written by inspecting the image pair itself: what was
 * repaired, and what was reconstructed or changed and should be checked. Two
 * of the four deliberately show limits — that is the point of the section.
 */
type CaseStudy = {
  id: string
  title: string
  mode: "Restore only" | "Restore + colorize"
  before: { src: string; width: number; height: number; alt: string }
  after: { src: string; width: number; height: number; alt: string }
  repaired: string
  check: string
  link?: { href: string; label: string }
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: "cracked-portrait",
    title: "Cracked, chipped sepia portrait of a couple",
    mode: "Restore + colorize",
    before: {
      src: "/torn.webp",
      width: 1328,
      height: 942,
      alt: "Old sepia portrait of a couple with crack lines across both faces and chips of missing emulsion",
    },
    after: {
      src: "/torn-restored.webp",
      width: 1330,
      height: 942,
      alt: "The same couple portrait restored, with cracks and missing chips repaired and color added",
    },
    repaired:
      "A network of cracks across both faces and jackets, plus chips of missing emulsion at the top edge and below the man's collar, were filled. Facial structure, hairstyles, the necklace, and the tie survived intact.",
    check:
      "The sky, foliage, and clothing colors are interpreted, not recovered. The area under the large chip near the jacket was reconstructed from its surroundings.",
  },
  {
    id: "faded-group",
    title: "Faded, stained family group on a porch",
    mode: "Restore + colorize",
    before: {
      src: "/faded.webp",
      width: 1184,
      height: 864,
      alt: "Faded sepia photo of a family of six on a porch with a large water stain and a missing chip over one child",
    },
    after: {
      src: "/fade-restored.webp",
      width: 1184,
      height: 880,
      alt: "The same family group restored and colorized, with the stain removed and the missing area rebuilt",
    },
    repaired:
      "Heavy fading, a large water stain across the doorway, corner wear, and a missing chip over the child on the right were repaired. All six faces were kept recognizable.",
    check:
      "With six people, each face occupies a small part of the frame, so zoom in on every face. The green lawn and trees on the right are AI interpretation; the original background there is unreadable.",
  },
  {
    id: "tiny-scan",
    title: "Dark, cracked snapshot from a tiny scan",
    mode: "Restore + colorize",
    before: {
      src: "/under-exposed.webp",
      width: 259,
      height: 194,
      alt: "Small, dark, cracked snapshot of five children, only 259 pixels wide",
    },
    after: {
      src: "/under-exposed-restored.webp",
      width: 1184,
      height: 880,
      alt: "The children's snapshot brightened and enlarged, with some crack lines still visible",
    },
    repaired:
      "Exposure, contrast, and color were lifted, and the image was enlarged more than four times from a 259-pixel-wide source.",
    check:
      "This is where AI struggles. Fine cracks across the lower half are still visible, and with so few source pixels the boy on the left came out looking older than in the original. A larger rescan of the print would give the model far more to work with.",
    link: { href: "/guides/why-ai-changes-faces", label: "Why AI changes faces" },
  },
  {
    id: "early-digital",
    title: "Early digital-camera photo: noise and low resolution",
    mode: "Restore only",
    before: {
      src: "/old-digi-camera.webp",
      width: 467,
      height: 263,
      alt: "Low-resolution, noisy early digital-camera photo of a woman holding a compact camera",
    },
    after: {
      src: "/restored-old-digi.webp",
      width: 1392,
      height: 752,
      alt: "The same digital photo restored at about three times the resolution with sensor noise removed",
    },
    repaired:
      "Sensor noise and compression softness were removed, and the photo was enlarged about three times, from 467 to 1392 pixels wide. Old digital photos need restoring too.",
    check:
      "The eyes now look toward the camera instead of to the side, an expression change the original did not have. Compare eye direction, hair, and skin texture before keeping a result.",
    link: { href: "/denoise-photos", label: "Denoise & unblur photos" },
  },
]

function ImagePanel({
  image,
  label,
}: {
  image: CaseStudy["before"]
  label: "Before" | "After"
}) {
  return (
    <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <figcaption
        className={`absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white ${
          label === "After" ? "bg-brand-orange/90" : "bg-black/60"
        }`}
      >
        {label}
        <span className="hidden sm:inline">
          {" "}· {image.width}×{image.height}px
        </span>
      </figcaption>
    </figure>
  )
}

export function RealResults() {
  return (
    <section id="real-results" className="py-24 px-4 sm:px-8 bg-brand-bg">
      <div className="max-w-[1320px] mx-auto">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8 mb-14">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-1 bg-brand-black text-white px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider mb-6 shadow-lg shadow-black/10">
              <span className="text-brand-orange">//</span> Real Results <span className="text-brand-orange">//</span>
            </div>
            <h2 className="text-[2.25rem] sm:text-[3.25rem] lg:text-[3.75rem] xl:text-[4rem] font-[850] tracking-tighter leading-[1.05] sm:leading-[0.95] text-brand-black">
              Old Photo Restoration <br />
              <span className="text-gray-400">Before and After.</span>
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-lg text-gray-600 font-medium leading-relaxed">
              Four BringBack outputs, including two where AI falls short. Each note says what was repaired and what was reconstructed, so you know what to check on your own photo. A restoration like these uses {FEATURE_CREDIT_COSTS.restore.credits} credit.
            </p>
          </div>
        </div>

        <div className="bg-brand-surface p-3 sm:p-4 rounded-[2.2rem]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {CASE_STUDIES.map((study) => (
              <article
                key={study.id}
                className="bg-white rounded-[1.8rem] p-4 sm:p-6 border border-gray-100 shadow-sm flex flex-col gap-5"
              >
                <div className="grid grid-cols-2 gap-2">
                  <ImagePanel image={study.before} label="Before" />
                  <ImagePanel image={study.after} label="After" />
                </div>

                <div className="flex flex-col gap-4 px-1 sm:px-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-extrabold text-brand-black leading-snug mr-auto">
                      {study.title}
                    </h3>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-600 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-md">
                      {study.mode}
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700 font-medium leading-relaxed">
                      <strong className="text-brand-black">Repaired:</strong> {study.repaired}
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-gray-700 font-medium leading-relaxed">
                      <strong className="text-brand-black">Check before you keep it:</strong> {study.check}
                      {study.link && (
                        <>
                          {" "}
                          <Link
                            href={study.link.href}
                            className="font-bold text-brand-orange hover:text-brand-black transition-colors"
                          >
                            {study.link.label} →
                          </Link>
                        </>
                      )}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <p className="mt-8 text-sm text-gray-500 font-medium max-w-3xl">
          Want to see how we judge results? Our{" "}
          <Link href="/restoration-benchmark" className="font-bold text-brand-black underline decoration-brand-orange underline-offset-4">
            restoration benchmark
          </Link>{" "}
          scores identity, damage repair, and invented detail on the same kinds of photos.
        </p>
      </div>
    </section>
  )
}
