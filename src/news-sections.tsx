import { useState } from 'react'
import { Check, ChevronRight, Link2 } from 'lucide-react'
import type { content, PageId } from '@/content'
import { Reveal, Twinkles } from '@/fx'
import { Player } from '@/media'
import { articles, formatDate, imageOf, linkOf, textOf, type Article } from '@/news'
import { href } from '@/site'

type C = (typeof content)['zh']

/* ------------------------------------------------------------------ */
/* One article as a teaser: large (the newest) or as a card            */
/* ------------------------------------------------------------------ */

function Feature({ a, c, isZh, heading: H = 'h2' }: { a: Article; c: C; isZh: boolean; heading?: 'h2' | 'h3' }) {
  const t = textOf(a, isZh)
  return (
    <a href={linkOf(a)} className="group grid items-center gap-7 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <div className="overflow-hidden rounded-[24px] bg-brand-apricot sm:rounded-[32px]">
        <img
          src={imageOf(a, a.cover)}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-[3/2] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div>
        <time dateTime={a.date} className="text-[15px] font-semibold tabular-nums text-brand">
          {formatDate(a.date, isZh)}
        </time>
        <H className="mt-3 text-[28px] font-semibold leading-[1.25] tracking-[-0.01em] text-brand-ink [text-wrap:balance] sm:text-[36px]">{t.title}</H>
        <p className="mt-4 text-[17px] leading-[1.8] text-brand-ink/70 sm:text-[18px]">{t.summary}</p>
        <span className="mt-6 inline-flex items-center gap-1 text-[17px] font-semibold text-brand transition-colors duration-200 group-hover:text-brand-deep">
          {a.page ? c.news.open : c.news.read}
          <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </a>
  )
}

function Card({ a, isZh }: { a: Article; isZh: boolean }) {
  const t = textOf(a, isZh)
  return (
    <a href={linkOf(a)} className="group flex h-full flex-col">
      <div className="overflow-hidden rounded-[20px] bg-brand-apricot">
        <img
          src={imageOf(a, a.cover)}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-[3/2] w-full object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.04]"
        />
      </div>
      <time dateTime={a.date} className="mt-4 text-[14px] font-semibold tabular-nums text-brand">
        {formatDate(a.date, isZh)}
      </time>
      <h3 className="mt-1.5 text-[21px] font-semibold leading-[1.35] tracking-[-0.01em] text-brand-ink transition-colors duration-200 group-hover:text-brand">{t.title}</h3>
      <p className="mt-2 line-clamp-3 text-[16px] leading-[1.7] text-brand-ink/65">{t.summary}</p>
    </a>
  )
}

/* ------------------------------------------------------------------ */
/* The news page: newest on top, the rest as a grid                    */
/* ------------------------------------------------------------------ */

export function NewsList({ c, isZh }: { c: C; isZh: boolean }) {
  const [first, ...rest] = articles
  return (
    <section className="bg-brand-ivory py-14 sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {first && (
          <Reveal>
            <Feature a={first} c={c} isZh={isZh} />
          </Reveal>
        )}
        {rest.length > 0 && (
          <ul className="mt-14 grid gap-x-8 gap-y-12 border-t border-brand/15 pt-12 sm:mt-20 sm:grid-cols-2 sm:pt-16 lg:grid-cols-3">
            {rest.map((a, i) => (
              <li key={a.slug}>
                <Reveal delay={0.05 * (i % 3)} className="h-full">
                  <Card a={a} isZh={isZh} />
                </Reveal>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Home page: the newest article, and the two before it                */
/* ------------------------------------------------------------------ */

/** skip: a page already shown in full higher up, so it is not listed a second time */
export function LatestNews({ c, isZh, skip }: { c: C; isZh: boolean; skip?: PageId }) {
  const [first, ...rest] = articles.filter((a) => a.home !== false && !(skip && a.page === skip))
  if (!first) return null
  return (
    <section className="bg-brand-ivory py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="mb-8 flex items-baseline justify-between gap-6 sm:mb-12">
          <h2 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.015em] text-brand-ink sm:text-[48px]">{c.news.latest}</h2>
          <a href={href('news')} className="group inline-flex flex-none items-center gap-1 text-[17px] font-medium text-brand transition-colors duration-200 hover:text-brand-deep">
            {c.news.all}
            <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
          </a>
        </Reveal>
        <Reveal delay={0.05}>
          <Feature a={first} c={c} isZh={isZh} heading="h3" />
        </Reveal>
        {rest.length > 0 && (
          <ul className="mt-12 grid gap-x-8 gap-y-10 border-t border-brand/15 pt-10 sm:mt-16 sm:grid-cols-2 sm:pt-14">
            {rest.slice(0, 2).map((a) => (
              <li key={a.slug}>
                <Card a={a} isZh={isZh} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* An article's own page                                               */
/* ------------------------------------------------------------------ */

export function CopyLink({ url, c }: { url: string; c: C }) {
  const [state, setState] = useState<'idle' | 'copied' | 'show'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setState('copied')
      window.setTimeout(() => setState('idle'), 2400)
    } catch {
      setState('show') // copying was refused: show the address so it can be selected by hand
    }
  }
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[16px] font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-brand-deep active:scale-[0.97]"
      >
        {state === 'copied' ? <Check className="h-[18px] w-[18px]" /> : <Link2 className="h-[18px] w-[18px]" />}
        <span aria-live="polite">{state === 'copied' ? c.news.copied : c.news.copy}</span>
      </button>
      {state === 'show' && <span className="min-w-0 select-all break-all text-[15px] text-brand-ink/70">{url}</span>}
    </div>
  )
}

export function ArticlePage({ a, c, isZh }: { a: Article; c: C; isZh: boolean }) {
  const t = textOf(a, isZh)
  const translated = isZh || !!a.en
  // Chinese text shown to an English reader keeps Chinese typesetting.
  const cjk = isZh || !a.en
  const related = a.related && c.news.related[a.related]
  let firstImage = true
  return (
    <>
      <section data-dark className="night relative overflow-hidden pb-12 pt-28 text-brand-ivory sm:pb-16 sm:pt-36">
        <Twinkles count={30} />
        <div className="relative mx-auto max-w-[760px] px-5 sm:px-8">
          <a href={href('news')} className="mb-6 inline-flex items-center gap-1 text-[15px] text-brand-apricot/70 transition-colors hover:text-brand-gold">
            <ChevronRight className="h-4 w-4 rotate-180" />
            {c.news.title}
          </a>
          <h1 lang={cjk ? 'zh-CN' : 'en'} className="text-[30px] font-semibold leading-[1.3] tracking-[-0.005em] [text-wrap:balance] sm:text-[42px] sm:leading-[1.25]">
            {t.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-brand-apricot/75">
            <time dateTime={a.date} className="tabular-nums text-brand-gold">
              {formatDate(a.date, isZh)}
            </time>
            <span lang={cjk ? 'zh-CN' : 'en'}>{t.source}</span>
          </div>
        </div>
      </section>

      <article lang={cjk ? 'zh-CN' : 'en'} className="bg-white pb-16 pt-10 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-[760px] px-5 sm:px-8">
          {!translated && c.news.chineseOnly && (
            <p lang="en" className="mb-8 rounded-[14px] bg-brand-ivory px-5 py-3.5 text-[15px] text-brand-ink/70">
              {c.news.chineseOnly}
            </p>
          )}
          {t.body.map((b, i) => {
            if ('p' in b) {
              return (
                <p
                  key={i}
                  className={`mb-5 text-[17px] text-brand-ink/90 [overflow-wrap:anywhere] sm:text-[18px] ${
                    cjk ? 'indent-[2em] leading-[1.95] tracking-[0.02em] sm:text-justify' : 'leading-[1.8]'
                  }`}
                >
                  {b.p}
                </p>
              )
            }
            if ('video' in b) {
              return (
                <figure key={i} className="mx-auto my-8 max-w-[440px] sm:my-10">
                  <Player src={imageOf(a, b.video)} poster={imageOf(a, b.poster)} title={b.caption} playLabel={c.news.play} ratio={b.ratio} />
                  <figcaption className="mt-3 text-center text-[14px] leading-[1.6] text-brand-stone">{b.caption}</figcaption>
                </figure>
              )
            }
            const eager = firstImage
            firstImage = false
            const pictures = 'pair' in b ? b.pair : [b]
            const narrow = 'narrow' in b && b.narrow
            return (
              <figure key={i} className="my-8 sm:my-10">
                <div className={'pair' in b ? 'grid grid-cols-2 gap-1.5 sm:gap-2' : narrow ? 'mx-auto w-[76%] sm:w-[62%]' : undefined}>
                  {pictures.map((pic) => (
                    <img
                      key={pic.img}
                      src={imageOf(a, pic.img)}
                      alt={pic.alt}
                      width={pic.w}
                      height={pic.h}
                      loading={eager ? 'eager' : 'lazy'}
                      decoding="async"
                      className="h-auto w-full rounded-[14px] bg-brand-apricot/50"
                    />
                  ))}
                </div>
                <figcaption className="mt-3 text-center text-[14px] leading-[1.6] text-brand-stone">{b.caption}</figcaption>
              </figure>
            )
          })}

          <p className="mt-10 text-right text-[15px] text-brand-stone">
            {c.news.source}
            {isZh ? '：' : ': '}
            {t.source}
          </p>

          <div lang={isZh ? 'zh-CN' : 'en'} className="mt-8 border-t border-brand/15 pt-8">
            {related && a.related && (
              <a href={href(a.related)} className="group mb-8 flex items-center justify-between gap-5 rounded-[20px] bg-brand-ivory px-6 py-5 sm:px-7">
                <span className="text-[17px] font-medium leading-[1.5] text-brand-ink transition-colors duration-200 group-hover:text-brand">{related}</span>
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-white text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                  <ChevronRight className="h-5 w-5" />
                </span>
              </a>
            )}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <CopyLink url={`https://xauatusa.org/news/${a.slug}/`} c={c} />
              <a href={href('news')} className="group inline-flex items-center gap-1 text-[17px] font-medium text-brand transition-colors duration-200 hover:text-brand-deep">
                {c.news.all}
                <ChevronRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </div>
      </article>
    </>
  )
}
