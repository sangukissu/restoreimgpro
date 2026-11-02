import type { Metadata } from "next"
import { GuideLayout } from "@/components/guides/guide-layout"
import Link from "next/link"
import { PRIMARY, INLINE_LINK, ArrowChip } from "@/components/site/plates"

export const metadata: Metadata = {
  title: "Family Photo Metadata Checklist: How to Organize Digital Archives | BringBack Guide",
  description:
    "A professional checklist for documenting family photos. Learn how to catalog names, dates, locations, and provenance using IPTC, EXIF, and Dublin Core standards.",
  alternates: { canonical: "/guides/family-photo-metadata-checklist" },
}

const TOC_ITEMS = [
  { id: "why-metadata", title: "1. Why Digital Metadata Matters" },
  { id: "metadata-schemas", title: "2. EXIF, IPTC, and Dublin Core" },
  { id: "six-pillars", title: "3. The 6 Archival Pillars Checklist" },
  { id: "naming-conventions", title: "4. Standard File Naming Conventions" },
  { id: "metadata-tools", title: "5. Cataloging Tools & Preservation" },
  { id: "stripping-warning", title: "6. Metadata Stripping Warning" },
]

export default function MetadataChecklistPage() {
  return (
    <GuideLayout
      title="Family Photo Metadata & Archival Checklist"
      description="Pixels without names become digital orphans. Learn how to record dates, locations, provenance, and back-of-photo inscriptions inside your restored photo files."
      updated="July 22, 2026"
      crumbs={[{ name: "Metadata checklist" }]}
      toc={TOC_ITEMS}
    >
      <div className="space-y-12 text-ink">

        {/* 1. Why Digital Metadata Matters */}
        <section id="why-metadata" className="scroll-mt-36 space-y-5">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            1. Why Digital Metadata Matters
          </h2>
          <p className="text-ink-5 font-normal text-base sm:text-lg leading-relaxed">
            Restoring a damaged vintage photograph to pristine quality using an{" "}
            <Link
              href="/old-photo-restoration"
              className={INLINE_LINK}
            >
              AI photo restoration tool
            </Link>{" "}
            is only half the preservation job. If future generations look at that beautifully
            restored photo fifty years from now, but have no way of knowing who the people are,
            where they stood, or what year the photo was taken, the historical connection is broken.
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Folders on your computer are not enough. Folder names can be changed, files get moved, and
            directory structures break. The only safe way to archive family photos is to write the
            historical details directly into the digital file itself as <strong>metadata</strong>. When you write
            metadata, the names and stories travel with the pixels forever.
          </p>
        </section>

        {/* 2. EXIF, IPTC, and Dublin Core */}
        <section id="metadata-schemas" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            2. The Three Digital Metadata Standards
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Professional archives, museums, and genealogy platforms organize digital images using three
            standards that reside in your photo files (JPEG, TIFF, or PNG):
          </p>

          <div className="overflow-x-auto -mx-2 px-2 pt-2">
            <table className="w-full text-sm font-normal border-collapse">
              <thead>
                <tr className="border-b border-border/80">
                  <th className="text-left py-3 pr-4 font-medium text-ink">Metadata Standard</th>
                  <th className="text-left py-3 pr-4 font-medium text-ink">Purpose</th>
                  <th className="text-left py-3 font-medium text-ink">Typical Fields to Record</th>
                </tr>
              </thead>
              <tbody className="text-ink-5">
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">EXIF</td>
                  <td className="py-3 pr-4">Technical information captured automatically by cameras and scanners.</td>
                  <td className="py-3">Scan Date, Scanner Make/Model, Software Version.</td>
                </tr>
                <tr className="border-b border-border/40">
                  <td className="py-3 pr-4 font-medium text-ink">IPTC</td>
                  <td className="py-3 pr-4">Descriptive information added by humans. Industry standard for photo cataloging.</td>
                  <td className="py-3">Description/Caption, Keywords, Creator/Photographer, City, State, Country.</td>
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-ink">Dublin Core</td>
                  <td className="py-3 pr-4">Simplified web standard used by libraries, universities, and museum databases.</td>
                  <td className="py-3">Identifier, Date, Subject, Spatial Coverage, Source (Provenance).</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. The 6 Archival Pillars Checklist */}
        <section id="six-pillars" className="scroll-mt-36 space-y-6 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            3. The 6 Archival Pillars Checklist
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            When cataloging a restored photo, make sure you record these six pillars of information
            in the IPTC Description or Caption field of the file:
          </p>

          <div className="space-y-6 pt-2">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                1. Subject Identification (Who)
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                List the full names of every visible person. Use maiden names for women to aid family
                history searches. Always specify their positions from left to right.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;Left to right: Eleanor Vance (maiden name Eleanor Brooks, grandmother), John Vance (father, age 4).&rdquo;
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                2. Date or Estimated Range (When)
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                Record the exact date if known. If the date is unknown, estimate the decade and list
                the clues you used (clothing styles, car models, or military badges). Use the prefix
                &ldquo;c.&rdquo; or &ldquo;ca.&rdquo; (circa) for estimated dates.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;c. July 1944 (estimated from US Army uniform rank insignia).&rdquo;
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                3. Location Hierarchy (Where)
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                Record the location using a logical hierarchy from specific to broad: Landmark/Building,
                City, State, Country.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;Vance homestead front porch, Springfield, Illinois, United States.&rdquo;
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                4. Occasion &amp; Context (What)
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                Describe what is happening in the photo. Name the event or historical context.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;Family gathering immediately prior to John&apos;s deployment overseas during WWII.&rdquo;
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                5. Back-of-Photo Transcriptions
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                Old physical photos often contain handwriting, photographer stamps, or development dates
                on the reverse side. Always transcribe these word-for-word, including any question marks
                for illegible text.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;Transcription of pencil note on back: &apos;Johnny before he left, keep safe, July 44?&apos; &rdquo;
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-medium text-ink">
                6. Provenance &amp; Scan History
              </h3>
              <p className="text-sm text-ink-5 font-normal leading-relaxed">
                Document who owns the physical original photo, who scanned it, and when. This ensures
                the family archive can trace the origin of the digital file.
              </p>
              <p className="text-xs text-ink-6 font-mono leading-relaxed bg-surface-2 p-3 rounded plate-corners-xs border border-border/60">
                Example: &ldquo;Original 4x6 silver print held in physical album by Aunt Mary Vance; scanned at 600 DPI by Harvansh on July 22, 2026.&rdquo;
              </p>
            </div>
          </div>
        </section>

        {/* 4. Standard File Naming Conventions */}
        <section id="naming-conventions" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            4. Standard File Naming Conventions
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            A consistent naming format prevents files from getting lost and keeps raw scans separate from
            AI-restored or colorized versions.
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Use the following convention: <strong>[Date]_[FamilyName]_[ShortDescription]_[WorkflowMode].[extension]</strong>
          </p>

          <div className="bg-surface-2 p-5 rounded-xl border border-border/60 font-mono text-xs text-ink space-y-3 plate-corners-xs">
            <div>
              <p className="text-ink-6 font-medium">1. Raw Scanner Output</p>
              <p className="mt-1">1944-07_Vance_Family_WWII_Deployment_ORIGINAL.tiff</p>
            </div>
            <div>
              <p className="text-primary font-medium">2. Restored Version (Physical repairs complete)</p>
              <p className="mt-1">1944-07_Vance_Family_WWII_Deployment_RESTORED.tiff</p>
            </div>
            <div>
              <p className="text-ink font-medium">3. Colorized Version (AI color added)</p>
              <p className="mt-1">1944-07_Vance_Family_WWII_Deployment_COLORIZED.jpg</p>
            </div>
          </div>

          <div className="border-l-2 border-primary/40 pl-4 py-2 mt-4">
            <p className="text-ink-5 font-normal leading-relaxed text-sm">
              <strong className="text-ink font-medium">Why use YYYY-MM or YYYY-MM-DD?</strong> Starting file names with a ISO date format
              forces your computer to sort images chronologically by default. If you only know the year,
              start with <code className="text-xs bg-surface-2 text-ink px-2 py-0.5 rounded border border-border/60">YYYY-00-00</code>.
            </p>
          </div>
        </section>

        {/* 5. Cataloging Tools & Preservation */}
        <section id="metadata-tools" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            5. Cataloging Tools &amp; How to Embed Data
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Do not write metadata using notepad. You need digital asset management software that writes
            standardized IPTC and EXIF headers directly into the files. Here are the recommended tools:
          </p>
          <div className="space-y-4 pt-2">
            <div>
              <p className="text-ink font-medium">Mylio Photos (Recommended for family archives)</p>
              <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1">
                A specialized photo management tool designed for family history. It embeds titles,
                descriptions, keywords, and face tags directly into the image headers.
              </p>
            </div>
            <div>
              <p className="text-ink font-medium">Adobe Bridge (Free, advanced)</p>
              <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1">
                A powerful file manager that allows you to batch-edit IPTC metadata for dozens of photos
                simultaneously. Ideal for processing large batches after scanning.
              </p>
            </div>
            <div>
              <p className="text-ink font-medium">ExifTool (Command line, open source)</p>
              <p className="text-ink-5 text-sm font-normal leading-relaxed mt-1">
                The gold standard for technical users. It allows you to write scripts to copy metadata
                from raw scans directly to restored files or export metadata lists to spreadsheets.
              </p>
            </div>
          </div>
        </section>

        {/* 6. Metadata Stripping Warning */}
        <section id="stripping-warning" className="scroll-mt-36 space-y-5 border-t border-border/60 pt-10">
          <h2 className="text-xl sm:text-2xl font-medium text-ink tracking-tight">
            6. WARNING: Keep Your Master Files Safe From Messaging Apps
          </h2>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            Once you have spent time scanning, restoring, and cataloging your family photos, be extremely
            careful how you share them.
          </p>
          <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
            <strong className="text-ink font-medium">Social media sites (Facebook, Instagram) and messaging apps (WhatsApp, Messenger)
            aggressively strip metadata.</strong> To reduce file sizes and protect user privacy, these
            platforms delete IPTC tags, scanner details, captions, and dates. If a relative downloads
            a photo from WhatsApp, they receive a stripped, compressed copy with all your cataloging
            work deleted.
          </p>

          <div className="border-l-2 border-primary/40 pl-4 py-2 mt-4 text-sm font-normal text-ink-5">
            <p className="font-medium text-ink text-base">How to share metadata safely:</p>
            <ul className="list-disc list-outside ml-5 mt-2 space-y-2 leading-relaxed">
              <li>
                Share master files using secure cloud drives (Google Drive, Dropbox, or OneDrive) that
                preserve original files unmodified.
              </li>
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border/60 pt-10">
          <div className="space-y-4">
            <p className="text-ink-5 font-normal leading-relaxed text-[15.5px]">
              Ready to restore your family photos and build your archive? Start by cleaning up your scan files with our damage-aware restoration tool.
            </p>
            <Link
              href="/old-photo-restoration"
              className={PRIMARY}
            >
              <span>Restore Photo Now</span>
              <ArrowChip />
            </Link>
          </div>
        </section>

      </div>
    </GuideLayout>
  )
}
