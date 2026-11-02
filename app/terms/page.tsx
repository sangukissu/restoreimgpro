import type { Metadata } from "next"
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { CTA } from '@/components/landing/CTA';

export const metadata: Metadata = {
  title: "Terms of Service - BringBack | AI Photo Restoration",
  description: "Read BringBack's terms of service for our AI photo restoration platform.",
  robots: "index, follow",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service - BringBack | AI Old Photo Restoration",
    description: "Read BringBack's terms of service for our AI photo restoration platform.",
    type: "website",
    url: "https://bringback.pro/terms",
  },
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />

      <main className="pt-32 pb-20">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-6">Terms of Service</h1>
            <p className="text-lg text-ink-muted max-w-2xl mx-auto font-normal">
              Please read these terms carefully before using BringBack's photo restoration service.
            </p>
            <div className="mt-4 text-sm text-ink-muted/80 font-normal">
              Last updated: July 19, 2026
            </div>
          </div>

          {/* Content Container */}
          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 max-w-4xl mx-auto mb-16">
            <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-10 md:p-14">
              <div className="prose prose-lg max-w-none prose-headings:font-medium prose-headings:text-ink prose-p:text-ink-muted prose-li:text-ink-muted">
                <div className="space-y-12">
                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Acceptance of Terms</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        By accessing and using BringBack through our website (bringback.pro) or our official Android mobile application (pro.bringback.app) (collectively, the &quot;Service&quot;), you accept and agree to be bound by the terms and
                        provisions of this agreement. If you do not agree to abide by the above, please do not use this
                        service.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Service Description</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        BringBack provides AI-powered photo restoration services that enhance, repair, upscale, animate, and restore damaged,
                        faded, or low-quality photographs. Our service includes:
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>Automated photo restoration using artificial intelligence</li>
                        <li>Damage repair (tears, scratches, water damage)</li>
                        <li>Color restoration and vintage photograph colorization</li>
                        <li>Resolution upscaling and facial detail enhancement</li>
                        <li>Portrait animation and creative multi-photo reunions</li>
                        <li>Digital delivery of restored images and videos</li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">User Responsibilities</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>You agree to:</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>Only upload photos you own or have permission to restore</li>
                        <li>Not upload illegal, offensive, or copyrighted content</li>
                        <li>Use the service for personal, non-commercial purposes unless otherwise agreed</li>
                        <li>Provide accurate account and payment information</li>
                        <li>Not attempt to reverse engineer or misuse our AI technology</li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Payment Terms &amp; In-App Credits</h2>
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 sm:p-8 mb-6">
                      <h3 className="font-medium text-emerald-900 mb-2 flex items-center gap-2">
                        <span>💳</span> Simple Credit Pricing
                      </h3>
                      <p className="text-emerald-900/90 font-normal">
                        Credits are purchased as one-time consumable packs with no recurring subscriptions. Feature costs: photo restoration 1 credit; colorize / enhance / upscale 1 credit; family portrait / add person 2 credits; portrait animation 10 credits.
                      </p>
                    </div>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <ul className="list-disc pl-6 space-y-2">
                        <li>
                          <strong className="text-ink font-medium">Web Payments:</strong> Purchases on our website are processed securely via third-party checkout providers (such as Dodo Payments).
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Google Play In-App Purchases (Android):</strong> Purchases made in the BringBack Android mobile app are processed exclusively via Google Play In-App Billing and are subject to Google Play's Terms of Service and refund policies.
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Credit Validity:</strong> Purchased credits are consumable digital items tied to your BringBack account. Credits do not expire, but are non-transferable and cannot be redeemed for cash.
                        </li>
                        <li>
                          <strong className="text-ink font-medium">Refunds:</strong> Web purchases are backed by our 30-day money-back guarantee; Android purchases follow Google Play's standard refund procedures (see our <a href="/refunds" className="underline font-medium text-primary hover:text-primary-hover">Refund Policy</a>).
                        </li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Intellectual Property</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        <strong className="text-ink font-medium">Your Photos:</strong> You retain all rights to your original and restored photos. We claim
                        no ownership over your content.
                      </p>
                      <p>
                        <strong className="text-ink font-medium">Our Technology:</strong> The BringBack service, AI algorithms, and website are protected by
                        copyright and other intellectual property laws.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Service Limitations</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>While we strive for excellent results, please understand:</p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>AI restoration results may vary based on photo condition</li>
                        <li>Some severely damaged photos may not be fully restorable</li>
                        <li>Service availability may be interrupted for maintenance</li>
                        <li>We reserve the right to refuse service for inappropriate content</li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Limitation of Liability</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        BringBack shall not be liable for any indirect, incidental, special, consequential, or punitive
                        damages, including without limitation, loss of profits, data, use, goodwill, or other intangible
                        losses.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Mobile Application &amp; App Stores</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        If you download or access the BringBack AI mobile application through the Google Play Store or any third-party app marketplace:
                      </p>
                      <ul className="list-disc pl-6 space-y-2">
                        <li>These Terms are concluded solely between you and BringBack, not Google LLC or any marketplace operator.</li>
                        <li>Google LLC has no obligation to furnish maintenance or customer support services regarding the application.</li>
                        <li>You agree to comply with all applicable third-party terms (including the Google Play Terms of Service) when using the application.</li>
                        <li>Google LLC and its subsidiaries are third-party beneficiaries of these Terms and have the right to enforce them against you as a third-party beneficiary.</li>
                      </ul>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Changes to Terms</h2>
                    <div className="text-ink-muted space-y-4 font-normal">
                      <p>
                        We reserve the right to modify these terms at any time. We will notify users of significant changes
                        via email or website notice. Continued use of the service constitutes acceptance of modified terms.
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Contact Information</h2>
                    <div className="text-ink-muted font-normal">
                      <p>Questions about these Terms of Service? Contact us:</p>
                      <div className="mt-6 p-6 bg-surface-2 rounded-2xl border border-edge/10">
                        <p className="font-medium text-ink">
                          <strong className="text-ink font-medium">Email:</strong> support@bringback.pro
                        </p>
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
