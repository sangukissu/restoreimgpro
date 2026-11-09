"use client"

import dynamic from "next/dynamic"
import { StaticGallery } from "./static-gallery"

/* The studio measures text and draws to canvas, so it only runs in the browser. Until it does,
   the plain gallery is what visitors and search engines get. */
export const CardStudioLoader = dynamic(() => import("./studio"), {
  ssr: false,
  loading: () => <StaticGallery />,
})
