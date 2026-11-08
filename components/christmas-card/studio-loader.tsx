"use client"

import dynamic from "next/dynamic"

/* The studio measures text and draws to canvas, so it only ever runs in the browser. */
export const CardStudioLoader = dynamic(() => import("./studio"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto w-full max-w-[1180px] px-4 pt-8" aria-busy="true">
      <div className="h-9 w-64 animate-pulse rounded-full bg-surface-2" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="aspect-[5/7] animate-pulse rounded-[10px] bg-surface-2" />
        ))}
      </div>
    </div>
  ),
})
