import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Toaster } from "@/components/ui/toast"
import NetworkStatus from "@/components/network-status"
import { ConsentBanner } from "@/components/consent/consent-banner"
import { AnalyticsLoader } from "@/components/consent/analytics-loader"
import { CrispLoader } from "@/components/consent/crisp-loader"
import { ThemeProvider } from "@/components/theme-provider"
import { POSITIONING } from "@/lib/site-copy"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: {
    default: "Restore, reunite, and preserve your family photos | BringBack",
    template: "%s | BringBack",
  },
  description: POSITIONING.supportingPromise,
  keywords:
    "family photo restoration, restore old photos, AI family portrait, add person to photo, photo animation, preserve family photos",
  authors: [{ name: "BringBack Team" }],
  creator: "BringBack",
  publisher: "BringBack",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://bringback.pro"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Restore, reunite, and preserve your family photos | BringBack",
    description: POSITIONING.supportingPromise,
    url: "https://bringback.pro",
    siteName: "BringBack",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BringBack family photo preservation",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Restore, reunite, and preserve your family photos | BringBack",
    description: POSITIONING.supportingPromise,
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://bringback.pro/#website",
      url: "https://bringback.pro/",
      name: "BringBack",
      description: POSITIONING.category,
      publisher: {
        "@id": "https://bringback.pro/#organization",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://bringback.pro/#organization",
      name: "BringBack",
      url: "https://bringback.pro/",
      logo: {
        "@type": "ImageObject",
        url: "https://bringback.pro/bringback-logo.webp",
        width: 512,
        height: 512,
      },
      description: POSITIONING.supportingPromise,
      foundingDate: "2025",
      // Only profiles that belong to this brand. Add the Play Store listing and
      // brand-named social accounts here once they exist.
      sameAs: ["https://www.trustpilot.com/review/bringback.pro"],
      contactPoint: {
        "@type": "ContactPoint",
        email: "support@bringback.pro",
        contactType: "customer support",
      },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={inter.variable}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <link
          rel="preload"
          href="/fonts/open-runde/open-runde-latin-400-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/open-runde/open-runde-latin-500-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/open-runde/open-runde-latin-600-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <meta name="theme-color" content="#ffffff" />
        <meta name="color-scheme" content="light" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        {process.env.NEXT_PUBLIC_OA_TRACKING_KEY && (
          <script
            async
            src="https://c.ecompin.com/oa.js"
            data-key={process.env.NEXT_PUBLIC_OA_TRACKING_KEY}
            data-collector={process.env.NEXT_PUBLIC_OA_COLLECTOR_URL || "https://c.ecompin.com"}
          />
        )}
      </head>
      <body className={`antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          {children}

        <AnalyticsLoader />
        <CrispLoader />
        <ConsentBanner />
        <NetworkStatus />
        <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
