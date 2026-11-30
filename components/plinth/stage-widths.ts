export type StageWidth = "mobile" | "tablet" | "full"
export const STAGE_WIDTHS: Record<StageWidth, { label: string; px: number | null }> = {
  mobile: { label: "375", px: 375 },
  tablet: { label: "768", px: 768 },
  full: { label: "Full", px: null },
}
