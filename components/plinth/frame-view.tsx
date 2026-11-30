"use client"

import { previewRegistry } from "@/previews/registry"
import { PreviewBoundary } from "./preview-boundary"

/** Full-page host for one preview, loaded inside an iframe so scroll and parallax effects get a real scrolling page. */
export function FrameView({ id }: { id: string }) {
  const Preview = previewRegistry[id]
  return (
    <div className="min-h-dvh w-full bg-background text-foreground">
      <PreviewBoundary id={id}>{Preview ? <Preview /> : <p className="p-6 text-sm text-muted-foreground">No preview registered for {id}.</p>}</PreviewBoundary>
    </div>
  )
}
