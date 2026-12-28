import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import meta from '@/assets/spring/pieces.json'
import stillTall from '@/assets/spring/still-tall.webp'
import stillWide from '@/assets/spring/still-wide.webp'
import type { content } from '@/content'
import { EASE } from '@/fx'
import { href } from '@/site'
import { startSpring, type Piece, type Spring } from '@/spring-scene'

type C = (typeof content)['zh']

const files = import.meta.glob<string>(['./assets/spring/*.webp', '!./assets/spring/still-*.webp'], { eager: true, import: 'default' })
const pieces = meta as unknown as Record<string, Piece>
const src: Record<string, string> = Object.fromEntries(Object.entries(files).map(([p, url]) => [p.split('/').pop()!.replace('.webp', ''), url]))

/** The first screen of /2027/spring/ and, around the Spring Festival, of the home page. */
export function SpringCard({ c, isZh, home = false }: { c: C; isZh: boolean; home?: boolean }) {
  const t = c.spring
  const reduce = !!useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const scene = useRef<Spring | null>(null)
  const [state, setState] = useState<'loading' | 'live' | 'off'>('loading')
  const sheet = isZh ? 'title_zh' : 'title_en'

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const off = () => setState('off')
    cv.addEventListener('scenefailed', off)
    cv.addEventListener('webglcontextlost', off)
    const other = isZh ? 'title_en' : 'title_zh'
    try {
      scene.current = startSpring(cv, {
        art: { meta: pieces, src: Object.fromEntries(Object.entries(src).filter(([n]) => n !== other)) },
        title: sheet,
        still: reduce,
        boxes: () => {
          const a = cv.getBoundingClientRect()
          const b = title.current!.getBoundingClientRect()
          return { title: [b.left - a.left, b.top - a.top, b.width, b.height], front: b.top - a.top - Math.max(12, a.height * 0.022) }
        },
        onReady: () => setState('live'),
      })
      // for filming and for checking single moments
      ;(window as unknown as { __spring?: Spring }).__spring = scene.current
    } catch {
      off()
    }
    // the words may wrap or move when fonts arrive; the paper title follows them
    const words = new ResizeObserver(() => scene.current?.refresh())
    if (title.current?.parentElement) words.observe(title.current.parentElement)
    return () => {
      words.disconnect()
      scene.current?.destroy()
      scene.current = null
      cv.removeEventListener('scenefailed', off)
      cv.removeEventListener('webglcontextlost', off)
    }
  }, [reduce, isZh, sheet])

  const m = pieces[sheet].b
  const go = state !== 'loading'
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: go ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
    transition: { duration: 1.1, ease: EASE, delay: state === 'live' && !reduce ? delay : 0 },
  })
  return (
    <section data-dark className={`relative h-[100svh] min-h-[400px] overflow-hidden bg-[#a31214] text-[#fdeccb] ${home ? 'border-b-2 border-[#d9ab5c]' : ''}`}>
      {state === 'off' && (
        <picture aria-hidden="true">
          <source media="(max-aspect-ratio: 19/20)" srcSet={stillTall} />
          <img src={stillWide} alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" />
        </picture>
      )}
      <canvas
        ref={canvas}
        role="img"
        aria-label={isZh ? '立体剪纸：金色圆月前，一只公羊踏着祥云站在西安建筑科技大学西大门上；左边是西安的钟楼和大雁塔，右边是纽约的布鲁克林大桥、帝国大厦、世贸中心一号楼和自由女神像' : 'Layered paper-cut: a ram on a cloud above the west gate of XAUAT, in front of a golden full moon; on the left the Bell Tower and the Giant Wild Goose Pagoda of Xi’an, on the right the Brooklyn Bridge, the Empire State Building, One World Trade Center and the Statue of Liberty'}
        className={`absolute inset-0 h-full w-full ${state === 'live' ? '' : 'invisible'}`}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#3d0206]/70 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-[max(14px,2.2svh)] text-center">
        <h1
          ref={title}
          className={`w-full ${isZh ? 'max-w-[min(72vw,560px)] landscape:max-w-[min(30vw,54svh)]' : 'max-w-[min(88vw,680px)] landscape:max-w-[min(46vw,88svh)]'} ${state === 'off' ? 'text-gradient-gold flex items-center justify-center text-[clamp(34px,7vw,84px)] font-black leading-none' : 'overflow-hidden text-[10px] text-transparent'}`}
          style={{ aspectRatio: `${m[2] - m[0] - 0.12} / ${m[3] - m[1] - 0.12}` }}
        >
          {t.title}
        </h1>
        <motion.p {...rise(3.7)} className="mt-[max(8px,1.6svh)] text-[16px] leading-[1.6] [text-shadow:0_1px_6px_rgba(50,0,4,0.7)] sm:text-[19px]">
          {t.sub.map((l) => (
            <span key={l} className="block landscape:mx-2 landscape:inline">
              {l}
            </span>
          ))}
        </motion.p>
        <motion.div {...rise(4)} className="mt-[max(10px,1.9svh)] flex flex-col items-center">
          <a
            href={home ? href('spring', 'letter') : '#letter'}
            className="group inline-flex items-center gap-1 rounded-full bg-[#f0cd86] px-7 py-2.5 text-[17px] font-semibold text-[#6d0a10] shadow-[0_10px_28px_-8px_rgba(40,0,2,0.9)] transition-[background-color,transform] duration-200 hover:bg-[#ffe3a8] active:scale-[0.97] [@media(max-height:560px)]:py-1.5"
          >
            {t.more}
            {home ? <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" /> : <ChevronDown className="h-5 w-5" />}
          </a>
          {home && <ChevronDown aria-hidden="true" className="mt-1.5 h-5 w-5 animate-[bob_2.4s_ease-in-out_infinite] opacity-80 [@media(max-height:640px)]:hidden" />}
        </motion.div>
      </div>
    </section>
  )
}
