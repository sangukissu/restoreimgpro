"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Compare } from "@/components/ui/compare";
import { DownloadIcon, Videotape } from "lucide-react";

interface ImageComparisonProps {
  originalUrl: string;
  restoredUrl: string;
  onStartOver: () => void;
  onDownload?: (restoredUrl: string) => void;
  showStartOver?: boolean;
  showGenerateVideo?: boolean;
  beforeLabel?: string;
  afterLabel?: string;
  compareHint?: string;
  startOverLabel?: string;
}

export default function ImageComparison({
  originalUrl,
  restoredUrl,
  onStartOver,
  onDownload,
  showStartOver = true,
  showGenerateVideo = true,
  beforeLabel = "Original",
  afterLabel = "Restored",
  compareHint = "Drag the slider to compare before and after",
  startOverLabel = "Restore Another",
}: ImageComparisonProps) {
  const handleDownload = async () => {
    if (onDownload) {
      onDownload(restoredUrl);
    } else {
      try {
        const response = await fetch(restoredUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `restored-image-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error("Error downloading image:", error);
        alert("Failed to download image");
      }
    }
  };

  const handleGenerateVideo = () => {
    sessionStorage.setItem("preloadedImageUrl", restoredUrl);
    window.location.href = "/dashboard/animate";
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-surface/80 backdrop-blur-sm border border-border/80 rounded-[28px] p-4 sm:p-5 shadow-xs">
        <div className="space-y-4 sm:space-y-5">
          {/* Header */}
          <div className="text-center">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {compareHint}
            </p>
          </div>

          {/* Marquee-Grade Elastic Curved Compare Slider */}
          <div className="flex justify-center">
            <Compare
              firstImage={originalUrl}
              secondImage={restoredUrl}
              firstImageAlt={beforeLabel}
              secondImageAlt={afterLabel}
              beforeLabel={beforeLabel}
              afterLabel={afterLabel}
              showDots={true}
              bend={22}
              className="w-full h-[280px] xs:h-[320px] sm:h-[420px] lg:h-[480px] rounded-[24px]"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3 justify-center items-center pt-2">
            <Button
              onClick={handleDownload}
              className="h-10 px-5 rounded-full bg-foreground text-sm font-medium text-background hover:opacity-90 active:scale-[0.98] active:translate-y-[1px] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
            >
              <DownloadIcon className="w-4 h-4 mr-1" />
              Download
            </Button>

            {showGenerateVideo && (
              <Button
                onClick={handleGenerateVideo}
                className="h-10 px-5 rounded-full bg-[var(--primary)] text-sm font-medium text-white hover:brightness-105 active:scale-[0.98] active:translate-y-[1px] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
              >
                <Videotape className="w-4 h-4 mr-1" />
                Generate Video
              </Button>
            )}

            {showStartOver && (
              <Button
                onClick={onStartOver}
                variant="outline"
                className="h-10 px-5 rounded-full border border-border hover:bg-muted text-foreground text-sm font-medium transition-all flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                {startOverLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
