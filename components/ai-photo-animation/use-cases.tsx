"use client"

import { BookOpen, Clapperboard, Gift, Heart, Scroll } from "lucide-react"
import { BODY_GAP, COLUMN, SECTION, SectionHead } from "@/components/landing/section-head"

const cases = [
  { icon: <Scroll className="size-5 text-primary" />, title: "Genealogy & Ancestry", description: "Bring your family tree to life. See your great-grandparents move and smile just as they did in real life. Perfect for ancestry researchers and family historians." },
  { icon: <Heart className="size-5 text-primary" />, title: "Memorial Tributes", description: "Create a touching addition to a memorial service or digital frame. A moving portrait of a deceased loved one offers a powerful way to remember their presence." },
  { icon: <Gift className="size-5 text-primary" />, title: "Unique Family Gifts", description: "Surprise your parents or grandparents by animating their childhood photos. A nostalgic gift that reconnects generations through living memories." },
  { icon: <Clapperboard className="size-5 text-primary" />, title: "Social Media Storytelling", description: "Turn still portraits into short clips for reels, stories, and tribute posts. Animated memories drive higher engagement and stronger emotional response." },
  { icon: <BookOpen className="size-5 text-primary" />, title: "Documentaries & Oral Histories", description: "Use subtle animations in family documentaries, school history projects, and archive presentations to make historical narratives feel more human." },
]

const guidance = [
  { quote: "Prefer subtle motion over exaggerated expressions — a soft smile or blink usually feels more respectful than a big reaction.", author: "Best practice", context: "Input quality" },
  { quote: "Restore damaged photos first when faces are scratched or blurry. Clear facial landmarks produce more natural animation.", author: "Workflow tip", context: "Restore → animate" },
  { quote: "Always review the clip before sharing. If identity feels off, keep the still photo or try a different source crop.", author: "Honest limits", context: "Identity check" },
]

export function AIAnimationUseCases() {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <SectionHead eyebrow="Family storytelling" title={["Ways to use", "AI photo animation."]} lead="Use a short motion clip where it adds something meaningful to the memory." layout="center" />
        <div className={`${BODY_GAP} grid gap-4 md:grid-cols-2 lg:grid-cols-3`}>
          {cases.map((item) => (
            <article key={item.title} className="plate-corners bg-surface-2 p-6 sm:p-8">
              <span className="mb-6 grid size-10 place-items-center rounded-full bg-surface">{item.icon}</span>
              <h3 className="text-ink">{item.title}</h3>
              <p className="bb-copy bb-copy-sm mt-3">{item.description}</p>
            </article>
          ))}
        </div>
        <div className="mt-16 sm:mt-20">
          <h3 className="text-center text-ink">How to get respectful animation results</h3>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {guidance.map((item) => (
              <article key={item.author} className="flex flex-col plate-corners bg-surface-2 p-6 sm:p-8">
                <p className="text-[15px] leading-[1.65] text-ink-5">{item.quote}</p>
                <div className="mt-auto pt-6 text-[13px] text-ink-6"><span className="font-medium text-ink">{item.author}</span><span className="mx-2">·</span><span>{item.context}</span></div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
