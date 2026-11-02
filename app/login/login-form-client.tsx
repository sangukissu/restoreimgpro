"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { PRIMARY, ArrowChip } from "@/components/site/plates"
import { Turnstile } from "@marsidev/react-turnstile"
import { Loader2, Mail, ArrowLeft } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { signInWithMagicLink, signInWithGoogle, type AuthState } from "./actions"
import { createClient } from "@/utils/supabase/client"
import { trackEvent } from "@/lib/analytics"
import { LoginShowcase } from "./login-showcase"

function MagicLinkSubmit() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={`${PRIMARY} w-full justify-between disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer`}
    >
      <span className="flex items-center">
        {pending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
            Sending link...
          </>
        ) : (
          <>
            <Mail className="mr-2 h-4 w-4 text-white" />
            Send Magic Link
          </>
        )}
      </span>
      <ArrowChip />
    </button>
  )
}

function GoogleSignInButton({ nextPath }: { nextPath: string }) {
  const [isLoading, setIsLoading] = useState(false)

  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    trackEvent("auth_started", { method: "google" })
    try {
      // Persist last used method for UX badge
      document.cookie = 'last_auth=google; path=/; max-age=31536000; SameSite=Lax'
      await signInWithGoogle(nextPath)
    } catch {
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      disabled={isLoading}
      onClick={handleGoogleSignIn}
      className="h-11 w-full rounded-full bg-surface border border-edge/[0.08] hover:bg-surface-3 transition-colors shadow-xs flex items-center justify-center font-medium text-[14px] text-ink cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-ink" />
          Signing in...
        </>
      ) : (
        <>
          <Image
            src="/google.svg"
            alt="Google logo"
            className="mr-2 h-4 w-4"
            width={18}
            height={18}
          />
          Continue with Google
        </>
      )}
    </button>
  )
}

function LoginFormWithSearchParams({ nextPath }: { nextPath: string }) {
  const [state, formAction] = useActionState<AuthState, FormData>(signInWithMagicLink, {} as AuthState)
  const searchParams = useSearchParams()
  const router = useRouter()
  const [urlError, setUrlError] = useState<string | null>(null)
  const [captchaToken, setCaptchaToken] = useState<string | undefined>(undefined)
  const [lastUsed, setLastUsed] = useState<'google' | 'magic' | null>(null)
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""

  // Silent background session check: if an active session is detected, redirect smoothly
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient()
        const { data } = await supabase.auth.getClaims()
        if (data?.claims?.sub) {
          router.replace(nextPath)
        }
      } catch {
        // Ignore background session errors on public login form
      }
    }

    void checkAuth()
  }, [nextPath, router])

  // Check for error messages in URL parameters (from callback redirects)
  useEffect(() => {
    const error = searchParams.get('error')
    if (error) {
      setUrlError(error)
      const url = new URL(window.location.href)
      url.searchParams.delete('error')
      window.history.replaceState({}, '', url.toString())
    }
  }, [searchParams])

  // Read the last used auth method from cookie to show badge
  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)last_auth=([^;]+)/)
    if (match) {
      const value = decodeURIComponent(match[1])
      if (value === 'google' || value === 'magic') {
        setLastUsed(value)
      }
    }
  }, [])

  const displayError = state?.error || urlError

  return (
    <div className="grid min-h-dvh bg-surface text-ink-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] transition-colors">
      {/* Left Column: Streamlined Authentication */}
      <div className="flex min-h-dvh flex-col justify-between px-5 py-5 sm:px-10 lg:px-12">
        {/* Top Header */}
        <header className="flex items-center justify-between">
          <Link
            href="/"
            aria-label="BringBack Home"
            className="group flex items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <div className="relative size-7 rounded-full overflow-hidden border border-edge/[0.12] bg-surface shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/bringback-logo.webp"
                alt="BringBack"
                width={28}
                height={28}
                className="size-full object-cover"
                priority
              />
            </div>
            <span className="text-[15px] font-semibold tracking-tight text-ink">
              BringBack
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-ink-5 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-full px-2.5 py-1"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to site
          </Link>
        </header>

        {/* Centered Auth Card / Form Container */}
        <main className="mx-auto flex w-full max-w-[380px] flex-1 flex-col justify-center py-10 sm:py-14">
          {/* Eyebrow Pill */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-edge/[0.05] border border-edge/[0.06] px-3 py-1 text-[12px] font-medium text-ink-6 mb-3 self-start">
            <span className="size-1.5 rounded-full bg-[var(--primary)]" />
            Secure Family Archive
          </div>

          <h1 className="text-[28px] sm:text-[32px] font-medium leading-tight tracking-[-0.035em] text-ink">
            Welcome to BringBack
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-ink-5 font-normal">
            Sign in to access your family photo archive and restorations.
          </p>

          {/* Error Message */}
          {displayError && (
            <div className="mt-5 px-4 py-3 plate-corners-xs text-sm bg-red-500/10 border border-red-500/20 text-red-700 dark:text-red-400 font-normal">
              {displayError}
              {displayError.includes('expired') && (
                <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                  💡 Simply enter your email below to request a new authentication link.
                </p>
              )}
            </div>
          )}

          {/* Success Message */}
          {state?.success && (
            <div className="mt-5 px-4 py-3 plate-corners-xs text-sm bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 font-normal">
              {state.success}
            </div>
          )}

          {/* Google OAuth Button */}
          <div className="mt-7">
            <div className="relative">
              <GoogleSignInButton nextPath={nextPath} />
              {lastUsed === 'google' && (
                <span className="absolute -top-2.5 right-3 bg-surface text-ink text-[11px] px-2 py-0.5 rounded-full border border-edge/[0.12] shadow-xs font-medium">
                  Last used
                </span>
              )}
            </div>
          </div>

          {/* Hairline Separator */}
          <div className="my-6 flex items-center gap-3 text-[12.5px] text-ink-6" aria-hidden="true">
            <span className="h-px flex-1 bg-edge/[0.08]" />
            or continue with email
            <span className="h-px flex-1 bg-edge/[0.08]" />
          </div>

          {/* Magic Link Email Form */}
          <form
            action={formAction}
            onSubmit={() => {
              document.cookie = 'last_auth=magic; path=/; max-age=31536000; SameSite=Lax'
              trackEvent("auth_started", { method: "magic_link" })
            }}
            className="space-y-4"
          >
            <input type="hidden" name="next" value={nextPath} />
            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-[13.5px] font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                required
                className="h-11 w-full rounded-full bg-surface-2 px-5 text-[15px] text-ink placeholder:text-ink-7 hover:bg-surface-3 focus:bg-surface focus:shadow-[0_0_0_1px_rgb(var(--edge-rgb)/0.12),0_0_0_4px_color-mix(in_srgb,var(--primary)_18%,transparent)] transition-all outline-none border border-edge/[0.08]"
              />
            </div>

            {/* Cloudflare Turnstile CAPTCHA */}
            {siteKey && (
              <div className="flex justify-center min-h-[65px] pt-1">
                <Turnstile
                  siteKey={siteKey}
                  onSuccess={(token) => setCaptchaToken(token)}
                  onExpire={() => setCaptchaToken(undefined)}
                  onError={() => setCaptchaToken(undefined)}
                />
              </div>
            )}
            <input type="hidden" name="captchaToken" value={captchaToken ?? ""} />

            <div className="relative pt-1">
              <MagicLinkSubmit />
              {lastUsed === 'magic' && (
                <span className="absolute -top-1.5 right-3 bg-surface text-ink text-[11px] px-2 py-0.5 rounded-full border border-edge/[0.12] shadow-xs font-medium">
                  Last used
                </span>
              )}
            </div>
          </form>

          {/* Mobile-only compact customer story for trust on small screens */}
          <div className="mt-8 lg:hidden plate-corners-sm bg-surface-2 p-4 border border-edge/[0.06]">
            <p className="text-[13px] italic leading-relaxed text-ink-5">
              &ldquo;After using BringBack, I could finally see my grandfather&apos;s face clearly in his uniform. It felt like meeting him for the first time.&rdquo;
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="relative size-6 rounded-full overflow-hidden border border-edge/[0.08]">
                <Image src="/avatar1.webp" alt="Emma Chen" fill className="object-cover" />
              </div>
              <span className="text-[12px] font-medium text-ink">Emma Chen</span>
              <span className="text-[11px] text-ink-6">· Verified Heirloom</span>
            </div>
          </div>
        </main>

        {/* Microcopy Footer */}
        <footer className="py-4 text-[12.5px] leading-5 text-ink-7">
          No passwords needed. Your account holds all generated restorations, credits, and orders. By continuing you agree to the{" "}
          <Link href="/terms" className="underline decoration-edge/15 underline-offset-2 hover:text-ink">
            terms of service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline decoration-edge/15 underline-offset-2 hover:text-ink">
            privacy policy
          </Link>.
        </footer>
      </div>

      {/* Right Column: Archival Heritage Showcase (Sticky Desktop) */}
      <aside className="hidden p-3 lg:block">
        <div className="sticky top-3 h-[calc(100dvh-24px)]">
          <LoginShowcase />
        </div>
      </aside>
    </div>
  )
}

// Main component with Suspense boundary
export default function LoginFormClient({ nextPath }: { nextPath: string }) {
  return (
    <Suspense fallback={null}>
      <LoginFormWithSearchParams nextPath={nextPath} />
    </Suspense>
  )
}
