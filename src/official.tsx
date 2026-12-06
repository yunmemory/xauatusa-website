import { useState } from 'react'
import { ArrowUpRight, CalendarDays, ChevronRight, Clock, Mail, MapPin, Video } from 'lucide-react'
import { content, EMAIL } from '@/content'
import { Reveal, Twinkles } from '@/fx'
import { Lightbox, Player } from '@/media'
import { Heading } from '@/ui'
import groupFlag from '@/assets/founding/group-flag.webp'
import opening from '@/assets/founding/opening.webp'
import remarks from '@/assets/founding/remarks.webp'
import certificate from '@/assets/founding/certificate.webp'
import certificate2 from '@/assets/founding/certificate-2.webp'
import flagHandshake from '@/assets/founding/flag-handshake.webp'
import presidentPoster from '@/assets/founding/president-poster.webp'

type C = (typeof content)['zh']

const MEDIA = `${import.meta.env.BASE_URL}media/`
const FACT_ICONS = [Clock, MapPin, Video]
/** Order matches `founding.gallery` captions. */
const PHOTOS: { src: string; cell: string }[] = [
  { src: opening, cell: 'col-span-2 aspect-[5/4] lg:col-span-3' },
  { src: remarks, cell: 'aspect-square lg:col-span-3 lg:aspect-[5/4]' },
  { src: certificate, cell: 'aspect-square lg:col-span-2 lg:aspect-[4/3]' },
  { src: certificate2, cell: 'aspect-square lg:col-span-2 lg:aspect-[4/3]' },
  { src: flagHandshake, cell: 'aspect-square lg:col-span-2 lg:aspect-[4/3]' },
]

/* ------------------------------------------------------------------ */
/* Founding ceremony recap                                             */
/* ------------------------------------------------------------------ */

export function Founding({ c }: { c: C }) {
  const f = c.founding
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section id="founding" className="bg-brand-ivory py-24 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Heading eyebrow={f.eyebrow} title={f.title} center />
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-3xl text-center text-[19px] leading-[1.75] text-brand-deep sm:text-[21px]">{f.lead}</p>
        </Reveal>

        <Reveal className="mt-12 sm:mt-16">
          <figure className="relative overflow-hidden rounded-[28px] bg-brand-apricot sm:rounded-[40px]">
            <img src={groupFlag} alt={f.leadPhoto} width={1800} height={1020} className="aspect-[4/3] w-full object-cover sm:aspect-[16/9]" />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-6 pb-5 pt-16 text-[15px] text-white/90 sm:px-9 sm:pb-7 sm:text-[17px]">
              {f.leadPhoto}
            </figcaption>
          </figure>
        </Reveal>

        <dl className="mt-4 grid gap-4 sm:mt-5 sm:grid-cols-3 sm:gap-5">
          {f.facts.map((x, i) => {
            const Icon = FACT_ICONS[i]
            return (
              <Reveal key={x.k} delay={0.06 * i} className="h-full">
                <div className="card-soft flex h-full gap-4 rounded-[24px] bg-white p-6 sm:p-7">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-brand-apricot text-brand">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0">
                    <dt className="text-[14px] font-semibold text-brand-gold">{x.k}</dt>
                    <dd className="mt-0.5 text-[21px] font-semibold leading-snug tracking-[-0.01em] text-brand-ink">{x.v}</dd>
                    <dd className="mt-1 text-[15px] leading-[1.6] text-brand-ink/65">{x.s}</dd>
                  </div>
                </div>
              </Reveal>
            )
          })}
        </dl>

        <div className="mt-16 grid gap-12 sm:mt-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <h3 className="text-[26px] font-semibold tracking-[-0.01em] text-brand-ink sm:text-[32px]">{f.agendaTitle}</h3>
            <ol className="mt-6 space-y-3.5">
              {f.agenda.map((a, i) => (
                <li key={a} className="flex gap-4 text-[18px] leading-[1.6] text-brand-ink/80">
                  <span className="w-6 flex-none font-semibold tabular-nums text-brand-gold">{i + 1}</span>
                  <span>{a}</span>
                </li>
              ))}
            </ol>
          </Reveal>
          <Reveal delay={0.1}>
            <h3 className="text-[26px] font-semibold tracking-[-0.01em] text-brand-ink sm:text-[32px]">{f.resolutionsTitle}</h3>
            <ol className="mt-6 grid gap-x-10 gap-y-3 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-6">
              {f.resolutions.map((r, i) => (
                <li key={r} className="flex gap-3 border-b border-brand/10 pb-3 text-[17px] leading-[1.55] text-brand-ink/80">
                  <span className="w-7 flex-none font-semibold tabular-nums text-brand-gold">{String(i + 1).padStart(2, '0')}</span>
                  <span>{r}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-[15px] text-brand-stone">{f.resolutionsNote}</p>
            <a href="#team" className="group mt-5 inline-flex items-center gap-1 text-[17px] font-medium text-brand transition-colors hover:text-brand-deep">
              {f.teamLink}
              <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          </Reveal>
        </div>

        <Reveal className="mt-16 sm:mt-24">
          <div className="night relative overflow-hidden rounded-[28px] p-5 text-brand-ivory sm:rounded-[40px] sm:p-10 lg:p-12">
            <Twinkles count={40} />
            <div className="relative grid items-center gap-7 lg:grid-cols-[1.3fr_1fr] lg:gap-12">
              <Player src={`${MEDIA}president-message.mp4`} poster={presidentPoster} title={f.video.title} playLabel={f.play} ratio="15 / 8" />
              <div className="px-1 pb-2 sm:px-0">
                <h3 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.01em] sm:text-[38px]">{f.greetingsTitle}</h3>
                <p className="mt-4 text-[17px] leading-[1.75] text-brand-apricot/80 sm:text-[18px]">{f.greetings}</p>
                <p className="mt-4 text-[15px] text-brand-apricot/55">
                  {f.video.title}
                  <span className="mx-2 text-brand-gold/60">/</span>
                  {f.video.meta}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-16 sm:mt-24">
          <Reveal>
            <h3 className="text-[26px] font-semibold tracking-[-0.01em] text-brand-ink sm:text-[32px]">{f.galleryTitle}</h3>
          </Reveal>
          <ul className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-6">
            {PHOTOS.map((p, i) => (
              <li key={p.src} className={p.cell}>
                <Reveal delay={0.05 * (i % 3)} className="h-full">
                  <button
                    type="button"
                    onClick={() => setOpen(i)}
                    className="group relative block h-full w-full overflow-hidden rounded-[20px] bg-brand-apricot text-left sm:rounded-[24px]"
                  >
                    <img
                      src={p.src}
                      alt={f.gallery[i]}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 text-[13.5px] leading-snug text-white/90 sm:text-[15px]">
                      {f.gallery[i]}
                    </span>
                  </button>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Lightbox items={PHOTOS.map((p, i) => ({ src: p.src, caption: f.gallery[i] }))} index={open} onIndex={setOpen} closeLabel={f.close} />
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Leadership                                                          */
/* ------------------------------------------------------------------ */

type Group = C['team']['groups'][number]

function Person({ p, light = false, big = false }: { p: Group['people'][number]; light?: boolean; big?: boolean }) {
  return (
    <div>
      <div className={`font-semibold tracking-[-0.01em] ${big ? 'text-[30px] sm:text-[36px]' : 'text-[24px] sm:text-[26px]'} ${light ? 'text-brand-ivory' : 'text-brand-ink'}`}>{p.n}</div>
      {p.alt && (
        <div className={`mt-0.5 text-[15px] ${light ? 'text-brand-apricot/70' : 'text-brand-stone'}`} lang="zh-CN">
          {p.alt}
        </div>
      )}
    </div>
  )
}

export function Team({ c }: { c: C }) {
  const t = c.team
  const [honorary, president, exec, vps, ...office] = t.groups
  const card = 'h-full rounded-[28px] p-7 sm:p-9'
  const role = 'text-[15px] font-semibold'
  return (
    <section id="team" className="bg-white py-24 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Heading eyebrow={t.eyebrow} title={t.title} center />
        <Reveal delay={0.1}>
          <p className="mx-auto mt-5 max-w-2xl text-center text-[19px] leading-[1.7] text-brand-deep sm:text-[21px]">{t.lead}</p>
        </Reveal>

        <div className="mt-12 grid gap-4 sm:mt-16 sm:gap-5 md:grid-cols-3">
          <Reveal className="h-full md:order-1">
            <div className={`${card} bg-brand-ivory`}>
              <div className={`${role} text-brand`}>{honorary.role}</div>
              <div className="mt-8 sm:mt-14">
                <Person p={honorary.people[0]} big />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.06} className="h-full md:order-2">
            <div className={`${card} night relative overflow-hidden`}>
              <Twinkles count={24} />
              <div className={`${role} relative text-brand-gold`}>{president.role}</div>
              <div className="relative mt-8 sm:mt-14">
                <Person p={president.people[0]} big light />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.12} className="h-full md:order-3">
            <div className={`${card} bg-brand-ivory`}>
              <div className={`${role} text-brand`}>{exec.role}</div>
              <div className="mt-8 sm:mt-14">
                <Person p={exec.people[0]} big />
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-4 sm:mt-5">
          <div className={`${card} bg-brand-apricot/45`}>
            <div className={`${role} text-brand`}>{vps.role}</div>
            <ul className="mt-7 grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
              {vps.people.map((p) => (
                <li key={p.n}>
                  <Person p={p} />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-5 md:grid-cols-3">
          {office.map((g, i) => (
            <Reveal key={g.role} delay={0.06 * i} className="h-full">
              <div className={`${card} bg-brand-ivory`}>
                <div className={`${role} text-brand`}>{g.role}</div>
                <div className="mt-6">
                  <Person p={g.people[0]} />
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="mt-8 text-center text-[15px] text-brand-stone">{t.note}</p>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

export function Events({ c }: { c: C }) {
  const e = c.events
  const propose = `mailto:${EMAIL}?subject=${encodeURIComponent(e.mailSubject)}`
  return (
    <section id="events" className="bg-brand-ivory py-24 sm:py-36">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Heading eyebrow={e.eyebrow} title={e.title} />
        <div className="mt-12 grid gap-5 sm:mt-16 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className="card-soft flex h-full flex-col rounded-[28px] bg-white p-8 sm:p-10">
              <h3 className="flex items-center gap-2.5 text-[15px] font-semibold text-brand">
                <CalendarDays className="h-5 w-5" strokeWidth={1.75} />
                {e.upcomingTitle}
              </h3>
              <p className="mt-6 text-[28px] font-semibold leading-[1.25] tracking-[-0.01em] text-brand-ink sm:text-[34px]">{e.empty}</p>
              <p className="mt-4 text-[18px] leading-[1.75] text-brand-ink/70">{e.emptyBody}</p>
              <div className="mt-8">
                <a
                  href={propose}
                  className="inline-flex items-center gap-3 rounded-full bg-brand px-7 py-3 text-[17px] font-medium text-white shadow-[0_10px_30px_-10px_rgba(156,104,69,0.7)] transition-all duration-300 hover:bg-brand-deep active:scale-[0.97]"
                >
                  <Mail className="h-5 w-5" />
                  {e.emptyCta}
                </a>
                <p className="mt-3 break-words text-[15px] text-brand-ink/60">{EMAIL}</p>
              </div>
              <p className="mt-auto border-t border-black/5 pt-6 text-[15px] leading-[1.7] text-brand-stone">{e.planned}</p>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="h-full">
            <div className="flex h-full flex-col rounded-[28px] bg-brand-apricot/45 p-8 sm:p-10">
              <h3 className="text-[15px] font-semibold text-brand">{e.pastTitle}</h3>
              <ul className="mt-6 space-y-6">
                {e.list.map((ev) => (
                  <li key={ev.title}>
                    <a href={ev.href} className="group flex flex-col gap-4 sm:flex-row sm:gap-7">
                      <div className="flex-none">
                        <div className="text-[14px] font-semibold tabular-nums text-brand-gold">{ev.year}</div>
                        <div className="text-gradient text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums sm:text-[52px]">{ev.day}</div>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[22px] font-semibold leading-snug tracking-[-0.01em] text-brand-ink sm:text-[24px]">{ev.title}</div>
                        <div className="mt-1.5 flex items-center gap-1.5 text-[15px] text-brand-deep/80">
                          <MapPin className="h-4 w-4 flex-none" strokeWidth={1.75} />
                          {ev.place}
                        </div>
                        <p className="mt-2.5 text-[16px] leading-[1.7] text-brand-ink/70">{ev.d}</p>
                        <span className="mt-3 inline-flex items-center gap-1 text-[16px] font-medium text-brand transition-colors group-hover:text-brand-deep">
                          {e.recap}
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
