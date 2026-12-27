import { MOODS } from './moods.js'
import { drawSky, drawScenery, drawOrb, drawCloud, sparkle, makeLayer, roundRect } from './scenery.js'
import { drawBuiltSnowman, drawHead, ball as drawBall, PALS } from './snowman.js'

const TAU = Math.PI * 2
const COL = 4 // width of one snow-depth column, px
const MAX_FLAKES = 2600
const FLAKES_AT_FULL = 1500
const MAX_BALLS = 60
const MAX_SPLATS = 60
const STEP = 1 / 120 // fixed physics step for snowballs
const SIZES = [16, 32, 64, 96] // flake sprite mip sizes

const SAYINGS = ['Hi there! ♥', 'Brrr~ ❄', 'Snow day!', 'So fluffy!', 'Hug me? ☃', 'Catch a flake!', 'Wheee!', 'Cocoa time?']
const FLYING = ['Wheee!', 'Aaaah!', 'I can fly!', 'Weeee~']
const OUCH = ['Oof!', 'Hey!', 'Rude! ♥', 'My body!!', 'Ow ow ow', 'Not again!']
const NEW_FRIEND = ['Hello!', 'New friend!', 'Yay! ♥', 'Ta-da! ☃', 'Brrr~ nice!']

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const lerp = (a, b, t) => a + (b - a) * t
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// Spreads one landing flake over a few neighbouring columns.
const KERNEL = (() => {
  const w = []
  for (let k = -3; k <= 3; k++) w.push(Math.exp(-(k * k) / 3))
  const sum = w.reduce((a, b) => a + b, 0)
  return w.map((v) => v / sum)
})()

// Flake sprites at several sizes so they never get squashed down from a huge image.
function makeSprites(mood) {
  const dots = []
  const crystals = []
  for (const S of SIZES) {
    const d = document.createElement('canvas')
    d.width = d.height = S
    let c = d.getContext('2d')
    c.scale(S / 64, S / 64)
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 30)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.95)')
    g.addColorStop(0.7, 'rgba(255,255,255,0.45)')
    g.addColorStop(1, mood.flakeEdge)
    c.shadowColor = mood.flakeShadow
    c.shadowBlur = 5
    c.fillStyle = g
    c.beginPath()
    c.arc(32, 32, 22, 0, TAU)
    c.fill()
    dots.push(d)

    const k = document.createElement('canvas')
    k.width = k.height = S
    c = k.getContext('2d')
    c.scale(S / 96, S / 96)
    c.translate(48, 48)
    c.strokeStyle = '#fff'
    c.lineCap = 'round'
    c.shadowColor = mood.flakeShadow
    c.shadowBlur = 6
    for (let i = 0; i < 6; i++) {
      c.save()
      c.rotate((i * TAU) / 6)
      c.lineWidth = 4.5
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, -34)
      c.stroke()
      c.lineWidth = 3.2
      for (const [dd, l] of [[-14, 11], [-25, 8]]) {
        c.beginPath()
        c.moveTo(0, dd)
        c.lineTo(-l * 0.8, dd - l * 0.7)
        c.moveTo(0, dd)
        c.lineTo(l * 0.8, dd - l * 0.7)
        c.stroke()
      }
      c.restore()
    }
    c.fillStyle = '#fff'
    c.beginPath()
    c.arc(0, 0, 5, 0, TAU)
    c.fill()
    crystals.push(k)
  }
  return { dots, crystals }
}

const spriteIndex = (px) => (px <= 16 ? 0 : px <= 32 ? 1 : px <= 64 ? 2 : 3)
const linked = (b) => !!(b.below || b.above)
const baseOf = (b) => {
  while (b.below) b = b.below
  return b
}
const chainOf = (b) => {
  const out = []
  for (let p = baseOf(b); p; p = p.above) out.push(p)
  return out
}

export class SnowEngine {
  constructor(canvas, onStats) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false })
    this.onStats = onStats
    this.opts = { intensity: 0.5, wind: 0.15, mood: 'night', paused: false }
    this.moodName = null
    this.flakes = []
    this.t = 0
    this.dt = 0.016
    this.wind = 0
    this.shakeT = 0
    this.spawnAcc = 0
    this.statAcc = 0
    this.heights = new Float32Array(2)
    this.baseline = new Float32Array(2)
    this.scratch = new Float32Array(2)
    this.pointer = { x: -999, y: -999, active: false }
    this.prevPtr = null
    this.hist = []
    this.holding = null
    this.holdOff = { x: 0, y: 0 }
    this.holdStart = { t: 0, x: 0, y: 0 }
    this.hoverBase = null
    this.balls = []
    this.splats = []
    this.physAcc = 0
    this.smoke = []
    this.smokeAcc = 0
    this.blink = 0
    this.nextBlink = 2
    this.quality = 1
    this.emaDt = 0.0167
    this.qualityAcc = 0
    this.stars = Array.from({ length: 140 }, () => ({
      x: Math.random(), y: Math.pow(Math.random(), 1.4) * 0.62, r: rand(0.6, 1.8), p: rand(0, TAU), f: rand(0.8, 2.6), big: Math.random() < 0.14,
    }))
    this.clouds = Array.from({ length: 5 }, (_, i) => ({ x: (i / 5) * 1.2 - 0.1, y: rand(0.08, 0.38), s: rand(0.8, 1.5), v: rand(0.004, 0.012) }))
    this.glints = Array.from({ length: 36 }, () => ({ x: Math.random(), d: Math.random(), p: rand(0, TAU), f: rand(1, 3), r: rand(0.5, 1.3) }))
    this.last = performance.now()
    this.frame = this.frame.bind(this)
    this.onMove = this.onMove.bind(this)
    this.onLeave = this.onLeave.bind(this)
    this.onDown = this.onDown.bind(this)
    this.onUp = this.onUp.bind(this)
    this.onCtx = (e) => e.preventDefault()
  }

  /* ------------------------------ lifecycle ------------------------------ */
  start() {
    const c = this.canvas
    c.addEventListener('pointermove', this.onMove)
    c.addEventListener('pointerleave', this.onLeave)
    c.addEventListener('pointerdown', this.onDown)
    c.addEventListener('contextmenu', this.onCtx)
    window.addEventListener('pointerup', this.onUp)
    window.addEventListener('pointercancel', this.onUp)
    this.resize()
    this.prefill()
    if (this.W) this.spawnSnowman(this.W * (this.W < 700 ? 0.68 : 0.6), PALS[0])
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  stop() {
    cancelAnimationFrame(this.raf)
    const c = this.canvas
    c.removeEventListener('pointermove', this.onMove)
    c.removeEventListener('pointerleave', this.onLeave)
    c.removeEventListener('pointerdown', this.onDown)
    c.removeEventListener('contextmenu', this.onCtx)
    window.removeEventListener('pointerup', this.onUp)
    window.removeEventListener('pointercancel', this.onUp)
  }

  setOptions(o) {
    Object.assign(this.opts, o)
    if (o.mood && o.mood !== this.moodName) this.applyMood()
  }

  resize() {
    const W = this.canvas.clientWidth
    const H = this.canvas.clientHeight
    if (!W || !H) return
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    while (dpr > 1 && W * H * dpr * dpr > 4.2e6) dpr -= 0.25
    this.dpr = dpr
    this.W = W
    this.H = H
    this.canvas.width = Math.round(W * dpr)
    this.canvas.height = Math.round(H * dpr)
    this.u = Math.min(H / 130, W / 85)
    this.s = clamp(H / 800, 0.7, 1.5)
    this.maxDepth = H * 0.075

    // resample accumulated snow into the new column grid
    const n = Math.ceil(W / COL) + 1
    const old = this.heights
    const oldMax = this.maxDepthPrev || this.maxDepth
    const next = new Float32Array(n)
    for (let i = 0; i < n; i++) next[i] = old[Math.min(old.length - 1, Math.floor((i / n) * old.length))] * (this.maxDepth / oldMax)
    this.maxDepthPrev = this.maxDepth
    this.heights = next
    this.scratch = new Float32Array(n)
    this.baseline = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const x = i * COL
      this.baseline[i] = H * 0.855 + 7 * this.s * Math.sin(x / (150 * this.s) + 1) + 4 * this.s * Math.sin(x / (52 * this.s))
    }
    this.horizonY = H * 0.72
    for (const b of this.balls) {
      b.x = clamp(b.x, b.r, W - b.r)
      b.y = Math.min(b.y, H)
    }
    this.initField()
    this.applyMood()
  }

  applyMood() {
    if (!this.W) return
    this.moodName = this.opts.mood
    const mood = (this.mood = MOODS[this.moodName])
    this.sprites = makeSprites(mood)
    const sky = makeLayer(this.W, this.H, this.dpr)
    drawSky(sky.ctx, this.W, this.H, mood)
    this.skyLayer = sky.canvas
    const sc = makeLayer(this.W, this.H, this.dpr)
    this.house = drawScenery(sc.ctx, this.W, this.H, mood, this.u)
    this.sceneLayer = sc.canvas
  }

  prefill() {
    const n = Math.round(this.opts.intensity * FLAKES_AT_FULL * 0.8)
    for (let i = 0; i < n; i++) this.spawn(rand(0, this.H * 0.85))
  }

  /* ------------------------------ air (stirrable wind field) ------------------------------ */
  // A coarse velocity grid. The pointer and flying snowballs push air into it,
  // it blurs and fades over time, and every flake drifts with the air it is in.
  initField() {
    this.cell = Math.max(24, 34 * this.s)
    this.gw = Math.ceil(this.W / this.cell) + 2
    this.gh = Math.ceil(this.H / this.cell) + 2
    const n = this.gw * this.gh
    this.fx = new Float32Array(n)
    this.fy = new Float32Array(n)
    this.tx = new Float32Array(n)
    this.ty = new Float32Array(n)
  }

  inject(x, y, vx, vy, R, w) {
    const c = this.cell
    const gw = this.gw
    const gh = this.gh
    const x0 = Math.max(0, Math.floor((x - R) / c))
    const x1 = Math.min(gw - 1, Math.ceil((x + R) / c))
    const y0 = Math.max(0, Math.floor((y - R) / c))
    const y1 = Math.min(gh - 1, Math.ceil((y + R) / c))
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = i * c - x
        const dy = j * c - y
        const d = Math.sqrt(dx * dx + dy * dy)
        if (d >= R) continue
        const k = (1 - d / R) ** 2 * w
        const id = j * gw + i
        this.fx[id] += (vx - this.fx[id]) * k
        this.fy[id] += (vy - this.fy[id]) * k
      }
    }
  }

  stepField(dt) {
    const { gw, gh, fx, fy, tx, ty } = this
    const decay = Math.exp(-dt * 1.3)
    const k = Math.min(0.6, dt * 7)
    for (let j = 0; j < gh; j++) {
      for (let i = 0; i < gw; i++) {
        const id = j * gw + i
        const l = i > 0 ? id - 1 : id
        const r = i < gw - 1 ? id + 1 : id
        const u = j > 0 ? id - gw : id
        const d = j < gh - 1 ? id + gw : id
        tx[id] = (fx[id] * (1 - k) + (fx[l] + fx[r] + fx[u] + fx[d]) * 0.25 * k) * decay
        ty[id] = (fy[id] * (1 - k) + (fy[l] + fy[r] + fy[u] + fy[d]) * 0.25 * k) * decay
      }
    }
    this.fx = tx
    this.fy = ty
    this.tx = fx
    this.ty = fy
  }

  // bilinear sample into this.air
  sampleField(x, y, out) {
    const c = this.cell
    const gx = clamp(x / c, 0, this.gw - 1.001)
    const gy = clamp(y / c, 0, this.gh - 1.001)
    const i = gx | 0
    const j = gy | 0
    const fxp = gx - i
    const fyp = gy - j
    const id = j * this.gw + i
    const a = this.fx
    const b = this.fy
    const g = this.gw
    out.x = (a[id] * (1 - fxp) + a[id + 1] * fxp) * (1 - fyp) + (a[id + g] * (1 - fxp) + a[id + g + 1] * fxp) * fyp
    out.y = (b[id] * (1 - fxp) + b[id + 1] * fxp) * (1 - fyp) + (b[id + g] * (1 - fxp) + b[id + g + 1] * fxp) * fyp
  }

  /* ------------------------------ interaction ------------------------------ */
  localPos(e) {
    const r = this.canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  ballAt(x, y) {
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i]
      if (!b.dead && Math.hypot(x - b.x, y - b.y) < b.r * 1.08) return b
    }
    return null
  }

  setCursor() {
    const p = this.pointer
    let c = 'default'
    if (this.holding) c = 'grabbing'
    else if (p.active && this.ballAt(p.x, p.y)) c = 'grab'
    if (c !== this.cursor) {
      this.cursor = c
      this.canvas.style.cursor = c
    }
  }

  pushHist(p) {
    const now = performance.now()
    this.hist.push({ t: now, x: p.x, y: p.y })
    while (this.hist.length > 2 && now - this.hist[0].t > 140) this.hist.shift()
  }

  pointerVelocity() {
    const h = this.hist
    const now = performance.now()
    if (h.length < 2 || now - h[h.length - 1].t > 90) return { x: 0, y: 0 }
    const a = h[0]
    const b = h[h.length - 1]
    const dt = Math.max(0.016, (b.t - a.t) / 1000)
    let vx = (b.x - a.x) / dt
    let vy = (b.y - a.y) / dt
    const max = 2800 * this.s
    const sp = Math.hypot(vx, vy)
    if (sp > max) {
      vx *= max / sp
      vy *= max / sp
    }
    return { x: vx, y: vy }
  }

  onMove(e) {
    const p = this.localPos(e)
    Object.assign(this.pointer, p, { active: true })
    this.pushHist(p)
    if (!this.holding) {
      const b = this.ballAt(p.x, p.y)
      const base = b && linked(b) ? baseOf(b) : null
      if (base !== this.hoverBase) {
        this.hoverBase = base
        if (base) this.fxOf(base).waveT = Math.max(this.fxOf(base).waveT, 1.2)
      }
    }
    this.setCursor()
  }

  onLeave() {
    if (this.holding) return
    this.pointer.active = false
    this.hoverBase = null
    this.setCursor()
  }

  onDown(e) {
    const p = this.localPos(e)
    if (e.button === 2) {
      const b = this.ballAt(p.x, p.y)
      if (b) {
        if (linked(b)) this.smash(b, 0, -1, 0)
        this.popBall(b, false)
      }
      return
    }
    try { this.canvas.setPointerCapture(e.pointerId) } catch { /* not fatal */ }
    Object.assign(this.pointer, p, { active: true })
    this.hist = []
    this.pushHist(p)
    this.holdStart = { t: performance.now(), x: p.x, y: p.y }

    const hit = this.ballAt(p.x, p.y)
    if (hit) {
      if (linked(hit)) {
        // pick up the whole snowman
        const base = baseOf(hit)
        base.air = false
        this.grab(base, { x: base.x - p.x, y: base.y - p.y }, false)
      } else {
        this.grab(hit, { x: hit.x - p.x, y: hit.y - p.y }, false)
      }
      return
    }

    // otherwise scoop up some snow and start packing a ball
    const b = this.newBall(p.x, p.y, 1.8 * this.u)
    this.grab(b, { x: 0, y: 0 }, true)
  }

  grab(b, off, scooped) {
    b.held = true
    b.scooped = scooped
    b.vx = b.vy = 0
    this.holding = b
    this.holdOff = off
    this.setCursor()
  }

  onUp() {
    const b = this.holding
    if (!b) return
    this.holding = null
    b.held = false
    const v = this.pointerVelocity()
    const moved = Math.hypot(this.pointer.x - this.holdStart.x, this.pointer.y - this.holdStart.y)
    const heldFor = performance.now() - this.holdStart.t
    const tap = moved < 8 && heldFor < 280
    if (b.above) {
      if (tap) {
        this.react(b)
      } else {
        b.vx = v.x
        b.vy = v.y
        b.air = true
        const fx = this.fxOf(b)
        if (Math.hypot(v.x, v.y) > 700 * this.s) {
          fx.say = pick(FLYING)
          fx.sayT = 1.4
        }
      }
    } else if (b.scooped && b.r < 2.5 * this.u && tap) {
      // a quick tap just makes a little puff of flakes
      this.burst(b.x, b.y, 6 * this.s, 0, -1, 400)
      this.popBall(b, true)
    } else {
      b.vx = v.x
      b.vy = v.y
      b.spin = v.x / b.r
    }
    b.scooped = false
    this.setCursor()
  }

  react(base) {
    const fx = this.fxOf(base)
    fx.hopV = 260 * this.s
    fx.squash = -0.08
    fx.happy = 2.2
    fx.waveT = 1.8
    fx.say = pick(SAYINGS)
    fx.sayT = 2.2
  }

  fxOf(base) {
    return (base.fx ??= { hop: 0, hopV: 0, squash: 0, wobble: 0, happy: 0, waveT: 0, say: '', sayT: 0, pal: pick(PALS) })
  }

  shake() {
    this.shakeT = 1.8
    for (let i = 0; i < this.heights.length; i++) this.heights[i] *= 0.6
    for (let i = 0; i < 320; i++) {
      const x = rand(0, this.W)
      const f = this.spawn(this.surfaceAtX(x) - rand(0, 14), x, rand(0.55, 1))
      if (!f) break
      f.vy = -rand(200, 520) * this.s
      f.vx = rand(-260, 260) * this.s
    }
    for (const b of this.balls) {
      if (b.held || b.dead) continue
      if (linked(b)) {
        // snowmen get tossed whole
        if (!b.below) {
          b.air = true
          b.vx = rand(-260, 260) * this.s
          b.vy = -rand(350, 650) * this.s
          const fx = this.fxOf(b)
          fx.say = 'Whoa!!'
          fx.sayT = 1.6
        }
      } else {
        b.vx = rand(-300, 300) * this.s
        b.vy = -rand(300, 700) * this.s
        b.spin = rand(-8, 8)
      }
    }
  }

  addSnowman() {
    const base = this.spawnSnowman(rand(0.12, 0.88) * this.W)
    // drop it in from above for a bit of fun
    const lift = this.H * 0.14
    base.y -= lift
    base.air = true
    base.vy = 0
    this.layoutChain(base)
    const fx = this.fxOf(base)
    fx.say = pick(NEW_FRIEND)
    fx.sayT = 1.8
  }

  clear() {
    this.heights.fill(0)
    for (const b of this.balls) if (!b.held) this.popBall(b, false)
    this.splats.length = 0
    this.sweepDead()
    this.spawnSnowman(this.W * (this.W < 700 ? 0.68 : 0.6), PALS[0])
  }

  /* ------------------------------ snowballs & snowmen ------------------------------ */
  newBall(x, y, r) {
    if (this.balls.filter((b) => !b.dead).length >= MAX_BALLS) {
      const old = this.balls.find((b) => !b.dead && !b.held && !linked(b))
      if (old) this.popBall(old, false)
    }
    const b = {
      x, y, r, vx: 0, vy: 0, ang: 0, spin: 0, cap: 0,
      held: false, scooped: false, air: false, below: null, above: null, off: 0,
      dead: false, fx: null, head: null, say: '', sayT: 0,
    }
    this.balls.push(b)
    return b
  }

  spawnSnowman(x, pal) {
    const u = this.u
    const sizes = [8, 5.8, 4.5].map((k) => k * u * rand(0.92, 1.08))
    let prev = null
    for (const r of sizes) {
      const b = this.newBall(x, this.surfaceAtX(x) - r, r)
      if (prev) {
        b.below = prev
        prev.above = b
      }
      prev = b
    }
    const base = baseOf(prev)
    base.fx = null
    this.fxOf(base).pal = pal ?? pick(PALS)
    this.layoutChain(base)
    return base
  }

  detach(b) {
    if (b.below) {
      b.below.above = null
      b.below = null
    }
    if (b.above) {
      b.above.below = null
      b.above = null
    }
  }

  popBall(b, silent) {
    if (b.dead) return
    this.detach(b)
    b.dead = true
    if (this.holding === b) this.holding = null
    if (!silent) this.burst(b.x, b.y, b.r, 0, -1, 300)
  }

  sweepDead() {
    if (this.balls.some((b) => b.dead)) this.balls = this.balls.filter((b) => !b.dead)
  }

  // Break a snowman apart. `hit` is the ball that took the blow.
  smash(hit, dirx, diry, speed) {
    const s = this.s
    const chain = chainOf(hit)
    if (chain.length < 2) return
    const base = chain[0]
    const top = chain[chain.length - 1]
    const pal = top.head ?? base.fx?.pal ?? pick(PALS)
    const bvx = base.vx
    const bvy = base.vy
    if (this.holding === base) {
      this.holding = null
      base.held = false
      this.setCursor()
    }
    for (const p of chain) {
      p.below = p.above = null
      p.air = false
      const k = p === hit ? 0.55 : 0.3
      p.vx = bvx * 0.6 + dirx * speed * k + rand(-140, 140) * s
      p.vy = bvy * 0.6 + diry * speed * k * 0.6 - rand(160, 420) * s
      p.spin = rand(-9, 9)
      p.cap = 0
    }
    base.fx = null
    top.head = pal
    top.say = pick(OUCH)
    top.sayT = 1.8
    if (speed > 760 * s && hit.r > 2.2 * this.u) this.chunk(hit, dirx, diry, speed)
    this.inject(hit.x, hit.y, dirx * speed * 0.4, diry * speed * 0.4 - 80 * s, hit.r * 4, 0.5)
  }

  // Shatter one ball into a few smaller ones + a cloud of flakes.
  chunk(b, dirx, diry, speed) {
    const s = this.s
    const pieces = b.r > 5.5 * this.u ? 3 : 2
    const pr = b.r * (pieces === 3 ? 0.5 : 0.58)
    this.popBall(b, false)
    if (pr < 1.4 * this.u) return
    for (let i = 0; i < pieces; i++) {
      const a = rand(0, TAU)
      const c = this.newBall(b.x + Math.cos(a) * b.r * 0.4, b.y + Math.sin(a) * b.r * 0.4, pr * rand(0.85, 1.1))
      c.vx = dirx * speed * 0.35 + Math.cos(a) * rand(120, 320) * s
      c.vy = diry * speed * 0.25 + Math.sin(a) * rand(120, 320) * s - 200 * s
      c.spin = rand(-12, 12)
    }
  }

  grounded(b) {
    return b.y >= this.surfaceAtX(b.x) - b.r * 0.82 - 2.5
  }

  tryWeld(B, A) {
    if (B.held || linked(B) || A.held || A.above || B.dead || A.dead) return false
    const s = this.s
    if (Math.hypot(B.vx, B.vy) > 90 * s) return false
    let aSolid
    if (A.below) {
      const base = baseOf(A)
      aSolid = !base.air && !base.held
    } else aSolid = this.grounded(A) && Math.hypot(A.vx, A.vy) < 45 * s
    if (!aSolid) return false
    if (B.r > A.r * 1.15) return false
    let depth = 1
    for (let p = A; p.below; p = p.below) depth++
    if (depth >= 5) return false
    const dx = B.x - A.x
    const dy = A.y - B.y
    const dist = Math.hypot(dx, dy)
    if (dist > (A.r + B.r) * 1.08 || dy < dist * 0.6 || Math.abs(dx) > A.r * 0.6) return false

    B.below = A
    A.above = B
    B.off = clamp(dx, -0.12 * A.r, 0.12 * A.r)
    B.vx = B.vy = A.vx = A.vy = 0
    B.ang = A.ang = 0
    A.cap = 0
    const base = baseOf(A)
    const fx = this.fxOf(base)
    if (A.head) {
      fx.pal = A.head // the old head's hat & scarf move up to the new top
      A.head = null
    }
    fx.squash = 0.07
    fx.happy = 1.4
    if (depth >= 2) {
      fx.say = pick(NEW_FRIEND)
      fx.sayT = 1.8
      fx.hopV = 160 * s
    }
    return true
  }

  burst(x, y, r, nx, ny, speed) {
    const n = Math.min(34, 7 + Math.round(r / this.s))
    for (let i = 0; i < n; i++) {
      const f = this.spawn(y + rand(-3, 3), x + rand(-3, 3), rand(0.7, 1))
      if (!f) break
      const a = Math.atan2(ny, nx) + rand(-1.3, 1.3)
      const v = rand(50, 240) * this.s * (0.45 + Math.min(1, speed / 1500))
      f.vx = Math.cos(a) * v
      f.vy = Math.sin(a) * v - 30 * this.s
    }
  }

  addSplat(side, pos, r) {
    const R = clamp(r * 1.5, 14 * this.s, 70 * this.s)
    const drops = Array.from({ length: 6 + Math.floor(Math.random() * 4) }, () => ({
      off: rand(-1.7, 1.7) * R, d: rand(0.2, 1.5) * R, r: rand(0.1, 0.28) * R,
    }))
    const drips = Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({
      off: rand(-0.85, 0.85) * R, max: rand(0.7, 2.2) * R, w: rand(0.2, 0.34) * R, speed: rand(0.4, 0.9),
    }))
    this.splats.push({ side, pos, R, t: 0, life: 26, drops, drips })
    if (this.splats.length > MAX_SPLATS) this.splats.shift()
  }

  edgeSplat(b, side, impact) {
    const nx = side === 'left' ? 1 : side === 'right' ? -1 : 0
    const ny = side === 'top' ? 1 : 0
    this.addSplat(side, side === 'top' ? b.x : b.y, b.r)
    this.burst(side === 'top' ? b.x : side === 'left' ? 0 : this.W, side === 'top' ? 0 : b.y, b.r, nx, ny, impact)
  }

  // Positions every snowman's balls from its base.
  layoutChain(base) {
    for (let p = base; p.above; p = p.above) {
      const c = p.above
      c.x = p.x + c.off
      const dx = c.x - p.x
      const D = (p.r + c.r) * 0.88
      c.y = p.y - Math.sqrt(Math.max(1, D * D - dx * dx))
      c.vx = base.vx
      c.vy = base.vy
    }
  }

  stepChains(h) {
    const s = this.s
    const W = this.W
    for (const b of this.balls) {
      if (b.dead || b.below || !b.above) continue
      if (b.air) {
        b.vy += 1800 * s * h
        b.vx *= Math.exp(-h * 0.15)
        b.x += b.vx * h
        b.y += b.vy * h
      } else if (!b.held) {
        b.vx = b.vy = 0
        b.y = this.surfaceAtX(b.x) - b.r * 0.82
      }
      this.layoutChain(b)
      if (!b.air) continue

      // walls / ceiling for every ball of the flying snowman
      let smashed = false
      for (let p = b; p && !smashed; p = p.above) {
        let side = null
        let impact = 0
        if (p.x - p.r < 0) { side = 'left'; impact = -b.vx; b.x += p.r - p.x }
        else if (p.x + p.r > W) { side = 'right'; impact = b.vx; b.x -= p.x + p.r - W }
        else if (p.y - p.r < 0) { side = 'top'; impact = -b.vy; b.y += p.r - p.y }
        if (!side) continue
        if (impact > 560 * s) {
          this.edgeSplat(p, side, impact)
          this.smash(p, side === 'left' ? 1 : side === 'right' ? -1 : 0, side === 'top' ? 1 : 0, impact)
          smashed = true
        } else if (side === 'top') b.vy = Math.abs(b.vy) * 0.3
        else b.vx = -b.vx * 0.35
      }
      if (smashed) continue

      // landing
      const floor = this.surfaceAtX(b.x) - b.r * 0.82
      if (b.y >= floor) {
        b.y = floor
        if (b.vy > 980 * s || Math.abs(b.vx) > 1000 * s) {
          this.smash(b, Math.sign(b.vx) * 0.5, -0.6, Math.hypot(b.vx, b.vy) * 0.8)
        } else {
          b.air = false
          b.vx = b.vy = 0
          const fx = this.fxOf(b)
          fx.squash = 0.14
          fx.happy = 1
          this.layoutChain(b)
        }
      }
    }
  }

  stepBalls(h) {
    const { s, W } = this
    this.stepChains(h)

    for (const b of this.balls) {
      if (b.held || linked(b) || b.dead) continue
      b.vy += 1800 * s * h
      b.x += b.vx * h
      b.y += b.vy * h
      b.ang += b.spin * h

      if (b.x - b.r < 0) {
        b.x = b.r
        if (-b.vx > 640 * s) { this.edgeSplat(b, 'left', -b.vx); b.dead = true; continue }
        b.vx = -b.vx * 0.4
      } else if (b.x + b.r > W) {
        b.x = W - b.r
        if (b.vx > 640 * s) { this.edgeSplat(b, 'right', b.vx); b.dead = true; continue }
        b.vx = -b.vx * 0.4
      }
      if (b.y - b.r < 0) {
        b.y = b.r
        if (-b.vy > 640 * s) { this.edgeSplat(b, 'top', -b.vy); b.dead = true; continue }
        b.vy = -b.vy * 0.35
      }

      const floor = this.surfaceAtX(b.x) - b.r * 0.82
      if (b.y > floor) {
        if (b.vy > 1250 * s && !b.head) {
          this.burst(b.x, floor, b.r, 0, -1, b.vy)
          this.deposit({ x: b.x, r: b.r * 0.8 })
          b.dead = true
          continue
        }
        b.y = floor
        b.vy = b.vy > 90 * s ? -b.vy * 0.2 : 0
        b.vx *= Math.exp(-h * 2.6)
        if (Math.abs(b.vx) < 14 * s) b.vx = 0
        // roll along the ground; heads settle face-up
        b.spin = b.vx / b.r
        if (b.head && b.vx === 0) b.ang += (Math.round(b.ang / TAU) * TAU - b.ang) * Math.min(1, h * 4)
      }
    }

    // ball vs ball
    const balls = this.balls
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i]
      if (a.dead) continue
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j]
        if (b.dead || a.dead) continue
        if (a.held && b.held) continue
        const dx = b.x - a.x
        const dy = b.y - a.y
        const minD = (a.r + b.r) * 0.97
        const d2 = dx * dx + dy * dy
        if (d2 >= minD * minD) continue
        const d = Math.sqrt(d2) || 0.001
        const nx = dx / d
        const ny = dy / d
        const aF = linked(a)
        const bF = linked(b)
        const relV = Math.hypot(b.vx - a.vx, b.vy - a.vy)

        if (aF && bF) {
          // two snowmen colliding: flying / swung ones smash what they hit
          const ba = baseOf(a)
          const bb = baseOf(b)
          if (ba === bb) continue
          const aMoving = ba.air || ba.held
          const bMoving = bb.air || bb.held
          if ((aMoving || bMoving) && relV > 350 * s) {
            if (!ba.held) this.smash(a, -nx, -ny, relV)
            if (!bb.held) this.smash(b, nx, ny, relV)
          }
          continue
        }

        if ((a.held && bF) || (b.held && aF)) {
          // swatting a snowman with a ball in your hand
          if (relV > 600 * s) this.smash(aF ? a : b, aF ? -nx : nx, aF ? -ny : ny, relV)
          continue
        }

        if (aF !== bF && !baseOf(aF ? a : b).held) {
          const mover = aF ? b : a
          const still = aF ? a : b
          const dirx = aF ? -nx : nx
          const diry = aF ? -ny : ny
          const flying = baseOf(still).air
          const sideOn = Math.abs(nx) > 0.45
          if ((relV > 330 * s && sideOn) || (flying && relV > 620 * s) || relV > 950 * s) {
            this.smash(still, dirx, diry, relV)
            // a fast snowball bursts on impact
            if (relV > 520 * s && !mover.head) {
              this.burst(mover.x, mover.y, mover.r, -dirx, -diry, relV * 0.5)
              mover.dead = true
            }
            if (mover.dead) continue
          }
        } else if (!a.held && !b.held && relV > 900 * s) {
          // two snowballs smacking together at speed
          const small = a.r < b.r ? a : b
          const big = small === a ? b : a
          if (!small.head) this.chunk(small, small === a ? -nx : nx, small === a ? -ny : ny, relV * 0.5)
          if (big.r < small.r * 1.8 && !big.head) this.chunk(big, big === a ? -nx : nx, big === a ? -ny : ny, relV * 0.4)
          continue
        }

        const aStatic = a.held || linked(a)
        const bStatic = b.held || linked(b)
        const ima = aStatic ? 0 : 1 / (a.r * a.r)
        const imb = bStatic ? 0 : 1 / (b.r * b.r)
        const tot = ima + imb
        if (tot === 0) continue
        const pen = minD - d
        a.x -= nx * pen * (ima / tot)
        a.y -= ny * pen * (ima / tot)
        b.x += nx * pen * (imb / tot)
        b.y += ny * pen * (imb / tot)
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rel < 0) {
          const e = -rel > 140 * s ? 0.25 : 0
          const jn = (-(1 + e) * rel) / tot
          a.vx -= jn * ima * nx
          a.vy -= jn * ima * ny
          b.vx += jn * imb * nx
          b.vy += jn * imb * ny
        }

        if (!this.tryWeld(a, b)) this.tryWeld(b, a)
      }
    }
  }

  updateHeld(dt) {
    const b = this.holding
    if (!b) return
    const p = this.pointer
    const s = this.s
    const u = this.u
    const v = this.pointerVelocity()
    let tx = p.x + this.holdOff.x
    let ty = p.y + this.holdOff.y

    if (b.above) {
      // carrying a whole snowman: keep it on screen
      const chain = chainOf(b)
      const top = chain[chain.length - 1]
      const maxR = Math.max(...chain.map((c) => c.r))
      const tall = b.y - top.y + top.r
      tx = clamp(tx, maxR, this.W - maxR)
      ty = clamp(ty, tall, this.surfaceAtX(tx) - b.r * 0.82)
      const fx = this.fxOf(b)
      fx.wobble += (clamp(v.x * 0.00025, -0.35, 0.35) - fx.wobble) * Math.min(1, dt * 8)
    } else {
      tx = clamp(tx, b.r, this.W - b.r)
      ty = clamp(ty, b.r, this.surfaceAtX(tx) - b.r * 0.8)
    }
    const k = 1 - Math.exp(-dt * 28)
    b.x += (tx - b.x) * k
    b.y += (ty - b.y) * k
    // the held thing "moves" with the hand, so it can knock things around
    b.vx = v.x
    b.vy = v.y

    if (b.scooped) {
      const onGround = p.y > this.surfaceAtX(b.x) - b.r * 1.2
      const speed = Math.hypot(v.x, v.y)
      const rate = (onGround ? 2.7 : 1.1) * u * (1 + Math.min(speed / (900 * s), 1))
      b.r = Math.min(9.5 * u, b.r + rate * dt)
      if (onGround) {
        const c = Math.round(b.x / COL)
        const span = Math.max(3, Math.round((b.r * 0.9) / COL))
        const h = this.heights
        for (let i = Math.max(0, c - span); i <= Math.min(h.length - 1, c + span); i++) h[i] = Math.max(0, h[i] - 26 * s * dt)
      }
    }
  }

  /* ------------------------------ flakes ------------------------------ */
  surfaceAtX(x) {
    const i = clamp(Math.round(x / COL), 0, this.heights.length - 1)
    return this.baseline[i] - this.heights[i]
  }

  spawn(y = -12, x, z) {
    if (this.flakes.length >= MAX_FLAKES) return null
    const s = this.s
    const zz = z ?? rand(0.2, 1)
    const r = (1.1 + Math.pow(Math.random(), 2) * 3.4) * (0.5 + zz * 0.9) * s
    const crystal = r > 2.6 && Math.random() < 0.7
    // big fluffy aggregates fall a bit faster and are less pushed around by the air
    const term = (34 + 58 * zz + r * 3 / s + rand(-6, 10)) * s
    const f = {
      x: x ?? rand(-0.25 * this.W, 1.25 * this.W),
      y,
      z: zz,
      k: Math.pow(clamp((zz - 0.2) / 0.8, 0, 1), 1.5), // depth factor for landing height
      r,
      d: crystal ? r * 4.6 : r * 3.4,
      term,
      drag: clamp(3.4 - r / (2.2 * s), 1.2, 3.2),
      vx: this.wind * 85 * s * (0.3 + 0.7 * zz),
      vy: term,
      amp: rand(5, 16) * s,
      fr: rand(0.8, 2.2),
      ph: rand(0, TAU),
      crystal,
      rot: rand(0, TAU),
      rv: rand(-1.2, 1.2),
      a: rand(0.6, 1) * (0.55 + 0.45 * zz),
      ly: 0,
    }
    this.flakes.push(f)
    return f
  }

  updateFlakes(dt) {
    const { W, H, s, t } = this
    const fl = this.flakes
    const air = { x: 0, y: 0 }
    const windPx = this.wind * 85 * s

    // two layers of slowly-evolving swirls (curl of a moving sine field)
    const k1 = 0.0042 / s
    const k2 = 0.012 / s
    const A1 = 20 * s
    const A2 = 11 * s
    const p1 = t * 0.11
    const q1 = t * 0.07 + 1.3
    const p2 = t * 0.23 + 2.1
    const q2 = -t * 0.17
    const kd = 1 - Math.exp(-dt)

    const balls = this.balls
    const nb = balls.length
    for (let i = fl.length - 1; i >= 0; i--) {
      const f = fl[i]
      const ax = k1 * f.x + p1
      const by = k1 * f.y + q1
      const ax2 = k2 * f.x + p2
      const by2 = k2 * f.y + q2
      const tu = -A1 * Math.sin(ax) * Math.sin(by) - A2 * Math.sin(ax2) * Math.sin(by2)
      const tv = -A1 * Math.cos(ax) * Math.cos(by) - A2 * Math.cos(ax2) * Math.cos(by2)
      this.sampleField(f.x, f.y, air)

      const par = 0.3 + 0.7 * f.z // far flakes look slower (parallax)
      const targetX = (windPx + tu) * par + air.x * f.z
      const targetY = f.term + tv * 0.7 * par + air.y * f.z
      const k = Math.min(1, f.drag * kd * 1.6)
      f.vx += (targetX - f.vx) * k
      f.vy += (targetY - f.vy) * k

      // falling-leaf flutter: side-to-side with a little lift at the turns
      const fl1 = Math.cos(t * f.fr + f.ph)
      f.x += (f.vx + fl1 * f.amp) * dt
      f.y += (f.vy - Math.abs(fl1) * f.amp * 0.25) * dt
      f.rot += (f.rv + (f.vx - targetX) * 0.004) * dt

      if (f.x < -0.3 * W) f.x += 1.6 * W
      else if (f.x > 1.3 * W) f.x -= 1.6 * W

      // near flakes settle on snowballs and snowmen
      let gone = false
      if (f.z >= 0.75 && nb) {
        for (let j = 0; j < nb; j++) {
          const b = balls[j]
          const dx = f.x - b.x
          if (dx > b.r || dx < -b.r) continue
          const dy = f.y - b.y
          if (dy > b.r || dy < -b.r) continue
          if (dx * dx + dy * dy < b.r * b.r) {
            if (dy < -b.r * 0.35 && !b.head && !b.above && !b.held) b.cap = Math.min(b.r * 0.32, b.cap + f.r * 0.07)
            gone = true
            break
          }
        }
      }

      const ly = gone ? -1e9 : lerp(this.horizonY, this.surfaceAtX(f.x), f.k)
      f.ly = ly
      if (gone || f.y >= ly || f.y > H + 20) {
        if (!gone && f.z >= 0.8 && f.y < H) this.deposit(f)
        fl[i] = fl[fl.length - 1]
        fl.pop()
      }
    }
  }

  /* ------------------------------ simulation ------------------------------ */
  update(dt) {
    const { opts, H, s } = this
    this.dt = dt
    this.t += dt
    const t = this.t
    if (this.shakeT > 0) this.shakeT = Math.max(0, this.shakeT - dt)
    const shake = this.shakeT > 0 ? Math.sin(t * 13) * 2.6 * (this.shakeT / 1.8) : 0
    // global wind with slow gusts
    const gusts = Math.sin(t * 0.37) * 0.18 + Math.sin(t * 0.93 + 2) * 0.08 + Math.max(0, Math.sin(t * 0.13 + 4)) ** 6 * 0.5 * Math.sign(opts.wind || 1)
    this.wind = opts.wind * 1.6 + gusts + shake

    // spawn
    const target = opts.intensity * FLAKES_AT_FULL * this.quality
    const deficit = target - this.flakes.length
    if (deficit > 0) {
      this.spawnAcc += Math.max(target / 9, deficit * 0.8) * dt
      const spread = deficit > target * 0.25
      while (this.spawnAcc >= 1) {
        this.spawnAcc -= 1
        this.spawn(spread ? rand(-0.1 * H, 0.55 * H) : -12)
      }
    } else this.spawnAcc = 0

    // stir the air: pointer wake + wakes of everything flying
    if (dt > 0) {
      const p = this.pointer
      if (p.active && this.prevPtr) {
        const mx = p.x - this.prevPtr.x
        const my = p.y - this.prevPtr.y
        const len = Math.hypot(mx, my)
        if (len > 0.5) {
          const vx = clamp(mx / dt, -2500 * s, 2500 * s) * 0.8
          const vy = clamp(my / dt, -2500 * s, 2500 * s) * 0.8
          const steps = Math.min(12, Math.ceil(len / (this.cell * 0.5)))
          for (let i = 1; i <= steps; i++) {
            const k = i / steps
            this.inject(this.prevPtr.x + mx * k, this.prevPtr.y + my * k, vx, vy, 75 * s, 0.45)
          }
        }
      }
      this.prevPtr = p.active ? { x: p.x, y: p.y } : null
      for (const b of this.balls) {
        if (b.dead) continue
        const sp = Math.abs(b.vx) + Math.abs(b.vy)
        if (sp > 160 * s) this.inject(b.x, b.y, b.vx * 0.55, b.vy * 0.55, b.r * 2.4, 0.3)
      }
      this.stepField(dt)
    }

    this.updateFlakes(dt)

    for (const c of this.clouds) {
      c.x += (c.v + this.wind * 0.003) * dt
      if (c.x > 1.15) c.x = -0.25
      else if (c.x < -0.3) c.x = 1.1
    }

    this.settleSnow(dt)
    this.updateSmoke(dt)

    this.updateHeld(dt)
    this.physAcc = Math.min(this.physAcc + dt, 0.06)
    while (this.physAcc >= STEP) {
      this.physAcc -= STEP
      this.stepBalls(STEP)
    }
    this.sweepDead()
    this.updateStacks(dt)
    for (const sp of this.splats) sp.t += dt
    if (this.splats.length && this.splats[0].t > this.splats[0].life) this.splats.shift()
  }

  deposit(f) {
    const h = this.heights
    const c = Math.round(f.x / COL)
    const base = 3.2 * f.r
    for (let k = -3; k <= 3; k++) {
      const i = c + k
      if (i < 0 || i >= h.length) continue
      const room = 1 - h[i] / this.maxDepth
      if (room > 0) h[i] += base * KERNEL[k + 3] * room
    }
  }

  settleSnow(dt) {
    const h = this.heights
    const o = this.scratch
    const n = h.length
    const c = Math.min(0.45, dt * 9)
    for (let i = 0; i < n; i++) {
      const l = h[i > 0 ? i - 1 : 0]
      const r = h[i < n - 1 ? i + 1 : n - 1]
      o[i] = h[i] + (l + r - 2 * h[i]) * c
    }
    h.set(o)
  }

  updateStacks(dt) {
    this.nextBlink -= dt
    if (this.nextBlink <= 0) {
      this.blink = 1
      this.nextBlink = rand(2.2, 5)
    }
    this.blink = Math.max(0, this.blink - dt * 7)

    for (const b of this.balls) {
      b.sayT = Math.max(0, b.sayT - dt)
      // snow slides off anything moving fast
      if (b.cap > 0 && (Math.abs(b.vx) > 60 * this.s || b.vy < -60 * this.s || b.held)) b.cap *= Math.exp(-dt * 4)
      if (!b.fx) continue
      const fx = b.fx
      if (fx.hop > 0 || fx.hopV > 0) {
        fx.hopV -= 1500 * this.s * dt
        fx.hop += fx.hopV * dt
        if (fx.hop <= 0) {
          if (fx.hopV < -120) fx.squash = 0.1
          fx.hop = 0
          fx.hopV = 0
        }
      }
      fx.squash += (0 - fx.squash) * Math.min(1, dt * 9)
      if (b.held) { /* wobble set by updateHeld */ }
      else if (b.air) fx.wobble += (clamp(b.vx * 0.0003, -0.5, 0.5) - fx.wobble) * Math.min(1, dt * 5)
      else fx.wobble += (Math.sin(this.t * 1.1 + b.x) * 0.005 + fx.squash * 0.1 - fx.wobble) * Math.min(1, dt * 6)
      if (this.hoverBase === b) fx.happy = Math.max(fx.happy, 0.15)
      fx.happy = Math.max(0, fx.happy - dt)
      fx.waveT = Math.max(0, fx.waveT - dt)
      fx.sayT = Math.max(0, fx.sayT - dt)
    }
  }

  updateSmoke(dt) {
    if (!this.house) return
    this.smokeAcc += dt
    if (this.smokeAcc > 0.55) {
      this.smokeAcc = 0
      this.smoke.push({ x: this.house.chimney.x, y: this.house.chimney.y, age: 0, r: this.u * 0.9 })
    }
    const air = { x: 0, y: 0 }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const p = this.smoke[i]
      p.age += dt
      this.sampleField(p.x, p.y, air)
      p.y -= 7 * this.u * dt - air.y * 0.4 * dt
      p.x += ((this.wind * 4 + 1.2 + Math.sin(p.age * 2 + i)) * this.u + air.x * 0.4) * dt
      p.r += dt * this.u * 0.9
      if (p.age > 4.5) this.smoke.splice(i, 1)
    }
  }

  /* ------------------------------ drawing ------------------------------ */
  drawFlakes(ctx, lo, hi) {
    const { dots, crystals } = this.sprites
    const dpr = this.dpr
    const fl = this.flakes
    const fadeLen = 26 * this.s
    let rotated = false
    for (let i = 0; i < fl.length; i++) {
      const f = fl[i]
      if (f.z < lo || f.z >= hi) continue
      const fade = (f.ly - f.y) / fadeLen
      ctx.globalAlpha = f.a * (fade >= 1 ? 1 : fade < 0 ? 0 : fade)
      const idx = spriteIndex(f.d * dpr)
      if (f.crystal) {
        const c = Math.cos(f.rot) * dpr
        const sn = Math.sin(f.rot) * dpr
        ctx.setTransform(c, sn, -sn, c, f.x * dpr, f.y * dpr)
        ctx.drawImage(crystals[idx], -f.d / 2, -f.d / 2, f.d, f.d)
        rotated = true
      } else {
        if (rotated) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
          rotated = false
        }
        ctx.drawImage(dots[idx], f.x - f.d / 2, f.y - f.d / 2, f.d, f.d)
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
  }

  drawGround(ctx) {
    const { W, H, mood } = this
    const h = this.heights
    const n = h.length
    ctx.beginPath()
    ctx.moveTo(-6, H + 6)
    for (let i = 0; i < n; i++) ctx.lineTo(i * COL, this.baseline[i] - h[i])
    ctx.lineTo(W + 6, this.baseline[n - 1] - h[n - 1])
    ctx.lineTo(W + 6, H + 6)
    ctx.closePath()
    const g = ctx.createLinearGradient(0, H * 0.78, 0, H)
    g.addColorStop(0, mood.groundTop)
    g.addColorStop(1, mood.groundBot)
    ctx.fillStyle = g
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'
    ctx.lineWidth = 2.2
    ctx.lineJoin = 'round'
    ctx.stroke()

    const dark = this.moodName !== 'day'
    for (const gl of this.glints) {
      const x = gl.x * W
      const sy = this.surfaceAtX(x)
      const y = sy + 5 * this.u + gl.d * (H - sy - 8 * this.u)
      const a = Math.max(0, Math.sin(this.t * gl.f + gl.p))
      sparkle(ctx, x, y, gl.r * this.u * 0.55 * a + 0.6, a * (dark ? 0.9 : 0.8), dark ? '#ffffff' : '#9cc4f0')
    }
  }

  drawBubble(ctx, x, y, text, k) {
    const u = this.u
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(k, k)
    ctx.font = `800 ${2.2 * u}px Nunito, 'Trebuchet MS', 'Segoe UI', sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const w = ctx.measureText(text).width + 4.5 * u
    const h = 4.6 * u
    ctx.shadowColor = 'rgba(20, 30, 90, 0.25)'
    ctx.shadowBlur = 10
    ctx.fillStyle = '#fff'
    roundRect(ctx, -w / 2, -h, w, h, h / 2)
    ctx.fill()
    ctx.beginPath()
    ctx.moveTo(-1 * u, -0.2 * u)
    ctx.lineTo(0.4 * u, 1.8 * u)
    ctx.lineTo(1.6 * u, -0.2 * u)
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.fillStyle = '#2a3566'
    ctx.fillText(text, 0, -h / 2 + 0.1 * u)
    ctx.restore()
  }

  lookFrom(hx, hy, scale) {
    const p = this.pointer
    const px = p.active ? p.x : hx + Math.sin(this.t * 0.4) * 60
    const py = p.active ? p.y : hy + 20
    const dx = px - hx
    const dy = py - hy
    const d = Math.hypot(dx, dy) || 1
    const m = Math.min(1, d / scale)
    return { x: (dx / d) * m, y: (dy / d) * m }
  }

  drawCap(ctx, b) {
    if (b.cap < 0.6) return
    ctx.fillStyle = this.mood.snow
    ctx.beginPath()
    ctx.ellipse(b.x, b.y - b.r * 0.9, b.r * (0.45 + b.cap / b.r), b.cap + b.r * 0.08, 0, Math.PI, TAU)
    ctx.fill()
  }

  drawBalls(ctx) {
    const { balls, mood, u, t } = this
    // contact shadows
    for (const b of balls) {
      if (b.below) continue
      const sy = this.surfaceAtX(b.x)
      const gap = sy - (b.y + b.r * 0.82)
      const reach = b.r * 5
      if (gap > reach) continue
      const k = 1 - clamp(gap / reach, 0, 1)
      ctx.fillStyle = `rgba(70, 90, 160, ${0.2 * k})`
      ctx.beginPath()
      ctx.ellipse(b.x + b.r * 0.2, sy + 0.3 * u, b.r * (0.7 + 0.4 * k), b.r * 0.2 * (0.5 + k), 0, 0, TAU)
      ctx.fill()
    }

    for (const b of balls) {
      if (b.below) continue
      if (!b.above) {
        drawBall(ctx, b.x, b.y, b.r, mood)
        if (b.head) {
          // a knocked-off head keeps its face (and rolls!)
          const q = b.r / 4.5
          const look = this.lookFrom(b.x, b.y, 14 * q)
          ctx.save()
          ctx.translate(b.x, b.y)
          ctx.rotate(b.ang)
          drawHead(ctx, 0, 0, b.r, q, { happy: false, blink: this.blink }, { t, wind: 0, mood, look }, b.head)
          ctx.restore()
        } else this.drawCap(ctx, b)
        if (b.sayT > 0) {
          const pop = Math.min(1, (1.8 - b.sayT) * 8 + 0.2, b.sayT * 4)
          this.drawBubble(ctx, b.x, b.y - b.r * 2.3 - 1.5 * u, b.say, Math.max(0.01, pop))
        }
        continue
      }
      const chain = chainOf(b)
      const top = chain[chain.length - 1]
      const fx = this.fxOf(b)
      const q = top.r / 4.5
      const look = this.lookFrom(top.x, top.y - fx.hop, 14 * q)
      const pal = top.head ?? fx.pal
      drawBuiltSnowman(ctx, chain, { ...fx, pal }, { t, wind: this.wind, mood, look, blink: this.blink })
      if (fx.sayT > 0) {
        const pop = Math.min(1, (2.2 - fx.sayT) * 8 + 0.2, fx.sayT * 4)
        this.drawBubble(ctx, top.x, top.y - fx.hop - top.r * 2.4 - 2.5 * u, fx.say, Math.max(0.01, pop))
      }
    }

    const h = this.holding
    if (h && h.scooped) {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'
      ctx.lineWidth = 1.5
      ctx.setLineDash([4, 7])
      ctx.lineDashOffset = -t * 18
      ctx.beginPath()
      ctx.arc(h.x, h.y, h.r + 6, 0, TAU)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }

  drawSplats(ctx) {
    const { W, mood } = this
    for (const sp of this.splats) {
      const alpha = clamp((sp.life - sp.t) / 4, 0, 1)
      const grow = 1 - Math.exp(-sp.t * 14)
      ctx.globalAlpha = alpha
      ctx.fillStyle = '#fff'
      ctx.strokeStyle = mood.shade
      ctx.lineWidth = 1.4
      const R = sp.R * (0.6 + 0.4 * grow)
      const side = sp.side
      const bx = side === 'top' ? sp.pos : side === 'left' ? 0 : W
      const by = side === 'top' ? 0 : sp.pos
      const ang = side === 'top' ? 0 : side === 'left' ? -Math.PI / 2 : Math.PI / 2
      ctx.save()
      ctx.translate(bx, by)
      ctx.rotate(ang)
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 1.15, R * 0.62, 0, 0, TAU)
      ctx.fill()
      ctx.stroke()
      for (const d of sp.drops) {
        ctx.beginPath()
        ctx.arc(d.off * grow, d.d * grow, d.r, 0, TAU)
        ctx.fill()
        ctx.stroke()
      }
      ctx.restore()

      ctx.lineCap = 'round'
      for (const dr of sp.drips) {
        const len = dr.max * (1 - Math.exp(-sp.t * dr.speed * 0.6))
        let x, y0
        if (side === 'top') { x = bx + dr.off; y0 = R * 0.2 }
        else { x = side === 'left' ? dr.w * 0.6 : W - dr.w * 0.6; y0 = by + dr.off }
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = dr.w
        ctx.beginPath()
        ctx.moveTo(x, y0)
        ctx.lineTo(x, y0 + len)
        ctx.stroke()
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(x, y0 + len, dr.w * 0.75, 0, TAU)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }

  draw() {
    const { ctx, W, H, mood, u, t } = this
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.drawImage(this.skyLayer, 0, 0, W, H)

    if (mood.stars > 0) {
      ctx.fillStyle = '#fff'
      for (const st of this.stars) {
        const a = (0.45 + 0.55 * Math.sin(t * st.f + st.p)) * mood.stars
        if (a <= 0.02) continue
        if (st.big) sparkle(ctx, st.x * W, st.y * H, st.r * 3.2, a)
        else {
          ctx.globalAlpha = a
          ctx.beginPath()
          ctx.arc(st.x * W, st.y * H, st.r, 0, TAU)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    drawOrb(ctx, W, H, u, mood, t)
    for (const c of this.clouds) drawCloud(ctx, c.x * W, c.y * H, c.s * u, mood.cloud)

    this.drawFlakes(ctx, 0, 0.4)
    ctx.drawImage(this.sceneLayer, 0, 0, W, H)

    if (this.house) {
      const flick = 0.85 + Math.sin(t * 7) * 0.05 + Math.sin(t * 3.1) * 0.05
      for (const w of this.house.windows) {
        const g = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r)
        g.addColorStop(0, `rgba(255, 210, 120, ${0.55 * flick * this.mood.window})`)
        g.addColorStop(1, 'rgba(255, 210, 120, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(w.x, w.y, w.r, 0, TAU)
        ctx.fill()
      }
      ctx.fillStyle = this.moodName === 'night' ? '#c9d2ff' : '#ffffff'
      for (const p of this.smoke) {
        const k = p.age / 4.5
        ctx.globalAlpha = (1 - k) * 0.55 * Math.min(1, p.age * 2)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    this.drawFlakes(ctx, 0.4, 0.8)
    this.drawGround(ctx)
    this.drawBalls(ctx)
    this.drawFlakes(ctx, 0.8, 2)
    this.drawSplats(ctx)
  }

  adaptQuality(rawDt, dt) {
    this.emaDt += (rawDt - this.emaDt) * 0.05
    this.qualityAcc += dt
    if (this.qualityAcc < 1.5) return
    this.qualityAcc = 0
    if (this.emaDt > 0.026 && this.quality > 0.35) this.quality *= 0.82
    else if (this.emaDt < 0.0185 && this.quality < 1) this.quality = Math.min(1, this.quality * 1.06)
  }

  frame(now) {
    const raw = Math.min(0.1, (now - this.last) / 1000)
    this.last = now
    if (this.W) {
      this.sdt = this.sdt ? this.sdt + (raw - this.sdt) * 0.35 : raw
      const dt = Math.min(0.05, this.sdt)
      this.update(this.opts.paused ? 0 : dt)
      this.draw()
      this.adaptQuality(raw, dt)
      this.statAcc += raw
      if (this.statAcc > 0.4 && this.onStats) {
        this.statAcc = 0
        let sum = 0
        for (let i = 0; i < this.heights.length; i++) sum += this.heights[i]
        const avg = sum / this.heights.length
        this.onStats({ depth: Math.round((avg / this.maxDepth) * 30), flakes: this.flakes.length })
      }
    }
    this.raf = requestAnimationFrame(this.frame)
  }
}
