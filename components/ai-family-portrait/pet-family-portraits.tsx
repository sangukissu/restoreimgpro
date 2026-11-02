import Image from "next/image"
import Link from "next/link"
import { PRIMARY, ArrowChip } from "@/components/site/plates"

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
    <section id="family-portraits-with-pets" className="w-full scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="mx-auto max-w-2xl">
            <div className="mb-3 text-[14px] font-medium leading-5 tracking-[-0.01em] text-ink-6">Family & pets</div>
            <h2 className="text-balance text-ink">Create one family portrait <span className="text-ink-6">with the pets you love.</span></h2>
          </div>
          <div className="mx-auto mt-4 max-w-xl text-pretty text-[16px] leading-[1.6] text-ink-5">Bring dogs, cats, and other companion animals into the same newly composed portrait as relatives photographed at a different time or place.</div>
        </div>

        <div className="mt-12 plate-corners bg-surface-2 p-2 sm:mt-16 sm:p-2.5">
          <div className="grid overflow-hidden plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] lg:grid-cols-[1.08fr_0.92fr]">
            <figure className="flex min-h-full flex-col bg-[#E7DED1]">
              <Image
                src="/family-portrait-with-pets.webp"
                alt="Four family members with a golden retriever and tabby cat in one family portrait"
                width={1448}
                height={1086}
                sizes="(max-width: 1023px) 100vw, 54vw"
                className="h-full min-h-[300px] w-full flex-1 object-cover sm:min-h-[420px]"
              />
              <figcaption className="bg-surface px-5 py-3 text-sm font-normal text-ink-6 sm:px-7 border-t border-border/80">
                Example composition: four people, one dog, and one cat in a shared studio portrait.
              </figcaption>
            </figure>

            <div className="p-6 sm:p-9 lg:p-10 xl:p-12">
              <h3 className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">
                Prepare clear pet references
              </h3>
              <p className="mt-4 text-base font-normal leading-relaxed text-ink-5">
                Upload relatives and pets from separate photos, then set the people and pet counts
                independently. BringBack accepts up to eight reference photos and supports up to
                five pets in one portrait.
              </p>

              <ol className="mt-7 border-y border-border/80">
                {PET_PORTRAIT_GUIDANCE.map((item, index) => (
                  <li
                    key={item.title}
                    className="grid grid-cols-[2rem_1fr] gap-3 border-b border-border/80 py-5 last:border-b-0"
                  >
                    <span className="pt-0.5 text-sm font-mono tabular-nums font-medium text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h4 className="font-medium leading-snug text-ink">{item.title}</h4>
                      <p className="mt-1.5 text-sm font-normal leading-relaxed text-ink-5">
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-6 border-l-2 border-primary pl-4 text-sm font-normal leading-relaxed text-ink-5">
                AI may reinterpret coat markings, eye color, body size, collars, or paws. Compare
                the finished portrait with every source photo before printing or sharing it.
              </p>

              <div className="mt-8">
                <Link href="/dashboard/family-portrait" className={PRIMARY}>
                  <span>Create a family portrait with pets</span>
                  <ArrowChip />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
