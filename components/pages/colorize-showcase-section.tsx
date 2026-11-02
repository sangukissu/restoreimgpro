"use client"

import { Compare } from "@/components/ui/compare"
import { Users, Heart, Baby, Medal, MapPin, GraduationCap } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

export default function ColorizeShowcaseSection() {
  const showcaseItems = [
    {
      title: "Vintage Family Portraits",
      description: "Brings warmth and life to old family photographs",
      beforeImage: "/vintage-family-portraits.webp",
      afterImage: "/vintage-family-portraits-colorized.webp",
      beforeImageAlt: "Before: black and white damaged vintage family portrait",
      afterImageAlt: "After: vintage family portrait colorized with bringback ai",
      icon: <Users size={20} />,
    },
    {
      title: "Historical Wedding Photos",
      description: "Restores the joy of vintage weddings",
      beforeImage: "/historical-wedding-photo.webp",
      afterImage: "/historical-wedding-photo-colorized.webp",
      beforeImageAlt: "Before: black and white damaged historical wedding photo",
      afterImageAlt: "After: historical wedding photo colorized with bringback ai",
      icon: <Heart size={20} />,
    },
    {
      title: "Old Childhood Memories",
      description: "Makes childhood photos feel fresh and alive",
      beforeImage: "/childhood-memories-black-and-white.webp",
      afterImage: "/childhood-memories-colorized.webp",
      beforeImageAlt: "Before: black and white old childhood photo",
      afterImageAlt: "After: old childhood photo colorized with bringback ai",
      icon: <Baby size={20} />,
    },
    {
      title: "Military & Service Photos",
      description: "Honors service members with uniform colors",
      beforeImage: "/old-military-photo.webp",
      afterImage: "/colorized-military-photo.webp",
      beforeImageAlt: "Before: black and white damaged military photo",
      afterImageAlt: "After: military photo colorized with bringback ai",
      icon: <Medal size={20} />,
    },
    {
      title: "Vintage Street Scenes",
      description: "Brings historical moments and places to life",
      beforeImage: "/vintage-street.webp",
      afterImage: "/colorized-vintage-street-photo.webp",
      beforeImageAlt: "Before: black and white damaged vintage street scene",
      afterImageAlt: "After: vintage street scene colorized with bringback ai",
      icon: <MapPin size={20} />,
    },
    {
      title: "Old School & Group Photos",
      description: "Makes class photos and group shots vibrant",
      beforeImage: "/old-school-photo.webp",
      afterImage: "/colorized-school-photo.webp",
      beforeImageAlt: "Before: black and white old school group photo",
      afterImageAlt: "After: old school group photo colorized with bringback ai",
      icon: <GraduationCap size={20} />,
    },
  ]

  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Real results" title={["See the magic", "in every detail."]} lead="From family portraits to historical moments, see how our AI brings authentic color to every type of vintage photograph." layout="center" />
        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2 lg:grid-cols-3`}>
          {showcaseItems.map((item) => (
            <article key={item.title} className="flex h-full flex-col overflow-hidden plate-corners bg-surface-2">
              <div className="p-2 sm:p-2.5">
                <div className="relative h-64 w-full overflow-hidden plate-corners-sm bg-surface">
                  <Compare firstImage={item.beforeImage} secondImage={item.afterImage} firstImageClassName="object-cover w-full h-full" secondImageClassname="object-cover w-full h-full" className="w-full h-full" slideMode="hover" showHandlebar={true} firstImageAlt={item.beforeImageAlt} secondImageAlt={item.afterImageAlt} />
                </div>
              </div>
              <div className="px-5 pb-6 pt-3 sm:px-6 sm:pb-7">
                <div className="mb-3 flex items-center gap-2.5">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-ink-6">{item.icon}</span>
                  <h3 className="text-ink">{item.title}</h3>
                </div>
                <p className="bb-copy bb-copy-sm">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
