<template>
  <canvas ref="canvasRef" class="bg-canvas" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref<HTMLCanvasElement>()
let ctx: CanvasRenderingContext2D | null = null
let animId = 0
let W = 0
let H = 0

/* ──────────── Types ──────────── */
interface ThreadParticle {
  startX: number; startY: number
  endX: number; endY: number
  ctrlBiasX: number; ctrlBiasY: number
  phase: number; speed: number
  amp: number; ampY: number
  active: boolean
  pulse: number       // 0..1 progress along thread
  pulseSpeed: number
  alpha: number       // current alpha
  targetAlpha: number // desired alpha
  hue: number         // 200-230 for blue range
}

interface Spark {
  x: number; y: number
  vx: number; vy: number
  life: number; maxLife: number
}

/* ──────────── State ──────────── */
const threads: ThreadParticle[] = []
const sparks: Spark[] = []
const THREAD_COUNT = 70

/* ──────────── Noise (multi-frequency) ──────────── */
function noise2D(x: number, y: number): number {
  return (
    Math.sin(x * 1.3 + y * 0.7) * 0.5 +
    Math.sin(x * 3.1 - y * 2.3) * 0.25 +
    Math.sin(x * 5.7 + y * 4.1) * 0.125 +
    Math.sin(x * 11.3 - y * 8.9) * 0.0625 +
    Math.sin(x * 0.4 + y * 0.6) * 0.4
  )
}

/* ──────────── Pool center ──────────── */
function poolX() { return W * 0.38 }
function poolY() { return H * 0.88 }

/* ──────────── Init ──────────── */
function initScene() {
  threads.length = 0
  sparks.length = 0

  const px = poolX()
  const py = poolY()
  const spreadX = W * 0.25
  const spreadY = H * 0.45

  for (let i = 0; i < THREAD_COUNT; i++) {
    const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 0.8
    const dist = 0.3 + Math.random() * 0.5
    const endX = px + Math.cos(angle) * spreadX * (0.5 + Math.random() * 0.5)
    const endY = py - spreadY * dist + (Math.random() - 0.5) * spreadY * 0.2

    threads.push({
      startX: px + (Math.random() - 0.5) * W * 0.08,
      startY: py - H * 0.02 + (Math.random() - 0.5) * H * 0.02,
      endX, endY,
      ctrlBiasX: (Math.random() - 0.5) * W * 0.12,
      ctrlBiasY: -H * (0.18 + Math.random() * 0.2),
      phase: Math.random() * Math.PI * 2,
      speed: 0.0006 + Math.random() * 0.0008,
      amp: 30 + Math.random() * 60,
      ampY: 20 + Math.random() * 40,
      active: Math.random() < 0.25,
      pulse: Math.random(),
      pulseSpeed: 0.001 + Math.random() * 0.002,
      alpha: 0.04 + Math.random() * 0.06,
      targetAlpha: 0.04 + Math.random() * 0.06,
      hue: 200 + Math.random() * 30,
    })
  }
}

function emitSpark() {
  const px = poolX()
  const py = poolY()
  const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 0.6
  const speed = 1 + Math.random() * 2
  sparks.push({
    x: px + (Math.random() - 0.5) * W * 0.04,
    y: py,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    maxLife: 60 + Math.random() * 80,
  })
  if (sparks.length > 30) sparks.shift()
}

/* ──────────── Resize ──────────── */
function resize() {
  const cvs = canvasRef.value!
  const dpr = window.devicePixelRatio || 1
  W = window.innerWidth
  H = window.innerHeight
  cvs.width = W * dpr
  cvs.height = H * dpr
  cvs.style.cssText = `width:${W}px;height:${H}px`
  ctx = cvs.getContext('2d')!
  ctx.scale(dpr, dpr)
  initScene()
}

/* ═══════════════════════════════════════
   DRAWING
   ═══════════════════════════════════════ */

let time = 0

function drawBackground() {
  if (!ctx) return
  const g = ctx.createRadialGradient(W * 0.38, H * 0.88, 0, W * 0.38, H * 0.88, Math.max(W, H) * 0.8)
  g.addColorStop(0, '#0f1528')
  g.addColorStop(0.5, '#0b0f1e')
  g.addColorStop(1, '#060812')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

function drawPoolGlow() {
  if (!ctx) return
  const px = poolX()
  const py = poolY()

  // Outer pool glow
  const breath = 0.85 + 0.15 * Math.sin(time * 0.0003)
  const g1 = ctx.createRadialGradient(px, py, 0, px, py, W * 0.35 * breath)
  g1.addColorStop(0, 'rgba(110,200,255,0.04)')
  g1.addColorStop(0.3, 'rgba(110,200,255,0.02)')
  g1.addColorStop(0.6, 'rgba(255,180,100,0.015)')
  g1.addColorStop(1, 'rgba(255,180,100,0)')
  ctx.fillStyle = g1
  ctx.beginPath()
  ctx.ellipse(px, py, W * 0.35 * breath, H * 0.06 * breath, 0, 0, Math.PI * 2)
  ctx.fill()

  // Inner warm core
  const g2 = ctx.createRadialGradient(px, py - H * 0.01, 0, px, py - H * 0.01, W * 0.12)
  g2.addColorStop(0, 'rgba(255,200,150,0.03)')
  g2.addColorStop(0.5, 'rgba(110,200,255,0.02)')
  g2.addColorStop(1, 'rgba(110,200,255,0)')
  ctx.fillStyle = g2
  ctx.beginPath()
  ctx.ellipse(px, py, W * 0.12, H * 0.025, 0, 0, Math.PI * 2)
  ctx.fill()
}

function getThreadEnd(t: ThreadParticle) {
  const n = noise2D(t.endX * 0.005 + time * 0.00005, t.endY * 0.005 + t.phase)
  const nx = t.endX + Math.sin(time * t.speed + t.phase) * t.amp * 0.3
  const ny = t.endY + Math.sin(time * t.speed * 0.7 + t.phase * 1.3) * t.ampY * 0.3
  return { x: nx, y: ny }
}

function getCtrlPoint(t: ThreadParticle, ex: number, ey: number) {
  const n = noise2D(ex * 0.003 + time * 0.0001, ey * 0.003 + t.phase * 2)
  const cx = (t.startX + ex) / 2 + t.ctrlBiasX + n * t.amp
  const cy = (t.startY + ey) / 2 + t.ctrlBiasY + Math.sin(time * t.speed * 1.5 + t.phase) * t.ampY * 0.5
  return { x: cx, y: cy }
}

function drawThreads() {
  if (!ctx) return
  const c = ctx

  for (const t of threads) {
    const { x: ex, y: ey } = getThreadEnd(t)
    const cp = getCtrlPoint(t, ex, ey)

    // Gradually fade active/inactive
    const idleAlpha = 0.04 + 0.06 * (0.5 + 0.5 * Math.sin(time * 0.0004 + t.phase))
    t.targetAlpha = t.active ? 0.15 + 0.1 * (0.5 + 0.5 * Math.sin(time * 0.001 + t.phase * 0.5)) : idleAlpha
    t.alpha += (t.targetAlpha - t.alpha) * 0.02

    // Thread body glow
    c.save()
    c.shadowColor = `hsla(${t.hue}, 80%, 70%, 0.15)`
    c.shadowBlur = 8
    c.strokeStyle = `hsla(${t.hue}, 70%, 65%, ${t.alpha})`
    c.lineWidth = 1.2
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(t.startX, t.startY)
    c.bezierCurveTo(cp.x, cp.y, cp.x + (ex - cp.x) * 0.5, cp.y + (ey - cp.y) * 0.5, ex, ey)
    c.stroke()

    // Bright core line
    c.shadowBlur = 0
    c.strokeStyle = `hsla(${t.hue}, 60%, 80%, ${t.alpha * 0.3})`
    c.lineWidth = 0.6
    c.beginPath()
    c.moveTo(t.startX, t.startY)
    c.bezierCurveTo(cp.x, cp.y, cp.x + (ex - cp.x) * 0.5, cp.y + (ey - cp.y) * 0.5, ex, ey)
    c.stroke()
    c.restore()

    // Pulse for active threads
    if (t.active) {
      t.pulse += t.pulseSpeed
      if (t.pulse > 1) { t.pulse = 0 }

      // Position along bezier
      const p = t.pulse
      const mt = 1 - p
      const cpx = cp.x + (ex - cp.x) * 0.5
      const cpy = cp.y + (ey - cp.y) * 0.5
      const px = mt * mt * mt * t.startX + 3 * mt * mt * p * cp.x + 3 * mt * p * p * cpx + p * p * p * ex
      const py2 = mt * mt * mt * t.startY + 3 * mt * mt * p * cp.y + 3 * mt * p * p * cpy + p * p * p * ey

      const pulseBright = 0.6 + 0.4 * Math.sin(p * Math.PI)

      c.save()
      c.shadowColor = `hsla(${t.hue}, 90%, 85%, ${pulseBright * 0.6})`
      c.shadowBlur = 20
      c.fillStyle = `hsla(${t.hue}, 80%, 90%, ${pulseBright * 0.9})`
      c.beginPath()
      c.arc(px, py2, 1.5 + pulseBright, 0, Math.PI * 2)
      c.fill()

      // Trail behind pulse
      c.shadowBlur = 8
      c.fillStyle = `hsla(${t.hue}, 70%, 80%, ${pulseBright * 0.25})`
      c.beginPath()
      c.arc(px, py2, 3.5 + pulseBright * 2, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }
  }
}

function drawSparks() {
  if (!ctx) return
  const c = ctx

  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]
    s.x += s.vx
    s.y += s.vy
    s.vy += 0.02
    s.life++

    const progress = s.life / s.maxLife
    const alpha = 1 - progress

    if (alpha <= 0) { sparks.splice(i, 1); continue }

    c.save()
    c.shadowColor = 'rgba(255, 180, 100, 0.5)'
    c.shadowBlur = 8
    c.fillStyle = `rgba(255, 200, 150, ${alpha * 0.8})`
    c.beginPath()
    c.arc(s.x, s.y, 1.2 * (1 - progress), 0, Math.PI * 2)
    c.fill()
    c.restore()
  }
}

function drawVignette() {
  if (!ctx) return
  const g = ctx.createRadialGradient(W * 0.4, H * 0.5, 0, W * 0.4, H * 0.5, Math.max(W, H) * 0.7)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(0.6, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,0,0,0.45)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
}

/* ═══════════════════════════════════════
   MAIN LOOP
   ═══════════════════════════════════════ */

function animate(t: number) {
  if (!ctx) return
  time = t
  const c = ctx
  c.clearRect(0, 0, W, H)

  drawBackground()
  drawPoolGlow()

  // Randomly toggle thread activity
  if (Math.random() < 0.005) {
    const idx = Math.floor(Math.random() * threads.length)
    threads[idx].active = !threads[idx].active
    if (threads[idx].active) threads[idx].pulse = 0
  }

  // Emit sparks occasionally
  if (Math.random() < 0.03) emitSpark()

  drawThreads()
  drawSparks()
  drawVignette()

  animId = requestAnimationFrame(animate)
}

/* ── Lifecycle ── */
onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
  animId = requestAnimationFrame(animate)
})

onUnmounted(() => {
  cancelAnimationFrame(animId)
  window.removeEventListener('resize', resize)
})
</script>

<style scoped>
.bg-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  pointer-events: none;
}
</style>
