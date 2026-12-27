// Static, pre-rendered scenery: sky, hills, trees and the little house.
// Drawn once per resize / mood change into offscreen canvases.

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

// Gentle rolling hills, deterministic so trees can sit on them.
export function farHillY(x, W, H) {
  return H * 0.6 - H * 0.05 * (Math.sin(x / W * 5.1 + 0.6) * 0.6 + Math.sin(x / W * 11 + 2) * 0.4)
}
export function nearHillY(x, W, H) {
  return H * 0.7 - H * 0.045 * (Math.sin(x / W * 3.4 + 2.2) * 0.65 + Math.sin(x / W * 8.3 + 0.4) * 0.35)
}

export function makeLayer(W, H, dpr) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(W * dpr))
  c.height = Math.max(1, Math.round(H * dpr))
  const ctx = c.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  return { canvas: c, ctx }
}

export function drawSky(ctx, W, H, mood) {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.78)
  for (const [stop, col] of mood.sky) g.addColorStop(stop, col)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

function hill(ctx, W, H, fn, color, bottomColor) {
  ctx.beginPath()
  ctx.moveTo(0, H)
  for (let x = 0; x <= W + 8; x += 8) ctx.lineTo(x, fn(x, W, H))
  ctx.lineTo(W, H)
  ctx.closePath()
  const g = ctx.createLinearGradient(0, H * 0.5, 0, H * 0.9)
  g.addColorStop(0, color)
  g.addColorStop(1, bottomColor)
  ctx.fillStyle = g
  ctx.fill()
}

function pine(ctx, x, y, h, mood, far) {
  const body = far ? mood.farTree : mood.tree
  const lit = far ? mood.farTree : mood.treeLight
  const trunkH = h * 0.12
  ctx.fillStyle = far ? mood.farTree : '#5b3d3a'
  ctx.fillRect(x - h * 0.03, y - trunkH, h * 0.06, trunkH + 1)

  ctx.lineJoin = 'round'
  for (let i = 0; i < 3; i++) {
    const yb = y - trunkH - i * h * 0.25
    const ya = yb - h * 0.44
    const w = h * 0.31 * (1 - i * 0.2)
    ctx.fillStyle = body
    ctx.strokeStyle = body
    ctx.lineWidth = h * 0.05
    ctx.beginPath()
    ctx.moveTo(x, ya)
    ctx.lineTo(x + w, yb)
    ctx.lineTo(x - w, yb)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()

    // lit side
    ctx.fillStyle = lit
    ctx.beginPath()
    ctx.moveTo(x, ya)
    ctx.lineTo(x - w, yb)
    ctx.lineTo(x - w * 0.15, yb)
    ctx.closePath()
    ctx.fill()

    // fluffy snow cap with scalloped hem
    const f = 0.52
    const sy = ya + (yb - ya) * f
    const sw = w * f
    ctx.fillStyle = mood.snow
    ctx.beginPath()
    ctx.moveTo(x, ya - h * 0.012)
    ctx.lineTo(x + sw + h * 0.015, sy)
    const bumps = 3
    const step = (sw * 2 + h * 0.03) / bumps
    for (let b = 0; b < bumps; b++) {
      const x0 = x + sw + h * 0.015 - b * step
      ctx.quadraticCurveTo(x0 - step / 2, sy + h * 0.08, x0 - step, sy)
    }
    ctx.closePath()
    ctx.fill()
  }
}

function house(ctx, x, y, u, mood) {
  const w = 24 * u
  const h = 14 * u
  const rx = x - w / 2
  const ry = y - h

  // chimney
  ctx.fillStyle = '#8a5a62'
  ctx.fillRect(x + w * 0.2, ry - 12 * u, 3.6 * u, 10 * u)
  ctx.fillStyle = mood.snow
  roundRect(ctx, x + w * 0.2 - 0.5 * u, ry - 13.5 * u, 4.6 * u, 2.2 * u, 1.1 * u)
  ctx.fill()

  // walls
  ctx.fillStyle = mood.wall
  roundRect(ctx, rx, ry, w, h, 1.2 * u)
  ctx.fill()
  // plank lines
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'
  ctx.lineWidth = 0.35 * u
  for (let i = 1; i < 5; i++) {
    ctx.beginPath()
    ctx.moveTo(rx, ry + (h / 5) * i)
    ctx.lineTo(rx + w, ry + (h / 5) * i)
    ctx.stroke()
  }

  // roof
  const rw = w * 0.64 + 3 * u
  const rh = 11 * u
  ctx.fillStyle = mood.roof
  ctx.strokeStyle = mood.roof
  ctx.lineJoin = 'round'
  ctx.lineWidth = 1.4 * u
  ctx.beginPath()
  ctx.moveTo(x, ry - rh)
  ctx.lineTo(x + rw, ry + 0.4 * u)
  ctx.lineTo(x - rw, ry + 0.4 * u)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  // roof snow
  ctx.fillStyle = mood.snow
  ctx.beginPath()
  ctx.moveTo(x, ry - rh - 1.2 * u)
  ctx.lineTo(x + rw * 0.82, ry - rh * 0.12)
  const n = 5
  const sw = (rw * 0.82 * 2) / n
  for (let i = 0; i < n; i++) {
    const x0 = x + rw * 0.82 - i * sw
    ctx.quadraticCurveTo(x0 - sw / 2, ry - rh * 0.12 + 2.4 * u, x0 - sw, ry - rh * 0.12)
  }
  ctx.closePath()
  ctx.fill()

  // window
  const win = (wx) => {
    const ws = 5 * u
    ctx.fillStyle = `rgba(255, 214, 120, ${0.5 + mood.window * 0.5})`
    roundRect(ctx, wx, ry + 3 * u, ws, ws, 1 * u)
    ctx.fill()
    ctx.strokeStyle = '#fff4dc'
    ctx.lineWidth = 0.5 * u
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(wx + ws / 2, ry + 3 * u); ctx.lineTo(wx + ws / 2, ry + 3 * u + ws)
    ctx.moveTo(wx, ry + 3 * u + ws / 2); ctx.lineTo(wx + ws, ry + 3 * u + ws / 2)
    ctx.stroke()
    // snow sill
    ctx.fillStyle = mood.snow
    roundRect(ctx, wx - 0.6 * u, ry + 3 * u + ws - 0.3 * u, ws + 1.2 * u, 1.2 * u, 0.6 * u)
    ctx.fill()
  }
  win(rx + w * 0.12)
  win(rx + w * 0.62)

  // door
  ctx.fillStyle = '#7b4a4a'
  ctx.beginPath()
  ctx.moveTo(x - 2.4 * u, y)
  ctx.lineTo(x - 2.4 * u, y - 5.6 * u)
  ctx.arc(x, y - 5.6 * u, 2.4 * u, Math.PI, 0)
  ctx.lineTo(x + 2.4 * u, y)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ffd98a'
  ctx.beginPath()
  ctx.arc(x + 1.2 * u, y - 3 * u, 0.4 * u, 0, Math.PI * 2)
  ctx.fill()

  return {
    windows: [
      { x: rx + w * 0.12 + 2.5 * u, y: ry + 3 * u + 2.5 * u, r: 9 * u },
      { x: rx + w * 0.62 + 2.5 * u, y: ry + 3 * u + 2.5 * u, r: 9 * u },
    ],
    chimney: { x: x + w * 0.2 + 1.8 * u, y: ry - 14 * u },
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export function drawScenery(ctx, W, H, mood, u) {
  ctx.clearRect(0, 0, W, H)

  // far hills + tiny far trees
  hill(ctx, W, H, farHillY, mood.farHill, mood.nearHill)
  const farTrees = [0.05, 0.1, 0.16, 0.42, 0.47, 0.52, 0.74, 0.8, 0.86, 0.93]
  farTrees.forEach((fx, i) => {
    const x = fx * W
    pine(ctx, x, farHillY(x, W, H) + 3 * u, (9 + (i % 3) * 2.2) * u, mood, true)
  })

  // near hills
  hill(ctx, W, H, nearHillY, mood.nearHill, mood.groundBot)

  // house
  const hx = W * (W < 700 ? 0.22 : 0.2)
  const info = house(ctx, hx, nearHillY(hx, W, H) + 2.5 * u, u * 0.95, mood)
  // snow mound in front of the house
  ctx.fillStyle = mood.snow
  ctx.beginPath()
  ctx.ellipse(hx, nearHillY(hx, W, H) + 2.6 * u, 15 * u, 2 * u, 0, 0, Math.PI * 2)
  ctx.fill()

  // trees on the near hill
  const trees = [
    [0.04, 24], [0.34, 30], [0.4, 19], [0.78, 31], [0.86, 24], [0.93, 33], [0.69, 18],
  ]
  trees.forEach(([fx, hh]) => {
    const x = fx * W
    const y = nearHillY(x, W, H) + 2 * u
    pine(ctx, x, y, hh * u, mood, false)
    ctx.fillStyle = mood.snow
    ctx.beginPath()
    ctx.ellipse(x, y + 0.3 * u, hh * u * 0.2, hh * u * 0.04, 0, 0, Math.PI * 2)
    ctx.fill()
  })

  return info
}

export function drawOrb(ctx, W, H, u, mood, t) {
  const o = mood.orb
  const x = o.x * W
  const y = o.y * H
  const r = o.r * u
  const pulse = 1 + Math.sin(t * 0.8) * 0.03
  const g = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 4.2 * pulse)
  g.addColorStop(0, o.glow)
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r * 4.2 * pulse, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = o.color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()

  if (o.type === 'moon') {
    ctx.fillStyle = 'rgba(210, 190, 140, 0.35)'
    for (const [dx, dy, cr] of [[-0.3, -0.25, 0.2], [0.28, 0.1, 0.28], [-0.15, 0.4, 0.13]]) {
      ctx.beginPath()
      ctx.arc(x + dx * r, y + dy * r, cr * r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

// Little puffy cloud made of circles.
export function drawCloud(ctx, x, y, s, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, 3.2 * s, 0, Math.PI * 2)
  ctx.arc(x + 3.6 * s, y - 2 * s, 4.2 * s, 0, Math.PI * 2)
  ctx.arc(x + 8 * s, y - 0.4 * s, 3.4 * s, 0, Math.PI * 2)
  ctx.arc(x + 11 * s, y + 0.8 * s, 2.6 * s, 0, Math.PI * 2)
  ctx.fill()
  roundRect(ctx, x - 2.8 * s, y, 16.6 * s, 3.4 * s, 1.7 * s)
  ctx.fill()
}

export function sparkle(ctx, x, y, r, alpha, color = '#fff') {
  ctx.globalAlpha = clamp(alpha, 0, 1)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y - r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.quadraticCurveTo(x, y, x, y + r)
  ctx.quadraticCurveTo(x, y, x - r, y)
  ctx.quadraticCurveTo(x, y, x, y - r)
  ctx.fill()
  ctx.globalAlpha = 1
}
