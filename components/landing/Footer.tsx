import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CookieSettingsButton } from "@/components/consent/cookie-settings-button";
import { POSITIONING } from "@/lib/site-copy";

const XLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-border/70 bg-surface/40 backdrop-blur-xs transition-colors">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Column (5 cols on md+) */}
          <div className="md:col-span-5 flex flex-col justify-between">
            <div className="max-w-sm">
              {/* Brand Logo & Name */}
              <Link
                href="/"
                aria-label="BringBack Home"
                className="inline-flex items-center gap-2.5 mb-6 group"
              >
                <div className="relative size-7 rounded-full overflow-hidden border border-foreground/15 bg-surface shadow-xs">
                  <Image
                    src="/bringback-logo.webp"
                    alt="BringBack"
                    width={28}
                    height={28}
                    className="size-full object-cover"
                  />
                </div>
                <span className="text-lg font-medium tracking-tight text-foreground transition-colors group-hover:text-[var(--primary)]">
                  BringBack
                </span>
              </Link>

              {/* Tagline & Supporting Promise */}
              <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-foreground leading-snug mb-3">
                Restore, reunite, <br />
                <span className="text-muted-foreground">&amp; preserve.</span>
              </h2>

              <p className="text-muted-foreground text-sm font-normal leading-relaxed mb-6">
                {POSITIONING.supportingPromise}
              </p>
            </div>

            {/* Quiet trust badge / tagline */}
            <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
              <span className="inline-block size-1.5 rounded-full bg-[var(--primary)]" />
              <span>Dedicated to timeless family archives</span>
            </div>
          </div>

          {/* Navigation Columns (7 cols on md+) */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Column 1: Tools */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-medium uppercase tracking-wider text-foreground/80 mb-1">
                Tools
              </h3>
              <Link
                href="/old-photo-restoration"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Old photo restoration
              </Link>
              <Link
                href="/ai-photo-animation"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Photo animation
              </Link>
              <Link
                href="/ai-family-portrait"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Family portrait
              </Link>
              <Link
                href="/ai-christmas-family-photo"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Christmas family photo
              </Link>
              <Link
                href="/christmas-card-maker"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Christmas card maker
              </Link>
              <Link
                href="/christmas-memorial-family-photo"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Christmas memorial photo
              </Link>
              <Link
                href="/restore-old-photo-christmas-gift"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Restored photo as a gift
              </Link>
              <Link
                href="/add-person-to-photo"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Add person
              </Link>
              <Link
                href="/remove-person-from-photo"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Remove person
              </Link>
            </div>

            {/* Column 2: Product & Guides */}
            <div className="flex flex-col gap-3">
              <h3 className="text-xs font-medium uppercase tracking-wider text-foreground/80 mb-1">
                Product
              </h3>
              <Link
                href="/features"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                All features
              </Link>
              <Link
                href="/compare"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Compare tools
              </Link>
              <Link
                href="/pricing"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/colorize-photos"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Colorize
              </Link>
              <Link
                href="/denoise-photos"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Denoise
              </Link>
              <Link
                href="/examples"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Examples
              </Link>
              <Link
                href="/about"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                About
              </Link>
              <Link
                href="/guides"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Guides
              </Link>
              <Link
                href="/restoration-benchmark"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Benchmark
              </Link>
              <Link
                href="/blog"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Blog
              </Link>
            </div>

            {/* Column 3: Legal & Trust */}
            <div className="flex flex-col gap-3 col-span-2 sm:col-span-1">
              <h3 className="text-xs font-medium uppercase tracking-wider text-foreground/80 mb-1">
                Legal
              </h3>
              <Link
                href="/editorial-policy"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Editorial policy
              </Link>
              <Link
                href="/privacy"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Terms of Service
              </Link>
              <Link
                href="/refunds"
                className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors"
              >
                Refund Policy
              </Link>
              <CookieSettingsButton className="text-sm font-normal text-muted-foreground hover:text-[var(--primary)] transition-colors text-left cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Hairline Divider */}
        <div className="w-full h-px bg-border/60 my-8 sm:my-10" />

        {/* Bottom Metadata & Social Row */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
          <p className="font-normal text-center sm:text-left">
            © 2026 BringBack. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <a
              href="https://x.com/AINotSoSmart"
              target="_blank"
              rel="noopener noreferrer"
              className="size-8 rounded-full border border-border/70 flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-foreground/30 hover:bg-foreground/5 transition-all"
              aria-label="X (Twitter)"
            >
              <XLogo className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
