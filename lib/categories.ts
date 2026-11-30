export const CATEGORIES = [
  { id: "Buttons", blurb: "Buttons, CTAs, speed dials" },
  { id: "Forms and Inputs", blurb: "Inputs, pickers, switches, sliders" },
  { id: "Navigation", blurb: "Navbars, tabs, docks, sidebars" },
  { id: "Overlays", blurb: "Dialogs, popovers, notifications" },
  { id: "Feedback and Loading", blurb: "Toasts, progress, skeletons, timers" },
  { id: "Cards", blurb: "Content and product cards" },
  { id: "Widgets", blurb: "Self-contained trackers and panels" },
  { id: "Bento Grids", blurb: "Feature grid layouts" },
  { id: "Charts and Data", blurb: "Charts, gauges, tables" },
  { id: "Lists and Accordions", blurb: "Lists, chat, accordions, avatars" },
  { id: "Media and Galleries", blurb: "Carousels, galleries, audio, marquees" },
  { id: "Text Effects", blurb: "Animated and revealing text" },
  { id: "Backgrounds", blurb: "Animated and patterned backdrops" },
  { id: "Scroll and Reveal", blurb: "Scroll-driven and in-view motion" },
  { id: "Hover and Pointer", blurb: "Cursor, tilt, glow, magnetic" },
  { id: "Interactive and 3D", blurb: "Drag, depth, play" },
  { id: "Authentication", blurb: "Sign in, sign up, OTP" },
  { id: "Marketing", blurb: "Pricing, testimonials, stats" },
  { id: "Heroes and Sections", blurb: "Heroes, footers, banners" },
  { id: "Landing Pages", blurb: "Complete page templates" },
  { id: "UX Patterns", blurb: "Empty states, onboarding, consent" },
] as const

export type CategoryId = (typeof CATEGORIES)[number]["id"]

export function categorySlug(id: string) {
  return id.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}
