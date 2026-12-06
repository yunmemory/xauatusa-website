import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import posterWide from '@/assets/gate-poster-wide.webp'
import posterTall from '@/assets/gate-poster-tall.webp'
import { content } from '@/content'
import { EASE } from '@/fx'
import type { GateApi } from '@/gate3d'

type C = (typeof content)['zh']

const DISPLAY = '"XAUAT Display", "Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", Georgia, serif'

/**
 * First screen: the west gate at dusk, as a model you can turn. Scrolling walks
 * the camera through an arch and up to the night sky of the next section.
 * A still of the same scene shows until the 3D scene is ready, and stays if WebGL is unavailable.
 */
export function HeroGate({ c, isZh }: { c: C; isZh: boolean }) {
  const track = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const api = useRef<GateApi | null>(null)
  const dragFrom = useRef<number | null>(null)
  const prefersReduce = !!useReducedMotion()
  const [live, setLive] = useState(false)
  const [failed, setFailed] = useState(false)
  // Without WebGL there is nothing to walk through, so the hero is a single still screen.
  const reduce = prefersReduce || failed
  const bare = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('gate-still')

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  // One spring drives the camera and the title together, so a wheel click glides instead of stepping.
  const walk = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 })
  const textOpacity = useTransform(walk, [0, 0.16], [1, 0])
  const textY = useTransform(walk, [0, 0.2], [0, -70])
  const textEvents = useTransform(walk, (v) => (v > 0.1 ? 'none' : 'auto'))
  const hintOpacity = useTransform(walk, [0, 0.06], [1, 0])
  // The dissolve follows the raw scroll position: it has to be complete the moment the next section arrives.
  const nightOpacity = useTransform(scrollYProgress, [0.84, 1], [0, 1])

  useEffect(() => {
    let cancelled = false
    let off: (() => void) | undefined
    const el = canvas.current
    if (!el) return
    import('@/gate3d')
      .then((m) => {
        if (cancelled) return
        try {
          const scene = m.createGateScene(el, {
            reduce: prefersReduce,
            name: content.zh.hero.gateName,
            latin: "Xi'an University of Architecture and Technology",
            fontFamily: DISPLAY,
            onFirstFrame: () => setLive(true),
          })
          api.current = scene
          if (!prefersReduce) {
            scene.setProgress(walk.get())
            off = walk.on('change', (v) => scene.setProgress(v))
          }
        } catch {
          setFailed(true)
        }
      })
      .catch(() => setFailed(true))
    return () => {
      cancelled = true
      off?.()
      api.current?.dispose()
      api.current = null
    }
  }, [prefersReduce, walk])

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    if (dragFrom.current !== null) {
      api.current?.drag((e.clientX - dragFrom.current) / r.width)
      dragFrom.current = e.clientX
    } else if (e.pointerType === 'mouse') {
      api.current?.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    }
  }
  const endDrag = () => {
    dragFrom.current = null
  }

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: EASE, delay },
  })

  return (
    <section ref={track} id="top" className={`relative bg-[#0b1226] ${reduce ? 'h-[100svh]' : 'h-[240svh]'}`}>
      <div
        className="sticky top-0 h-[100svh] touch-pan-y select-none overflow-hidden"
        onPointerMove={onMove}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('a')) return
          dragFrom.current = e.clientX
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => {
          endDrag()
          api.current?.setPointer(0, 0)
        }}
      >
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />
          <img src={posterWide} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <canvas
          ref={canvas}
          role="img"
          aria-label={c.hero.gateAlt}
          className={`absolute inset-0 h-full w-full cursor-grab transition-opacity duration-1000 active:cursor-grabbing ${live ? 'opacity-100' : 'opacity-0'}`}
        />
        {/* top scrim so the title reads against the sky */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[46%] bg-gradient-to-b from-[#070d1f]/75 via-[#070d1f]/25 to-transparent" />

        {!bare && (
          <motion.div
            style={reduce ? undefined : { opacity: textOpacity, y: textY, pointerEvents: textEvents }}
            className="absolute inset-x-0 top-0 flex flex-col items-center px-5 pt-[max(76px,10svh)] text-center [@media(max-height:520px)]:pt-[64px]"
          >
            <motion.img
              {...rise(0.1)}
              src={seal}
              alt=""
              width={1400}
              height={1400}
              className="h-[min(60px,8.5svh)] w-[min(60px,8.5svh)] drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] sm:h-[min(72px,8.5svh)] sm:w-[min(72px,8.5svh)] [@media(max-height:520px)]:hidden"
              draggable={false}
            />
            <h1 className="mt-[2.4svh]">
              <motion.span
                {...rise(0.25)}
                className={`block font-medium text-brand-gold ${isZh ? 'text-[19px] tracking-[0.34em] sm:text-[26px]' : 'text-[15px] tracking-[0.06em] sm:text-[21px]'}`}
                style={isZh ? { marginRight: '-0.34em' } : undefined}
              >
                {c.hero.titleTop}
              </motion.span>
              <motion.span
                {...rise(0.4)}
                className={`text-gradient-gold mt-2 block font-black leading-[1.1] ${
                  isZh ? 'text-[clamp(50px,min(13.5vw,12.5svh),124px)] tracking-[0.06em]' : 'text-[clamp(34px,min(7.6vw,9svh),84px)] tracking-[-0.01em]'
                }`}
                style={{ fontFamily: DISPLAY, ...(isZh ? { marginRight: '-0.06em' } : {}) }}
              >
                {c.hero.titleBottom}
              </motion.span>
            </h1>
            <motion.p {...rise(0.6)} className="mt-3 text-[12px] font-medium uppercase tracking-[0.3em] text-brand-apricot/70 sm:text-[13px] [@media(max-height:520px)]:hidden">
              {c.nameEn}
            </motion.p>
            <motion.p {...rise(0.75)} className="mt-[1.8svh] inline-flex items-center gap-2.5 text-[15px] text-brand-ivory/90 sm:text-[17px]">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
              {c.hero.status}
            </motion.p>
          </motion.div>
        )}

        {!bare && (
          <motion.div
            style={reduce ? undefined : { opacity: textOpacity, pointerEvents: textEvents }}
            className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-[max(22px,3.2svh)]"
          >
            <motion.div {...rise(0.95)} className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <a
                href="#join"
                className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-8 py-3.5 text-[18px] font-semibold text-brand-ink [@media(max-height:520px)]:py-2 shadow-[0_14px_40px_-12px_rgba(200,155,90,0.8)] transition-all duration-300 hover:bg-[#e2bb7e] active:scale-[0.97]"
              >
                {c.hero.ctaJoin}
              </a>
              <a href="#founding" className="group inline-flex items-center gap-1 text-[18px] font-medium text-brand-ivory transition-colors hover:text-brand-gold">
                {c.hero.ctaFounding}
                <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </motion.div>
            {!reduce && (
              <motion.div style={{ opacity: hintOpacity }} className="mt-5 flex items-center gap-2 text-[14px] text-brand-apricot/70 [@media(max-height:520px)]:hidden">
                <ChevronDown className="h-4 w-4" style={{ animation: 'bob 2s ease-in-out infinite' }} />
                {c.hero.scroll}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* the last stretch of the walk dissolves into the night sky of the next section */}
        {!reduce && (
          <motion.div
            style={{ opacity: nightOpacity, background: 'radial-gradient(120% 200% at 50% 100%, #24375c 0%, #152038 45%, #0b111f 100%)' }}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>
    </section>
  )
}
