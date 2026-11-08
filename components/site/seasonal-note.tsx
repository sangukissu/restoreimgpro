import { COLUMN, QuietLink, SECTION, SectionHead } from "@/components/landing/section-head"

/** A short seasonal block inside a year-round page, linking to the page for that season. */
export function SeasonalNote({
  title,
  body,
  links,
}: {
  title: readonly [string, string]
  body: string
  links: readonly { href: string; label: string }[]
}) {
  return (
    <section className={SECTION}>
      <div className={COLUMN}>
        <div className="plate-corners bg-surface-2 px-6 py-12 sm:px-10">
          <SectionHead title={title} lead={body} />
          <div className="mt-6 flex flex-col items-center gap-3">
            {links.map((link) => <QuietLink key={link.href} href={link.href}>{link.label}</QuietLink>)}
          </div>
        </div>
      </div>
    </section>
  )
}
