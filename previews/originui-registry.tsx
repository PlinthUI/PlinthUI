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
      <div className="relative flex min-h-56 w-full items-center justify-center overflow-hidden rounded-lg p-4">
        <Comp />
      </div>
    )
  }
  return Stage
}

const load = (loader: () => Promise<{ default: ComponentType }>) =>
  inStage(dynamic(loader, { ssr: false, loading: Loading }) as unknown as ComponentType)

export const originuiRegistry: Record<string, ComponentType<PreviewProps>> = {
  "ou-event-calendar": load(() => import("@/originui/components/comp-542")),
  "ou-date-range-picker": load(() => import("@/originui/components/comp-512")),
  "ou-calendar-presets": load(() => import("@/originui/components/comp-506")),
  "ou-multi-image-upload": load(() => import("@/originui/components/comp-546")),
  "ou-file-upload-list": load(() => import("@/originui/components/comp-551")),
  "ou-image-drop-upload": load(() => import("@/originui/components/comp-544")),
  "ou-avatar-uploader": load(() => import("@/originui/components/comp-554")),
  "ou-image-cropper": load(() => import("@/originui/components/comp-555")),
  "ou-stepper-steps": load(() => import("@/originui/components/comp-523")),
  "ou-stepper-descriptions": load(() => import("@/originui/components/comp-522")),
  "ou-stepper-paginated": load(() => import("@/originui/components/comp-520")),
  "ou-timeline-project": load(() => import("@/originui/components/comp-530")),
  "ou-timeline-activity": load(() => import("@/originui/components/comp-533")),
  "ou-timeline-issue": load(() => import("@/originui/components/comp-536")),
  "ou-timeline-feed": load(() => import("@/originui/components/comp-539")),
  "ou-tree-drag-drop": load(() => import("@/originui/components/comp-569")),
  "ou-tree-rename": load(() => import("@/originui/components/comp-570")),
  "ou-tree-filter": load(() => import("@/originui/components/comp-572")),
  "ou-tree-file-editor": load(() => import("@/originui/components/comp-575")),
  "ou-tree-checkboxes": load(() => import("@/originui/components/comp-597")),
  "ou-navbar-command": load(() => import("@/originui/components/comp-584")),
  "ou-navbar-brand": load(() => import("@/originui/components/comp-590")),
  "ou-navbar-reports": load(() => import("@/originui/components/comp-593")),
  "ou-navbar-tabs": load(() => import("@/originui/components/comp-596")),
  "ou-table-keywords": load(() => import("@/originui/components/comp-478")),
  "ou-table-browsers": load(() => import("@/originui/components/comp-476")),
  "ou-table-users": load(() => import("@/originui/components/comp-485")),
  "ou-dialog-feedback": load(() => import("@/originui/components/comp-322")),
  "ou-dialog-rating": load(() => import("@/originui/components/comp-323")),
  "ou-dialog-otp": load(() => import("@/originui/components/comp-324")),
  "ou-dialog-sign-up": load(() => import("@/originui/components/comp-325")),
  "ou-dialog-sign-in": load(() => import("@/originui/components/comp-326")),
  "ou-dialog-invite": load(() => import("@/originui/components/comp-327")),
  "ou-dialog-card": load(() => import("@/originui/components/comp-328")),
  "ou-dialog-checkout": load(() => import("@/originui/components/comp-329")),
  "ou-dialog-change-plan": load(() => import("@/originui/components/comp-330")),
  "ou-dialog-edit-profile": load(() => import("@/originui/components/comp-331")),
  "ou-dialog-onboarding": load(() => import("@/originui/components/comp-332")),
  "ou-dialog-command": load(() => import("@/originui/components/comp-333")),
  "ou-banner-sale": load(() => import("@/originui/components/comp-310")),
  "ou-banner-release": load(() => import("@/originui/components/comp-312")),
  "ou-banner-cookie": load(() => import("@/originui/components/comp-301")),
  "ou-notification-mention": load(() => import("@/originui/components/comp-295")),
  "ou-notification-event": load(() => import("@/originui/components/comp-296")),
  "ou-slider-volume": load(() => import("@/originui/components/comp-252")),
  "ou-slider-equalizer": load(() => import("@/originui/components/comp-266")),
  "ou-slider-price": load(() => import("@/originui/components/comp-265")),
}
