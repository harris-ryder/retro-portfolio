/** Plays a diagram as the process it draws, in the Web Animations API, so
 *  every element runs on one looping clock. The resting drawing is the
 *  cycle's start: links muted, chips faint. Then the run passes through:
 *  ink in body grey draws along each hairline in turn, a chip inverts while
 *  its step runs and settles dark when it is done, a box's border darkens
 *  while the run is inside it, a tag inverts once per model call, and in the
 *  module path a copy of each file flies to where it is pasted. At the end of
 *  the cycle the drawing holds, then fades back to rest and goes again.
 *  Everything is measured from the drawn page, so the ink sits on the very
 *  pixels of the hairlines at any width; Live rebuilds it on resize. */

export type Kind = 'turn' | 'modules' | 'servers' | 'flow'

type Props = Record<string, string | number>
interface Key { t: number; props: Props; ramp: number; easing?: string }
interface Cue { el: Element; rest: Props; keys: Key[]; fadeTo?: Props }

const EASE = 'cubic-bezier(0.4, 0, 0.2, 1)'
const HOLD = 1.8
const FADE = 0.6

class Script {
  private cues = new Map<Element, Cue>()
  private colors: Record<'body' | 'muted' | 'faint' | 'page' | 'fill', string>
  private svg: SVGSVGElement
  private origin: { x: number; y: number }
  private undo: (() => void)[] = []
  /** the last moment anything happens */
  end = 0

  constructor(private root: HTMLElement, private layer: HTMLElement) {
    const cs = getComputedStyle(root)
    const read = (name: string) => cs.getPropertyValue(name).trim()
    this.colors = { body: read('--color-body'), muted: read('--color-muted'), faint: read('--color-faint'), page: read('--color-page'), fill: read('--color-fill') }
    const r = root.getBoundingClientRect()
    this.origin = { x: r.left + root.clientLeft, y: r.top + root.clientTop }
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    this.svg.setAttribute('width', String(root.clientWidth))
    this.svg.setAttribute('height', String(root.clientHeight))
    this.svg.setAttribute('viewBox', `0 0 ${root.clientWidth} ${root.clientHeight}`)
    layer.appendChild(this.svg)
  }

  /** an element's box, relative to the root's padding box */
  rect(el: Element) {
    const r = el.getBoundingClientRect()
    return { x: r.left - this.origin.x, y: r.top - this.origin.y, w: r.width, h: r.height }
  }

  // one cue per element, so an element that acts more than once (a tool
  // run three times) keeps every moment in the one animation
  private cue(el: Element, rest: Props, fadeTo?: Props) {
    let c = this.cues.get(el)
    if (!c) {
      c = { el, rest, keys: [], fadeTo }
      this.cues.set(el, c)
    }
    return c
  }
  private key(c: Cue, t: number, props: Props, ramp = 0, easing?: string) {
    c.keys.push({ t, props, ramp, easing })
    this.end = Math.max(this.end, t)
  }

  /** a chip: faint until its step, inverted while it runs, then as drawn */
  chip(el: Element, a: number, b: number) {
    const cs = getComputedStyle(el)
    const border = cs.borderTopColor
    const color = cs.color
    const c = this.cue(el, { borderColor: this.colors.faint, color: this.colors.faint, backgroundColor: this.colors.page })
    this.key(c, a, { borderColor: border, color: this.colors.page, backgroundColor: border })
    this.key(c, b, { borderColor: border, color, backgroundColor: this.colors.page })
  }

  /** a chip the run never reaches: faint throughout */
  dim(el: Element) {
    this.cue(el, { borderColor: this.colors.faint, color: this.colors.faint, backgroundColor: this.colors.page })
  }

  /** a box: its border faint until the run arrives, dark and the box tinted
   *  while the run is inside, then as drawn. A box with a hatched header keeps
   *  its own fills, so only its border moves. */
  box(el: Element, a: number, b: number) {
    const cs = getComputedStyle(el)
    const plain = !el.querySelector(':scope > .turn-main')
    const rest = { borderColor: this.colors.faint, backgroundColor: cs.backgroundColor }
    const c = this.cue(el, rest)
    this.key(c, a, { borderColor: this.colors.body, backgroundColor: plain ? this.colors.fill : cs.backgroundColor })
    this.key(c, b, { borderColor: cs.borderTopColor, backgroundColor: cs.backgroundColor })
  }

  /** a ruled cell: tinted while its tool runs */
  cell(el: Element, a: number, b: number) {
    const c = this.cue(el, { backgroundColor: this.colors.page })
    this.key(c, a, { backgroundColor: this.colors.fill })
    this.key(c, b, { backgroundColor: this.colors.page })
  }

  /** a tag: inverted for a beat, once per model call */
  tag(el: Element, at: number, calls = 1) {
    const rest = { backgroundColor: this.colors.fill, color: this.colors.body }
    const c = this.cue(el, rest)
    for (let i = 0; i < calls; i++) {
      this.key(c, at + i * 0.4, { backgroundColor: this.colors.body, color: this.colors.page })
      this.key(c, at + i * 0.4 + 0.2, rest)
    }
  }

  /** a tag that inverts when its row is done and stays so */
  flag(el: Element, at: number) {
    const c = this.cue(el, { backgroundColor: this.colors.fill, color: this.colors.body })
    this.key(c, at, { backgroundColor: this.colors.body, color: this.colors.page })
  }

  /** a label: faint until its moment, then in its own grey */
  text(el: Element, at: number) {
    const color = getComputedStyle(el).color
    const c = this.cue(el, { color: this.colors.faint })
    this.key(c, at, { color }, 0.3)
  }

  /** the arrowheads in an element: darkened as the ink reaches them */
  heads(el: Element, at: number) {
    el.querySelectorAll('.sv-head path').forEach(path => {
      const c = this.cue(path, { stroke: this.colors.muted })
      this.key(c, at, { stroke: this.colors.body })
    })
  }

  /** a stroke drawn from its start to its end over [a, b] */
  stroke(el: SVGGeometryElement, a: number, b: number, easing = EASE) {
    const length = el.getTotalLength()
    const dash = el.style.strokeDasharray
    el.style.strokeDasharray = String(length)
    this.undo.push(() => { el.style.strokeDasharray = dash })
    const c = this.cue(el, { strokeDashoffset: `${length}px`, opacity: 1 }, { strokeDashoffset: '0px', opacity: 0 })
    this.key(c, a, { strokeDashoffset: `${length}px`, opacity: 1 })
    this.key(c, b, { strokeDashoffset: '0px', opacity: 1 }, b - a, easing)
  }

  /** ink along a path, in the overlay */
  ink(d: string, a: number, b: number) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    path.setAttribute('d', d)
    path.setAttribute('class', 'live-ink')
    this.svg.appendChild(path)
    this.stroke(path, a, b, 'linear')
  }

  /** ink along a straight hairline, drawn in the line's own direction */
  line(el: Element, a: number, b: number) {
    const r = this.rect(el)
    const d = r.w <= 1.5
      ? `M${r.x + 0.5} ${r.y} V${r.y + r.h}`
      : `M${r.x} ${r.y + 0.5} H${r.x + r.w}`
    this.ink(d, a, b)
    this.heads(el, b)
  }

  /** a copy of one chip flying to another, over [a, b] */
  ghost(src: Element, dst: Element, a: number, b: number) {
    const s = this.rect(src)
    const d = this.rect(dst)
    const g = src.cloneNode(true) as HTMLElement
    g.className = 'mp-file live-ghost'
    g.removeAttribute('data-picked')
    g.style.left = `${s.x}px`
    g.style.top = `${s.y}px`
    g.style.width = `${s.w}px`
    g.style.height = `${s.h}px`
    this.layer.appendChild(g)
    const from = 'translate(0px, 0px)'
    const to = `translate(${d.x - s.x}px, ${d.y - s.y}px)`
    const c = this.cue(g, { opacity: 0, transform: from }, { opacity: 0, transform: to })
    this.key(c, a, { opacity: 1, transform: from })
    this.key(c, b, { opacity: 1, transform: to }, b - a, EASE)
    this.key(c, b + 0.01, { opacity: 0, transform: to })
  }

  /** the elbow from a server down into the phone (see .sv-elbow) */
  elbow(el: Element, side: 'left' | 'right') {
    const r = this.rect(el)
    const yb = r.y + 32 + (r.h - 32) / 2 - 0.5
    const R = 7.5
    if (side === 'left') {
      const x = r.x + 16.5
      return `M${x} ${r.y} V${yb - R} A${R} ${R} 0 0 0 ${x + R} ${yb} H${r.x + r.w}`
    }
    const x = r.x + r.w - 16.5
    return `M${x} ${r.y} V${yb - R} A${R} ${R} 0 0 1 ${x - R} ${yb} H${r.x}`
  }

  /** the drop from a lane's last step and its turn right (see .fl-drop) */
  drop(drop: Element, turn: Element) {
    const d = this.rect(drop)
    const t = this.rect(turn)
    const x = d.x + d.w / 2 + 0.5
    const yb = t.y + t.h / 2
    const R = 5.5
    return `M${x} ${d.y} V${yb - R} A${R} ${R} 0 0 0 ${x + R} ${yb} H${t.x + t.w}`
  }

  /** every cue as one animation on one clock, looping */
  build(): Animation[] {
    const cycle = this.end + HOLD + FADE
    const anims: Animation[] = []
    for (const cue of this.cues.values()) {
      const frames: Keyframe[] = [{ offset: 0, ...cue.rest }]
      let prev = cue.rest
      for (const key of [...cue.keys].sort((p, q) => p.t - q.t)) {
        if (key.ramp > 0) frames.push({ offset: (key.t - key.ramp) / cycle, ...prev, easing: key.easing ?? 'linear' })
        else frames.push({ offset: key.t / cycle, ...prev })
        frames.push({ offset: key.t / cycle, ...key.props })
        prev = key.props
      }
      frames.push({ offset: (cycle - FADE) / cycle, ...prev })
      frames.push({ offset: (cycle - 0.001) / cycle, ...(cue.fadeTo ?? cue.rest) })
      frames.push({ offset: 1, ...cue.rest })
      anims.push(cue.el.animate(frames, { duration: cycle * 1000, iterations: Infinity, fill: 'both' }))
    }
    const start = document.timeline.currentTime
    if (typeof start === 'number') anims.forEach(anim => { anim.startTime = start })
    return anims
  }

  stop() {
    this.undo.forEach(fn => fn())
  }
}

const calls = (tag: Element) => Number(/×(\d+)/.exec(tag.textContent ?? '')?.[1] ?? 1)

// ---- one turn (Turn): down the column, then round the tools or chips in
// the order data-run gives, a tag inverting for each model call
function turn(root: HTMLElement, s: Script) {
  const run = (root.dataset.run ?? '').split(',').filter(Boolean).map(Number)
  let t = 0.2
  for (const el of Array.from(root.children)) {
    if (el.classList.contains('turn-link')) { s.line(el, t, t + 0.35); t += 0.35; continue }
    if (!el.classList.contains('turn-box')) continue
    const start = t
    const tools = Array.from(el.querySelectorAll('.turn-tool'))
    const chips = Array.from(el.querySelectorAll('.mp-section .mp-file'))
    const main = el.querySelector('.turn-main') ?? el
    main.querySelectorAll(':scope > .turn-head .turn-tag').forEach(tag => s.tag(tag, t + 0.2, calls(tag)))
    const items = tools.length ? tools : chips
    if (items.length) {
      t += 0.8
      const order = run.length ? run : items.map((_, i) => i)
      chips.forEach(chip => s.dim(chip))
      for (const i of order) {
        const item = items[i]
        if (!item) continue
        if (tools.length) {
          s.cell(item, t, t + 0.55)
          item.querySelectorAll('.turn-tag').forEach(tag => s.tag(tag, t + 0.1, calls(tag)))
          t += 0.6
        } else {
          s.chip(item, t, t + 0.45)
          t += 0.5
        }
      }
      t += 0.2
    } else t += 1.0
    s.box(el, start, t)
  }
}

// ---- the module path (ModulePath): the resolver picks, each picked file
// flies into the prompt, then each flies on into App.tsx as a retyped copy
function modules(root: HTMLElement, s: Script) {
  const boxes = Array.from(root.querySelectorAll(':scope > .turn-box'))
  const links = Array.from(root.querySelectorAll(':scope > .turn-link'))
  const [resolver, prompt, app, validator] = boxes
  let t = 0.2
  s.box(resolver, t, 2.6)
  resolver.querySelectorAll('.turn-tag').forEach(tag => s.tag(tag, 0.4))
  resolver.querySelectorAll('[data-mod][data-picked]').forEach((chip, i) => s.chip(chip, 1.2 + i * 0.6, 1.6 + i * 0.6))
  t = 2.6
  s.line(links[0], t, t + 0.35)
  t += 0.35

  const promptStart = t
  prompt.querySelectorAll('.turn-main .turn-tag').forEach(tag => s.tag(tag, t + 0.15))
  const rules = prompt.querySelector('.mp-rules')
  if (rules) s.chip(rules, t + 0.3, t + 0.7)
  t += 0.8
  prompt.querySelectorAll<HTMLElement>('[data-mod-in]').forEach(chip => {
    const src = resolver.querySelector(`[data-mod="${chip.dataset.modIn}"]`)
    if (src) s.ghost(src, chip, t, t + 0.6)
    s.chip(chip, t + 0.6, t + 1.0)
    t += 0.8
  })
  t += 0.4
  s.box(prompt, promptStart, t)
  s.line(links[1], t, t + 0.35)
  t += 0.35

  const appStart = t
  t += 0.3
  app.querySelectorAll<HTMLElement>('[data-mod-out]').forEach(chip => {
    const src = prompt.querySelector(`[data-mod-in="${chip.dataset.modOut}"]`)
    if (src) s.ghost(src, chip, t, t + 0.6)
    s.chip(chip, t + 0.6, t + 1.0)
    t += 0.8
  })
  const rest = app.querySelector('.mp-rules')
  if (rest) s.chip(rest, t + 0.2, t + 0.6)
  t += 0.8
  s.box(app, appStart, t)
  s.line(links[2], t, t + 0.35)
  t += 0.35
  s.box(validator, t, t + 1.2)
}

// ---- the servers (Servers): the agent worker's steps, its elbow telling the
// phone the build is complete and the frame appearing; the link on to the
// build worker, its compile, and its elbow telling the phone the code is
// broken, the cross drawn through the frame
function servers(root: HTMLElement, s: Script) {
  const [agent, build] = Array.from(root.querySelectorAll('.sv-server'))
  const link = root.querySelector('.sv-link')
  const left = root.querySelector('.sv-elbow-left')
  const right = root.querySelector('.sv-elbow-right')
  const frame = root.querySelector<SVGGeometryElement>('.sv-widget rect')
  const cross = root.querySelector<SVGGeometryElement>('.sv-widget path')
  if (!agent || !build || !link || !left || !right || !frame || !cross) return
  let t = 0.2
  const agentStart = t
  t += 0.3
  for (const el of Array.from(agent.querySelectorAll('.sv-steps > *'))) {
    if (el.classList.contains('sv-step')) { s.chip(el, t, t + 0.7); t += 0.7 }
    else { s.line(el, t, t + 0.2); t += 0.2 }
  }
  t += 0.2
  s.box(agent, agentStart, t)
  // the agent's word reaches the phone while the build worker is still at work
  s.ink(s.elbow(left, 'left'), t, t + 1.2)
  s.heads(left, t + 1.2)
  s.text(left.querySelector('span')!, t + 1.2)
  s.stroke(frame, t + 1.3, t + 1.7)
  s.line(link, t, t + 0.5)
  t += 0.5
  const buildStart = t
  const compile = build.querySelector('.sv-step')
  if (compile) s.chip(compile, t + 0.2, t + 2.0)
  t += 2.2
  s.box(build, buildStart, t)
  s.ink(s.elbow(right, 'right'), t, t + 1.2)
  s.heads(right, t + 1.2)
  s.text(right.querySelector('span')!, t + 1.2)
  s.stroke(cross, t + 1.3, t + 1.8)
}

// ---- pipelines (Flow): every row runs at once, so two rows race; a step
// takes its beat, the run stops at a cut link, and the away step is reached
// down the drop and along the lower lane
function flow(root: HTMLElement, s: Script) {
  for (const row of Array.from(root.querySelectorAll('.fl-row'))) {
    let t = 0.2
    const names = Array.from(row.querySelectorAll('.fl-lane-name'))
    if (names[0]) s.text(names[0], t + 0.2)
    for (const item of Array.from(row.querySelectorAll('.fl-item'))) {
      const link = item.querySelector('.fl-link')
      const chip = item.querySelector<HTMLElement>('.fl-step')
      if (!chip) continue
      if (link) {
        if (link.classList.contains('fl-cut')) break
        if (link.classList.contains('fl-link-in')) {
          const drop = row.querySelector<HTMLElement>('.fl-drop')
          const turn = row.querySelector<HTMLElement>('.fl-turn')
          if (names[1]) s.text(names[1], t)
          if (drop && turn && drop.offsetWidth > 0) { s.ink(s.drop(drop, turn), t, t + 0.5); t += 0.5 }
        }
        s.line(link, t, t + 0.3)
        t += 0.3
      }
      const beat = Number(chip.dataset.beat ?? 1) * 0.8
      s.chip(chip, t, t + beat)
      t += beat + 0.05
    }
    const tag = row.querySelector(':scope > .turn-head .turn-tag')
    if (tag) s.flag(tag, t)
    s.box(row, 0.2, t)
  }
}

const scripts: Record<Kind, (root: HTMLElement, s: Script) => void> = { turn, modules, servers, flow }

export interface Player { stop(): void }

/** Plays the diagram under `root` of the given kind into `layer`, which
 *  must sit over the root's padding box, until stopped. */
export function play(root: HTMLElement, layer: HTMLElement, kind: Kind): Player {
  const script = new Script(root, layer)
  scripts[kind](root, script)
  const anims = script.build()
  return {
    stop() {
      anims.forEach(anim => anim.cancel())
      script.stop()
      layer.replaceChildren()
    },
  }
}
