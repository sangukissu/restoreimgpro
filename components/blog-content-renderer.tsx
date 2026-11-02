'use client'

import { useEffect, useRef, useState } from 'react'

interface BlogContentRendererProps {
  content: string
  className?: string
}

export default function BlogContentRenderer({ content, className = '' }: BlogContentRendererProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const [isClient, setIsClient] = useState(false)

  // Process content string before rendering to avoid hydration mismatches and DOM manipulation issues
  const processContent = (html: string) => {
    let processed = html

    // 1. Enhance Video Tags
    // Regex to find video tags and ensure they have controls and proper styling
    processed = processed.replace(
      /<video([^>]*)>/g,
      (match, attributes) => {
        // Check if attributes already exist
        const hasControls = attributes.includes('controls')
        const hasPlaysInline = attributes.includes('playsinline')
        const hasClass = attributes.includes('class="')

        let newAttributes = attributes

        if (!hasControls) newAttributes += ' controls'
        if (!hasPlaysInline) newAttributes += ' playsinline'

        // Add or append classes
        const videoClasses = 'w-full h-auto plate-corners-sm shadow-xs bg-black'
        if (hasClass) {
          newAttributes = newAttributes.replace(/class="([^"]*)"/, `class="$1 ${videoClasses}"`)
        } else {
          newAttributes += ` class="${videoClasses}"`
        }

        // Ensure preload is set to metadata or auto
        if (!newAttributes.includes('preload')) {
          newAttributes += ' preload="metadata"'
        }

        return `<video${newAttributes}>`
      }
    )

    // 2. Enhance Figures (WordPress specific)
    processed = processed.replace(
      /<figure class="wp-block-video">/g,
      '<figure class="wp-block-video mb-6">'
    )

    return processed
  }

  const processedContent = processContent(content)

  useEffect(() => {
    setIsClient(true)
  }, [])

  useEffect(() => {
    if (!contentRef.current || !isClient) return

    // Process YouTube embeds
    const processYouTubeEmbeds = () => {
      const iframes = contentRef.current?.querySelectorAll('iframe[src*="youtube.com"], iframe[src*="youtu.be"]')
      iframes?.forEach((iframe) => {
        if (iframe.parentElement?.classList.contains('video-wrapper')) return

        const wrapper = document.createElement('div')
        wrapper.className = 'video-wrapper relative w-full mb-6 plate-corners-sm overflow-hidden'
        wrapper.style.aspectRatio = '16/9'

        iframe.className = 'absolute inset-0 w-full h-full'
        iframe.setAttribute('loading', 'lazy')
        iframe.setAttribute('allowfullscreen', 'true')

        iframe.parentNode?.insertBefore(wrapper, iframe)
        wrapper.appendChild(iframe)
      })
    }

    // Process other video embeds (Vimeo, etc.)
    const processVideoEmbeds = () => {
      const iframes = contentRef.current?.querySelectorAll('iframe[src*="vimeo.com"], iframe[src*="dailymotion.com"]')
      iframes?.forEach((iframe) => {
        if (iframe.parentElement?.classList.contains('video-wrapper')) return

        const wrapper = document.createElement('div')
        wrapper.className = 'video-wrapper relative w-full mb-6 plate-corners-sm overflow-hidden'
        wrapper.style.aspectRatio = '16/9'

        iframe.className = 'absolute inset-0 w-full h-full'
        iframe.setAttribute('loading', 'lazy')

        iframe.parentNode?.insertBefore(wrapper, iframe)
        wrapper.appendChild(iframe)
      })
    }

    // Process WordPress gallery blocks
    const processGalleries = () => {
      const galleries = contentRef.current?.querySelectorAll('.wp-block-gallery')
      galleries?.forEach((gallery) => {
        gallery.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6'

        const images = gallery.querySelectorAll('img')
        images.forEach((img) => {
          img.className = 'w-full h-auto object-cover plate-corners-sm shadow-xs hover:shadow-md transition-shadow duration-200'
          img.setAttribute('loading', 'lazy')
        })
      })
    }

    // Process WordPress columns
    const processColumns = () => {
      const columns = contentRef.current?.querySelectorAll('.wp-block-columns')
      columns?.forEach((column) => {
        column.className = 'grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'
      })

      const columnItems = contentRef.current?.querySelectorAll('.wp-block-column')
      columnItems?.forEach((item) => {
        item.className = 'space-y-4'
      })
    }

    // Process images for lazy loading and responsive behavior
    const processImages = () => {
      const images = contentRef.current?.querySelectorAll('img')
      images?.forEach((img) => {
        if (!img.hasAttribute('loading')) {
          img.setAttribute('loading', 'lazy')
        }

        // Add click handler for image lightbox (optional)
        img.style.cursor = 'pointer'
        img.addEventListener('click', () => {
          // You can implement a lightbox here if needed
          window.open(img.src, '_blank')
        })
      })
    }

    // Process tables for responsive behavior
    const processTables = () => {
      const tables = contentRef.current?.querySelectorAll('table')
      tables?.forEach((table) => {
        if (table.parentElement?.classList.contains('overflow-x-auto')) return

        const wrapper = document.createElement('div')
        wrapper.className = 'overflow-x-auto mb-6'

        table.parentNode?.insertBefore(wrapper, table)
        wrapper.appendChild(table)

        table.className = 'w-full border-collapse border border-border/80 plate-corners-sm overflow-hidden'
      })
    }

    // Process code blocks for syntax highlighting
    const processCodeBlocks = () => {
      const preBlocks = contentRef.current?.querySelectorAll('pre')
      preBlocks?.forEach((pre) => {
        pre.className = 'bg-surface-2 border border-border/80 text-ink p-4 plate-corners-sm mb-6 overflow-x-auto'

        const code = pre.querySelector('code')
        if (code) {
          code.className = 'bg-transparent text-ink p-0 font-mono text-sm'
        }
      })
    }

    // Process WordPress buttons
    const processButtons = () => {
      const buttons = contentRef.current?.querySelectorAll('.wp-block-button__link')
      buttons?.forEach((button) => {
        button.className = 'inline-flex select-none items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] px-6 py-2.5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] hover:bg-primary transition-all duration-150 no-underline'
      })
    }

    // Process all content
    processYouTubeEmbeds()
    processVideoEmbeds()
    processGalleries()
    processColumns()
    processImages()
    processTables()
    processCodeBlocks()
    processButtons()

  }, [content, isClient])

  return (
    <div
      ref={contentRef}
      className={`blog-content max-w-none ${className}`}
      dangerouslySetInnerHTML={{ __html: processedContent }}
    />
  )
}