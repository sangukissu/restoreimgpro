import Link from "next/link"
import { Calendar, Clock, ArrowRight } from "lucide-react"
import Image from "next/image"

interface BlogCardProps {
  title: string
  excerpt: string
  slug: string
  publishedAt: string
  readTime: string
  category: string
  image: string
  featured?: boolean
}

export default function BlogCard({
  title,
  excerpt,
  slug,
  publishedAt,
  readTime,
  category,
  image,
  featured = false,
}: BlogCardProps) {
  return (
    <article className="group h-full">
      <Link href={`/blog/${slug}`} className="block h-full outline-none focus-visible:ring-[3px] focus-visible:ring-primary/35 rounded-2xl">
        <div className="plate-corners-sm bg-surface p-4 flex flex-col gap-4 h-full shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:shadow-md transition-shadow">

          {/* Image Container */}
          <div className="relative overflow-hidden h-52 w-full plate-corners-xs bg-surface-2">
            <Image
              src={image || "/placeholder.svg"}
              alt={title}
              fill
              priority={featured}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3">
              <span className="rounded-full bg-surface/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-ink border border-border/80 shadow-xs">
                {category}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col flex-grow px-1 pb-1">
            {/* Meta */}
            <div className="flex items-center text-xs font-medium text-ink-6 mb-2.5 uppercase tracking-wide gap-3 tabular-nums">
              <div className="flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                <span>{publishedAt}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="size-3.5" />
                <span>{readTime}</span>
              </div>
            </div>

            {/* Title */}
            <h2 className="text-lg sm:text-[19px] font-medium text-ink mb-2 leading-snug group-hover:text-primary transition-colors tracking-tight">
              {title}
            </h2>

            {/* Excerpt */}
            <p className="text-ink-5 text-[14px] sm:text-[14.5px] font-normal leading-relaxed line-clamp-3 mb-5 flex-grow">
              {excerpt}
            </p>

            {/* Read More */}
            <div className="flex items-center text-ink text-[13.5px] font-medium group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-200 mt-auto">
              <span>Read Article</span>
              <ArrowRight className="size-3.5 ml-1.5" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  )
}

