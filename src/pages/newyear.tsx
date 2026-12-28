import { useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import cut2000 from '@/assets/gate/west-gate-night-cut-2000.webp'
import cut3200 from '@/assets/gate/west-gate-night-cut-3200.webp'
import seal from '@/assets/seal-hd.webp'
import type { content } from '@/content'
import { EASE, Reveal, Twinkles } from '@/fx'
import { CopyLink } from '@/news-sections'
import { href, mount } from '@/site'

type C = (typeof content)['zh']

const DISPLAY = '"XAUAT New Year", "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", Georgia, serif'

/* ------------------------------------------------------------------ */
/* Fireworks                                                           */
/* ------------------------------------------------------------------ */

const COLORS = ['233,201,145', '245,227,206', '226,128,92', '200,155,90', '150,184,236']
type Spark = { x: number; y: number; trail: number[]; vx: number; vy: number; age: number; life: number; c: string; w: number }
type Shell = { x: number; y: number; vy: number; top: number; c: string }

/** Bursts over the wall every couple of seconds, and one wherever the sky is tapped. */
function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let sparks: Spark[] = []
    let shells: Shell[] = []
    let raf = 0
    let last = 0
    let next = 0.9
    let visible = true
    const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)]

    const measure = () => {
      const r = cv.getBoundingClientRect()
      w = r.width
      h = r.height
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const burst = (x: number, y: number, c: string) => {
      const n = w < 640 ? 70 : 110
      const v = Math.min(w, h) * (0.24 + Math.random() * 0.12)
      const tip = pick()
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1
        const s = v * (i % 3 === 0 ? 0.55 : 1) * (0.86 + Math.random() * 0.2)
        sparks.push({ x, y, trail: [x, y], vx: Math.cos(a) * s, vy: Math.sin(a) * s, age: 0, life: 1.5 + Math.random() * 0.9, c: i % 3 === 0 ? tip : c, w: 1.1 + Math.random() * 0.9 })
      }
    }

    const step = (dt: number) => {
      next -= dt
      if (next <= 0) {
        // clear of the words: to either side of them on wide screens, below them on upright ones
        const tall = h > w
        const side = tall ? 0.14 + Math.random() * 0.6 : Math.random() < 0.5 ? 0.07 + Math.random() * 0.18 : 0.77 + Math.random() * 0.17
        const top = h * (tall ? 0.44 + Math.random() * 0.1 : 0.14 + Math.random() * 0.22)
        shells.push({ x: w * side, y: h * 0.72, vy: -Math.sqrt(2 * h * 0.5 * (h * 0.72 - top)), top, c: pick() })
        next = 1.5 + Math.random() * 1.6
      }
      shells = shells.filter((s) => {
        s.vy += h * 0.5 * dt
        s.y += s.vy * dt
        if (s.vy > -h * 0.06) {
          burst(s.x, s.y, s.c)
          return false
        }
        return true
      })
      const drag = Math.exp(-1.9 * dt)
      for (const p of sparks) {
        p.age += dt
        p.vx *= drag
        p.vy = p.vy * drag + h * 0.085 * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.trail.push(p.x, p.y)
        if (p.trail.length > 18) p.trail.splice(0, 2)
      }
      sparks = sparks.filter((p) => p.age < p.life)
    }

    const paint = () => {
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'
      for (const s of shells) {
        ctx.strokeStyle = `rgba(${s.c},0.55)`
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(s.x, s.y - s.vy * 0.045)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()
      }
      for (const p of sparks) {
        const k = 1 - p.age / p.life
        const n = p.trail.length / 2
        ctx.lineWidth = p.w * (0.5 + k * 0.7)
        // three strokes along the tail, brighter toward the head
        for (let part = 0; part < 3; part++) {
          const from = Math.floor((part * (n - 1)) / 3)
          const to = Math.floor(((part + 1) * (n - 1)) / 3)
          if (to <= from) continue
          ctx.strokeStyle = `rgba(${p.c},${Math.min(1, k * 1.5) * (0.16 + part * 0.4)})`
          ctx.beginPath()
          ctx.moveTo(p.trail[from * 2], p.trail[from * 2 + 1])
          for (let i = from + 1; i <= to; i++) ctx.lineTo(p.trail[i * 2], p.trail[i * 2 + 1])
          ctx.stroke()
        }
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(0.04, last ? (now - last) / 1000 : 0.016)
      last = now
      step(dt)
      paint()
      if (visible) raf = requestAnimationFrame(loop)
    }

    /** A still picture for people who asked for less motion. */
    const still = () => {
      sparks = []
      burst(w * (h > w ? 0.35 : 0.15), h * (h > w ? 0.46 : 0.26), COLORS[0])
      if (w > h) burst(w * 0.86, h * 0.2, COLORS[2])
      for (let i = 0; i < 48; i++) {
        next = 9
        step(0.016)
      }
      paint()
    }

    const start = () => {
      measure()
      if (reduce) still()
    }
    start()
    if (!reduce) raf = requestAnimationFrame(loop)

    const ro = new ResizeObserver(start)
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      const was = visible
      visible = e.isIntersecting
      if (visible && !was && !reduce) {
        last = 0
        raf = requestAnimationFrame(loop)
      }
    })
    io.observe(cv)
    const section = cv.closest('section')
    const tap = (e: MouseEvent) => {
      if (reduce || (e.target as HTMLElement).closest('a,button')) return
      const r = cv.getBoundingClientRect()
      burst(e.clientX - r.left, e.clientY - r.top, pick())
    }
    section?.addEventListener('click', tap)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      section?.removeEventListener('click', tap)
    }
  }, [reduce])

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}

/* ------------------------------------------------------------------ */
/* New York behind the wall                                            */
/* ------------------------------------------------------------------ */

/** x, width, height above the wall, in the photograph's pixels. The wall's top edge is row 320. */
const BLOCKS: [number, number, number][] = [
  [596, 54, 92], [654, 40, 136], [698, 58, 104], [850, 46, 150], [900, 62, 112], [966, 40, 172], [1010, 56, 126],
  [1070, 44, 186], [1118, 60, 140], [1182, 48, 208], [1234, 56, 156], [1294, 40, 118], [1410, 44, 196], [1458, 58, 142], [1520, 42, 170], [1566, 60, 100],
]

function Skyline() {
  const y = 326
  const lit: [number, number, number][] = []
  let seed = 2027
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const [x, w, hh] of BLOCKS) {
    for (let r = y - hh + 10; r < y - 8; r += 11) for (let cx = x + 6; cx < x + w - 6; cx += 8) if (rand() < 0.3) lit.push([cx, r, 0.25 + rand() * 0.6])
  }
  return (
    <svg viewBox="0 0 2000 930" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="ny-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#22365f" />
          <stop offset="1" stopColor="#101c3a" />
        </linearGradient>
        <linearGradient id="ny-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4d6ea6" />
          <stop offset="1" stopColor="#7d9bcb" />
        </linearGradient>
        <linearGradient id="ny-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35528a" />
          <stop offset="1" stopColor="#223a68" />
        </linearGradient>
      </defs>
      <g fill="url(#ny-b)">
        {BLOCKS.map(([x, w, hh]) => (
          <rect key={x} x={x} y={y - hh} width={w} height={hh} />
        ))}
        {/* a stepped 1930s tower with a mast, on the left */}
        <path transform="translate(-56 0)" d={`M758 ${y}V${y - 150}h12v-46h10v-30h9v-14h6v-22h3v-40h2v40h3v22h6v14h9v30h10v46h12V${y}z`} />
      </g>
      <g fill="#f0cf96">
        {lit.map(([x, r, o]) => (
          <rect key={`${x}-${r}`} x={x} y={r} width="3" height="4.5" opacity={o} />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={i} x={720 + (i % 4) * 13} y={y - 138 + Math.floor(i / 4) * 40} width="3" height="4.5" opacity="0.6" />
        ))}
        <path d={`M733 ${y - 240}h22v14h-22z`} opacity="0.75" />
      </g>
      {/* One World Trade Center: a square shaft whose corners are cut into long triangles */}
      <path d={`M1332 ${y}V${y - 60}L1346 ${y - 372}H1390L1404 ${y - 60}V${y}z`} fill="url(#ny-r)" />
      <path d={`M1332 ${y - 60}L1346 ${y - 372}L1386 ${y - 60}z`} fill="#3f5f98" />
      <path d={`M1346 ${y - 372}H1390L1386 ${y - 60}z`} fill="url(#ny-l)" />
      <path d={`M1346 ${y - 378}h44v7h-44z`} fill="#dce6f6" opacity="0.85" />
      <path d={`M1366 ${y - 378}L1367.4 ${y - 500}h1.2L1370 ${y - 378}z`} fill="#dce6f6" />
      <circle cx="1368" cy={y - 502} r="3.4" fill="#fff" />
      <circle cx="1368" cy={y - 502} r="13" fill="#fff" opacity="0.16" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* The card                                                            */
/* ------------------------------------------------------------------ */

function Card({ c, isZh }: { c: C; isZh: boolean }) {
  const t = c.newyear
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.1, ease: EASE, delay },
  })
  return (
    <section data-dark className="ny relative h-[100svh] min-h-[360px] overflow-hidden text-brand-ivory">
      <div className="absolute inset-x-0 top-0 h-[60%]">
        <Twinkles count={60} />
      </div>
      <Fireworks />
      <div className="ny-stage pointer-events-none">
        <Skyline />
        <img src={cut3200} srcSet={`${cut2000} 2000w, ${cut3200} 3200w`} sizes="max(100vw, 108vh)" alt={isZh ? '夜色中的西安建筑科技大学西大门，门后是纽约的天际线' : 'The west gate of XAUAT at night, with the New York skyline behind it'} className="absolute inset-0 h-full w-full" draggable={false} />
      </div>

      <div className="pointer-events-none relative mx-auto flex max-w-3xl flex-col items-center px-5 pt-[max(76px,10.5svh)] text-center">
        <motion.p {...rise(0.15)} className="text-[24px] font-semibold tabular-nums tracking-[0.42em] text-brand-gold [text-indent:0.42em] sm:text-[30px]">
          {t.year}
        </motion.p>
        <motion.h1
          {...rise(0.3)}
          className={`text-gradient-gold mt-1 font-black leading-[1.2] ${isZh ? 'text-[min(19vw,12.5svh)] tracking-[0.05em] [text-indent:0.05em] sm:text-[min(7.2vw,13svh)]' : 'text-[min(11.5vw,9svh)] tracking-[-0.02em] sm:text-[min(4.7vw,11svh)]'}`}
          style={{ fontFamily: isZh ? DISPLAY : 'Georgia, serif' }}
        >
          {t.title}
        </motion.h1>
        <motion.p {...rise(0.5)} className="mt-3 text-[16px] leading-[1.7] text-brand-ivory/90 sm:text-[19px]">
          {t.sub.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </motion.p>
      </div>

      <motion.div {...rise(1)} className="absolute inset-x-0 bottom-[max(18px,2.6svh)] flex flex-col items-center">
        <a href="#letter" className="inline-flex flex-col items-center gap-0.5 px-5 py-2 text-[15px] text-brand-ivory/85 transition-colors hover:text-brand-gold [text-shadow:0_1px_8px_rgba(5,10,26,0.9)]">
          {t.more}
          <ChevronDown className="h-5 w-5 animate-[bob_2.4s_ease-in-out_infinite]" />
        </a>
      </motion.div>
    </section>
  )
}

function Letter({ c, isZh }: { c: C; isZh: boolean }) {
  const t = c.newyear
  return (
    <section id="letter" className="bg-brand-ivory py-20 sm:py-32">
      <div className="mx-auto max-w-[680px] px-6 sm:px-8">
        <Reveal>
          <p className="text-[22px] font-semibold leading-[1.6] text-brand-ink sm:text-[26px]">{t.greet}</p>
          {t.body.map((p) => (
            <p key={p} className={`mt-6 text-[18px] text-brand-ink/85 sm:text-[20px] ${isZh ? 'leading-[2]' : 'leading-[1.8]'}`}>
              {p}
            </p>
          ))}
          <div className="mt-12 flex items-center justify-end gap-4">
            <div className="text-right">
              <p className="text-[17px] font-semibold text-brand-ink sm:text-[18px]">{t.sign}</p>
              <p className="mt-0.5 text-[15px] text-brand-stone">{t.date}</p>
            </div>
            <img src={seal} alt="" width={64} height={64} className="h-16 w-16" />
          </div>
        </Reveal>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-brand/15 pt-8">
          <CopyLink url="https://xauatusa.org/2027/" c={c} />
          <a href={href('news')} className="group inline-flex items-center gap-1 text-[17px] font-medium text-brand transition-colors duration-200 hover:text-brand-deep">
            {c.news.all}
            <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  )
}

mount('newyear', (c, isZh) => (
  <>
    <Card c={c} isZh={isZh} />
    <Letter c={c} isZh={isZh} />
  </>
))
