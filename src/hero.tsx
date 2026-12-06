import { useRef, type CSSProperties } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ChevronDown, ChevronRight } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import day4795 from '@/assets/gate/west-gate-day-4795.webp'
import day3200 from '@/assets/gate/west-gate-day-3200.webp'
import day2000 from '@/assets/gate/west-gate-day-2000.webp'
import night4795 from '@/assets/gate/west-gate-night-4795.webp'
import night3200 from '@/assets/gate/west-gate-night-3200.webp'
import night2000 from '@/assets/gate/west-gate-night-2000.webp'
import { content } from '@/content'
import { EASE, Twinkles } from '@/fx'
import { href } from '@/site'

type C = (typeof content)['zh']

const DISPLAY = '"XAUAT Display", "Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", Georgia, serif'

/**
 * First screen: the university's own photograph of the west gate.
 * Scrolling pushes in toward the arches while day turns to night: the wall is
 * floodlit, the lettering glows, stars come out, and the frame dissolves into
 * the night sky of the next section. The night frame is the same photograph,
 * regraded offline, so the two line up pixel for pixel.
 */
export function HeroGate({ c, isZh }: { c: C; isZh: boolean }) {
  const track = useRef<HTMLElement>(null)
  const reduce = !!useReducedMotion()

  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  // One spring drives the picture and the title together, so a wheel click glides instead of stepping.
  const walk = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.6 })
  const night = useTransform(walk, [0.03, 0.36], [0, 1])
  const dayOpacity = useTransform(night, (v) => 1 - v)
  // 0 → 1; the stylesheet turns it into a scale, with a longer push-in on upright screens
  const zoom = useTransform(walk, (v) => Math.pow(v, 1.9))
  const drift = useTransform(walk, (v) => Math.pow(v, 1.5))
  const textOpacity = useTransform(walk, [0, 0.13], [1, 0])
  const textY = useTransform(walk, [0, 0.16], [0, 40])
  const textEvents = useTransform(walk, (v) => (v > 0.08 ? 'none' : 'auto'))
  const veil = useTransform(walk, [0.02, 0.3], [1, 0])
  const hintOpacity = useTransform(walk, [0, 0.05], [1, 0])
  const captionOpacity = useTransform(walk, [0.4, 0.5, 0.68, 0.77], [0, 1, 1, 0])
  const captionY = useTransform(walk, [0.4, 0.5], [18, 0])
  // The dissolve follows the raw scroll position: it has to be complete the moment the next section arrives.
  const dissolve = useTransform(scrollYProgress, [0.78, 1], [0, 1])

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: EASE, delay },
  })
  // Wide screens ask for more than they show at rest, so the picture stays sharp as it pushes in.
  const sizes = '(max-aspect-ratio: 1/1) 105vh, 250vw'

  return (
    <section ref={track} id="top" data-dark className={`gate-hero relative bg-[#0b1226] ${reduce ? 'h-[100svh]' : 'h-[230svh]'}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* Each layer is the photograph plus its own sky above and ground below, so the frame has no edges at any zoom. */}
        <motion.div className="gate-stage" style={reduce ? undefined : ({ '--t': drift, '--zp': zoom } as unknown as CSSProperties)}>
          <div className="gate-breathe absolute inset-0">
            {!reduce && (
              <div className="absolute inset-0">
                <div className="gate-sky gate-sky-night" />
                <div className="gate-ground gate-ground-night" />
                <img
                  src={night3200}
                  srcSet={`${night2000} 2000w, ${night3200} 3200w, ${night4795} 4795w`}
                  sizes={sizes}
                  alt=""
                  decoding="async"
                  className="gate-photo absolute inset-0 h-full w-full"
                  draggable={false}
                />
                {/* a few stars that twinkle, over the sky only; they ride with the picture */}
                <div className="gate-stars">
                  <Twinkles count={40} />
                </div>
              </div>
            )}
            <motion.div className="absolute inset-0" style={reduce ? undefined : { opacity: dayOpacity }}>
              <div className="gate-sky gate-sky-day" />
              <div className="gate-ground gate-ground-day" />
              <img
                src={day3200}
                srcSet={`${day2000} 2000w, ${day3200} 3200w, ${day4795} 4795w`}
                sizes={sizes}
                alt={c.hero.gateAlt}
                fetchPriority="high"
                className="gate-photo absolute inset-0 h-full w-full"
                draggable={false}
              />
            </motion.div>
          </div>
        </motion.div>

        {/* scrims: nav legibility at the top, the title's ground at the bottom */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[26%] bg-gradient-to-b from-[#06102a]/55 to-transparent" />
        <motion.div style={reduce ? undefined : { opacity: veil }} className="gate-veil pointer-events-none absolute inset-0" />

        <motion.div
          style={reduce ? undefined : { opacity: textOpacity, y: textY, pointerEvents: textEvents }}
          className="gate-title absolute inset-x-0 mx-auto flex max-w-6xl flex-col items-center gap-y-6 px-5 text-center sm:px-8 wide:flex-row wide:items-end wide:justify-between wide:gap-x-8 wide:text-left"
        >
          <div className="flex flex-col items-center gap-4 wide:flex-row wide:items-center wide:gap-6">
            <motion.img
              {...rise(0.1)}
              src={seal}
              alt=""
              width={1400}
              height={1400}
              className="h-[58px] w-[58px] flex-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] wide:h-[min(104px,12svh)] wide:w-[min(104px,12svh)] [@media(max-height:560px)]:hidden"
              draggable={false}
            />
            <h1>
              <motion.span
                {...rise(0.22)}
                className={`block font-medium text-brand-ivory ${isZh ? 'text-[18px] tracking-[0.34em] wide:text-[clamp(15px,2.6svh,23px)]' : 'text-[15px] tracking-[0.04em] wide:text-[clamp(13px,2.2svh,19px)]'}`}
                style={isZh ? { marginRight: '-0.34em' } : undefined}
              >
                {c.hero.titleTop}
              </motion.span>
              <motion.span
                {...rise(0.34)}
                className={`text-gradient-gold mt-1.5 block font-black leading-[1.12] ${
                  isZh ? 'text-[clamp(38px,min(13vw,10.5svh),104px)] tracking-[0.07em]' : 'text-[clamp(28px,min(8.4vw,6.6svh),64px)] tracking-[-0.01em]'
                }`}
                style={{ fontFamily: DISPLAY, ...(isZh ? { marginRight: '-0.07em' } : {}) }}
              >
                {c.hero.titleBottom}
              </motion.span>
            </h1>
          </div>

          <div className="flex flex-none flex-col items-center gap-4 wide:items-end wide:pb-2 [@media(max-height:560px)]:gap-2">
            <motion.p {...rise(0.5)} className="inline-flex items-center gap-2.5 text-[15px] text-brand-ivory/90 sm:text-[17px]">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
              {c.hero.status}
            </motion.p>
            <motion.div {...rise(0.62)} className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
              <a
                href={href('join')}
                className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-8 py-3.5 text-[18px] font-semibold text-brand-ink [@media(max-height:560px)]:py-2 shadow-[0_14px_40px_-12px_rgba(200,155,90,0.8)] transition-[background-color,transform] duration-200 hover:bg-[#e2bb7e] active:scale-[0.97]"
              >
                {c.hero.ctaJoin}
              </a>
              <a href={href('founding')} className="group inline-flex items-center gap-1 text-[18px] font-medium text-brand-ivory transition-colors duration-200 hover:text-brand-gold">
                {c.hero.ctaFounding}
                <ChevronRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </motion.div>
          </div>
        </motion.div>

        {!reduce && (
          <motion.div
            style={{ opacity: hintOpacity }}
            className="pointer-events-none absolute inset-x-0 bottom-[max(14px,1.8svh)] flex items-center justify-center gap-2 text-[13.5px] text-brand-apricot/70 [@media(max-height:560px)]:hidden"
          >
            <ChevronDown className="h-4 w-4" style={{ animation: 'bob 2s ease-in-out infinite' }} />
            {c.hero.scroll}
          </motion.div>
        )}

        {/* one line at night, on the dark paving in front of the gate */}
        {!reduce && (
          <motion.p
            style={{ opacity: captionOpacity, y: captionY }}
            className={`gate-caption pointer-events-none absolute inset-x-0 px-6 text-center font-semibold text-brand-ivory [text-shadow:0_2px_24px_rgba(5,10,26,0.9)] ${
              isZh ? 'text-[clamp(21px,3.1vw,40px)] tracking-[0.04em]' : 'text-[clamp(20px,2.9vw,38px)] tracking-[-0.01em]'
            }`}
          >
            {/* each half stays whole, so a narrow screen breaks at the comma */}
            {c.hero.caption.map((part, i) => (
              <span key={i} className="inline-block">
                {i > 0 && !isZh ? '\u00a0' : ''}
                {part}
              </span>
            ))}
          </motion.p>
        )}

        {/* the last stretch dissolves into the night sky of the next section */}
        {!reduce && (
          <motion.div
            style={{ opacity: dissolve, background: 'radial-gradient(120% 200% at 50% 100%, #24375c 0%, #152038 45%, #0b111f 100%)' }}
            className="pointer-events-none absolute inset-0"
          />
        )}
      </div>
    </section>
  )
}
