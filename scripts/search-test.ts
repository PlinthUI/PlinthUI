import assert from "node:assert/strict"
import { ENTRIES } from "../data/entries"
import { toCard } from "../lib/card"
import { searchEntries } from "../lib/search"

const cards = ENTRIES.map(toCard)
const top = (q: string, n = 3) => searchEntries(cards, q, n).map((c) => c.slug)

/**
 * [query, acceptable answers, how far down the list the best of them must appear].
 * Several libraries ship a component for the same job, so any of them is a correct answer.
 */
const cases: [string, string[], number][] = [
  ["Modern SaaS pricing cards", ["pricing-switch"], 1],
  ["pricing", ["pricing-switch"], 1],
  ["modal", ["an-overlay-modal", "glass-modal", "mp-dialog", "confirm-dialog"], 1],
  ["popup", ["mp-dialog", "an-overlay-modal", "glass-modal", "confirm-dialog"], 3],
  ["dialog", ["mp-dialog", "confirm-dialog", "glass-modal"], 2],
  ["tabs", ["animated-tabs", "liquid-tabs"], 3],
  ["otp", ["otp-input", "code-input"], 2],
  ["verification code", ["code-input", "otp-input"], 1],
  ["parallax", ["parallax-divider", "fc-parallax-floating", "ul-fixedbg-imagemasking"], 4],
  ["typing animation", ["typewriter-text", "mu-typing-animation"], 2],
  ["skeleton", ["skeleton-loader"], 1],
  ["countdown", ["session-countdown"], 1],
  ["countdown", ["landing-launch"], 3],
  ["upload", ["file-dropzone", "ou-file-upload-list", "ou-multi-image-upload", "ou-image-drop-upload"], 3],
  ["marquee", ["mu-marquee", "fc-simple-marquee", "ul-logos-marquee"], 3],
  ["globe", ["interactive-globe", "mu-globe"], 2],
  ["dock", ["mp-dock", "glass-dock", "mu-dock"], 3],
]

for (const [query, expected, n] of cases) {
  const r = top(query, n)
  console.log(`${query.padEnd(28)} -> ${r.join(", ")}`)
  assert.ok(expected.some((e) => r.includes(e)), `"${query}" should return one of ${expected.join(", ")} in its top ${n}, got ${r.join(", ")}`)
}

assert.equal(top("zzzxqv", 5).length, 0, "nonsense should return nothing")
console.log(`search acceptance: ok (${cases.length + 1} checks, ${cards.length} entries)`)
