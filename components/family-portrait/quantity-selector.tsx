"use client"

import { Button } from "@/components/ui/button"
import { Users, Dog, AlertCircle, Plus, Minus, Shirt, ShieldCheck } from "lucide-react"
import { MAX_PORTRAIT_SUBJECTS, type ClothingMode } from "@/lib/family-portrait/themes"
import ReferencePhotoGallery from "@/components/family-portrait/reference-photo-gallery"

interface QuantitySelectorProps {
  personCount: number
  petCount: number
  files: File[]
  clothingMode: ClothingMode
  themeId: string
  onChangePersonCount: (count: number) => void
  onChangePetCount: (count: number) => void
  onChangeClothingMode: (mode: ClothingMode) => void
  onContinue: () => void
  onBack: () => void
}

export default function QuantitySelector({
  personCount,
  petCount,
  files,
  clothingMode,
  themeId,
  onChangePersonCount,
  onChangePetCount,
  onChangeClothingMode,
  onContinue,
  onBack,
}: QuantitySelectorProps) {
  const isStudioTheme = themeId.startsWith("studio-")

  return (
    <div className="flex h-full min-h-0 flex-col animate-in fade-in duration-300">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
        <div className="space-y-6 pb-5">
          {/* Important Advisory Callout */}
          <div className="plate-corners-sm border border-amber-200/80 bg-amber-50/70 p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950 space-y-1">
              <p className="font-medium">Identity Preservation Guide</p>
              <p className="text-xs font-normal leading-relaxed text-amber-900">
                Please ensure the accuracy of the number of persons and pets by counting total of them across images, which is very important for the generation results.
              </p>
            </div>
          </div>

          {/* Keep references visible here so people can count subjects without going back. */}
          <div className="space-y-3 plate-corners-sm border border-border/80 bg-surface-2 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium text-ink">Your reference photos</h3>
                <p className="text-xs font-normal text-ink-5">Tap any photo for a larger preview while you count.</p>
              </div>
              <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-medium tabular-nums text-ink-6 border border-border/80 shadow-xs">
                {files.length} {files.length === 1 ? "photo" : "photos"}
              </span>
            </div>
            <ReferencePhotoGallery files={files} compact />
          </div>

          {/* Quantity Stepper Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Person Count */}
            <div className="plate-corners-sm border border-border/80 p-5 bg-surface space-y-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 plate-corners-xs bg-surface-2 border border-border/80 text-primary flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-medium text-ink text-sm">Number of People</h4>
                  <p className="text-xs font-normal text-ink-5">Total family members to generate</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => onChangePersonCount(Math.max(1, personCount - 1))}
                  disabled={personCount <= 1}
                  className="w-10 h-10 rounded-full border border-border/80 bg-surface-2 flex items-center justify-center text-ink hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed text-base font-medium transition-colors"
                  aria-label="Decrease person count"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="text-3xl font-medium tabular-nums text-ink">
                  {personCount}
                </span>

                <button
                  type="button"
                  onClick={() => onChangePersonCount(Math.min(MAX_PORTRAIT_SUBJECTS - petCount, personCount + 1))}
                  disabled={personCount + petCount >= MAX_PORTRAIT_SUBJECTS}
                  className="w-10 h-10 rounded-full border border-border/80 bg-surface-2 flex items-center justify-center text-ink hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed text-base font-medium transition-colors"
                  aria-label="Increase person count"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Pet Count */}
            <div className="plate-corners-sm border border-border/80 p-5 bg-surface space-y-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 plate-corners-xs bg-surface-2 border border-border/80 text-primary flex items-center justify-center">
                  <Dog className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-medium text-ink text-sm">Number of Pets</h4>
                  <p className="text-xs font-normal text-ink-5">Dogs, cats, or other family pets</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => onChangePetCount(Math.max(0, petCount - 1))}
                  disabled={petCount <= 0}
                  className="w-10 h-10 rounded-full border border-border/80 bg-surface-2 flex items-center justify-center text-ink hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed text-base font-medium transition-colors"
                  aria-label="Decrease pet count"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="text-3xl font-medium tabular-nums text-ink">
                  {petCount}
                </span>

                <button
                  type="button"
                  onClick={() => onChangePetCount(Math.min(5, petCount + 1))}
                  disabled={petCount >= 5}
                  className="w-10 h-10 rounded-full border border-border/80 bg-surface-2 flex items-center justify-center text-ink hover:bg-surface-3 disabled:opacity-40 disabled:cursor-not-allowed text-base font-medium transition-colors"
                  aria-label="Increase pet count"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Clothing Mode Toggle */}
          <div className="plate-corners-sm border border-border/80 p-5 bg-surface space-y-4 shadow-[var(--plate-shadow),0_0_0_1px_rgb(var(--edge-rgb)/0.06)]">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 plate-corners-xs bg-surface-2 border border-border/80 text-primary flex items-center justify-center">
                <Shirt className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-medium text-ink text-sm">Clothing &amp; Wardrobe</h4>
                <p className="text-xs font-normal text-ink-5">
                  Choose whether to keep original outfits or re-dress everyone to match the theme
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Preserve Option */}
              <button
                type="button"
                onClick={() => onChangeClothingMode("preserve")}
                className={`relative text-left p-4 plate-corners-xs border transition-all ${clothingMode === "preserve"
                  ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600/30"
                  : "border-border/80 hover:border-border bg-surface"
                  }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <ShieldCheck className={`w-4 h-4 ${clothingMode === "preserve" ? "text-emerald-700" : "text-ink-6"
                    }`} />
                  <span className={`text-sm font-medium ${clothingMode === "preserve" ? "text-emerald-950" : "text-ink"
                    }`}>
                    Preserve Original Clothing
                  </span>
                </div>
                <p className="text-xs font-normal text-ink-5 leading-relaxed">
                  Keep each person&apos;s original outfit from their photo. Recommended for maximum face identity retention.
                </p>
                {clothingMode === "preserve" && (
                  <span className="absolute top-3 right-3 text-[10px] font-medium uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Best Face Match
                  </span>
                )}
              </button>

              {/* Restyle Option */}
              <button
                type="button"
                onClick={() => onChangeClothingMode("restyle")}
                className={`relative text-left p-4 plate-corners-xs border transition-all ${clothingMode === "restyle"
                  ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                  : "border-border/80 hover:border-border bg-surface"
                  }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Shirt className={`w-4 h-4 ${clothingMode === "restyle" ? "text-primary" : "text-ink-6"
                    }`} />
                  <span className={`text-sm font-medium ${clothingMode === "restyle" ? "text-ink" : "text-ink"
                    }`}>
                    Restyle to Match Theme
                  </span>
                </div>
                <p className="text-xs font-normal text-ink-5 leading-relaxed">
                  Re-dress everyone into coordinated outfits matching the selected theme.
                </p>
                {clothingMode === "restyle" && (
                  <span className="absolute top-3 right-3 text-[10px] font-medium uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                    Creative Mode
                  </span>
                )}
              </button>
            </div>

            {isStudioTheme && clothingMode === "restyle" && (
              <p className="text-xs font-normal text-amber-900 bg-amber-50/70 border border-amber-200/80 plate-corners-xs p-2.5">
                Studio backgrounds work best with &ldquo;Preserve Original Clothing&rdquo; for maximum face accuracy.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="relative z-10 -mx-3 flex shrink-0 items-center justify-between gap-3 border-t border-border/80 bg-surface px-3 pt-3 sm:-mx-5 sm:px-5">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          className="min-h-11 rounded-full border border-border/80 bg-surface-2 text-ink shadow-xs hover:bg-surface-3 font-medium"
        >
          &larr; Back
        </Button>
        <Button
          type="button"
          onClick={onContinue}
          className="min-h-11 flex-1 rounded-full border border-[color-mix(in_srgb,var(--primary)_76%,#2a1408)] bg-primary text-white hover:brightness-105 sm:flex-none font-medium px-6 shadow-[var(--primary-shadow)]"
        >
          <span className="sm:hidden">Continue</span>
          <span className="hidden sm:inline">Continue to Final Generation &rarr;</span>
        </Button>
      </div>
    </div>
  )
}
