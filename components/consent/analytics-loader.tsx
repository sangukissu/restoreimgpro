"use client"

import { useEffect, useState } from "react"
import Script from "next/script"
import { readConsent, type ConsentState } from "@/lib/consent"

const GA_ID = "G-184H988WCE"

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

function gtag(...args: unknown[]) {
  if (typeof window === "undefined") return
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(args)
  window.gtag = gtag
}

/** Google Consent Mode — analytics off unless granted. */
function applyGoogleConsent(granted: boolean) {
  if (typeof window === "undefined") return
  gtag("consent", "update", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: granted ? "granted" : "denied",
    functionality_storage: "granted",
    security_storage: "granted",
  })
}

export function AnalyticsLoader() {
  const [analytics, setAnalytics] = useState(false)

  useEffect(() => {
    const sync = (state: ConsentState | null) => {
      const allowed = !!state?.analytics

      // Always push GA consent signal first
      applyGoogleConsent(allowed)

      setAnalytics(allowed)
    }

    // Default: analytics granted for traffic measurement, ad storage denied
    applyGoogleConsent(true)

    const initial = readConsent()
    sync(initial || { ...readConsent(), analytics: true } as any)

    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<ConsentState>).detail
      sync(detail || readConsent())
    }
    window.addEventListener("bb-consent-changed", onChange)
    return () => window.removeEventListener("bb-consent-changed", onChange)
  }, [])

  return (
    <>
      {/* Consent Mode defaults before any tags fire */}
      <Script id="gtag-consent-default" strategy="beforeInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: 'granted',
            functionality_storage: 'granted',
            security_storage: 'granted',
            wait_for_update: 500
          });
        `}
      </Script>

      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            anonymize_ip: true
          });
        `}
      </Script>
    </>
  )
}
