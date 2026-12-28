import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import cut2000 from '@/assets/gate/west-gate-night-cut-2000.webp'
import cut3200 from '@/assets/gate/west-gate-night-cut-3200.webp'
import city2000 from '@/assets/newyear/city-2000.webp'
import city3200 from '@/assets/newyear/city-3200.webp'
import faces from '@/assets/newyear/faces.webp'
import lights2000 from '@/assets/newyear/lights-2000.webp'
import lights3200 from '@/assets/newyear/lights-3200.webp'
import poster from '@/assets/newyear/video-poster.webp'
import still from '@/assets/newyear/still-2000.webp'
import seal from '@/assets/seal-hd.webp'
import type { content } from '@/content'
import { EASE, Reveal } from '@/fx'
import { startScene, type Scene } from '@/newyear-scene'
import { CopyLink } from '@/news-sections'
import { Player } from '@/media'
import { asset, href, mount } from '@/site'

type C = (typeof content)['zh']

const DISPLAY = '"XAUAT New Year", "Songti SC", "STSong", "Noto Serif CJK SC", "SimSun", Georgia, serif'

/* ------------------------------------------------------------------ */
/* The card                                                            */
/* ------------------------------------------------------------------ */

/** The same city as one plain picture, for browsers that cannot run the live scene. */
function StillCity() {
  return (
    <img src={still} alt="" aria-hidden="true" className="absolute left-0 top-[-25.806%] h-[66.667%] w-full" draggable={false} />
  )
}

function Card({ c, isZh }: { c: C; isZh: boolean }) {
  const t = c.newyear
  const reduce = !!useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const scene = useRef<Scene | null>(null)
  const [state, setState] = useState<'loading' | 'live' | 'off'>('loading')

  useEffect(() => {
    const cv = canvas.current
    if (!cv || !stage.current) return
    const off = () => setState('off')
    cv.addEventListener('scenefailed', off)
    cv.addEventListener('webglcontextlost', off)
    try {
      scene.current = startScene(cv, {
        stage: stage.current,
        still: reduce,
        images: (px) => (px > 1.05 ? { city: city3200, lights: lights3200, faces } : { city: city2000, lights: lights2000, faces }),
        onReady: () => setState('live'),
        // the paving in front of the gate picks up a little of every burst
        onLight: ([r, g, b]) => light.current?.style.setProperty('--ny-light', `rgb(${[r, g, b].map((v) => Math.round(255 * (1 - Math.exp(-v * 0.34)))).join(' ')})`),
      })
    } catch {
      off()
    }
    return () => {
      scene.current?.destroy()
      scene.current = null
      cv.removeEventListener('scenefailed', off)
      cv.removeEventListener('webglcontextlost', off)
    }
  }, [reduce])

  const tap = (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return
    const r = e.currentTarget.getBoundingClientRect()
    scene.current?.tap(e.clientX - r.left, e.clientY - r.top)
  }
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1.2, ease: EASE, delay },
  })
  return (
    <section data-dark onClick={tap} className="ny relative h-[100svh] min-h-[360px] overflow-hidden text-brand-ivory">
      <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-[900ms] ease-out ${state === 'live' ? 'opacity-100' : 'opacity-0'}`} />
      <div ref={stage} className="ny-stage pointer-events-none">
        {state === 'off' && <StillCity />}
        <img src={cut3200} srcSet={`${cut2000} 2000w, ${cut3200} 3200w`} sizes="max(100vw, 108vh)" alt={isZh ? '夜色中的西安建筑科技大学西大门，门后是纽约曼哈顿下城的天际线' : 'The west gate of XAUAT at night, with the skyline of Lower Manhattan behind it'} className="absolute inset-0 h-full w-full" draggable={false} />
        <div ref={light} className="ny-light" />
      </div>

      <div className="pointer-events-none relative mx-auto flex max-w-3xl flex-col items-center px-5 pt-[max(76px,10.5svh)] text-center">
        <motion.p {...rise(0.5)} className="text-[24px] font-semibold tabular-nums tracking-[0.42em] text-brand-gold [text-indent:0.42em] sm:text-[30px]">
          {t.year}
        </motion.p>
        <motion.h1
          {...rise(0.7)}
          className={`text-gradient-gold mt-1 font-black leading-[1.2] ${isZh ? 'text-[min(19vw,12.5svh)] tracking-[0.05em] [text-indent:0.05em] sm:text-[min(7.2vw,13svh)]' : 'text-[min(11.5vw,9svh)] tracking-[-0.02em] sm:text-[min(4.7vw,11svh)]'}`}
          style={{ fontFamily: isZh ? DISPLAY : 'Georgia, serif' }}
        >
          {t.title}
        </motion.h1>
        <motion.p {...rise(0.95)} className="mt-3 text-[16px] leading-[1.7] text-brand-ivory/90 [text-shadow:0_1px_12px_rgba(5,10,26,0.8)] sm:text-[19px]">
          {t.sub.map((l) => (
            <span key={l} className="block">
              {l}
            </span>
          ))}
        </motion.p>
      </div>

      <motion.div {...rise(1.6)} className="absolute inset-x-0 bottom-[max(18px,2.6svh)] flex flex-col items-center">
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
        <Reveal className="mx-auto mt-20 max-w-[400px] sm:mt-24">
          <Player src={asset('media/new-year-2027.mp4')} poster={poster} title={t.video} playLabel={t.play} ratio="3 / 4" />
          <p className="mt-4 text-center text-[15px] text-brand-stone">{t.video}</p>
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
