import specs from "@/data/prompts.generated.json"
import type { ComponentEntry } from "./schema"

type Spec = {
  name: string
  props: { name: string; type: string; optional: boolean; default?: string }[]
  packages: string[]
  hooks: string[]
  events: string[]
  motion: string[]
  look: string[]
  a11y: string[]
  kinds: string[]
  usage: string
}
const SPECS = specs as unknown as Record<string, Spec>

/** What a good result of each category must get right, in plain words. */
const CATEGORY_BRIEF: Record<string, string> = {
  "Buttons": "A button people want to press: a clear resting state, a distinct hover, a firm pressed state, and a visible keyboard focus ring.",
  "Forms and Inputs": "A form control that is labelled, validates gently, shows its error state, and never loses what the user typed.",
  "Navigation": "A navigation pattern that shows where you are, works with the keyboard, and collapses sensibly on a phone.",
  "Overlays": "A layer above the page that traps focus while open, closes on Escape and outside click, and returns focus to what opened it.",
  "Feedback and Loading": "A status the user can read at a glance. It must not jump the layout when it appears or disappears.",
  "Cards": "A self-contained surface for a piece of content, with a clear hierarchy of image, title and detail.",
  "Widgets": "A small self-contained widget that is useful on its own and can sit in a dashboard grid.",
  "Bento Grids": "An asymmetric grid of tiles of different sizes that still reads in order and stacks cleanly on mobile.",
  "Charts and Data": "A data display that stays legible: labelled axes or values, a colour scale that works in dark mode, no information carried by colour alone.",
  "Lists and Accordions": "A list whose items can be scanned quickly; expanding or reordering must animate without a layout jump.",
  "Media and Galleries": "Image or video presentation that keeps aspect ratios, lazy-loads, and never shifts the page while loading.",
  "Text Effects": "A text treatment that stays readable and selectable, and falls back to plain text when motion is reduced.",
  "Backgrounds": "A decorative layer that sits behind content (absolute, pointer-events-none, -z-10) and never hurts text contrast.",
  "Scroll and Reveal": "An effect driven by scroll position. It must be smooth, must not hijack the scrollbar, and must work when the page loads already scrolled.",
  "Hover and Pointer": "A pointer-reactive effect that feels physical, and that degrades gracefully on touch screens where there is no hover.",
  "Interactive and 3D": "A hands-on, richly interactive element. Pause work when it is off screen and keep it at 60fps.",
  "Authentication": "An auth screen: clear fields, visible errors, password manager friendly (autocomplete attributes), no secrets in the DOM.",
  "Marketing": "A conversion block: one clear message, one clear call to action, social proof near it.",
  "Heroes and Sections": "A full-width page section with a strong headline, supporting copy and a primary action, built mobile first.",
  "Landing Pages": "A whole landing-page pattern built from sections that share one rhythm of spacing, type and motion.",
  "UX Patterns": "A proven interaction pattern. Copy its behaviour exactly; users already know how it should work.",
}

const pascal = (s: string) => s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ?? "").toUpperCase()).replace(/^./, (c) => c.toUpperCase())
const GENERIC = new Set(["Component", "Demo", "Page", "Example", "Preview", "Default"])

function list(items: string[], bullet = "-"): string {
  return items.map((i) => `${bullet} ${i}`).join("\n")
}

/**
 * The text behind "Copy as agent prompt": a build brief a coding agent can follow to recreate the
 * component from scratch. Facts come from the real source (see scripts/make-prompts.ts).
 * It never contains code from locked entries.
 */
export function buildAgentPrompt(e: ComponentEntry): string {
  const spec = SPECS[e.slug]
  const name = spec && !GENERIC.has(spec.name) ? spec.name : pascal(e.title)
  const out: string[] = []

  out.push(`Build a React component called ${e.title} (\`<${name} />\`).`, ``, e.summary)
  const brief = CATEGORY_BRIEF[e.category]
  if (brief) out.push(``, `Category: ${e.category}. ${brief}`)

  if (spec) {
    const look = [...spec.look]
    if (look.length) out.push(``, `## Look`, list(look.map((l) => l[0].toUpperCase() + l.slice(1))))

    const behaviour: string[] = []
    if (spec.events.length) behaviour.push(`Listens for: ${spec.events.join(", ")}.`)
    if (spec.hooks.length) behaviour.push(`State and effects: ${spec.hooks.join(", ")}.`)
    if (spec.kinds.length) behaviour.push(spec.kinds.map((k) => k[0].toUpperCase() + k.slice(1)).join("; ") + ".")
    if (behaviour.length) out.push(``, `## Behaviour`, list(behaviour))

    if (spec.motion.length) out.push(``, `## Motion`, list(spec.motion.map((m) => m[0].toUpperCase() + m.slice(1))))

    if (spec.props.length) {
      out.push(``, `## Props`)
      out.push(
        list(
          spec.props.map((p) => `\`${p.name}${p.optional ? "?" : ""}: ${p.type}\`${p.default ? ` (default ${p.default})` : ""}`)
        )
      )
      out.push(`Also accept \`className\` and merge it last with \`cn()\` so callers can override styles.`)
    }

    const a11y = spec.a11y.filter((a) => a !== "aria-hidden")
    if (a11y.length) out.push(``, `## Accessibility already in the reference`, list(a11y.map((a) => a[0].toUpperCase() + a.slice(1))))
  } else {
    // locked entry or no source to read: describe from metadata only
    out.push(``, `## Direction`, `Style: ${e.style}. Keywords: ${[...e.tags, ...e.synonyms].filter((t) => !/^(animated|interactive|forms|ui)$/i.test(t)).slice(0, 8).join(", ")}.`)
  }

  const pkgs = spec?.packages ?? e.dependencies.filter((d) => d !== "react")
  out.push(
    ``,
    `## Stack`,
    `- ${e.frameworks.includes("next") ? "Next.js App Router with React 19. Add \"use client\" if it uses state, effects or browser APIs." : "React 19."}`,
    `- Tailwind CSS v4 utilities only. Use the theme tokens (bg-background, text-foreground, border-border, text-muted-foreground) so it works in light and dark.`,
    `- Merge class names with \`cn\` from "@/lib/utils" (clsx + tailwind-merge).`,
    ...(pkgs.length ? [`- Packages: \`npm install ${pkgs.join(" ")}\`.`] : [`- No extra packages.`])
  )

  if (spec) {
    out.push(``, `## Usage`, "```tsx", `import { ${name} } from "@/components/ui/${e.slug.replace(/^(mu|ou|fc|ul|an|mp)-/, "")}"`, ``, spec.usage, "```")
  }

  out.push(
    ``,
    `## Done when`,
    `- It renders correctly in light and dark with no console errors or hydration warnings.`,
    `- It is keyboard operable and has a visible focus-visible style.`,
    `- Motion stops or simplifies under prefers-reduced-motion.`,
    `- It works from 360px wide up, with no horizontal scroll.`
  )

  const code = e.provenance.redistributable ? e.files[0]?.code : undefined
  if (code && code.length <= 9000) {
    out.push(``, `## Reference implementation (${e.provenance.license}, ${e.provenance.author ?? e.provenance.sourceId})`, `Match its structure and behaviour; improve on it where the brief above asks for more.`, "```" + (e.files[0].language || "tsx"), code.replace(/\r\n/g, "\n").trimEnd(), "```")
  }

  if (e.provenance.redistributable && e.install.cli) {
    out.push(``, `Shortcut: instead of writing it by hand, run \`${e.install.cli}\`. Check the code and keep the ${e.provenance.license} notice (source: ${e.provenance.sourceUrl}).`)
  } else {
    out.push(``, `This design comes from ${e.provenance.sourceId} under its own terms. Do not copy its code. Recreate the behaviour from this brief, or get it from ${e.provenance.sourceUrl}.`)
  }
  return out.join("\n")
}
