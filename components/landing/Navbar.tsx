"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Sparkles, Sun, Moon, ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { label: "Features", href: "/features" },
  { label: "Restore", href: "/old-photo-restoration" },
  { label: "Christmas", href: "/ai-christmas-family-photo" },
  { label: "Compare", href: "/compare" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
];

export const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();

  // Desktop active dot indicator measurement
  const navLinksContainerRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [dotStyle, setDotStyle] = useState<{ left: number; opacity: number }>({
    left: 0,
    opacity: 0,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update traveling dot position whenever pathname changes
  useEffect(() => {
    const updateDot = () => {
      const activeLink = NAV_LINKS.find(
        (link) => pathname === link.href || (link.href !== "/" && pathname?.startsWith(link.href))
      );

      if (activeLink && linkRefs.current[activeLink.href] && navLinksContainerRef.current) {
        const linkEl = linkRefs.current[activeLink.href]!;
        const containerRect = navLinksContainerRef.current.getBoundingClientRect();
        const linkRect = linkEl.getBoundingClientRect();
        setDotStyle({
          left: linkRect.left - containerRect.left + linkRect.width / 2,
          opacity: 1,
        });
      } else {
        setDotStyle((prev) => ({ ...prev, opacity: 0 }));
      }
    };

    updateDot();
    window.addEventListener("resize", updateDot);
    return () => window.removeEventListener("resize", updateDot);
  }, [pathname, mounted]);

  // Close mobile menu on Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMenuOpen]);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <>
      {/* Mobile Dimmer Overlay */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] min-[624px]:hidden pointer-events-auto transition-opacity duration-200"
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <nav
      className="site-navigation fixed left-0 right-0 top-2 px-4 min-[624px]:top-3.5 min-[624px]:px-0 z-50 pointer-events-none select-none"
      aria-label="Main Navigation"
    >
      {/* =========================================================================
          DESKTOP FLOATING LIQUID-GLASS PILL (min-width: 624px)
          Modeled exactly on glaze.app desktop pill architecture
          ========================================================================= */}
      <div className="liquid-glass pointer-events-auto mx-auto hidden h-12 w-fit items-center gap-4 rounded-full p-2 sm:p-2.5 pl-[15px] pr-2 min-[624px]:flex">
        {/* Brand Logo & Name */}
        <Link
          href="/"
          aria-label="BringBack Home"
          className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-full pr-1 group"
        >
          <div className="relative size-6 rounded-full overflow-hidden border border-foreground/15 bg-surface shadow-xs">
            <Image
              src="/bringback-logo.webp"
              alt="BringBack"
              width={24}
              height={24}
              className="size-full object-cover"
              priority
            />
          </div>
          <span className="text-sm font-medium tracking-tight text-foreground transition-colors group-hover:text-[var(--primary)]">
            BringBack
          </span>
        </Link>

        {/* Navigation Links with Active Traveling 3px Dot */}
        <div
          ref={navLinksContainerRef}
          className="relative -mt-px flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname?.startsWith(link.href));

            return (
              <Link
                key={link.label}
                href={link.href}
                ref={(el) => {
                  linkRefs.current[link.href] = el;
                }}
                className={cn(
                  "relative flex h-8 items-center px-3 text-sm font-medium leading-none transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]",
                  isActive
                    ? "text-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Glaze-Style Active Route Indicator Dot (3px traveling circle) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 h-[3px] w-[3px] rounded-full bg-[var(--primary)] transition-all duration-300 ease-out"
            style={{
              left: `${dotStyle.left}px`,
              opacity: dotStyle.opacity,
              transform: "translateX(-50%)",
            }}
          />
        </div>

        {/* Divider & Right-hand Action Group */}
        <div className="flex shrink-0 items-center">
          <span
            aria-hidden="true"
            className="h-4 w-px shrink-0 bg-foreground/15 mx-1"
          />

          {/* Theme Switcher Toggle (Sun / Moon) */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              mounted
                ? `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`
                : "Toggle theme"
            }
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun size={15} className="text-amber-400" />
            ) : (
              <Moon size={15} className="text-muted-foreground" />
            )}
          </button>

          {/* Sign In Link */}
          <Link
            href="/login"
            className="px-2.5 shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-full"
          >
            Sign in
          </Link>

          {/* Primary Action Button (Glaze download pill equivalent) */}
          <Link
            href="/old-photo-restoration"
            onClick={() =>
              trackEvent("cta_click", {
                section: "navbar",
                label: "restore_photo",
              })
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-full font-medium text-white transition-all bg-[var(--primary)] hover:brightness-105 active:scale-[0.98] active:translate-y-[1px] h-9 px-4 text-sm ml-1.5 shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
          >
            <span>Restore photo</span>
            <Sparkles size={13} className="text-white/90" />
          </Link>
        </div>
      </div>

      {/* =========================================================================
          MOBILE EXPANDABLE LIQUID-GLASS PANEL (max-width: 623px)
          Faithfully reproduces Glaze's floating pill-to-sheet expansion
          ========================================================================= */}
      <div
        style={{
          height: isMenuOpen ? "470px" : "52px",
          maxHeight: "calc(100dvh - 16px)",
        }}
        className={cn(
          "liquid-glass pointer-events-auto mobile-nav-panel mx-auto flex w-full origin-top flex-col overflow-hidden rounded-[26px] [--mobile-nav-inset:18px] min-[624px]:hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          isMenuOpen ? "mobile-nav-panel-open shadow-2xl" : ""
        )}
      >
        {/* Closed / Header Row: 50px Height */}
        <div className="flex h-[50px] shrink-0 items-center justify-between pl-[var(--mobile-nav-inset)] pr-[14px]">
          <Link
            href="/"
            aria-label="Go to home"
            onClick={() => setIsMenuOpen(false)}
            className="flex h-[50px] shrink-0 items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] rounded-full"
          >
            <div className="relative size-6 rounded-full overflow-hidden border border-foreground/15 bg-surface shadow-xs">
              <Image
                src="/bringback-logo.webp"
                alt="BringBack"
                width={24}
                height={24}
                className="size-full object-cover"
                priority
              />
            </div>
            <span className="text-base font-medium tracking-tight text-foreground">
              BringBack
            </span>
          </Link>

          <div className="flex items-center gap-1">
            {/* Theme Toggle Button on Mobile Header */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                mounted
                  ? `Switch to ${resolvedTheme === "dark" ? "light" : "dark"} mode`
                  : "Toggle theme"
              }
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              {mounted && resolvedTheme === "dark" ? (
                <Sun size={17} className="text-amber-400" />
              ) : (
                <Moon size={17} className="text-muted-foreground" />
              )}
            </button>

            {/* Glaze Exact 2-Line Morphing Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-foreground/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
            >
              <span className="relative h-5 w-5 pointer-events-none" aria-hidden="true">
                <span
                  className={cn(
                    "absolute left-0 top-[7px] h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ease-out",
                    isMenuOpen
                      ? "translate-y-[2px] rotate-45"
                      : "-translate-y-[3px]"
                  )}
                />
                <span
                  className={cn(
                    "absolute left-0 top-[11px] h-0.5 w-5 rounded-full bg-current transition-transform duration-200 ease-out",
                    isMenuOpen
                      ? "-translate-y-[2px] -rotate-45"
                      : "translate-y-[3px]"
                  )}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Expanded Content: Typography Menu, CTA & Footer */}
        <div
          className={cn(
            "min-h-0 overflow-y-auto px-[var(--mobile-nav-inset)] pb-[18px] pt-[12px] transition-opacity duration-200 ease-out",
            isMenuOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          )}
        >
          {/* Vertical Large Typography Links (Glaze text-3xl font-medium style) */}
          <div className="flex flex-col items-start gap-1.5">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(link.href));

              return (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "block w-full text-2xl font-medium leading-[32px] tracking-tight transition-colors py-0.5",
                    isActive
                      ? "text-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          {/* Gradient Hairline Divider */}
          <div className="mt-4 h-[1px] w-full bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--ink)_14%,transparent)_20%,color-mix(in_srgb,var(--ink)_14%,transparent)_80%,transparent)]" />

          {/* Sign In & Primary Action Button */}
          <div className="mt-3.5 flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => {
                setIsMenuOpen(false);
                trackEvent("cta_click", {
                  section: "navbar_mobile",
                  label: "sign_in",
                });
              }}
              className="block w-full text-left text-xl font-medium leading-[28px] text-muted-foreground transition-colors hover:text-foreground py-0.5"
            >
              Sign In
            </Link>

            <Link
              href="/old-photo-restoration"
              onClick={() => {
                setIsMenuOpen(false);
                trackEvent("cta_click", {
                  section: "navbar_mobile",
                  label: "restore_photo",
                });
              }}
              className="group inline-flex h-11 w-full select-none items-center justify-center gap-3 whitespace-nowrap rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-[color-mix(in_srgb,var(--primary)_92%,#2a1408)] pl-5 pr-[5px] text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(42,20,8,0.35),0_1px_2px_rgba(42,20,8,0.14)] transition-[background-color,translate,scale] duration-150 hover:bg-[var(--primary)] active:translate-y-px active:scale-[0.98] outline-none"
            >
              <span>Restore photo</span>
              <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-full bg-white text-[var(--primary)] shadow-[0_1px_2px_rgba(42,20,8,0.18)] size-[33px]">
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" strokeWidth={2} />
              </span>
            </Link>
          </div>

          {/* Gradient Hairline Divider */}
          <div className="mt-4 h-[1px] w-full bg-[linear-gradient(90deg,transparent,color-mix(in_srgb,var(--ink)_14%,transparent)_20%,color-mix(in_srgb,var(--ink)_14%,transparent)_80%,transparent)]" />

          {/* Mobile Bottom Row: Social Link & Quiet Brand Mark */}
          <div className="mt-3.5 flex w-full items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <a
                href="https://x.com/AINotSoSmart"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-foreground/5 transition-colors hover:text-foreground"
                aria-label="X (Twitter)"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 16 16"
                  className="h-4 w-4"
                >
                  <path
                    fill="currentColor"
                    d="M1.034 1.467 6.44 8.674 1 14.534h1.224l4.762-5.13 3.848 5.13H15L9.29 6.92l5.063-5.454H13.13L8.744 6.192 5.2 1.467H1.034Zm1.8.899h1.914L13.2 13.634h-1.913L2.834 2.366Z"
                  />
                </svg>
              </a>
            </div>

            <span className="text-[11px] font-normal tracking-tight text-muted-foreground">
              BringBack · Preserve family history
            </span>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
};
