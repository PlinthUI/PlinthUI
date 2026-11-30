/**
 * Captures a real screenshot of every component, in light and dark, for the cards.
 *
 *   npm run dev            (in one terminal)
 *   npm run thumbs         (in another)  [-- --only=slug,slug] [--force]
 *
 * Output: public/thumbs/<previewId>.<light|dark>.jpg, 800x500.
 * Scroll-driven entries are shot from /frame/<id> part way down the page, with the pointer swept
 * across so hover and trail effects show. Everything else is shot from its detail page stage.
 */
import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { chromium, type BrowserContext, type Page } from "playwright-core"
import { ENTRIES } from "../data/entries"
import { FRAME_IDS } from "../previews/frame-ids"

const BASE = process.env.THUMBS_BASE ?? "http://localhost:3000"
const OUT = path.join(process.cwd(), "public", "thumbs")
const BROWSERS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
]
const W = 800
const H = 500
const CONCURRENCY = 4

const args = process.argv.slice(2)
const force = args.includes("--force")
const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",")
const themes = ["light", "dark"] as const
type Theme = (typeof themes)[number]

/** Where to scroll before shooting, as a fraction of the page. Default 0.3. 0 means the top. */
const SCROLL_AT: Record<string, number> = {
  "ul-horizontal-scroll": 0, // mid-scroll is a mostly empty transition; the top shows the hero and the panels
}

const HIDE = `
  nextjs-portal, [data-nextjs-toast], [data-nextjs-dev-tools-button] { display: none !important }
  html { scrollbar-width: none !important } ::-webkit-scrollbar { display: none !important }
`

async function settle(page: Page, ms: number) {
  await page.addStyleTag({ content: HIDE }).catch(() => {})
  await page.waitForTimeout(ms)
}

async function sweep(page: Page) {
  const pts: [number, number][] = [[200, 300], [420, 260], [640, 380], [860, 300], [1040, 420], [760, 520], [520, 440], [640, 400]]
  for (const [x, y] of pts) {
    await page.mouse.move(x, y, { steps: 6 })
    await page.waitForTimeout(40)
  }
}

async function shootFrame(page: Page, id: string): Promise<Buffer> {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto(`${BASE}/frame/${id}`, { waitUntil: "load", timeout: 60000 })
  await settle(page, Number(process.env.THUMBS_WAIT_MS ?? 2600))
  await sweep(page)
  const { sh, vh } = await page.evaluate(() => ({ sh: document.documentElement.scrollHeight, vh: window.innerHeight }))
  if (sh > vh * 1.3 && SCROLL_AT[id] !== 0) {
    const y = Math.min((sh - vh) * (SCROLL_AT[id] ?? 0.3), 1400)
    await page.evaluate((yy) => window.scrollTo(0, yy), y)
    await page.waitForTimeout(1400)
    await sweep(page)
  }
  await page.waitForTimeout(500)
  return page.screenshot({ type: "jpeg", quality: 92, clip: { x: 0, y: 0, width: 1280, height: 800 } })
}

async function shootStage(page: Page, id: string): Promise<Buffer> {
  await page.setViewportSize({ width: 1180, height: 900 })
  await page.goto(`${BASE}/c/${id}`, { waitUntil: "load", timeout: 60000 })
  const stage = page.locator(".plinth-stage").first()
  await stage.waitFor({ state: "visible", timeout: 30000 })
  await settle(page, Number(process.env.THUMBS_WAIT_MS ?? 2600))
  // Make the stage exactly 16:10 so the card shows all of it.
  const box0 = await stage.boundingBox()
  if (!box0) throw new Error("no stage box")
  const h = Math.round(box0.width * (H / W))
  await page.evaluate((hh) => {
    const el = document.querySelector(".plinth-stage") as HTMLElement
    el.style.height = hh + "px"
    el.style.minHeight = hh + "px"
    el.style.overflow = "hidden"
    const child = el.firstElementChild as HTMLElement | null
    if (child) {
      child.style.height = hh + "px"
      child.style.minHeight = hh + "px"
      child.style.padding = "0"
    }
  }, h)
  await page.waitForTimeout(500)
  // Small components float in a big stage. Zoom them up to fill about 60% of it, as the old live cards did.
  await page.evaluate(() => {
    const el = document.querySelector(".plinth-stage") as HTMLElement
    const inner = el.querySelector('[class*="@container"]') as HTMLElement | null
    if (!inner) return
    const sr = el.getBoundingClientRect()
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    // Measure what the eye sees: text and media, not empty wrappers that happen to be full width.
    const nodes = Array.from(inner.querySelectorAll("*")).filter(
      (n) => (n.childElementCount === 0 && !!n.textContent?.trim()) || /^(IMG|SVG|CANVAS|VIDEO|INPUT|BUTTON)$/i.test(n.tagName)
    )
    for (const n of nodes.length ? nodes : Array.from(inner.querySelectorAll("*"))) {
      const r = (n as HTMLElement).getBoundingClientRect()
      if (r.width < 2 || r.height < 2) continue
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom)
    }
    if (!isFinite(x0)) return
    const cw = x1 - x0, ch = y1 - y0
    if (cw > sr.width * 0.7 || ch > sr.height * 0.7) return
    const z = Math.min((sr.width * 0.55) / cw, (sr.height * 0.55) / ch, 3)
    if (z > 1.15) (inner.style as CSSStyleDeclaration & { zoom: string }).zoom = String(z)
  })
  await page.waitForTimeout(700)
  await stage.scrollIntoViewIfNeeded()
  await page.waitForTimeout(500)
  return stage.screenshot({ type: "jpeg", quality: 92 })
}

async function newContext(browser: Awaited<ReturnType<typeof chromium.launch>>, theme: Theme): Promise<BrowserContext> {
  const ctx = await browser.newContext({ colorScheme: theme, reducedMotion: "no-preference" })
  await ctx.addInitScript((t) => {
    try {
      localStorage.setItem("theme", t)
    } catch {}
  }, theme)
  return ctx
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const exe = BROWSERS.find((p) => fs.existsSync(p))
  if (!exe) throw new Error("No Chrome or Edge found")
  const browser = await chromium.launch({ executablePath: exe, headless: true })

  const ids = ENTRIES.map((e) => e.previewId).filter((id) => !only || only.includes(id))
  const jobs: { id: string; theme: Theme }[] = []
  for (const id of ids) for (const theme of themes) {
    if (force || !fs.existsSync(path.join(OUT, `${id}.${theme}.jpg`))) jobs.push({ id, theme })
  }
  console.log(`${jobs.length} screenshots to take (${ids.length} entries)`)

  const failed: string[] = []
  let done = 0
  const ctxs = new Map<Theme, BrowserContext[]>()
  for (const t of themes) ctxs.set(t, await Promise.all(Array.from({ length: CONCURRENCY }, () => newContext(browser, t))))

  let next = 0
  async function worker(n: number) {
    const pages = new Map<Theme, Page>()
    for (const t of themes) pages.set(t, await ctxs.get(t)![n].newPage())
    while (true) {
      const i = next++
      if (i >= jobs.length) break
      const { id, theme } = jobs[i]
      const page = pages.get(theme)!
      let ok = false
      for (let attempt = 0; attempt < 2 && !ok; attempt++) {
        try {
          const raw = FRAME_IDS.has(id) ? await shootFrame(page, id) : await shootStage(page, id)
          const out = await sharp(raw).resize(W, H, { fit: "cover", position: "centre" }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
          fs.writeFileSync(path.join(OUT, `${id}.${theme}.jpg`), out)
          ok = true
        } catch (e) {
          if (attempt === 1) failed.push(`${id}.${theme}: ${(e as Error).message.split("\n")[0]}`)
        }
      }
      done++
      if (done % 20 === 0) console.log(`${done}/${jobs.length}`)
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, (_, n) => worker(n)))
  await browser.close()
  console.log(`done. ${jobs.length - failed.length} saved, ${failed.length} failed`)
  if (failed.length) console.log(failed.join("\n"))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
