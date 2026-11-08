import Image from "next/image"
import Link from "next/link"
import { PRIMARY, ArrowChip } from "@/components/site/plates"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const PET_PORTRAIT_GUIDANCE = [
  {
    title: "Show the details that make your pet recognizable.",
    description:
      "Choose a clear photo where the eyes, ears, muzzle, and distinctive coat markings are visible. Crop out empty background, but keep enough of the body to show the pet's size and shape.",
  },
  {
    title: "Tell the generator exactly how many pets belong in the group.",
    description:
      "People and pets have separate count controls. You can include up to five pets, which gives the model a clear target when it arranges the finished portrait.",
  },
  {
    title: "Leave enough canvas space for a mixed group.",
    description:
      "For several relatives and animals, a 4:3 or 16:9 canvas gives each subject more room. Place the clearest references first and avoid photos where a pet is tiny or partly hidden.",
  },
]

export function PetFamilyPortraits() {
  return (
    <section id="family-portraits-with-pets" className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Family & pets" title={["Create one family portrait", "with the pets you love."]} lead="Bring dogs, cats, and other companion animals into the same newly composed portrait as relatives photographed at a different time or place." />
        <div className={`${BODY_GAP} grid items-center gap-8 plate-corners bg-surface-2 p-3 sm:p-4 lg:grid-cols-12 lg:gap-12`}>
          <figure className="lg:col-span-7">
            <div className="relative aspect-[4/3] overflow-hidden plate-corners-sm bg-surface">
              <Image src="/family-portrait-with-pets.webp" alt="Four family members with a golden retriever and tabby cat in one family portrait" fill sizes="(max-width: 1023px) 100vw, 700px" className="object-cover" />
            </div>
            <figcaption className="mt-3 px-2 text-[13px] text-ink-6">Example composition: four people, one dog, and one cat in a shared studio portrait.</figcaption>
          </figure>
          <div className="px-3 pb-4 sm:px-5 lg:col-span-5 lg:py-6 lg:pr-8">
            <h3 className="text-balance text-ink">Prepare clear pet references</h3>
            <p className="bb-copy bb-copy-sm mt-3">Upload relatives and pets from separate photos, then set the people and pet counts independently. BringBack accepts up to eight reference photos and supports up to five pets in one portrait.</p>
            <ol className="mt-6 space-y-5">
              {PET_PORTRAIT_GUIDANCE.map((item, index) => (
                <li key={item.title} className="grid grid-cols-[1.75rem_1fr] gap-2">
                  <span className="pt-0.5 text-[13px] tabular-nums text-ink-7">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h4 className="text-[15px] font-medium leading-snug text-ink">{item.title}</h4>
                    <p className="mt-1 text-[14px] leading-relaxed text-ink-5">{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-[13px] leading-relaxed text-ink-6">AI may reinterpret coat markings, eye color, body size, collars, or paws. Compare the finished portrait with every source photo before printing or sharing it.</p>
            <Link href="/dashboard/family-portrait" className={`${PRIMARY} mt-7`}><span>Create a family portrait with pets</span><ArrowChip /></Link>
          </div>
        </div>
      </div>
    </section>
  )
}
