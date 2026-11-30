"use client"

import { useState } from "react"

/**
 * Card preview: a real screenshot of the component, one for each theme, made by `npm run thumbs`.
 * If the image is missing the live preview passed as children is shown instead.
 */
export function ThumbCard({ id, children }: { id: string; children: React.ReactNode }) {
  const [missing, setMissing] = useState(false)
  if (missing) return <>{children}</>
  const src = (theme: "light" | "dark") => `/thumbs/${id}.${theme}.jpg`
  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/40">
      {/* eslint-disable @next/next/no-img-element */}
      <img
        src={src("light")}
        alt=""
        width={800}
        height={500}
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
        className="absolute inset-0 size-full object-cover dark:hidden"
      />
      <img
        src={src("dark")}
        alt=""
        width={800}
        height={500}
        loading="lazy"
        decoding="async"
        onError={() => setMissing(true)}
        className="absolute inset-0 hidden size-full object-cover dark:block"
      />
      {/* eslint-enable @next/next/no-img-element */}
    </div>
  )
}
