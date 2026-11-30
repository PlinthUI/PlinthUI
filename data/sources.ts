import type { Source } from "@/lib/schema"

export const SOURCES: Source[] = [
  { id: "shreekumar-b", name: "Shreekumar B", url: "https://shreekumarb.vercel.app", license: "Apache-2.0", premium: false, note: "Components written by the author." },
  { id: "animata", name: "Animata", url: "https://animata.design", license: "MIT", premium: false, note: "Animated React components, MIT licensed." },
  { id: "motion-primitives", name: "Motion-Primitives", url: "https://motion-primitives.com", license: "MIT", premium: false, note: "Animated React primitives by ibelick, MIT licensed." },
  { id: "pin-ui", name: "Pin UI", url: "https://www.pinui.xyz", license: "MIT", premium: false, note: "Components by Rachit Thakur, MIT licensed. Name, mark and demo media are not included." },
  { id: "shadcn-ui", name: "shadcn/ui", url: "https://ui.shadcn.com", license: "MIT", premium: false, note: "Open source. Code is shown and can be copied." },
  { id: "magic-ui", name: "Magic UI", url: "https://magicui.design", license: "MIT", premium: false, note: "Open source. Code is shown and can be copied." },
  { id: "aceternity-ui", name: "Aceternity UI", url: "https://ui.aceternity.com", license: "MIT", premium: false, note: "Open source tier only. Verify each item's license at the source." },
  { id: "origin-ui", name: "Origin UI", url: "https://coss.com/origin", license: "MIT", premium: false, note: "Open source. Code is shown and can be copied." },
  { id: "react-bits", name: "React Bits", url: "https://reactbits.dev", license: "Proprietary", premium: true, note: "MIT + Commons Clause: free to use in your own project, but the components may not be redistributed or ported. Link out only, no code shown here." },
  { id: "cult-ui", name: "Cult UI", url: "https://www.cult-ui.com", license: "MIT", premium: false, note: "Open source tier only. Verify each item's license at the source." },
  { id: "ui-layouts", name: "UI Layouts", url: "https://www.ui-layouts.com", license: "MIT", premium: false, note: "Copyright (c) 2024 UI LAYOUT, MIT licensed. Scroll effects, heroes and sections." },
  { id: "fancy", name: "Fancy Components", url: "https://fancycomponents.dev", license: "MIT", premium: false, note: "Copyright (c) 2024 Daniel Petho, MIT licensed. Parallax, scroll and playful motion." },
  { id: "relume", name: "Relume", url: "https://www.relume.io", license: "Proprietary", premium: true, note: "Premium. Preview and metadata only, code stays at the source." },
  { id: "tailwind-plus", name: "Tailwind Plus", url: "https://tailwindcss.com/plus", license: "Proprietary", premium: true, note: "Premium. Preview and metadata only, code stays at the source." },
]

export const SOURCE_BY_ID = Object.fromEntries(SOURCES.map((s) => [s.id, s]))
