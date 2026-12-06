import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ChevronRight, Mail } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import groupFlag from '@/assets/founding/group-flag.webp'
import opening from '@/assets/founding/opening.webp'
import certificate from '@/assets/founding/certificate.webp'
import gate1956 from '@/assets/alma/gate-1956.webp'
import { content, EMAIL, type PageId } from '@/content'
import { Reveal, ScrollLitText, Twinkles } from '@/fx'
import { href } from '@/site'

type C = (typeof content)['zh']

/* ------------------------------------------------------------------ */
/* Statement: the tagline lights up as you scroll                      */
/* ------------------------------------------------------------------ */

export function Statement({ c, isZh }: { c: C; isZh: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const ringScale = useTransform(scrollYProgress, [0, 1], [0.7, 1.25])
  const ringOpacity = useTransform(scrollYProgress, [0, 0.3, 1], [0.15, 0.6, 0.9])
  const lit: MotionValue<number> = useTransform(scrollYProgress, (v) => (reduce ? 1 : v))

  return (
    <section ref={ref} id="statement" data-dark className="night relative h-[200vh] text-brand-ivory">
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden px-6">
        <Twinkles />
        <motion.svg
          viewBox="0 0 800 800"
          style={{ scale: ringScale, opacity: ringOpacity }}
          className="pointer-events-none absolute h-[150vmin] w-[150vmin]"
          aria-hidden="true"
        >
          <g style={{ transformOrigin: 'center', animation: 'spin-slow 160s linear infinite' }}>
            {[150, 215, 285, 360].map((r, i) => (
              <circle key={r} cx="400" cy="400" r={r} fill="none" stroke="#C89B5A" strokeOpacity={0.5 - i * 0.09} strokeWidth="1" strokeDasharray={i === 3 ? '2 9' : undefined} />
            ))}
            {[0, 72, 144, 216, 288].map((deg) => {
              const a = ((deg - 90) * Math.PI) / 180
              return <circle key={deg} cx={400 + 285 * Math.cos(a)} cy={400 + 285 * Math.sin(a)} r="3.5" fill="#E9C891" />
            })}
          </g>
        </motion.svg>
        <p
          className={`relative mx-auto max-w-[1100px] text-center font-semibold leading-[1.4] tracking-[-0.01em] ${
            isZh ? 'text-[clamp(30px,6.4vw,72px)]' : 'text-[clamp(26px,4.6vw,56px)]'
          }`}
        >
          <ScrollLitText
            lines={c.hero.tagline.map((l) => {
              const k = isZh ? l.indexOf('，') : -1
              return k > 0 ? [l.slice(0, k + 1), l.slice(k + 1)] : [l]
            })}
            progress={lit}
            byWord={!isZh}
          />
        </p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The founding, in one picture and a paragraph                        */
/* ------------------------------------------------------------------ */

export function FoundingTeaser({ c }: { c: C }) {
  const h = c.home
  return (
    <section className="bg-brand-ivory py-20 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <Reveal>
          <a href={href('founding')} className="group block overflow-hidden rounded-[28px] bg-brand-apricot sm:rounded-[36px]">
            <img
              src={groupFlag}
              alt={c.founding.leadPhoto}
              width={1800}
              height={1020}
              loading="lazy"
              decoding="async"
              className="aspect-[4/3] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03] sm:aspect-[16/11]"
            />
          </a>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="text-[15px] font-semibold text-brand">{h.foundingEyebrow}</div>
          <h2 className="mt-3 text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-brand-ink sm:text-[56px]">{c.founding.title}</h2>
          <p className="mt-5 text-[18px] leading-[1.8] text-brand-ink/75 sm:text-[19px]">{h.foundingBody}</p>
          <a
            href={href('founding')}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[17px] font-semibold text-white shadow-[0_10px_30px_-10px_rgba(156,104,69,0.7)] transition-[background-color,transform] duration-200 hover:bg-brand-deep active:scale-[0.97]"
          >
            {h.foundingCta}
            <ChevronRight className="h-5 w-5" />
          </a>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Where to go next: one row per page                                  */
/* ------------------------------------------------------------------ */

const THUMBS: Partial<Record<PageId, { src: string; contain?: boolean }>> = {
  about: { src: seal, contain: true },
  team: { src: certificate },
  events: { src: opening },
  alma: { src: gate1956 },
}

export function Explore({ c }: { c: C }) {
  const h = c.home
  return (
    <section className="bg-white py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal>
          <h2 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.015em] text-brand-ink sm:text-[48px]">{h.exploreTitle}</h2>
        </Reveal>
        <ul className="mt-8 border-t border-brand/15 sm:mt-12">
          {h.explore.map((x, i) => {
            const t = THUMBS[x.page]
            return (
              <li key={x.page} className="border-b border-brand/15">
                <Reveal delay={0.05 * i}>
                  <a href={href(x.page)} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-5 py-6 sm:grid-cols-[minmax(0,1fr)_200px_auto] sm:gap-10 sm:py-8">
                    <div className="min-w-0">
                      <div className="text-[26px] font-semibold tracking-[-0.01em] text-brand-ink transition-colors duration-200 group-hover:text-brand sm:text-[34px]">{x.t}</div>
                      <p className="mt-1.5 text-[16px] leading-[1.65] text-brand-ink/65 sm:text-[18px]">{x.d}</p>
                    </div>
                    {t && (
                      <div className={`hidden aspect-[3/2] overflow-hidden rounded-[18px] sm:block ${t.contain ? 'bg-brand-apricot p-4' : 'bg-brand-apricot'}`}>
                        <img
                          src={t.src}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className={`h-full w-full transition-transform duration-[700ms] ease-out group-hover:scale-[1.05] ${t.contain ? 'object-contain' : 'object-cover'}`}
                        />
                      </div>
                    )}
                    <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-ivory text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                      <ChevronRight className="h-5 w-5" />
                    </span>
                  </a>
                </Reveal>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Closing invitation                                                  */
/* ------------------------------------------------------------------ */

export function JoinBand({ c }: { c: C }) {
  const h = c.home
  return (
    <section data-dark className="night relative overflow-hidden py-20 text-brand-ivory sm:py-28">
      <Twinkles count={40} />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-8">
        <Reveal>
          <img src={seal} alt="" className="mx-auto h-20 w-20 drop-shadow-[0_0_40px_rgba(200,155,90,0.45)]" width={80} height={80} />
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mt-7 text-[34px] font-semibold leading-[1.15] tracking-[-0.015em] sm:text-[48px]">{h.joinTitle}</h2>
          <p className="mx-auto mt-4 max-w-xl text-[18px] leading-[1.75] text-brand-apricot/80 sm:text-[19px]">{h.joinBody}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-9 flex flex-col items-center gap-4">
          <a
            href={href('join')}
            className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-8 py-3.5 text-[18px] font-semibold text-brand-ink shadow-[0_14px_40px_-12px_rgba(200,155,90,0.8)] transition-[background-color,transform] duration-200 hover:bg-[#e2bb7e] active:scale-[0.97]"
          >
            {h.joinCta}
            <ChevronRight className="h-5 w-5" />
          </a>
          <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 text-[16px] text-brand-apricot/70 transition-colors hover:text-brand-gold">
            <Mail className="h-4 w-4" />
            {EMAIL}
          </a>
        </Reveal>
      </div>
    </section>
  )
}
