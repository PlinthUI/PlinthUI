/**
 * Visits every page and every component in a real browser and reports what is broken.
 *
 *   npm run build && npm start       (one terminal)
 *   npm run audit                    (another)
 *
 * Checks, per component page: HTTP status, uncaught errors, console errors, failed requests,
 * the error screen, a blank preview stage, and that the Code / Install / Props / Source tabs open.
 * Scroll-driven entries are also loaded at /frame/<id>. Exits 1 if anything is wrong.
 */
import fs from "node:fs"
import sharp from "sharp"
import { chromium, type Browser, type Page } from "playwright-core"
import { ENTRIES } from "../data/entries"
import { CATEGORIES } from "../lib/categories"
import { FRAME_IDS } from "../previews/frame-ids"

const BASE = process.env.AUDIT_BASE ?? "http://localhost:3000"
const BROWSERS = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"]
const CONCURRENCY = 5
const BAD_TEXT = /Something broke|failed to load|No preview registered|Application error|This page couldn.t load/i

const NOT_FOUND_PATH = "/does-not-exist"
type Issue = { url: string; problem: string }
const issues: Issue[] = []
const add = (url: string, problem: string): void => {
  issues.push({ url, problem })
}

/** Console noise that is not a defect in this site. */
const IGNORE = [
  /Download the React DevTools/i,
  /favicon/i,
  /ResizeObserver loop/i,
  // Headless Chrome has no audio device, so an AudioContext is closed the moment it is made.
  /AudioContext is closed/i,
]

function watch(page: Page, url: string) {
  page.on("pageerror", (e) => {
    const t = e.message.split("\n")[0]
    if (IGNORE.some((r) => r.test(t))) return
    add(url, `uncaught error: ${t}`)
  })
  page.on("console", (m) => {
    if (m.type() !== "error") return
    const t = m.text().split("\n")[0]
    if (IGNORE.some((r) => r.test(t))) return
    if (url === NOT_FOUND_PATH && /404/.test(t)) return
    add(url, `console error: ${t.slice(0, 200)}`)
  })
  page.on("requestfailed", (r) => {
    const u = r.url()
    if (!u.startsWith(BASE) && !/images\.unsplash|cdn\.cosmos|picsum|avatar/i.test(u)) return
    if (/net::ERR_ABORTED/.test(r.failure()?.errorText ?? "")) return
    add(url, `request failed: ${u.slice(0, 120)} (${r.failure()?.errorText})`)
  })
  page.on("response", (r) => {
    const u = r.url()
    if (url === NOT_FOUND_PATH && u === BASE + NOT_FOUND_PATH) return
    if (r.status() >= 400 && (u.startsWith(BASE) || /images\.unsplash|cdn\.cosmos|picsum/i.test(u))) add(url, `HTTP ${r.status()}: ${u.slice(0, 140)}`)
  })
}

async function visit(browser: Browser, path: string, extra?: (page: Page) => Promise<void>) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: "light" })
  const page = await ctx.newPage()
  const url = path
  watch(page, url)
  try {
    const res = await page.goto(BASE + path, { waitUntil: "load", timeout: 60000 })
    const expected = path === NOT_FOUND_PATH ? 404 : 200
    if (!res || res.status() !== expected) add(url, `page status ${res?.status()} (expected ${expected})`)
    await page.waitForTimeout(1800)
    const text = await page.evaluate(() => document.body.innerText)
    if (BAD_TEXT.test(text)) add(url, "error text on page")
    if (extra) await extra(page)
  } catch (e) {
    add(url, `visit failed: ${(e as Error).message.split("\n")[0]}`)
  } finally {
    await ctx.close()
  }
}

async function checkComponent(page: Page, slug: string) {
  const url = `/c/${slug}`
  const stage = page.locator(".plinth-stage").first()
  if (!(await stage.isVisible().catch(() => false))) return add(url, "no preview stage")
  // blank stage?
  const sd = async () => {
    const shot = await stage.screenshot({ type: "png" }).catch(() => null)
    return shot ? (await sharp(shot).greyscale().stats()).channels[0].stdev : null
  }
  let v = await sd()
  if (v !== null && v < 3) {
    await page.waitForTimeout(5000) // slow WebGL and lazy chunks get a second chance
    v = await sd()
  }
  if (v !== null && v < 3) add(url, `preview looks blank (stdev ${v.toFixed(1)})`)
  // every tab opens
  for (const name of ["Code", "Install", "Props", "Source and license"]) {
    const tab = page.getByRole("tab", { name, exact: true })
    if (!(await tab.count())) continue
    try {
      await tab.first().click({ timeout: 4000 })
      await page.waitForTimeout(250)
    } catch {
      add(url, `tab "${name}" would not open`)
    }
  }
  const t = await page.evaluate(() => document.body.innerText)
  if (BAD_TEXT.test(t)) add(url, "error text after opening tabs")
}

async function main() {
  const exe = BROWSERS.find((p) => fs.existsSync(p))
  if (!exe) throw new Error("No Chrome or Edge found")
  const browser = await chromium.launch({ executablePath: exe, headless: true })

  const jobs: (() => Promise<void>)[] = []
  // site pages
  for (const p of ["/", "/explore", "/collections", "/compare", NOT_FOUND_PATH]) {
    jobs.push(() => visit(browser, p, async (page) => {
      if (p === NOT_FOUND_PATH && !/not on the shelf/i.test(await page.evaluate(() => document.body.innerText))) add(p, "404 page not shown")
    }))
  }
  const sample = ENTRIES.slice(0, 3).map((e) => e.slug).join(",")
  jobs.push(() => visit(browser, `/compare?items=${sample}`))
  for (const c of CATEGORIES) jobs.push(() => visit(browser, `/explore?category=${encodeURIComponent(c.id)}`, async (page) => {
    const n = await page.locator("main a[href^='/c/']").count()
    if (n === 0) add(`/explore?category=${c.id}`, "category shows no components")
  }))
  for (const q of ["modal", "pricing", "parallax", "tabs", "upload", "zzzxqv"]) jobs.push(() => visit(browser, `/explore?q=${q}`))
  // every component
  for (const e of ENTRIES) jobs.push(() => visit(browser, `/c/${e.slug}`, (page) => checkComponent(page, e.slug)))
  // scroll-driven frames
  for (const id of FRAME_IDS) jobs.push(() => visit(browser, `/frame/${id}`, async (page) => {
    const h = await page.evaluate(() => document.documentElement.scrollHeight)
    if (h < 100) add(`/frame/${id}`, "frame page is empty")
  }))

  console.log(`${jobs.length} pages to check (${ENTRIES.length} components)`)
  let next = 0, done = 0
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (true) {
      const i = next++
      if (i >= jobs.length) return
      await jobs[i]()
      if (++done % 50 === 0) console.log(`${done}/${jobs.length}`)
    }
  }))
  await browser.close()

  // group
  const byUrl = new Map<string, string[]>()
  for (const i of issues) byUrl.set(i.url, [...(byUrl.get(i.url) ?? []), i.problem])
  console.log(`\n${byUrl.size} pages with problems out of ${jobs.length}`)
  for (const [u, ps] of byUrl) console.log(`\n${u}\n  - ${[...new Set(ps)].join("\n  - ")}`)
  fs.writeFileSync("audit-report.json", JSON.stringify([...byUrl].map(([url, problems]) => ({ url, problems: [...new Set(problems)] })), null, 2))
  process.exit(byUrl.size ? 1 : 0)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
