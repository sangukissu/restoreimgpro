import type { Metadata } from "next"
import Script from "next/script"
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { Button } from "@/components/ui/button"
import { CheckCircle, Clock, CreditCard } from "lucide-react"
import { CTA } from '@/components/landing/CTA';

export const metadata: Metadata = {
  title: "Refund Policy - BringBack | AI Photo Restoration",
  description:
    "Learn about BringBack's 30-day money-back guarantee and refund process for photo restoration services.",
  robots: { index: true, follow: true },
  alternates: {
    canonical: "/refunds",
  },
  openGraph: {
    title: "Refund Policy - BringBack | AI Photo Restoration",
    description:
      "Learn about BringBack's 30-day money-back guarantee and refund process for photo restoration services.",
    type: "website",
    url: "https://bringback.pro/refunds",
    siteName: "BringBack",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "BringBack AI Photo Restoration",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Refund Policy - BringBack | AI Photo Restoration",
    description:
      "Learn about BringBack's 30-day money-back guarantee and refund process for photo restoration services.",
    images: ["/og-image.png"],
  },
}

export default function RefundsPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />

      <main className="pt-32 pb-20">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <Script
            id="refunds-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "MerchantReturnPolicy",
                name: "BringBack Refund Policy",
                merchantReturnDays: 30,
                returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
                refundType: "https://schema.org/Refund",
                returnFees: "https://schema.org/FreeReturn",
                inStoreReturnsOffered: false,
                applicableCountry: "US",
                additionalProperty: [
                  { "@type": "PropertyValue", name: "Guarantee", value: "30-day money-back" },
                ],
                seller: { "@type": "Organization", name: "BringBack" },
              }),
            }}
          />
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-medium text-emerald-800 tracking-wide uppercase mb-6">
              <CheckCircle className="w-4 h-4 mr-2" />
              30-Day Money-Back Guarantee
            </div>
            <h1 className="text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-6">Refund Policy</h1>
            <p className="text-lg text-ink-muted max-w-2xl mx-auto font-normal">
              We stand behind our photo restoration service. If you're not completely satisfied, we'll make it right.
            </p>
          </div>

          {/* Quick Overview */}
          <div className="grid md:grid-cols-3 gap-6 mb-16 max-w-5xl mx-auto">
            <div className="text-center p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:shadow-md transition-shadow duration-300">
              <div className="w-14 h-14 bg-surface-3 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="font-medium text-xl text-ink mb-2">30 Days</h3>
              <p className="text-ink-muted font-normal text-sm">Full refund window from purchase date</p>
            </div>
            <div className="text-center p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:shadow-md transition-shadow duration-300">
              <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-700">
                <CheckCircle className="w-7 h-7" />
              </div>
              <h3 className="font-medium text-xl text-ink mb-2">No Questions</h3>
              <p className="text-ink-muted font-normal text-sm">Simple refund process, no hassle</p>
            </div>
            <div className="text-center p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] hover:shadow-md transition-shadow duration-300">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-primary">
                <CreditCard className="w-7 h-7" />
              </div>
              <h3 className="font-medium text-xl text-ink mb-2">Full Refund</h3>
              <p className="text-ink-muted font-normal text-sm">100% money back guarantee</p>
            </div>
          </div>

          {/* Content Container */}
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 max-w-4xl mx-auto mb-16">
            <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-10 md:p-14">
              <div className="prose prose-lg max-w-none prose-headings:font-medium prose-headings:text-ink prose-p:text-ink-muted prose-li:text-ink-muted">
                <div className="space-y-12">
                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Our Guarantee</h2>
                    <div className="bg-surface-2 border border-edge/10 rounded-2xl p-6 sm:p-8 mb-6">
                      <p className="text-ink font-medium text-base sm:text-lg">
                        We're confident you'll love your restored photos. If you're not completely satisfied with the
                        results, we'll refund your purchase within 30 days - no questions asked.
                      </p>
                    </div>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        At BringBack, we believe in the quality of our AI photo restoration service. Every photo restoration
                        is backed by our 30-day money-back guarantee.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Failed generations (credits)</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        When a generation fails in a way the system can detect (for example restoration pipeline failure
                        or a provider timeout after credits were reserved), we refund the feature credits
                        to your account automatically so you can try again.
                      </p>
                      <p>
                        If a job shows as failed but credits were not returned, email{" "}
                        <a href="mailto:support@bringback.pro" className="underline font-medium text-primary hover:text-primary-hover">
                          support@bringback.pro
                        </a>{" "}
                        with the approximate time and feature used.
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>Photo restoration, colorize, enhance &amp; upscale: 1 credit (auto-refund on detected failure)</li>
                        <li>Photo animation: 10 credits (auto-refund on provider error)</li>
                        <li>Family portrait / add / remove person: 2 credits</li>
                        <li>Nostalgic hug video: 19 credits (refunded on provider error after start)</li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4 flex items-center gap-2">
                      <span>📱</span> Android &amp; Google Play In-App Purchases
                    </h2>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 sm:p-8 mb-6">
                      <h3 className="font-medium text-emerald-900 mb-2">Google Play Billing Compliance</h3>
                      <p className="text-emerald-900/90 font-normal">
                        If you purchased credit packs inside our Android mobile application (BringBack AI), your transaction was processed directly by Google Play In-App Billing and is governed by Google Play&apos;s official refund policies.
                      </p>
                    </div>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p><strong className="text-ink font-medium">How to request a refund for Google Play purchases:</strong></p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <strong className="text-ink font-medium">Within 48 hours of purchase:</strong> You can request a refund directly from Google via your{" "}
                          <a
                            href="https://play.google.com/store/account/orderhistory"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-medium text-primary hover:text-primary-hover"
                          >
                            Google Play Order History
                          </a>{" "}
                          or via Google&apos;s{" "}
                          <a
                            href="https://support.google.com/googleplay/answer/2479637"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline font-medium text-primary hover:text-primary-hover"
                          >
                            refund request tool
                          </a>
                          . Google typically processes automated requests quickly.
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Developer Support:</strong> You can also email us directly at{" "}
                          <a href="mailto:support@bringback.pro" className="underline font-medium text-primary hover:text-primary-hover">
                            support@bringback.pro
                          </a>{" "}
                          with your Google Play Order Number (e.g. <code className="bg-surface-3 px-2 py-0.5 rounded text-xs font-mono text-ink">GPA.XXXX-XXXX-XXXX-XXXXX</code> found in your Google Play receipt). If an issue or service dissatisfaction occurred, we will review and issue a refund or credit adjustment promptly.
                        </li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Refund Eligibility (Web Purchases)</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>You're eligible for a full refund if:</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>You request a refund within 30 days of purchase</li>
                        <li>You're unsatisfied with the restoration quality</li>
                        <li>Technical issues prevented you from using the service</li>
                        <li>The service didn't meet your expectations</li>
                      </ul>
                      <p className="mt-4 font-medium text-ink">
                        No conditions required. We trust our customers and want you to be happy with your
                        restored memories.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">How to Request a Refund</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>Getting a refund is simple:</p>
                      <div className="bg-surface-2 rounded-2xl p-6 sm:p-8 space-y-6 border border-edge/10">
                        <div className="flex items-start space-x-4">
                          <div className="w-8 h-8 bg-surface-3 border border-edge/15 text-ink rounded-full flex items-center justify-center text-sm font-medium tabular-nums flex-shrink-0">
                            1
                          </div>
                          <div>
                            <h4 className="font-medium text-ink text-base mb-1">Contact Us</h4>
                            <p className="text-ink-muted text-sm">Email us at refunds@bringback.pro with your order details</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-4">
                          <div className="w-8 h-8 bg-surface-3 border border-edge/15 text-ink rounded-full flex items-center justify-center text-sm font-medium tabular-nums flex-shrink-0">
                            2
                          </div>
                          <div>
                            <h4 className="font-medium text-ink text-base mb-1">We Process</h4>
                            <p className="text-ink-muted text-sm">We'll process your refund within 24 hours</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-4">
                          <div className="w-8 h-8 bg-surface-3 border border-edge/15 text-ink rounded-full flex items-center justify-center text-sm font-medium tabular-nums flex-shrink-0">
                            3
                          </div>
                          <div>
                            <h4 className="font-medium text-ink text-base mb-1">Money Back</h4>
                            <p className="text-ink-muted text-sm">Refund appears in your account within 3-5 business days</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Refund Timeline</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <strong className="text-ink font-medium">Request Processing:</strong> Within 24 hours
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Credit Card Refunds:</strong> 3-5 business days
                        </li>
                        <li>
                          <strong className="text-ink font-medium">PayPal Refunds:</strong> 1-2 business days
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Bank Transfer Refunds:</strong> 5-7 business days
                        </li>
                      </ul>
                      <p>
                        Refund timing depends on your payment method and bank processing times. We initiate all refunds
                        immediately upon approval.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Partial Refunds</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>If you've used some of your photo restoration credits, we can offer:</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>Full refund if you're unsatisfied with any restoration</li>
                        <li>Partial refund for unused credits</li>
                        <li>Additional free restorations to make things right</li>
                      </ul>
                      <p>We're flexible and want to find a solution that works for you.</p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Contact for Refunds</h2>
                    <div className="text-ink-muted font-normal">
                      <p>Ready to request a refund or have questions about our policy?</p>
                      <div className="mt-6 p-6 sm:p-8 bg-surface-2 rounded-2xl border border-edge/10">
                        <div className="space-y-3 mb-8">
                          <p>
                            <strong className="text-ink font-medium">Email:</strong> support@bringback.pro
                          </p>
                          <p>
                            <strong className="text-ink font-medium">Response Time:</strong> Within 24 hours
                          </p>
                        </div>
                        <div>
                          <a
                            href="mailto:support@bringback.pro?subject=Refund%20Request%20-%20BringBack&body=I%20would%20like%20to%20request%20a%20refund%20for%20my%20recent%20purchase.%20My%20order%20details%20are%3A%0A%0A%5BYour%20Order%20Number%2FEmail%5D%0A%5BReason%20for%20Refund%5D%0A%5BProof%20of%20Issues%20(e.g.%2C%20screenshots%2C%20detailed%20description)%5D"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button className="bg-primary text-primary-foreground hover:bg-primary-hover px-8 py-3 text-base rounded-full font-medium shadow-xs">Request Refund</Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CTA />
      </main>

      <Footer />
    </div>
  )
}
