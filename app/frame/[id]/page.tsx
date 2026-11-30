import type { Metadata } from "next"
import { FrameView } from "@/components/plinth/frame-view"

export const metadata: Metadata = { title: "Preview frame", robots: { index: false, follow: false } }

export default async function FramePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FrameView id={id} />
}
