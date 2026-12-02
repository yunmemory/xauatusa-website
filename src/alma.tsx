import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import { content } from '@/content'
import { EASE, Reveal, Twinkles } from '@/fx'
import filmPoster from '@/assets/alma/film-poster.webp'
import anthemPoster from '@/assets/alma/anthem-poster.webp'
import gate1956 from '@/assets/alma/gate-1956.webp'
import notice1959 from '@/assets/alma/notice-1959.webp'
import rename1994 from '@/assets/alma/rename-1994.webp'
import gateToday from '@/assets/alma/gate-today.webp'
import mainBuilding1956 from '@/assets/alma/main-building-1956.webp'
import caotangAcademy from '@/assets/alma/caotang-academy.webp'
import workshop from '@/assets/alma/workshop-1950s.webp'
import library from '@/assets/alma/library-1950s.webp'
import fieldwork from '@/assets/alma/fieldwork-1950s.webp'
import oldBuilding from '@/assets/alma/old-building.webp'
import caotangWide from '@/assets/alma/caotang-wide.webp'

type C = (typeof content)['zh']

const MEDIA = `${import.meta.env.BASE_URL}media/`
const HISTORY_IMG = [null, gate1956, notice1959, rename1994, gateToday]
/** Order matches `alma.gallery` captions. */
const GALLERY: { src: string; cell: string }[] = [
  { src: mainBuilding1956, cell: 'col-span-2 aspect-[16/10] lg:col-span-4' },
  { src: caotangAcademy, cell: 'col-span-2 aspect-[4/5] sm:aspect-[4/3] lg:col-span-2 lg:row-span-2 lg:aspect-auto' },
  { src: workshop, cell: 'aspect-[4/3] lg:col-span-2' },
  { src: library, cell: 'aspect-[4/3] lg:col-span-2' },
  { src: fieldwork, cell: 'col-span-2 aspect-[3/2] lg:col-span-2' },
  { src: oldBuilding, cell: 'col-span-2 aspect-[16/7] lg:col-span-4 lg:aspect-auto' },
  { src: caotangWide, cell: 'col-span-2 aspect-[16/7] lg:col-span-6 lg:aspect-[16/5]' },
]

function Player({ src, poster, title, playLabel, ratio }: { src: string; poster: string; title: string; playLabel: string; ratio: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  return (
    <div
      className="relative overflow-hidden rounded-[24px] bg-black shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] ring-1 ring-white/10 sm:rounded-[36px]"
      style={{ aspectRatio: ratio }}
    >
      <video
        ref={ref}
        src={src}
        poster={poster}
        preload="none"
        playsInline
        controls={started}
        aria-label={title}
        onPlay={(e) => {
          setStarted(true)
          const me = e.currentTarget
          document.querySelectorAll('video').forEach((v) => {
            if (v !== me) v.pause()
          })
        }}
        className="h-full w-full object-contain"
      />
      {!started && (
        <button
          type="button"
          onClick={() => {
            setStarted(true)
            void ref.current?.play()
          }}
          aria-label={`${playLabel}: ${title}`}
          className="group absolute inset-0 flex items-center justify-center bg-black/20 transition-colors duration-500 hover:bg-black/5"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-brand-ink shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur transition-transform duration-500 group-hover:scale-110 sm:h-20 sm:w-20">
            <Play className="ml-1 h-7 w-7 sm:h-8 sm:w-8" fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      )}
    </div>
  )
}

function Origin({ place, name }: { place: string; name: string }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#0f1930] text-center">
      <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {[60, 105, 150, 200].map((r, i) => (
          <circle key={r} cx="200" cy="150" r={r} fill="none" stroke="#C89B5A" strokeOpacity={0.45 - i * 0.09} strokeWidth="1" strokeDasharray={i === 3 ? '2 8' : undefined} />
        ))}
      </svg>
      <div className="relative text-[13px] font-semibold tracking-[0.3em] text-brand-gold">{place}</div>
      <div className="relative mt-2 px-6 text-[24px] font-semibold leading-snug text-brand-ivory">{name}</div>
    </div>
  )
}

export function AlmaMater({ c }: { c: C }) {
  const a = c.alma
  const rail = useRef<HTMLOListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const [open, setOpen] = useState<number | null>(null)

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const measure = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      el.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % GALLERY.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i + GALLERY.length - 1) % GALLERY.length))
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const slide = (dir: 1 | -1) => {
    const el = rail.current
    const card = el?.querySelector('li')
    if (el && card) el.scrollBy({ left: dir * (card.clientWidth + 16), behavior: 'smooth' })
  }
  const arrow =
    'flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-brand-ivory transition-colors hover:bg-brand-gold hover:text-brand-ink disabled:opacity-30 disabled:hover:bg-white/10 disabled:hover:text-brand-ivory'

  return (
    <section id="alma" className="night relative overflow-hidden py-24 text-brand-ivory sm:py-36">
      <Twinkles count={60} />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="text-center">
          <div className="text-[15px] font-semibold tracking-[0.02em] text-brand-gold">{a.eyebrow}</div>
          <h2 className="mt-3 text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] sm:text-[56px] lg:text-[64px]">{a.title}</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-3xl text-center text-[19px] leading-[1.75] text-brand-apricot/85 sm:text-[21px]">
            {a.lead.map((l) => (
              <span key={l} className="sm:block">
                {l}
              </span>
            ))}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
            <span className="w-full text-center text-[14px] font-medium text-brand-apricot/60 sm:mr-1 sm:w-auto">
              {a.mottoLabel}
            </span>
            {a.motto.map((m) => (
              <span key={m} lang="zh-CN" className="rounded-full border border-brand-gold/40 px-3.5 py-1.5 text-[16px] font-semibold tracking-[0.12em] text-brand-gold sm:px-4 sm:text-[17px]">
                {m}
              </span>
            ))}
          </div>
          {a.mottoGloss && <p className="mt-3 text-center text-[15px] text-brand-apricot/60">{a.mottoGloss}</p>}
        </Reveal>

        {/* film */}
        <Reveal className="mt-12 sm:mt-16">
          <figure>
            <Player src={`${MEDIA}xauat-70th-film.mp4`} poster={filmPoster} title={a.film.title} playLabel={a.play} ratio="12 / 5" />
            <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-1">
              <span className="text-[19px] font-semibold text-brand-ivory sm:text-[22px]">{a.film.title}</span>
              <span className="text-[15px] text-brand-apricot/60">{a.film.meta}</span>
            </figcaption>
          </figure>
        </Reveal>

        {/* history */}
        <div className="mt-20 sm:mt-28">
          <Reveal className="flex items-end justify-between gap-6">
            <h3 className="text-[30px] font-semibold tracking-[-0.01em] sm:text-[40px]">{a.historyTitle}</h3>
            <div className="hidden gap-2 sm:flex">
              <button type="button" onClick={() => slide(-1)} disabled={edge.start} aria-label={a.prev} className={arrow}>
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => slide(1)} disabled={edge.end} aria-label={a.next} className={arrow}>
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <ol
              ref={rail}
              className="no-scrollbar -mx-5 mt-8 flex snap-x snap-mandatory scroll-pl-5 gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:mt-10 sm:scroll-pl-8 sm:px-8"
            >
              {a.history.map((h, i) => {
                const img = HISTORY_IMG[i]
                return (
                  <li key={h.year} className="w-[82vw] max-w-[400px] flex-none snap-start sm:w-[400px]">
                    <div className="flex h-full flex-col overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.06]">
                      <div className="relative aspect-[4/3] flex-none overflow-hidden">
                        {img ? (
                          <img src={img} alt={h.cap} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                        ) : (
                          <Origin place={a.originPlace} name={a.originName} />
                        )}
                        {h.cap && (
                          <span className="absolute bottom-3 left-3 right-3 w-fit rounded-full bg-black/60 px-3 py-1 text-[12.5px] leading-snug text-white/90 backdrop-blur-sm">
                            {h.cap}
                          </span>
                        )}
                      </div>
                      <div className="p-7">
                        <div className="text-gradient-gold text-[52px] font-bold leading-none tracking-[-0.03em] tabular-nums">{h.year}</div>
                        <h4 className="mt-4 text-[22px] font-semibold leading-snug text-brand-ivory">{h.t}</h4>
                        <p className="mt-2 text-[16.5px] leading-[1.75] text-brand-apricot/75">{h.d}</p>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          </Reveal>
        </div>

        {/* gallery */}
        <div className="mt-20 sm:mt-28">
          <Reveal className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h3 className="text-[30px] font-semibold tracking-[-0.01em] sm:text-[40px]">{a.galleryTitle}</h3>
            <p className="text-[15px] text-brand-apricot/55">{a.galleryHint}</p>
          </Reveal>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4 lg:grid-cols-6">
            {GALLERY.map((g, i) => (
              <li key={g.src} className={g.cell}>
                <Reveal delay={0.05 * (i % 3)} className="h-full">
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    className="group relative block h-full w-full overflow-hidden rounded-[20px] bg-white/5 text-left sm:rounded-[24px]"
                  >
                    <img
                      src={g.src}
                      alt={a.gallery[i]}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-[13.5px] leading-snug text-white/90 sm:text-[15px]">
                      {a.gallery[i]}
                    </span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>

        {/* anthem */}
        <div className="mt-20 grid items-center gap-8 sm:mt-28 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
          <Reveal>
            <Player src={`${MEDIA}xauat-anthem.mp4`} poster={anthemPoster} title={a.anthem.eyebrow} playLabel={a.play} ratio="16 / 9" />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="text-[15px] font-semibold text-brand-gold">{a.anthem.eyebrow}</div>
            <h3 className="mt-2 text-[32px] font-semibold leading-[1.15] tracking-[-0.01em] sm:text-[44px]">{a.anthem.title}</h3>
            <p className="mt-4 text-[18px] leading-[1.75] text-brand-apricot/80">{a.anthem.d}</p>
            <p className="mt-3 text-[15px] text-brand-apricot/55">{a.anthem.meta}</p>
          </Reveal>
        </div>

        <p className="mt-14 text-center text-[14px] text-brand-apricot/45">{a.credit}</p>
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={a.gallery[open]}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setOpen(null)}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-10"
          >
            <motion.img
              key={open}
              src={GALLERY[open].src}
              alt={a.gallery[open]}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[78svh] max-w-full rounded-2xl object-contain"
            />
            <div className="mt-4 text-center text-[16px] text-white/85">{a.gallery[open]}</div>
            <button
              type="button"
              autoFocus
              onClick={() => setOpen(null)}
              aria-label={a.close}
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/30"
              style={{ top: 'max(16px, env(safe-area-inset-top, 0px))' }}
            >
              <X className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
