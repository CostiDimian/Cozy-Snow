import { roundRect } from './scenery.js'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Hat + scarf colour combos (player-built snowmen get a random one).
export const PALS = [
  { hat: '#5ec4b6', hatDark: '#44a99b', scarf: '#ff6b81', light: '#ffc2cd' },
  { hat: '#ff8fab', hatDark: '#e5738f', scarf: '#5ec4b6', light: '#c8f3ec' },
  { hat: '#ffd166', hatDark: '#e8b84a', scarf: '#7c9cff', light: '#d7e1ff' },
  { hat: '#b79cff', hatDark: '#9a7ee6', scarf: '#ff9a3c', light: '#ffe0c0' },
]

export function ball(ctx, x, y, r, mood) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.55, mood.snow)
  g.addColorStop(1, mood.shade)
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(110, 130, 190, 0.22)'
  ctx.lineWidth = 1
  ctx.stroke()
}

function stick(ctx, x0, y0, x1, y1, q) {
  ctx.strokeStyle = '#6b4a3c'
  ctx.lineCap = 'round'
  ctx.lineWidth = 0.65 * q
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 0.8 * q, x1, y1)
  ctx.stroke()
  const dir = Math.sign(x1 - x0)
  ctx.lineWidth = 0.4 * q
  ctx.beginPath()
  const mx = x0 + (x1 - x0) * 0.78
  const my = y0 + (y1 - y0) * 0.78 - 0.5 * q
  ctx.moveTo(mx, my)
  ctx.lineTo(mx + dir * 1.3 * q, my - 1.4 * q)
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 + dir * 1.1 * q, y1 - 1.3 * q)
  ctx.moveTo(x1, y1)
  ctx.lineTo(x1 + dir * 1.4 * q, y1 + 0.9 * q)
  ctx.stroke()
}

// Face + scarf + beanie for a head of radius R3 centred on (cx, cy). q = unit scale.
export function drawHead(ctx, cx, cy, R3, q, st, e, pal) {
  const { t, wind, mood, look } = e
  ctx.save()
  ctx.translate(cx, cy)

  const fx = look.x * 0.55 * q
  const fy = look.y * 0.3 * q

  // cheeks
  ctx.fillStyle = 'rgba(255, 110, 150, 0.45)'
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.ellipse(fx + side * 2.95 * q, fy + 1.35 * q, 0.95 * q, 0.6 * q, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // eyes
  ctx.fillStyle = '#2b2442'
  ctx.strokeStyle = '#2b2442'
  ctx.lineWidth = 0.38 * q
  ctx.lineCap = 'round'
  for (const side of [-1, 1]) {
    const ex = fx + side * 1.7 * q
    const ey = fy + 0.15 * q
    if (st.happy) {
      ctx.beginPath()
      ctx.arc(ex, ey + 0.25 * q, 0.62 * q, Math.PI * 1.08, Math.PI * 1.92)
      ctx.stroke()
    } else {
      const ry = 0.62 * q * (1 - 0.92 * st.blink)
      ctx.beginPath()
      ctx.ellipse(ex + look.x * 0.18 * q, ey + look.y * 0.15 * q, 0.62 * q, Math.max(0.06 * q, ry), 0, 0, Math.PI * 2)
      ctx.fill()
      if (st.blink < 0.4) {
        ctx.fillStyle = '#fff'
        ctx.beginPath()
        ctx.arc(ex + look.x * 0.18 * q - 0.2 * q, ey + look.y * 0.15 * q - 0.22 * q, 0.2 * q, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#2b2442'
      }
    }
  }

  // carrot nose points where the snowman is looking
  const ny = fy + 0.55 * q
  const tipX = fx + look.x * 2.6 * q
  const tipY = ny + 0.9 * q + look.y * 0.8 * q
  ctx.fillStyle = '#ff9a3c'
  ctx.beginPath()
  ctx.moveTo(fx - 0.55 * q, ny)
  ctx.lineTo(tipX, tipY)
  ctx.lineTo(fx + 0.55 * q, ny)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#e57a1e'
  ctx.lineWidth = 0.2 * q
  ctx.beginPath()
  ctx.moveTo(fx - 0.15 * q, ny + 0.25 * q)
  ctx.lineTo(tipX - look.x * 0.5 * q, tipY - 0.15 * q)
  ctx.stroke()

  // mouth
  if (st.happy) {
    ctx.fillStyle = '#3d2a42'
    ctx.beginPath()
    ctx.arc(fx, fy + 1.95 * q, 1.05 * q, 0, Math.PI)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#ff7e9b'
    ctx.beginPath()
    ctx.ellipse(fx, fy + 2.65 * q, 0.55 * q, 0.32 * q, 0, 0, Math.PI * 2)
    ctx.fill()
  } else {
    ctx.fillStyle = '#2b2442'
    for (let i = -2; i <= 2; i++) {
      const mx = (i / 2) * 1.6 * q
      const my = 2.5 * q - (mx / (1.7 * q)) ** 2 * 0.6 * q
      ctx.beginPath()
      ctx.arc(fx + mx, fy + my, 0.19 * q, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // scarf band
  const ny2 = R3 * 0.82
  ctx.strokeStyle = pal.scarf
  ctx.lineWidth = 1.9 * q
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-R3 * 0.9, ny2 - 0.3 * q)
  ctx.quadraticCurveTo(0, ny2 + 2.4 * q, R3 * 0.9, ny2 - 0.3 * q)
  ctx.stroke()
  ctx.strokeStyle = pal.light
  ctx.lineWidth = 0.35 * q
  ctx.beginPath()
  ctx.moveTo(-R3 * 0.8, ny2 - 0.6 * q)
  ctx.quadraticCurveTo(0, ny2 + 1.7 * q, R3 * 0.8, ny2 - 0.6 * q)
  ctx.stroke()

  // fluttering tail
  const sway = wind * 0.9 * q + Math.sin(t * 2.6) * 0.45 * q
  const sway2 = wind * 1.9 * q + Math.sin(t * 3.1 + 1) * 0.7 * q
  const tx = R3 * 0.55
  ctx.strokeStyle = pal.scarf
  ctx.lineWidth = 1.7 * q
  ctx.beginPath()
  ctx.moveTo(tx, ny2 + 0.9 * q)
  ctx.bezierCurveTo(tx + sway * 0.5, ny2 + 3 * q, tx + sway, ny2 + 4.8 * q, tx + sway2, ny2 + 7.2 * q)
  ctx.stroke()
  ctx.strokeStyle = pal.light
  ctx.lineWidth = 0.5 * q
  ctx.beginPath()
  ctx.moveTo(tx + sway2 - 0.7 * q, ny2 + 7.2 * q)
  ctx.lineTo(tx + sway2 + 0.7 * q, ny2 + 7.2 * q)
  ctx.stroke()

  // beanie
  ctx.fillStyle = pal.hat
  ctx.beginPath()
  ctx.arc(0, 0, R3 * 1.04, Math.PI + 0.36, Math.PI * 2 - 0.36)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.33)'
  ctx.lineWidth = 0.5 * q
  for (const k of [-0.5, 0.5]) {
    ctx.beginPath()
    ctx.moveTo(k * R3 * 0.7, -R3 * 0.32)
    ctx.quadraticCurveTo(k * R3 * 0.75, -R3 * 0.8, k * R3 * 0.35, -R3 * 0.98)
    ctx.stroke()
  }
  ctx.fillStyle = pal.hatDark
  roundRect(ctx, -R3 * 1.0, -R3 * 0.35 - 0.75 * q, R3 * 2.0, 1.6 * q, 0.8 * q)
  ctx.fill()
  const px = wind * 0.25 * q + Math.sin(t * 2) * 0.1 * q
  const pg = ctx.createRadialGradient(px - 0.3 * q, -R3 * 1.08 - 0.4 * q, 0.1 * q, px, -R3 * 1.08, 1.2 * q)
  pg.addColorStop(0, '#fff')
  pg.addColorStop(1, mood.shade)
  ctx.fillStyle = pg
  ctx.beginPath()
  ctx.arc(px, -R3 * 1.08, 1.2 * q, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

// A snowman the player stacked: chain = balls from bottom to top, fx = bounce/blink state.
export function drawBuiltSnowman(ctx, chain, fx, e) {
  const { t, wind, mood } = e
  const base = chain[0]
  const top = chain[chain.length - 1]
  const q = top.r / 4.5
  const feet = base.y + base.r * 0.82

  ctx.save()
  ctx.translate(base.x, feet - fx.hop)
  ctx.rotate(clamp(wind, -2.5, 2.5) * 0.008 + fx.wobble)
  ctx.scale(1 + fx.squash, 1 - fx.squash)
  ctx.translate(-base.x, -feet)

  // arms come out of the "chest" ball
  const a = chain.length >= 3 ? chain[chain.length - 2] : base
  stick(ctx, a.x - a.r * 0.8, a.y - a.r * 0.15, a.x - a.r - 6.2 * q, a.y - a.r * 0.4 + Math.sin(t * 1.3) * 0.3 * q, q)
  if (fx.waveT > 0) {
    stick(ctx, a.x + a.r * 0.8, a.y - a.r * 0.15, a.x + a.r + 4.8 * q, a.y - a.r * 1.45 + Math.sin(t * 14) * 1.4 * q, q)
  } else {
    stick(ctx, a.x + a.r * 0.8, a.y - a.r * 0.15, a.x + a.r + 6.2 * q, a.y - a.r * 0.4 + Math.sin(t * 1.3 + 1.7) * 0.3 * q, q)
  }

  for (const b of chain) ball(ctx, b.x, b.y, b.r, mood)

  ctx.fillStyle = '#3b3358'
  for (const k of [-1, 0, 1]) {
    ctx.beginPath()
    ctx.arc(a.x + e.look.x * 0.4 * q, a.y + k * a.r * 0.36, Math.max(0.9, 0.55 * q), 0, Math.PI * 2)
    ctx.fill()
  }

  drawHead(ctx, top.x, top.y, top.r, q, { happy: fx.happy > 0, blink: e.blink }, e, fx.pal)
  ctx.restore()
}
