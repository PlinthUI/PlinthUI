"use client"

import { useEffect, useRef, useState } from "react"
import { STAGE_WIDTHS, type StageWidth } from "./stage-widths"
import { useInView } from "./use-in-view"
import { cn } from "@/lib/utils"

const CARD_W = 1280
const CARD_H = 800

/** Live, scrollable preview for scroll-driven and parallax entries. */
export function FrameDetail({ id, title, width }: { id: string; title: string; width: StageWidth }) {
  const px = STAGE_WIDTHS[width].px
  return (
    <div className="flex justify-center p-2 sm:p-4">
      <iframe
        key={width}
        src={`/frame/${id}`}
        title={`${title} live preview`}
        loading="lazy"
        className={cn("h-[min(78vh,720px)] w-full rounded-lg border bg-background animate-in fade-in duration-200")}
        style={{ maxWidth: px ?? "100%" }}
      />
    </div>
  )
}

/** Thumbnail: the page at desktop size, shrunk to fit the card. */
export function FrameCard({ id, title }: { id: string; title: string }) {
  const [viewRef, seen] = useInView<HTMLDivElement>()
  const box = useRef<HTMLDivElement | null>(null)
  const [w, setW] = useState(0)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={(el) => {
        box.current = el
        viewRef.current = el
      }}
      className="relative aspect-[16/10] w-full overflow-hidden"
    >
      {seen && w > 0 ? (
        <iframe
          src={`/frame/${id}`}
          title={`${title} preview`}
          tabIndex={-1}
          aria-hidden
          loading="lazy"
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0 bg-background"
          style={{ width: CARD_W, height: CARD_H, transform: `scale(${w / CARD_W})` }}
        />
      ) : (
        <div className="absolute inset-6 animate-pulse rounded-lg bg-muted/70" aria-hidden />
      )}
    </div>
  )
}
