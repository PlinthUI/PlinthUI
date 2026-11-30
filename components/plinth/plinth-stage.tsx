"use client"

import { useEffect, useRef, useState } from "react"
import { previewRegistry } from "@/previews/registry"
import { cn } from "@/lib/utils"
import { FRAME_IDS } from "@/previews/frame-ids"
import { FrameCard, FrameDetail } from "./frame-stage"
import { PreviewBoundary } from "./preview-boundary"
import { STAGE_WIDTHS, type StageWidth } from "./stage-widths"
import { ThumbCard } from "./thumb-card"
import { useInView } from "./use-in-view"

export { STAGE_WIDTHS }
export type { StageWidth }

type Props = {
  previewId: string
  variant?: string
  /** card: scaled, lazy, non interactive. detail: live and interactive. */
  mode?: "card" | "detail"
  width?: StageWidth
  kind?: "component" | "section"
  plaque?: React.ReactNode
  className?: string
}

function Missing({ id }: { id: string }) {
  return <p className="text-sm text-muted-foreground">No preview registered for {id}.</p>
}

/**
 * The single place previews render. Phase 2 replaces the registry lookup with a
 * sandboxed iframe while keeping this exact interface.
 */
export function PlinthStage({ previewId, variant, mode = "detail", width = "full", kind = "component", plaque, className }: Props) {
  const Preview = previewRegistry[previewId]
  const framed = FRAME_IDS.has(previewId)
  return (
    <figure className={cn("plinth", className)}>
      <div className="plinth-stage">
        {mode === "card" ? (
          <ThumbCard id={previewId}>
            {framed ? (
              <FrameCard id={previewId} title={previewId} />
            ) : (
              <CardStage kind={kind}><PreviewBoundary id={previewId}>{Preview ? <Preview variant={variant} /> : <Missing id={previewId} />}</PreviewBoundary></CardStage>
            )}
          </ThumbCard>
        ) : framed ? (
          <FrameDetail id={previewId} title={previewId} width={width} />
        ) : (
          <DetailStage width={width}><PreviewBoundary id={previewId}>{Preview ? <Preview variant={variant} /> : <Missing id={previewId} />}</PreviewBoundary></DetailStage>
        )}
      </div>
      <div className="plinth-base" aria-hidden />
      {plaque}
    </figure>
  )
}

function DetailStage({ width, children }: { width: StageWidth; children: React.ReactNode }) {
  const px = STAGE_WIDTHS[width].px
  return (
    <div className={cn("flex min-h-[22rem] items-center justify-center p-4 sm:p-8", px ? "overflow-x-auto" : "overflow-x-clip")}>
      <div key={width} className="@container w-full animate-in fade-in duration-200" style={{ maxWidth: px ?? "100%" }}>
        {children}
      </div>
    </div>
  )
}

function CardStage({ kind, children }: { kind: "component" | "section"; children: React.ReactNode }) {
  const [viewRef, seen] = useInView<HTMLDivElement>()
  const box = useRef<HTMLDivElement | null>(null)
  const inner = useRef<HTMLDivElement | null>(null)
  const [box2, setBox2] = useState({ w: 0, h: 0 })
  const [innerH, setInnerH] = useState(0)
  const virtualWidth = kind === "section" ? 880 : 560

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBox2({ w: entry.contentRect.width, h: entry.contentRect.height }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const el = inner.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setInnerH(entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [seen])

  // Fit the whole preview inside the card: never larger than the width fit, shrink more if it is tall.
  const fitW = box2.w ? box2.w / virtualWidth : 0.5
  const fitH = innerH && box2.h ? box2.h / innerH : fitW
  const scale = Math.min(fitW, fitH, 1)

  return (
    <div
      ref={(el) => {
        box.current = el
        viewRef.current = el
      }}
      className="relative aspect-[16/10] w-full overflow-hidden"
    >
      {seen && box2.w > 0 ? (
        <div
          ref={inner}
          inert
          aria-hidden
          className="@container pointer-events-none absolute left-1/2 top-1/2 flex items-center justify-center p-4"
          style={{ width: virtualWidth, transform: `translate(-50%, -50%) scale(${scale})` }}
        >
          {children}
        </div>
      ) : (
        <div className="absolute inset-6 animate-pulse rounded-lg bg-muted/70" aria-hidden />
      )}
    </div>
  )
}
