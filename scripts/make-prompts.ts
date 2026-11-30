/**
 * Writes data/prompts.generated.json: for every component, a facts sheet read from its real source
 * (props, animation, interaction, look, accessibility). lib/agent-prompt.ts turns the sheet into the
 * build prompt people paste into their coding agent.
 *
 *   npm run prompts
 */
import fs from "node:fs"
import path from "node:path"
import ts from "typescript"
import { ENTRIES } from "../data/entries"

export type Spec = {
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

const read = (p: string) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "")

function codeFor(slug: string): string {
  const e = ENTRIES.find((x) => x.slug === slug)!
  const own = path.join(process.cwd(), e.files[0].path)
  const fallback = path.join(process.cwd(), "previews", `${e.previewId}.tsx`)
  return read(own) || read(fallback)
}

const squash = (s: string, n = 90) => s.replace(/\s+/g, " ").trim().slice(0, n)

function analyze(code: string): Spec | null {
  if (!code) return null
  const sf = ts.createSourceFile("c.tsx", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const types = new Map<string, ts.InterfaceDeclaration | ts.TypeAliasDeclaration>()
  const packages = new Set<string>()
  type Comp = { name: string; params: readonly ts.ParameterDeclaration[] }
  const comps = new Map<string, Comp>()
  const exportedNames: string[] = []
  let defaultName = ""
  let main: Comp | null = null

  const exported = (n: ts.Node) => !!(ts.getCombinedModifierFlags(n as ts.Declaration) & ts.ModifierFlags.Export)
  const isDefault = (n: ts.Node) => !!(ts.getCombinedModifierFlags(n as ts.Declaration) & ts.ModifierFlags.Default)

  sf.forEachChild((n) => {
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const m = n.moduleSpecifier.text
      if (!m.startsWith(".") && !m.startsWith("@/") && m !== "react" && !m.startsWith("next/") && m !== "react-dom") {
        packages.add(m.startsWith("@") ? m.split("/").slice(0, 2).join("/") : m.split("/")[0])
      }
    }
    if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) types.set(n.name.text, n)
    if (ts.isFunctionDeclaration(n) && n.name && /^[A-Z]/.test(n.name.text)) {
      comps.set(n.name.text, { name: n.name.text, params: n.parameters })
      if (exported(n)) exportedNames.push(n.name.text)
      if (isDefault(n)) defaultName = n.name.text
    }
    if (ts.isVariableStatement(n)) {
      for (const d of n.declarationList.declarations) {
        if (!ts.isIdentifier(d.name) || !/^[A-Z]/.test(d.name.text) || !d.initializer) continue
        let init: ts.Expression = d.initializer
        while (ts.isCallExpression(init) && init.arguments[0]) init = init.arguments[0]
        if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) {
          comps.set(d.name.text, { name: d.name.text, params: init.parameters })
          if (exported(n)) exportedNames.push(d.name.text)
        }
      }
    }
    if (ts.isExportAssignment(n) && ts.isIdentifier(n.expression)) defaultName = n.expression.text
    if (ts.isExportDeclaration(n) && n.exportClause && ts.isNamedExports(n.exportClause)) {
      for (const el of n.exportClause.elements) exportedNames.push(el.name.text)
    }
  })
  main = comps.get(defaultName) ?? comps.get(exportedNames.find((x) => comps.has(x)) ?? "") ?? [...comps.values()][0] ?? null
  if (!main) return null
  const m: Comp = main

  // ---- props
  const defaults = new Map<string, string>()
  const collectDefaults = (b: ts.BindingName) => {
    if (!ts.isObjectBindingPattern(b)) return
    for (const el of b.elements) {
      const key = (el.propertyName ?? el.name) as ts.Node
      if (el.initializer && ts.isIdentifier(key)) defaults.set(key.text, squash(el.initializer.getText(sf), 40))
    }
  }
  const first = m.params[0]
  const props: Spec["props"] = []
  const seen = new Set<string>()
  const addMembers = (members: ts.NodeArray<ts.TypeElement> | readonly ts.TypeElement[]) => {
    for (const mem of members) {
      if (!ts.isPropertySignature(mem) || !mem.name || !ts.isIdentifier(mem.name)) continue
      const n = mem.name.text
      if (seen.has(n) || /never/.test(mem.type?.getText(sf) ?? "")) continue
      seen.add(n)
      props.push({ name: n, type: squash(mem.type?.getText(sf) ?? "unknown", 60), optional: !!mem.questionToken })
    }
  }
  const visitType = (t: ts.TypeNode | undefined, depth = 0) => {
    if (!t || depth > 4) return
    if (ts.isTypeLiteralNode(t)) addMembers(t.members)
    else if (ts.isIntersectionTypeNode(t) || ts.isUnionTypeNode(t)) t.types.forEach((x) => visitType(x, depth + 1))
    else if (ts.isTypeReferenceNode(t) && ts.isIdentifier(t.typeName)) {
      const d = types.get(t.typeName.text)
      if (d) visitInterface(d, depth + 1)
      else if (/^(React\.)?(ComponentProps|HTMLAttributes)/.test(t.typeName.getText(sf))) seen.add("__html")
    }
  }
  const visitInterface = (d: ts.InterfaceDeclaration | ts.TypeAliasDeclaration, depth: number) => {
    if (ts.isInterfaceDeclaration(d)) {
      addMembers(d.members)
      d.heritageClauses?.forEach((h) => h.types.forEach((t) => {
        const ref = types.get(t.expression.getText(sf))
        if (ref) visitInterface(ref, depth + 1)
      }))
    } else visitType(d.type, depth + 1)
  }
  if (first) {
    collectDefaults(first.name)
    visitType(first.type)
    // props destructured inside the body: const { a = 1 } = props
    const body = (ts.isFunctionDeclaration(first.parent) ? first.parent.body : (first.parent as ts.ArrowFunction).body) as ts.Node | undefined
    body?.forEachChild((s) => {
      if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isObjectBindingPattern(d.name) && d.initializer?.getText(sf) === "props") collectDefaults(d.name)
    })
    // inline `{ a, b }: { a: string }` already handled by visitType
  }
  const finalProps = props
    .filter((p) => !["children", "className", "style", "key", "ref"].includes(p.name) || p.name === "children")
    .map((p) => ({ ...p, default: defaults.get(p.name) }))
    .slice(0, 14)

  // ---- facts from the text
  const has = (re: RegExp) => re.test(code)
  const hooks = [...new Set([...code.matchAll(/\b(use[A-Z][A-Za-z]+)\(/g)].map((x) => x[1]))].filter((h) => !["useCallback", "useMemo", "useId", "useContext", "useReducer"].includes(h)).slice(0, 8)

  const events = new Set<string>()
  for (const x of code.matchAll(/\bon(Click|MouseMove|MouseEnter|MouseLeave|PointerMove|PointerDown|KeyDown|Scroll|Hover\w*|Drag\w*|Focus|Blur|Change|Submit|Wheel|Touch\w+)\b/g)) events.add(x[0])
  for (const x of code.matchAll(/addEventListener\(\s*["'](\w+)["']/g)) events.add(`window "${x[1]}"`)

  const motion: string[] = []
  const stiff = code.match(/stiffness:\s*(\d+)/)?.[1]
  const damp = code.match(/damping:\s*(\d+)/)?.[1]
  if (stiff && damp) motion.push(`spring physics (stiffness ${stiff}, damping ${damp})`)
  else if (has(/type:\s*["']spring["']/)) motion.push("spring transitions")
  const dur = [...new Set([...code.matchAll(/duration:\s*([\d.]+)/g)].map((x) => x[1]))].slice(0, 3)
  if (dur.length) motion.push(`timed transitions of ${dur.join("s / ")}s`)
  if (has(/repeat:\s*Infinity|repeatType/)) motion.push("loops forever")
  if (has(/ease(?:In|Out|InOut)?\b|ease:\s*\[/)) motion.push("custom easing curves")
  const kf = [...new Set([...code.matchAll(/animate-\[?([\w-]+)/g)].map((x) => x[1]))].slice(0, 3)
  if (kf.length) motion.push(`CSS keyframe animation (${kf.join(", ")})`)
  if (has(/@keyframes|keyframes\s*[:=]/)) motion.push("defines its own @keyframes")
  if (has(/useScroll\b/)) motion.push("driven by scroll position (useScroll)")
  if (has(/useTransform\b/)) motion.push("values mapped from scroll or pointer progress (useTransform)")
  if (has(/useSpring\b/)) motion.push("smoothed with a spring so it never snaps")
  if (has(/AnimatePresence/)) motion.push("elements animate in and out (AnimatePresence)")
  if (has(/layoutId|layout\b[=\s]/)) motion.push("shared layout animation between states")
  if (has(/requestAnimationFrame/)) motion.push("per-frame animation loop (requestAnimationFrame)")
  if (has(/gsap/)) motion.push("GSAP timeline")
  if (has(/IntersectionObserver|useInView|whileInView/)) motion.push("starts when scrolled into view")
  if (has(/stagger|staggerChildren|delay:\s*(?:i|index)\s*\*/)) motion.push("children staggered one after another")

  const look: string[] = []
  const L = (cond: RegExp, text: string) => has(cond) && look.push(text)
  L(/<canvas|getContext\(/, "drawn on a <canvas>")
  L(/WebGL|THREE\.|from ["']three|from ["']ogl|cobe/, "WebGL / 3D rendering")
  L(/<svg/, "inline SVG graphics")
  L(/backdrop-blur/, "frosted-glass blur behind the surface")
  L(/conic-gradient|conic-/, "conic (angular) gradient")
  L(/radial-gradient|bg-radial/, "radial gradient glow")
  L(/linear-gradient|bg-gradient/, "linear gradient fills")
  L(/mask-image|maskImage|mask-\[/, "soft CSS mask fading the edges")
  L(/blur-(?:\d|\[)|filter:\s*blur|blur\(/, "blurred glow layers")
  L(/perspective|preserve-3d|rotateX|rotateY|translateZ/, "3D perspective transforms")
  L(/mix-blend|blend-/, "blend modes")
  L(/shadow-(?:lg|xl|2xl|\[)|boxShadow/, "layered soft shadows")
  L(/rounded-(?:2xl|3xl|full)|rounded-\[/, "generously rounded corners")
  L(/border-dashed/, "dashed borders")
  L(/\bgrid\b.*grid-cols|grid-cols-/, "CSS grid layout")
  L(/\bsticky\b/, "sticky positioning")
  L(/\bfixed\b/, "fixed positioning")
  L(/overflow-hidden/, "clipped overflow")
  L(/dark:/, "light and dark theme variants")
  L(/text-transparent|bg-clip-text/, "gradient-filled text")
  L(/font-(?:mono)/, "monospace type")
  L(/tabular-nums/, "tabular numbers")
  L(/@container|@\[|@md:|@lg:/, "responds to its container width")

  const a11y: string[] = []
  const roles = [...new Set([...code.matchAll(/role=["'](\w+)["']/g)].map((x) => x[1]))]
  if (roles.length) a11y.push(`role ${roles.join(", ")}`)
  const aria = [...new Set([...code.matchAll(/(aria-[a-z]+)/g)].map((x) => x[1]))].slice(0, 5)
  if (aria.length) a11y.push(aria.join(", "))
  if (has(/prefers-reduced-motion|useReducedMotion|motion-reduce/)) a11y.push("respects prefers-reduced-motion")
  if (has(/onKeyDown/)) a11y.push("keyboard handling")
  if (has(/tabIndex/)) a11y.push("managed tab order")
  if (has(/sr-only/)) a11y.push("screen-reader-only text")
  if (has(/focus-visible/)) a11y.push("focus-visible ring")

  const kinds: string[] = []
  if (has(/"use client"|'use client'/)) kinds.push("client component")
  if (has(/forwardRef/)) kinds.push("forwards its ref")
  if (has(/React\.Children|cloneElement/)) kinds.push("works on its children")

  // usage
  const required = finalProps.filter((p) => !p.optional && p.name !== "children")
  const attrs = required.slice(0, 3).map((p) => {
    const t = p.type
    if (/^string/.test(t) || /["']/.test(t)) return `${p.name}="${/["']([^"']+)["']/.exec(t)?.[1] ?? "…"}"`
    if (/number/.test(t)) return `${p.name}={${p.default ?? 1}}`
    return `${p.name}={…}`
  })
  const hasChildren = finalProps.some((p) => p.name === "children") || has(/\{children\}/)
  const usage = hasChildren ? `<${m.name}${attrs.length ? " " + attrs.join(" ") : ""}>…</${m.name}>` : `<${m.name}${attrs.length ? " " + attrs.join(" ") : ""} />`

  return { name: m.name, props: finalProps, packages: [...packages].slice(0, 6), hooks, events: [...events].slice(0, 8), motion, look, a11y, kinds, usage }
}

const out: Record<string, Spec> = {}
let missed = 0
for (const e of ENTRIES) {
  if (!e.provenance.redistributable) continue
  const s = analyze(codeFor(e.slug))
  if (s) out[e.slug] = s
  else { missed++; console.log("no spec:", e.slug) }
}
fs.writeFileSync("data/prompts.generated.json", JSON.stringify(out, null, 1))
console.log(`wrote ${Object.keys(out).length} specs, ${missed} without source`)
