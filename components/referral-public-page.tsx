'use client'

import Link from "next/link"
import {
  Users,
  CheckCircle,
  Target,
  Award,
  Zap,
  Shield,
  ChevronRight,
  Gift,
  Sparkles
} from "lucide-react"
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';

export default function ReferralPublicPage() {

  return (
    <div className="min-h-screen bg-background text-ink">
      <Navbar />

      <section className="relative pb-16 pt-36 overflow-hidden">
        <div className="px-4 max-w-[85rem] 2xl:max-w-[100rem] mx-auto text-center">
          <div className="relative z-10 space-y-6">
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-4 tracking-wide">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                BringBack AI Referral Program
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-medium text-ink tracking-tight leading-tight">
                Share & Get Free Restorations
              </h1>

              <p className="text-lg sm:text-xl text-ink-muted max-w-3xl mx-auto font-normal leading-relaxed">
                Refer friends to our photo restoration service and both of you get free restorations!
                You get 2 free restorations, your friend gets 1 free restoration when they make their first purchase.
              </p>
            </div>
            <div className="flex flex-col gap-4 justify-center items-center w-full pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover px-8 py-3.5 text-base font-medium transition-all shadow-xs"
              >
                Get Free Restorations
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex flex-col items-center space-y-2 pt-4">
              <div className="flex items-center space-x-2">
                <div className="flex -space-x-2">
                  <img className="w-8 h-8 rounded-full border-2 border-surface object-cover" src="/avatar1.webp" alt="User" />
                  <img className="w-8 h-8 rounded-full border-2 border-surface object-cover" src="/avatar2.webp" alt="User" />
                  <img className="w-8 h-8 rounded-full border-2 border-surface object-cover" src="/avatar3.webp" alt="User" />
                  <img className="w-8 h-8 rounded-full border-2 border-surface object-cover" src="/avatar6.webp" alt="User" />
                  <img className="w-8 h-8 rounded-full border-2 border-surface object-cover" src="/avatar5.webp" alt="User" />
                  <div className="w-8 h-8 rounded-full bg-surface-3 border-2 border-surface flex items-center justify-center">
                    <span className="text-ink text-xs font-medium tabular-nums">17+</span>
                  </div>
                </div>
                <div className="flex text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-lg">
                      ★
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-sm text-ink-muted font-normal">Loved by Everyone</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="px-4 py-20 bg-surface-2 border-y border-edge/10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16 max-w-3xl mx-auto">
            <p className="text-xs uppercase tracking-widest text-primary font-medium mb-3">Our Process, Explained</p>
            <h2 className="text-3xl lg:text-4xl font-medium text-ink tracking-tight">Share & Earn Free Restorations in 3 Simple Steps</h2>
          </div>

          {/* Process Cards */}
          <div className="relative">
            <div className="grid lg:grid-cols-3 gap-6 lg:gap-8 relative">
              {/* Step 1 */}
              <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-8 relative transition-all duration-300 hover:shadow-md">
                <div className="mb-6">
                  <span className="text-5xl font-medium text-primary tabular-nums">1</span>
                </div>
                <h3 className="text-xl font-medium text-ink mb-3">Get Your Referral Link</h3>
                <p className="text-ink-muted text-sm sm:text-base leading-relaxed font-normal">
                  Sign up and get your unique referral link. Share it with friends and family who need photo restoration. It's completely free to join and start referring.
                </p>
              </div>

              {/* Step 2 */}
              <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-8 relative transition-all duration-300 hover:shadow-md">
                <div className="mb-6">
                  <span className="text-5xl font-medium text-primary tabular-nums">2</span>
                </div>
                <h3 className="text-xl font-medium text-ink mb-3">Friend Makes Purchase</h3>
                <p className="text-ink-muted text-sm sm:text-base leading-relaxed font-normal">
                  When your friend uses your referral link and makes their first purchase, the referral system activates. They get amazing photo restoration service plus a bonus free restoration.
                </p>
              </div>

              {/* Step 3 */}
              <div className="plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] p-6 sm:p-8 relative transition-all duration-300 hover:shadow-md">
                <div className="mb-6">
                  <span className="text-5xl font-medium text-primary tabular-nums">3</span>
                </div>
                <h3 className="text-xl font-medium text-ink mb-3">Both Get Rewards</h3>
                <p className="text-ink-muted text-sm sm:text-base leading-relaxed font-normal">
                  You receive 2 free restorations added to your account, and your friend gets 1 free restoration. Use them anytime to restore your precious memories - no expiration date.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-4 py-20 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-4">
              Why Share Our Service?
            </h2>
            <p className="text-lg sm:text-xl text-ink-muted max-w-3xl mx-auto font-normal">
              Help friends preserve memories while building your own collection of free restorations
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
                <Gift className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">Free Restorations</h3>
              <p className="text-ink-muted text-sm font-normal">Earn 2 free restorations for every successful referral</p>
            </div>

            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-700">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">Help Friends</h3>
              <p className="text-ink-muted text-sm font-normal">Your friends get 1 free restoration when they join</p>
            </div>

            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-amber-700">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">Instant Rewards</h3>
              <p className="text-ink-muted text-sm font-normal">Credits are added immediately after purchase</p>
            </div>

            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-surface-3 rounded-2xl flex items-center justify-center mx-auto mb-4 text-ink">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">No Expiration</h3>
              <p className="text-ink-muted text-sm font-normal">Your free restoration credits never expire</p>
            </div>

            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">Unlimited Referrals</h3>
              <p className="text-ink-muted text-sm font-normal">No limit on how many friends you can refer</p>
            </div>

            <div className="p-6 sm:p-8 plate-corners-sm bg-surface shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)] text-center transition-all duration-300 hover:shadow-md">
              <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 text-emerald-700">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-medium text-ink mb-2">Quality Service</h3>
              <p className="text-ink-muted text-sm font-normal">Share a service you can be proud of</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 bg-surface-2 border-t border-edge/10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-medium text-ink tracking-tight mb-4">
            Ready to Start Sharing?
          </h2>
          <p className="text-lg sm:text-xl text-ink-muted mb-8 max-w-2xl mx-auto font-normal">
            Join thousands of users who are helping friends restore memories while earning free restorations for themselves.
          </p>

          <div className="flex flex-col gap-4 justify-center items-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground hover:bg-primary-hover px-8 py-3.5 text-base font-medium transition-all shadow-xs"
            >
              Get Your Referral Link
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-8 text-sm text-ink-muted mt-8 font-normal">
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
              2 free restorations per referral
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-primary" />
              Help friends & family
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-2 text-emerald-600" />
              99.8% satisfaction rate
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}