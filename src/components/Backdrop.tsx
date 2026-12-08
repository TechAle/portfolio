import {useEffect, useRef} from 'react'

const TONES = ['#2f6bff', '#20c4f4', '#ff6b5e', '#ffc44d'] as const
const SECTION_SELECTORS = ['#top', '#about', '#progetti', '#contatti'] as const
const HOME_SPEED = 2.4
const AREA_PER_RHOMBUS = 82_000
const OFFSCREEN_MARGIN = 240
const MAX_RESOLVE_ITERATIONS = 3
const RESIZE_DEBOUNCE_MS = 140
const POINTER_RADIUS = 150
const POINTER_FORCE = 200
const POINTER_DECAY = 3
const MAX_SPEED = 40
const PARALLELOGRAM: [number, number][] = [
  [-0.38, -0.5],
  [0.5, -0.5],
  [0.38, 0.5],
  [-0.5, 0.5],
]

type Point = {x: number; y: number}

type Band = {
  index: number
  top: number
  bottom: number
  speed: number
}

type Shape = {
  x: number
  y: number
  w: number
  h: number
  rot: number
  rotSpeed: number
  vx: number
  vy: number
  baseSpeed: number
  tone: string
  alpha: number
  band: number
}

function getBands(): Band[] {
  const scroll = window.scrollY
  return SECTION_SELECTORS.flatMap((selector, index) => {
    const element = document.querySelector<HTMLElement>(selector)
    const rect = element?.getBoundingClientRect()
    if (!rect) {
      return []
    }
    const top = rect.top + scroll
    return [{
      index,
      top,
      bottom: top + rect.height,
      speed: index === 0 ? HOME_SPEED : 1,
    }]
  })
}

function getShapeCaps(width: number, height: number) {
  return {
    maxW: Math.min(width * 0.3, 300),
    maxH: Math.min(height * 0.18, 200),
  }
}

function getSectionCount(band: Band, width: number): number {
  const sectionArea = width * Math.max(0, band.bottom - band.top)
  return Math.max(0, Math.round(sectionArea / AREA_PER_RHOMBUS))
}

const scratchA: Point[] = Array.from({length: 4}, () => ({x: 0, y: 0}))
const scratchB: Point[] = Array.from({length: 4}, () => ({x: 0, y: 0}))
const drawPoints: Point[] = Array.from({length: 4}, () => ({x: 0, y: 0}))

function writeVertices(shape: Shape, out: Point[]) {
  const cos = Math.cos(shape.rot)
  const sin = Math.sin(shape.rot)
  for (let index = 0; index < 4; index++) {
    const [px, py] = PARALLELOGRAM[index]
    const lx = px * shape.w
    const ly = py * shape.h
    out[index].x = shape.x + lx * cos - ly * sin
    out[index].y = shape.y + lx * sin + ly * cos
  }
}

function distanceToShape(shape: Shape, x: number, y: number): number {
  writeVertices(shape, scratchA)
  let distance = -Infinity
  for (let edge = 0; edge < 4; edge++) {
    const start = scratchA[edge]
    const end = scratchA[(edge + 1) % 4]
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = Math.hypot(dx, dy)
    const outside = (x - start.x) * (dy / length) + (y - start.y) * (-dx / length)
    if (outside > distance) {
      distance = outside
    }
  }
  return Math.max(0, distance)
}

let projectedMin = 0
let projectedMax = 0

function projectOn(points: Point[], ax: number, ay: number) {
  const first = points[0]
  let min = first.x * ax + first.y * ay
  let max = min
  for (let index = 1; index < 4; index++) {
    const value = points[index].x * ax + points[index].y * ay
    if (value < min) {
      min = value
    } else if (value > max) {
      max = value
    }
  }
  projectedMin = min
  projectedMax = max
}

type Hit = {overlap: number; nx: number; ny: number}

function collision(a: Shape, b: Shape): Hit | null {
  const reachX = b.x - a.x
  const reachY = b.y - a.y
  const reach = (Math.hypot(a.w, a.h) + Math.hypot(b.w, b.h)) / 2
  if (reachX * reachX + reachY * reachY > reach * reach) {
    return null
  }

  writeVertices(a, scratchA)
  writeVertices(b, scratchB)

  let bestOverlap = Infinity
  let bestX = 0
  let bestY = 0

  for (let shapeIndex = 0; shapeIndex < 2; shapeIndex++) {
    const points = shapeIndex === 0 ? scratchA : scratchB
    for (let edge = 0; edge < 2; edge++) {
      const start = points[edge]
      const end = points[edge + 1]
      const dx = end.x - start.x
      const dy = end.y - start.y
      const length = Math.hypot(dx, dy)
      const ax = -dy / length
      const ay = dx / length

      projectOn(scratchA, ax, ay)
      const minA = projectedMin
      const maxA = projectedMax
      projectOn(scratchB, ax, ay)
      const overlap = Math.min(maxA, projectedMax) - Math.max(minA, projectedMin)
      if (overlap <= 0) {
        return null
      }
      if (overlap < bestOverlap) {
        bestOverlap = overlap
        bestX = ax
        bestY = ay
      }
    }
  }

  const centerAx = (scratchA[0].x + scratchA[1].x + scratchA[2].x + scratchA[3].x) / 4
  const centerAy = (scratchA[0].y + scratchA[1].y + scratchA[2].y + scratchA[3].y) / 4
  const centerBx = (scratchB[0].x + scratchB[1].x + scratchB[2].x + scratchB[3].x) / 4
  const centerBy = (scratchB[0].y + scratchB[1].y + scratchB[2].y + scratchB[3].y) / 4
  const direction = (centerBx - centerAx) * bestX + (centerBy - centerAy) * bestY >= 0 ? 1 : -1

  return {overlap: bestOverlap, nx: bestX * direction, ny: bestY * direction}
}

function resolve(a: Shape, b: Shape): boolean {
  const hit = collision(a, b)
  if (!hit) {
    return false
  }

  const separation = hit.overlap / 2 + 0.5
  a.x -= hit.nx * separation
  a.y -= hit.ny * separation
  b.x += hit.nx * separation
  b.y += hit.ny * separation

  const relative = (b.vx - a.vx) * hit.nx + (b.vy - a.vy) * hit.ny
  if (relative < 0) {
    const impulse = -(1 + 0.9) * relative / 2
    a.vx -= impulse * hit.nx
    a.vy -= impulse * hit.ny
    b.vx += impulse * hit.nx
    b.vy += impulse * hit.ny
  }

  return true
}

function resolveAll(shapes: Shape[], iterations: number, active?: Set<number>) {
  for (let iteration = 0; iteration < iterations; iteration++) {
    let resolved = 0
    for (let i = 0; i < shapes.length; i++) {
      for (let j = i + 1; j < shapes.length; j++) {
        const band = shapes[i].band
        if (band !== shapes[j].band) {
          continue
        }
        if (active && !active.has(band)) {
          continue
        }
        if (resolve(shapes[i], shapes[j])) {
          resolved++
        }
      }
    }
    if (resolved === 0) {
      break
    }
  }
}

function activeBands(bands: Band[], scroll: number, height: number): Set<number> {
  const top = scroll - OFFSCREEN_MARGIN
  const bottom = scroll + height + OFFSCREEN_MARGIN
  const active = new Set<number>()
  for (const band of bands) {
    if (band.bottom > top && band.top < bottom) {
      active.add(band.index)
    }
  }
  return active
}

function keepInBand(shape: Shape, band: Band, width: number) {
  const radius = Math.hypot(shape.w, shape.h) / 2
  if (shape.x < radius) {
    shape.x = radius
    shape.vx = Math.abs(shape.vx)
  } else if (shape.x > width - radius) {
    shape.x = width - radius
    shape.vx = -Math.abs(shape.vx)
  }

  if (shape.y < band.top + radius) {
    shape.y = band.top + radius
    shape.vy = Math.abs(shape.vy)
  } else if (shape.y > band.bottom - radius) {
    shape.y = band.bottom - radius
    shape.vy = -Math.abs(shape.vy)
  }
}

function makeShapeInBand(band: Band, width: number, viewportWidth: number, viewportHeight: number): Shape {
  const caps = getShapeCaps(viewportWidth, viewportHeight)
  const w = Math.min((0.1 + Math.random() * 0.22) * viewportWidth, caps.maxW)
  const h = Math.min((0.09 + Math.random() * 0.15) * viewportHeight, caps.maxH)
  const radius = Math.hypot(w, h) / 2
  const minY = band.top + radius
  const maxY = band.bottom - radius
  const angle = Math.random() * Math.PI * 2
  const speed = (6 + Math.random() * 8) * band.speed
  return {
    x: radius + Math.random() * Math.max(1, width - radius * 2),
    y: maxY > minY ? minY + Math.random() * (maxY - minY) : (band.top + band.bottom) / 2,
    w,
    h,
    rot: (Math.random() * 2 - 1) * 0.17,
    rotSpeed: (Math.random() * 2 - 1) * 0.015 * band.speed,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    baseSpeed: speed,
    tone: TONES[Math.floor(Math.random() * TONES.length)],
    alpha: 0.055 + Math.random() * 0.035,
    band: band.index,
  }
}

function fits(shapes: Shape[], candidate: Shape): boolean {
  return !shapes.some(other => collision(candidate, other) !== null)
}

function addShape(shapes: Shape[], band: Band, width: number, height: number): boolean {
  for (let attempt = 0; attempt < 240; attempt++) {
    const candidate = makeShapeInBand(band, width, width, height)
    if (fits(shapes, candidate)) {
      shapes.push(candidate)
      return true
    }
  }
  return false
}

function createShapes(bands: Band[], width: number, height: number): Shape[] {
  const shapes: Shape[] = []
  for (const band of bands) {
    const target = getSectionCount(band, width)
    for (let count = 0; count < target; count++) {
      if (!addShape(shapes, band, width, height)) {
        break
      }
    }
  }
  return shapes
}

function applyCounts(shapes: Shape[], bands: Band[], width: number, height: number) {
  const caps = getShapeCaps(width, height)
  for (const shape of shapes) {
    shape.w = Math.min(shape.w, caps.maxW)
    shape.h = Math.min(shape.h, caps.maxH)
  }

  for (const band of bands) {
    const target = getSectionCount(band, width)
    const section = shapes.filter(shape => shape.band === band.index)
    if (section.length === target) {
      continue
    }

    for (let index = shapes.length - 1; index >= 0; index--) {
      if (shapes[index].band === band.index) {
        shapes.splice(index, 1)
      }
    }

    for (let count = 0; count < target; count++) {
      if (!addShape(shapes, band, width, height)) {
        break
      }
    }
  }

  return shapes
}

function step(
  shapes: Shape[],
  bands: Band[],
  dt: number,
  width: number,
  scroll: number,
  height: number,
  pointer: Point | null,
) {
  const active = activeBands(bands, scroll, height)
  const home = active.has(0) ? pointer : null

  for (const shape of shapes) {
    if (!active.has(shape.band)) {
      continue
    }

    if (home && shape.band === 0) {
      const distance = distanceToShape(shape, home.x, home.y)
      if (distance < POINTER_RADIUS) {
        const dx = shape.x - home.x
        const dy = shape.y - home.y
        const centerDistance = Math.hypot(dx, dy)
        if (centerDistance > 0) {
          const falloff = 1 - distance / POINTER_RADIUS
          const push = POINTER_FORCE * falloff * falloff * dt
          shape.vx += (dx / centerDistance) * push
          shape.vy += (dy / centerDistance) * push
          const speed = Math.hypot(shape.vx, shape.vy)
          if (speed > MAX_SPEED) {
            const scale = MAX_SPEED / speed
            shape.vx *= scale
            shape.vy *= scale
          }
        }
      }
    }

    shape.x += shape.vx * dt
    shape.y += shape.vy * dt
    shape.rot += shape.rotSpeed * dt
  }

  resolveAll(shapes, MAX_RESOLVE_ITERATIONS, active)

  const lookup = new Map(bands.map(band => [band.index, band]))
  for (const shape of shapes) {
    if (!active.has(shape.band)) {
      continue
    }
    const band = lookup.get(shape.band)
    if (band) {
      keepInBand(shape, band, width)
    }
  }

  for (const shape of shapes) {
    if (shape.band !== 0) {
      continue
    }
    const speed = Math.hypot(shape.vx, shape.vy)
    if (speed > shape.baseSpeed) {
      const next = shape.baseSpeed + (speed - shape.baseSpeed) * Math.max(0, 1 - POINTER_DECAY * dt)
      const scale = next / speed
      shape.vx *= scale
      shape.vy *= scale
    }
  }
}

function draw(ctx: CanvasRenderingContext2D, shapes: Shape[], scroll: number, width: number, height: number) {
  ctx.clearRect(0, 0, width, height)

  for (const shape of shapes) {
    const y = shape.y - scroll
    if (
      shape.x + shape.w < -80 ||
      shape.x - shape.w > width + 80 ||
      y + shape.h < -80 ||
      y - shape.h > height + 80
    ) {
      continue
    }

    writeVertices(shape, drawPoints)
    ctx.beginPath()
    for (let index = 0; index < 4; index++) {
      const px = drawPoints[index].x
      const py = drawPoints[index].y - scroll
      if (index === 0) {
        ctx.moveTo(px, py)
      } else {
        ctx.lineTo(px, py)
      }
    }
    ctx.closePath()
    ctx.globalAlpha = shape.alpha
    ctx.fillStyle = shape.tone
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

export function Backdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      return
    }

    let width = window.innerWidth
    let height = window.innerHeight
    let bands = getBands()
    let shapes = createShapes(bands, width, height)
    let raf = 0
    let last = 0
    let resizeTimer = 0
    let resizeScheduled = false
    let pointerX: number | null = null
    let pointerY: number | null = null
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    resolveAll(shapes, 8)

    const drawAll = () => draw(ctx, shapes, window.scrollY, width, height)

    const syncSize = () => {
      resizeScheduled = false
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      bands = getBands()
      shapes = applyCounts(shapes, bands, width, height)
      const lookup = new Map(bands.map(band => [band.index, band]))
      for (const shape of shapes) {
        const band = lookup.get(shape.band)
        if (band) {
          keepInBand(shape, band, width)
        }
      }
      drawAll()
    }

    const scheduleSync = () => {
      if (resizeScheduled) {
        return
      }
      resizeScheduled = true
      resizeTimer = window.setTimeout(syncSize, RESIZE_DEBOUNCE_MS)
    }

    const frame = (now: number) => {
      if (window.innerWidth !== width || window.innerHeight !== height) {
        scheduleSync()
      }
      if (!last) {
        last = now
      }
      const dt = Math.min(0.04, (now - last) / 1000)
      last = now
      const pointer =
        pointerX === null || pointerY === null
          ? null
          : {x: pointerX, y: pointerY + window.scrollY}
      step(shapes, bands, dt, width, window.scrollY, height, pointer)
      drawAll()
      raf = requestAnimationFrame(frame)
    }

    const onScroll = () => {
      if (reduced) {
        drawAll()
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return
      }
      pointerX = event.clientX
      pointerY = event.clientY
    }

    const onPointerLeave = () => {
      pointerX = null
      pointerY = null
    }

    syncSize()
    if (!reduced) {
      raf = requestAnimationFrame(frame)
    }

    window.addEventListener('scroll', onScroll, {passive: true})
    window.addEventListener('resize', scheduleSync)
    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, {passive: true})
      document.addEventListener('pointerleave', onPointerLeave)
    }

    return () => {
      cancelAnimationFrame(raf)
      if (resizeTimer) {
        window.clearTimeout(resizeTimer)
      }
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', scheduleSync)
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <div className="backdrop" aria-hidden="true">
      <canvas className="backdrop-canvas" ref={canvasRef} />
    </div>
  )
}
