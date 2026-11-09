import Image from "next/image"
import Link from "next/link"
import { CARD_VISUAL } from "@/components/landing/section-head"
import { FOCUS } from "@/components/site/plates"

interface BlogCardProps {
  title: string
  excerpt: string
  slug: string
  publishedAt: string
  readTime: string
  category: string
  image: string
  /** The newest post, shown wide at the top of the blog. */
  featured?: boolean
}

export default function BlogCard({ title, excerpt, slug, publishedAt, readTime, image, featured = false }: BlogCardProps) {
  return (
    <article className="group h-full">
      <Link href={`/blog/${slug}`} className={`flex h-full flex-col overflow-hidden plate-corners bg-surface-2 ${FOCUS}`}>
        <div className="p-2 sm:p-2.5">
          <div className={`${CARD_VISUAL} ${featured ? "aspect-[4/3] md:aspect-[2.1/1]" : "aspect-[3/2]"}`}>
            <Image
              src={image || "/placeholder.svg"}
              alt=""
              fill
              priority={featured}
              sizes={featured ? "(max-width: 1200px) 96vw, 1180px" : "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px"}
              className="object-cover transition-transform duration-500 group-hover:scale-[1.025] motion-reduce:transition-none"
            />
          </div>
        </div>
        <div className={`flex flex-1 flex-col px-5 pb-6 pt-3 sm:px-6 sm:pb-7 ${featured ? "md:px-8 md:pb-9 md:pt-5" : ""}`}>
          <div className="text-[13.5px] tabular-nums text-ink-6">
            {publishedAt} · {readTime}
          </div>
          <h2 className={`mt-2 text-balance !font-medium text-ink ${featured ? "!text-[clamp(24px,3vw,34px)] !leading-[1.15] !tracking-[-0.03em]" : "!text-[19px] !leading-[1.3] !tracking-[-0.02em]"}`}>
            {title}
          </h2>
          <p className={`bb-copy mt-2.5 ${featured ? "max-w-[46rem]" : "bb-copy-sm line-clamp-3"}`}>{excerpt}</p>
        </div>
      </Link>
    </article>
  )
}
