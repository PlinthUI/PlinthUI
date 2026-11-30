"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import type { PreviewProps } from "./types"

function Loading() {
  return <div className="h-40 w-full max-w-sm animate-pulse rounded-lg bg-muted" aria-hidden />
}

type Mod = Record<string, unknown>
/** Takes the default export, or the first exported component when a block only has named exports. */
const load = (loader: () => Promise<Mod>) =>
  dynamic(
    () => loader().then((m) => ({ default: (m.default ?? Object.values(m).find((v) => typeof v === "function")) as ComponentType })),
    { ssr: false, loading: Loading }
  ) as unknown as ComponentType<PreviewProps>

export const landingRegistry: Record<string, ComponentType<PreviewProps>> = {
  "ul-sticky-hero-section": load(() => import("@/uilayouts/c/sticky-hero-section")),
  "ul-sticky-hero-scroll": load(() => import("@/uilayouts/c/sticky-hero-scroll")),
  "ul-sticky-gallery": load(() => import("@/uilayouts/c/sticky-gallery")),
  "ul-horizontal-scroll": load(() => import("@/uilayouts/c/horizontal-scroll")),
  "ul-framerhorizontalscroll": load(() => import("@/uilayouts/c/framerhorizontalscroll")),
  "ul-stacking-card": load(() => import("@/uilayouts/c/stacking-card")),
  "ul-css-card-stacking": load(() => import("@/uilayouts/c/css-card-stacking")),
  "ul-css-image-stacking": load(() => import("@/uilayouts/c/css-image-stacking")),
  "ul-smooth-scroll": load(() => import("@/uilayouts/c/smooth-scroll")),
  "ul-scroll-animation-repeat": load(() => import("@/uilayouts/c/scroll-animation-repeat")),
  "ul-scroll-animation-text": load(() => import("@/uilayouts/c/scroll-animation-text")),
  "ul-text-scroll-animation": load(() => import("@/uilayouts/c/text-scroll-animation")),
  "ul-scroll-text-marquee-bidirectional": load(() => import("@/uilayouts/c/scroll-text-marquee-bidirectional")),
  "ul-image-reveal": load(() => import("@/uilayouts/c/image-reveal")),
  "ul-image-reveal2": load(() => import("@/uilayouts/c/image-reveal2")),
  "ul-fixedbg-imagemasking": load(() => import("@/uilayouts/c/fixedbg-imagemasking")),
  "ul-creative-imagemasking": load(() => import("@/uilayouts/c/creative-imagemasking")),
  "ul-center-imagemasking": load(() => import("@/uilayouts/c/center-imagemasking")),
  "ul-creative-clippath": load(() => import("@/uilayouts/c/creative-clippath")),
  "ul-3d-marquee": load(() => import("@/uilayouts/c/3d-marquee")),
  "ul-logos-marquee": load(() => import("@/uilayouts/c/logos-marquee")),
  "ul-blur-vignette-img": load(() => import("@/uilayouts/c/blur-vignette-img")),
  "ul-feature-hero": load(() => import("@/uilayouts/c/feature-hero")),
  "ul-feature-velocity": load(() => import("@/uilayouts/c/feature-velocity")),
  "ul-feature-bento": load(() => import("@/uilayouts/c/feature-bento")),
  "ul-feature-highlights": load(() => import("@/uilayouts/c/feature-highlights")),
  "ul-hero-ai-value-proposition": load(() => import("@/uilayouts/c/hero-ai-value-proposition")),
  "ul-hero-share-app": load(() => import("@/uilayouts/c/hero-share-app")),
  "ul-stats-section": load(() => import("@/uilayouts/c/stats-section")),
  "ul-spotlight-testimonial": load(() => import("@/uilayouts/c/spotlight-testimonial")),
  "fc-parallax-floating": load(() => import("@/fancy/demos/parallax-floating")),
  "fc-stacking-cards": load(() => import("@/fancy/demos/stacking-cards")),
  "fc-vertical-cut-reveal": load(() => import("@/fancy/demos/vertical-cut-reveal")),
  "fc-scroll-and-swap-text": load(() => import("@/fancy/demos/scroll-and-swap-text")),
  "fc-text-cursor-proximity": load(() => import("@/fancy/demos/text-cursor-proximity")),
  "fc-variable-font-cursor-proximity": load(() => import("@/fancy/demos/variable-font-cursor-proximity")),
  "fc-text-highlighter": load(() => import("@/fancy/demos/text-highlighter")),
  "fc-media-between-text": load(() => import("@/fancy/demos/media-between-text")),
  "fc-image-trail": load(() => import("@/fancy/demos/image-trail")),
  "fc-float": load(() => import("@/fancy/demos/float")),
  "fc-screensaver": load(() => import("@/fancy/demos/screensaver")),
  "fc-circling-elements": load(() => import("@/fancy/demos/circling-elements")),
  "fc-elastic-line": load(() => import("@/fancy/demos/elastic-line")),
  "fc-box-carousel": load(() => import("@/fancy/demos/box-carousel")),
  "fc-simple-marquee": load(() => import("@/fancy/demos/simple-marquee")),
  "fc-marquee-along-svg-path": load(() => import("@/fancy/demos/marquee-along-svg-path")),
  "fc-pixel-trail": load(() => import("@/fancy/demos/pixel-trail")),
}
