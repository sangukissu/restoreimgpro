import type { Metadata } from "next"
import { Navbar } from "@/components/landing/Navbar"
import { Footer } from "@/components/landing/Footer"
import { CTA } from "@/components/landing/CTA"
import { CookieSettingsButton } from "@/components/consent/cookie-settings-button"

export const metadata: Metadata = {
  title: "Privacy Policy - BringBack",
  description:
    "How BringBack collects, processes, and retains data for photo restoration, animation, and family tools — including processors and cookie choices.",
  robots: "index, follow",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy - BringBack",
    description:
      "How BringBack handles photos, accounts, payments, and analytics.",
    type: "website",
    url: "https://bringback.pro/privacy",
  },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />

      <main className="pt-32 pb-20">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h1 className="text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-6">
              Privacy Policy
            </h1>
            <p className="text-lg text-ink-5 font-normal max-w-2xl mx-auto">
              This policy explains what we collect, why we process it, who helps us run the
              service, and how long different kinds of media are kept.
            </p>
            <div className="mt-4 text-sm text-ink-6 font-mono tabular-nums">Last updated: November 18, 2026</div>
          </div>

          <div className="plate-corners bg-surface-2 p-2 sm:p-2.5 max-w-4xl mx-auto">
            <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-10 md:p-12">
              <div className="prose prose-lg max-w-none prose-headings:font-medium prose-headings:text-ink prose-p:text-ink-5 prose-p:font-normal prose-li:text-ink-5 prose-li:font-normal prose-strong:text-ink prose-strong:font-medium prose-a:text-primary prose-a:font-medium hover:prose-a:underline">
                <div className="space-y-12">
                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Who we are</h2>
                    <p className="text-ink-5">
                      BringBack (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) provides AI-assisted family photo restoration and
                      related preservation tools at{" "}
                      <a href="https://bringback.pro" className="underline">
                        bringback.pro
                      </a>{" "}
                      (the &quot;Web App&quot;) and through our official mobile application on the Google Play Store (the &quot;Android App&quot;, package: <code>pro.bringback.app</code>). Contact:{" "}
                      <a href="mailto:support@bringback.pro" className="underline">
                        support@bringback.pro
                      </a>
                      .
                    </p>
                  </section>

                  {/* DEDICATED SECTION: ANDROID MOBILE APPLICATION */}
                  <section id="android" className="border border-edge/10 bg-surface-2 plate-corners-sm p-6 sm:p-8 my-8">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-3 text-ink text-xs font-medium mb-4">
                      <span>📱</span> BringBack AI — Android App (pro.bringback.app)
                    </div>
                    <h2 className="text-2xl font-medium text-ink mb-3">
                      Android Mobile Application Privacy &amp; Data Safety
                    </h2>
                    <p className="text-ink-5 mb-6 text-base">
                      This dedicated section describes the specific data collection, permissions, and security practices of our Android application published on Google Play.
                    </p>

                    <div className="space-y-6 text-ink-5 text-base">
                      <div>
                        <h3 className="font-medium text-ink text-lg mb-2">1. Information Collected by the Android App</h3>
                        <ul className="list-disc pl-6 space-y-2 text-ink-5">
                          <li>
                            <strong>Google Account Details:</strong> When you sign in with Google, we receive your Google ID, email address, name, and profile picture avatar for account authentication and wallet management.
                          </li>
                          <li>
                            <strong>User-Selected Photos:</strong> Only photographs that you explicitly select from your device via the Android Photo Picker or gallery to restore, enhance, upscale, or animate.
                          </li>
                          <li>
                            <strong>In-App Purchases:</strong> We record purchase tokens, order IDs, and credit balances delivered by Google Play In-App Billing. We do not receive, process, or store full credit card numbers.
                          </li>
                          <li>
                            <strong>Diagnostics:</strong> Device model, OS version, and crash logs collected strictly for app stability and bug fixing.
                          </li>
                        </ul>
                      </div>

                      <div>
                        <h3 className="font-medium text-ink text-lg mb-2">2. What the Android App Does NOT Collect or Use</h3>
                        <div className="bg-surface border border-edge/10 plate-corners-xs p-6">
                          <ul className="list-disc pl-6 space-y-2 text-ink-5">
                            <li><strong>No Cookies or Advertising IDs:</strong> The Android app does not use cookies, advertising trackers, or ad-targeting SDKs.</li>
                            <li><strong>No Session Replay Software:</strong> Session recording or web tracking scripts are <em>not</em> included or run in the mobile app.</li>
                            <li><strong>No Background Photo Scanning:</strong> The app has zero background access to your photo library. It only receives the single file(s) you deliberately pick.</li>
                            <li><strong>No Location, Contacts, or Microphone Access:</strong> The app never requests or accesses your location, contacts, or audio hardware.</li>
                          </ul>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium text-ink text-lg mb-2">3. Processors Used by the Android App</h3>
                        <ul className="list-disc pl-6 space-y-2 text-ink-5">
                          <li>
                            <strong>Google Play Services:</strong> Account authentication (Google Sign-In) and purchase fulfillment (Google Play In-App Billing).
                          </li>
                          <li>
                            <strong>Cloudflare (API &amp; R2 Storage):</strong> Secure server API and encrypted storage for user photos, accessed strictly via time-limited, signed HMAC URLs.
                          </li>
                          <li>
                            <strong>fal.ai:</strong> GPU inference infrastructure used solely to execute the requested AI restoration, upscale, and animation models. Images are not used to train public generative AI models.
                          </li>
                        </ul>
                      </div>

                      <div>
                        <h3 className="font-medium text-ink text-lg mb-2">4. Android Account &amp; Data Deletion</h3>
                        <p className="text-ink-5">
                          In compliance with Google Play Data Safety policies, you have complete control to delete your data:
                        </p>
                        <ul className="list-disc pl-6 space-y-2 text-ink-5 mt-2">
                          <li><strong>In-App Deletion:</strong> Tap <em>Account &rarr; Delete Account</em> inside the app to instantly delete your profile and purge all uploaded/restored media from our servers.</li>
                          <li><strong>Web Deletion Portal:</strong> If you uninstalled the app, you can request full account and photo deletion through our web form at <a href="https://api.bringback.pro/delete-account" className="underline font-medium text-primary" target="_blank" rel="noopener noreferrer">api.bringback.pro/delete-account</a>.</li>
                          <li><strong>Email Request:</strong> Email us anytime at <a href="mailto:support@bringback.pro" className="underline font-medium text-primary">support@bringback.pro</a> to request manual account erasure.</li>
                        </ul>
                      </div>
                    </div>
                  </section>

                  {/* WEB APPLICATION SPECIFIC DISCLOSURES */}
                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Web Application Policies (bringback.pro)</h2>
                    <p className="text-ink-5 mb-4">
                      The following sections specifically apply when you use the BringBack website at bringback.pro:
                    </p>

                    <h3 className="font-medium text-ink text-lg mb-2">Web Information We Collect</h3>
                    <ul className="list-disc pl-6 space-y-2 text-ink-5 mb-6">
                      <li>
                        <strong>Account:</strong> email and authentication data via Supabase Auth
                      </li>
                      <li>
                        <strong>Photos &amp; generated media:</strong> images/videos you upload or create on the website
                      </li>
                      <li>
                        <strong>Payment metadata:</strong> plan, amount, and transaction status via Dodo Payments (we do not store full card numbers)
                      </li>
                      <li>
                        <strong>Usage &amp; diagnostics:</strong> website feature usage, errors, and (if you allow) analytics
                      </li>
                      <li>
                        <strong>Support messages:</strong> if you contact us by email
                      </li>
                    </ul>

                    <h3 className="font-medium text-ink text-lg mb-2">Emails We Send</h3>
                    <p className="text-ink-5 mb-6">
                      We use your account email for service messages, such as sign-in links, receipts and
                      notices about your photos. We may also send occasional product emails about BringBack,
                      for example seasonal features or reminders about credits you still have. To stop product
                      emails, reply to any of them or email{" "}
                      <a href="mailto:support@bringback.pro" className="underline font-medium text-primary">support@bringback.pro</a>,
                      and we&apos;ll stop. Service messages continue while you have an account.
                    </p>

                    <h3 className="font-medium text-ink text-lg mb-2">Web Processors</h3>
                    <p className="text-ink-5 mb-4">
                      Service providers that power our website include:
                    </p>
                    <ul className="list-disc pl-6 space-y-2 text-ink-5">
                      <li>
                        <strong>Supabase</strong> — web authentication, database, and application data
                      </li>
                      <li>
                        <strong>Cloudflare R2</strong> — object storage for uploads and generated media
                      </li>
                      <li>
                        <strong>fal</strong> — AI model inference for restoration and related features
                      </li>
                      <li>
                        <strong>Dodo Payments</strong> — web checkout and payment processing
                      </li>
                      <li>
                        <strong>Resend</strong> — service and product email
                      </li>
                      <li>
                        <strong>Google Analytics</strong> — site analytics (only with cookie banner consent)
                      </li>
                      <li>
                        <strong>YouTube</strong> — demo videos load only after you press play
                        (click-to-load)
                      </li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Retention</h2>
                    <div className="border border-edge/10 bg-surface-2 plate-corners-sm p-6 sm:p-8 mb-6">
                      <h3 className="font-medium text-ink mb-2">How long we keep your photos on bringback.pro</h3>
                      <p className="text-ink-5">
                        We keep your photos only as long as they are useful to you, and we tell you
                        before anything you made is deleted. We do not claim &quot;zero
                        retention&quot;.
                      </p>
                    </div>
                    <ul className="list-disc pl-6 space-y-2 text-ink-5">
                      <li>
                        <strong>Your results</strong> (restored photos, portraits, videos and other
                        pictures you make): kept in My Media while you use your account, so you can
                        download them again. If you don&apos;t visit for 3 months, we email you, and a
                        week later we delete them. Any visit keeps them for another 3 months
                      </li>
                      <li>
                        <strong>Photos you upload:</strong> kept for 30 days, so we can look into it
                        if something goes wrong with a result, then deleted automatically. If you
                        report a problem with a result, the photos behind it are kept until 30 days
                        after your report
                      </li>
                      <li>
                        <strong>When you delete something:</strong> deleting a photo or video in My
                        Media deletes it, and the photos you uploaded for it, straight away. We keep
                        a short record that it was made (which tool, when, and whether it worked),
                        without any photos, so our support and statistics stay accurate
                      </li>
                      <li>
                        <strong>Feedback:</strong> ratings, reasons and notes you send us are kept
                        without your photo. If you choose to share a result for review, we keep a
                        private copy for 30 days and then delete it
                      </li>
                      <li>
                        <strong>Reviews:</strong> if you write a review, we keep it with the name and
                        country you give. It appears on our website only if you tick that we may show
                        it, with your name only if you tick that too, and only after we&apos;ve read it.
                        We may fix spelling mistakes but never change what you said. It is deleted with
                        your account, and you can ask us to remove it at any time
                      </li>
                      <li>
                        <strong>Support access:</strong> our support staff can open your photos and
                        results when helping with your account or a problem with a result. Every
                        time they do, it is recorded in an internal log
                      </li>
                      <li>
                        <strong>Account &amp; Data Deletion:</strong> You can permanently delete your account and all associated photographs at any time directly within the Android mobile app (under <em>Account &rarr; Delete Account</em>), through our online web deletion portal at{" "}
                        <a href="https://api.bringback.pro/delete-account" className="underline font-medium text-primary" target="_blank" rel="noopener noreferrer">
                          api.bringback.pro/delete-account
                        </a>
                        , or by emailing{" "}
                        <a href="mailto:support@bringback.pro" className="underline font-medium text-primary">
                          support@bringback.pro
                        </a>
                        . Upon deletion, your images and personal records are permanently erased from our active database and object storage.
                      </li>
                      <li>
                        <strong>Payments &amp; invoices:</strong> retained as required for accounting
                        and fraud prevention
                      </li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Cookies and consent</h2>
                    <p className="text-ink-5 mb-4">
                      Necessary cookies support sign-in, security (including Turnstile where used),
                      and checkout. Analytics and external media load only after you
                      allow them in the cookie banner. You can change choices anytime:
                    </p>
                    <CookieSettingsButton className="rounded-full bg-ink text-surface px-5 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity" />
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Your rights</h2>
                    <ul className="list-disc pl-6 space-y-2 text-ink-5">
                      <li>Access, correct, or delete personal data where applicable</li>
                      <li>Download or delete your photos and videos from My Media at any time</li>
                      <li>Withdraw analytics or media consent</li>
                      <li>Contact us about international transfer questions for your region</li>
                    </ul>
                  </section>

                  <section>
                    <h2 className="text-2xl font-medium text-ink mb-4">Contact</h2>
                    <div className="mt-2 p-6 bg-surface-2 plate-corners-sm border border-edge/10">
                      <p className="font-medium text-ink">
                        Email: support@bringback.pro
                      </p>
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
