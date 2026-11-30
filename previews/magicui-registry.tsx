"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import type { PreviewProps } from "./types"

function Loading() {
  return <div className="h-40 w-full max-w-sm animate-pulse rounded-lg bg-muted" aria-hidden />
}

function inStage(Comp: ComponentType): ComponentType<PreviewProps> {
  function Stage() {
    return (
      <div className="relative flex min-h-64 w-full items-center justify-center overflow-hidden rounded-lg">
        <Comp />
      </div>
    )
  }
  return Stage
}

const load = (loader: () => Promise<{ default: ComponentType }>) =>
  inStage(dynamic(loader, { ssr: false, loading: Loading }) as unknown as ComponentType)

export const magicuiRegistry: Record<string, ComponentType<PreviewProps>> = {
  "mu-magic-card": load(() => import("@/magicui/demos/magic-card-demo")),
  "mu-warp-background": load(() => import("@/magicui/demos/warp-background-demo")),
  "mu-line-shadow-text": load(() => import("@/magicui/demos/line-shadow-text-demo")),
  "mu-aurora-text": load(() => import("@/magicui/demos/aurora-text-demo")),
  "mu-morphing-text": load(() => import("@/magicui/demos/morphing-text-demo")),
  "mu-scroll-progress": load(() => import("@/magicui/demos/scroll-progress-demo")),
  "mu-lens": load(() => import("@/magicui/demos/lens-demo")),
  "mu-smooth-cursor": load(() => import("@/magicui/demos/smooth-cursor-demo")),
  "mu-neon-gradient-card": load(() => import("@/magicui/demos/neon-gradient-card-demo")),
  "mu-meteors": load(() => import("@/magicui/demos/meteors-demo")),
  "mu-grid-pattern": load(() => import("@/magicui/demos/grid-pattern-demo")),
  "mu-flickering-grid": load(() => import("@/magicui/demos/flickering-grid-demo")),
  "mu-marquee": load(() => import("@/magicui/demos/marquee-demo")),
  "mu-globe": load(() => import("@/magicui/demos/globe-demo")),
  "mu-glare-hover": load(() => import("@/magicui/demos/glare-hover-demo")),
  "mu-shimmer-button": load(() => import("@/magicui/demos/shimmer-button-demo")),
  "mu-particles": load(() => import("@/magicui/demos/particles-demo")),
  "mu-number-ticker": load(() => import("@/magicui/demos/number-ticker-demo")),
  "mu-ripple": load(() => import("@/magicui/demos/ripple-demo")),
  "mu-retro-grid": load(() => import("@/magicui/demos/retro-grid-demo")),
  "mu-animated-list": load(() => import("@/magicui/demos/animated-list-demo")),
  "mu-animated-shiny-text": load(() => import("@/magicui/demos/animated-shiny-text-demo")),
  "mu-border-beam": load(() => import("@/magicui/demos/border-beam-demo")),
  "mu-animated-beam": load(() => import("@/magicui/demos/animated-beam-demo")),
  "mu-hyper-text": load(() => import("@/magicui/demos/hyper-text-demo")),
  "mu-animated-gradient-text": load(() => import("@/magicui/demos/animated-gradient-text-demo")),
  "mu-orbiting-circles": load(() => import("@/magicui/demos/orbiting-circles-demo")),
  "mu-dock": load(() => import("@/magicui/demos/dock-demo")),
  "mu-word-rotate": load(() => import("@/magicui/demos/word-rotate-demo")),
  "mu-avatar-circles": load(() => import("@/magicui/demos/avatar-circles-demo")),
  "mu-typing-animation": load(() => import("@/magicui/demos/typing-animation-demo")),
  "mu-sparkles-text": load(() => import("@/magicui/demos/sparkles-text-demo")),
  "mu-comic-text": load(() => import("@/magicui/demos/comic-text-demo")),
  "mu-icon-cloud": load(() => import("@/magicui/demos/icon-cloud-demo")),
  "mu-text-animate": load(() => import("@/magicui/demos/text-animate-demo")),
  "mu-scroll-based-velocity": load(() => import("@/magicui/demos/scroll-based-velocity-demo")),
  "mu-shiny-button": load(() => import("@/magicui/demos/shiny-button-demo")),
  "mu-shine-border": load(() => import("@/magicui/demos/shine-border-demo")),
  "mu-animated-circular-progress-bar": load(() => import("@/magicui/demos/animated-circular-progress-bar-demo")),
  "mu-confetti": load(() => import("@/magicui/demos/confetti-demo")),
  "mu-pulsating-button": load(() => import("@/magicui/demos/pulsating-button-demo")),
  "mu-rainbow-button": load(() => import("@/magicui/demos/rainbow-button-demo")),
  "mu-interactive-hover-button": load(() => import("@/magicui/demos/interactive-hover-button-demo")),
  "mu-terminal": load(() => import("@/magicui/demos/terminal-demo")),
  "mu-video-text": load(() => import("@/magicui/demos/video-text-demo")),
  "mu-blur-fade": load(() => import("@/magicui/demos/blur-fade-demo")),
  "mu-file-tree": load(() => import("@/magicui/demos/file-tree-demo")),
  "mu-light-rays": load(() => import("@/magicui/demos/light-rays-demo")),
  "mu-text-3d-flip": load(() => import("@/magicui/demos/text-3d-flip-demo")),
  "mu-kinetic-text": load(() => import("@/magicui/demos/kinetic-text-demo")),
  "mu-dither": load(() => import("@/magicui/demos/dither-demo")),
  "mu-spinning-text": load(() => import("@/magicui/demos/spinning-text-demo")),
  "mu-animated-theme-toggler": load(() => import("@/magicui/demos/animated-theme-toggler-demo")),
  "mu-dia-text-reveal": load(() => import("@/magicui/demos/dia-text-reveal-demo")),
  "mu-glyph-matrix": load(() => import("@/magicui/demos/glyph-matrix-demo")),
}
