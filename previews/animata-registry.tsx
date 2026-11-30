"use client"

import dynamic from "next/dynamic"
import type { ComponentType } from "react"
import type { PreviewProps } from "./types"

function Loading() {
  return <div className="h-40 w-full max-w-sm animate-pulse rounded-lg bg-muted" aria-hidden />
}

/**
 * Every Animata component renders its own default export as the preview, inside
 * a stage. Backgrounds and other components that fill their parent get a box
 * with a definite height, so they have something to fill. The rest are centered.
 */
function inStage(Comp: ComponentType<Record<string, unknown>>, mode: "fill" | "center", props: Record<string, unknown> = {}): ComponentType<PreviewProps> {
  function Stage() {
    return mode === "fill" ? (
      <div className="relative h-72 w-full overflow-hidden rounded-lg border">
        <Comp {...props} />
      </div>
    ) : (
      <div className="relative flex min-h-56 w-full items-center justify-center">
        <Comp {...props} />
      </div>
    )
  }
  return Stage
}

const load = (loader: () => Promise<{ default: ComponentType<never> }>, mode: "fill" | "center", props?: Record<string, unknown>) =>
  inStage(dynamic(loader, { ssr: false, loading: Loading }) as unknown as ComponentType<Record<string, unknown>>, mode, props)

export const animataRegistry: Record<string, ComponentType<PreviewProps>> = {
  "an-background-blurry-blob": load(() => import("@/animata/background/blurry-blob"), "fill"),
  "an-background-boids-ecosystem": load(() => import("@/animata/background/boids-ecosystem"), "fill"),
  "an-background-grid": load(() => import("@/animata/background/grid"), "fill"),
  "an-background-interactive-grid": load(() => import("@/animata/background/interactive-grid"), "fill"),
  "an-bento-grid-eight": load(() => import("@/animata/bento-grid/eight"), "center"),
  "an-bento-grid-five": load(() => import("@/animata/bento-grid/five"), "center"),
  "an-bento-grid-gradient": load(() => import("@/animata/bento-grid/gradient"), "center"),
  "an-bento-grid-three": load(() => import("@/animata/bento-grid/three"), "center"),
  "an-button-ai-button": load(() => import("@/animata/button/ai-button"), "center"),
  "an-button-get-started-button": load(() => import("@/animata/button/get-started-button"), "center"),
  "an-button-shining-button": load(() => import("@/animata/button/shining-button"), "center"),
  "an-button-slide-arrow-button": load(() => import("@/animata/button/slide-arrow-button"), "center"),
  "an-button-status-button": load(() => import("@/animata/button/status-button"), "center"),
  "an-button-swipe-button": load(() => import("@/animata/button/swipe-button"), "center"),
  "an-card-blur-stack-card": load(() => import("@/animata/card/blur-stack-card"), "center"),
  "an-card-card-spread": load(() => import("@/animata/card/card-spread"), "center"),
  "an-card-case-study-card": load(() => import("@/animata/card/case-study-card"), "center", {
    title: "Design systems at scale",
    category: "Case study",
    link: "https://animata.design",
    image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&h=600&fit=crop",
  }),
  "an-card-collab-card": load(() => import("@/animata/card/collab-card"), "center"),
  "an-card-email-feature-card": load(() => import("@/animata/card/email-feature-card"), "center"),
  "an-card-github-card-shiny": load(() => import("@/animata/card/github-card-shiny"), "center"),
  "an-card-github-card-skew": load(() => import("@/animata/card/github-card-skew"), "center"),
  "an-card-glowing-card": load(() => import("@/animata/card/glowing-card"), "center"),
  "an-card-integration-pills": load(() => import("@/animata/card/integration-pills"), "center"),
  "an-card-led-board": load(() => import("@/animata/card/led-board"), "center"),
  "an-card-notice-card": load(() => import("@/animata/card/notice-card"), "center"),
  "an-card-staggered-card": load(() => import("@/animata/card/staggered-card"), "center"),
  "an-card-subscribe-card": load(() => import("@/animata/card/subscribe-card"), "center"),
  "an-card-tilted-card": load(() => import("@/animata/card/tilted-card"), "center"),
  "an-carousel-expandable": load(() => import("@/animata/carousel/expandable"), "center"),
  "an-container-announcement-ribbon": load(() => import("@/animata/container/announcement-ribbon"), "center", { ctaHref: "https://animata.design" }),
  "an-container-cursor-tracker": load(() => import("@/animata/container/cursor-tracker"), "center"),
  "an-fabs-speed-dial": load(() => import("@/animata/fabs/speed-dial"), "center"),
  "an-graphs-commit-graph": load(() => import("@/animata/graphs/commit-graph"), "fill"),
  "an-graphs-ring-chart": load(() => import("@/animata/graphs/ring-chart"), "center"),
  "an-hero-hero-section-text-hover": load(() => import("@/animata/hero/hero-section-text-hover"), "center"),
  "an-hero-product-features": load(() => import("@/animata/hero/product-features"), "center"),
  "an-hero-shape-shifter": load(() => import("@/animata/hero/shape-shifter"), "center"),
  "an-hero-slack-intro": load(() => import("@/animata/hero/slack-intro"), "center"),
  "an-image-images-reveal": load(() => import("@/animata/image/images-reveal"), "center"),
  "an-image-tilted-cover": load(() => import("@/animata/image/tilted-cover"), "center"),
  "an-list-avatar-list": load(() => import("@/animata/list/avatar-list"), "center"),
  "an-list-reveal-image": load(() => import("@/animata/list/reveal-image"), "center"),
  "an-list-transition-list": load(() => import("@/animata/list/transition-list"), "center"),
  "an-overlay-modal": load(() => import("@/animata/overlay/modal"), "center"),
  "an-progress-animatedtimeline": load(() => import("@/animata/progress/animatedtimeline"), "center"),
  "an-progress-spinner": load(() => import("@/animata/progress/spinner"), "center"),
  "an-skeleton-cookie-banner": load(() => import("@/animata/skeleton/cookie-banner"), "center"),
  "an-text-counter": load(() => import("@/animata/text/counter"), "center"),
  "an-text-cycle-text": load(() => import("@/animata/text/cycle-text"), "center"),
  "an-text-jumping-text-instagram": load(() => import("@/animata/text/jumping-text-instagram"), "center"),
  "an-text-mask-text": load(() => import("@/animata/text/mask-text"), "center"),
  "an-text-mirror-text": load(() => import("@/animata/text/mirror-text"), "center"),
  "an-text-scroll-reveal": load(() => import("@/animata/text/scroll-reveal"), "center"),
  "an-text-split-text": load(() => import("@/animata/text/split-text"), "center"),
  "an-text-staggered-letter": load(() => import("@/animata/text/staggered-letter"), "center"),
  "an-text-text-border-animation": load(() => import("@/animata/text/text-border-animation"), "center"),
  "an-text-text-explode-imessage": load(() => import("@/animata/text/text-explode-imessage"), "center"),
  "an-text-text-flip": load(() => import("@/animata/text/text-flip"), "center"),
  "an-widget-alarm-clock": load(() => import("@/animata/widget/alarm-clock"), "center"),
  "an-widget-battery": load(() => import("@/animata/widget/battery"), "center"),
  "an-widget-calendar-widget": load(() => import("@/animata/widget/calendar-widget"), "center"),
  "an-widget-calorie-counter": load(() => import("@/animata/widget/calorie-counter"), "center"),
  "an-widget-cycling": load(() => import("@/animata/widget/cycling"), "center"),
  "an-widget-delivery-card": load(() => import("@/animata/widget/delivery-card"), "center"),
  "an-widget-expense-tracker": load(() => import("@/animata/widget/expense-tracker"), "center"),
  "an-widget-fund-widget": load(() => import("@/animata/widget/fund-widget"), "center"),
  "an-widget-live-score": load(() => import("@/animata/widget/live-score"), "center"),
  "an-widget-mobile-detail": load(() => import("@/animata/widget/mobile-detail"), "center"),
  "an-widget-notes": load(() => import("@/animata/widget/notes"), "center"),
  "an-widget-reminder-widget": load(() => import("@/animata/widget/reminder-widget"), "center"),
  "an-widget-score-board": load(() => import("@/animata/widget/score-board"), "center"),
  "an-widget-security-alert": load(() => import("@/animata/widget/security-alert"), "center"),
  "an-widget-shopping-list": load(() => import("@/animata/widget/shopping-list"), "center"),
  "an-widget-sleep-tracker": load(() => import("@/animata/widget/sleep-tracker"), "center"),
  "an-widget-storage-widget": load(() => import("@/animata/widget/storage-widget"), "center"),
  "an-widget-study-timer": load(() => import("@/animata/widget/study-timer"), "center"),
  "an-widget-team-clock": load(() => import("@/animata/widget/team-clock"), "center"),
  "an-widget-water-tracker": load(() => import("@/animata/widget/water-tracker"), "center"),
  "an-widget-weather-card": load(() => import("@/animata/widget/weather-card"), "center"),
  "an-widget-weekly-progress": load(() => import("@/animata/widget/weekly-progress"), "center"),
}
