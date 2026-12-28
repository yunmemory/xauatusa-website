import { StrictMode, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { AnimatePresence, MotionConfig, motion, useScroll, useSpring } from 'framer-motion'
import { ChevronRight, Menu, X } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import { content, EMAIL, type Lang, type PageId } from '@/content'
import { EASE, Twinkles } from '@/fx'
import '@/index.css'

type C = (typeof content)['zh']

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

/** Where each page lives, relative to the site root. */
const PATHS: Record<PageId, string> = {
  home: '',
  about: 'about/',
  team: 'team/',
  news: 'news/',
  events: 'events/',
  founding: 'events/founding/',
  alma: 'alma/',
  join: 'join/',
  newyear: '2027/',
  spring: '2027/spring/',
  notFound: '404.html',
}

/**
 * The live site is built with base "/", so every link is absolute.
 * The preview is built with base "./" and opened as plain files, so links are
 * relative to the page, and point at index.html files rather than folders.
 * Each page's HTML says how far it sits from the root in data-root.
 */
const RELATIVE = import.meta.env.BASE_URL === './'
const ROOT = RELATIVE ? (document.documentElement.dataset.root ?? '') : import.meta.env.BASE_URL

function link(path: string, hash?: string) {
  if (RELATIVE && (path === '' || path.endsWith('/'))) path += 'index.html'
  return ROOT + path + (hash ? `#${hash}` : '')
}

export const href = (page: PageId, hash?: string) => link(PATHS[page], hash)

/** A news article's own page. */
export const articleHref = (slug: string) => link(`news/${slug}/`)

/** A file from public/, e.g. asset('media/film.mp4'). */
export const asset = (path: string) => ROOT + path

/* ------------------------------------------------------------------ */
/* Language                                                            */
/* ------------------------------------------------------------------ */

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    /* storage unavailable */
  }
  if (window.location.hash === '#en') return 'en'
  return 'zh'
}

/* ------------------------------------------------------------------ */
/* Frame: header, menu, footer                                         */
/* ------------------------------------------------------------------ */

/** The page a nav item lights up for: an event's own page counts as Events. */
const SECTION_OF: Partial<Record<PageId, PageId>> = { founding: 'events', newyear: 'news', spring: 'news' }

function Layout({ page, title, children }: { page: PageId; title?: (isZh: boolean) => string; children: (c: C, isZh: boolean) => ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [overDark, setOverDark] = useState(true)
  const c = content[lang]
  const isZh = lang === 'zh'
  const current = SECTION_OF[page] ?? page

  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  useEffect(() => {
    document.documentElement.lang = isZh ? 'zh-CN' : 'en'
    document.title = page === 'home' ? `${c.nameFull} · ${c.nameEn}` : `${title ? title(isZh) : c.pageTitles[page]} · ${c.nameShort}`
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang, isZh, page, c, title])

  // Over any dark band (marked data-dark) the header turns light-on-dark, so it never sits pale on navy.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12)
      let d = false
      document.querySelectorAll('[data-dark]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= 56 && r.bottom > 56) d = true
      })
      setOverDark(d)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // The page is drawn by script, so a link to /about/#bylaws has to be scrolled to by hand.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id || id === 'en') return
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 80)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const toggleLang = () => setLang(isZh ? 'en' : 'zh')
  const dark = overDark && !menuOpen
  const langLabel = isZh ? 'Switch to English' : '切换到中文'

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <header
          className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-300 ${
            dark ? (scrolled ? 'glass-night border-b border-white/10' : 'border-b border-transparent') : 'glass border-b border-black/5'
          }`}
        >
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
            <a href={href('home')} className="flex items-center gap-2.5" aria-label={c.homeLabel}>
              <img src={seal} alt="" className="h-8 w-8" width={32} height={32} />
              <span className={`text-[16px] font-semibold tracking-[-0.01em] transition-colors duration-300 ${dark ? 'text-brand-ivory' : 'text-brand-ink'}`}>{c.nameShort}</span>
            </a>
            <nav className="hidden items-center gap-4 whitespace-nowrap md:flex min-[900px]:gap-6 lg:gap-7">
              {c.nav.map((n) => {
                const on = n.page === current
                if (n.page === 'join') {
                  return (
                    <a
                      key={n.page}
                      href={href(n.page)}
                      aria-current={on ? 'page' : undefined}
                      className={`rounded-full px-4 py-1.5 text-[15px] font-semibold transition-colors duration-300 ${
                        dark ? 'bg-brand-gold text-brand-ink hover:bg-[#e2bb7e]' : 'bg-brand text-white hover:bg-brand-deep'
                      }`}
                    >
                      {n.label}
                    </a>
                  )
                }
                return (
                  <a
                    key={n.page}
                    href={href(n.page)}
                    aria-current={on ? 'page' : undefined}
                    className={`relative text-[15px] transition-colors duration-300 ${
                      dark ? (on ? 'text-brand-gold' : 'text-brand-ivory/80 hover:text-brand-gold') : on ? 'font-medium text-brand' : 'text-brand-ink/75 hover:text-brand'
                    }`}
                  >
                    {n.label}
                    {on && <span className="absolute inset-x-0 -bottom-[17px] h-[2px] rounded-full bg-current" />}
                  </a>
                )
              })}
              <button
                onClick={toggleLang}
                className={`rounded-full px-3.5 py-1.5 text-[14px] font-medium transition-colors hover:bg-brand hover:text-white ${dark ? 'bg-white/10 text-brand-ivory' : 'bg-black/5 text-brand-ink'}`}
                aria-label={langLabel}
              >
                {c.langSwitch}
              </button>
            </nav>
            <div className="flex items-center gap-2 md:hidden">
              <button onClick={toggleLang} className={`rounded-full px-3.5 py-1.5 text-[14px] font-medium ${dark ? 'bg-white/10 text-brand-ivory' : 'bg-black/5 text-brand-ink'}`} aria-label={langLabel}>
                {c.langSwitch}
              </button>
              <button onClick={() => setMenuOpen((v) => !v)} className={`-mr-2 rounded-full p-2 ${dark ? 'text-brand-ivory' : 'text-brand-ink'}`} aria-label={c.menuLabel} aria-expanded={menuOpen}>
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
          <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 bottom-[-1px] h-[2px] origin-left bg-gradient-to-r from-brand to-brand-gold" />
        </header>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-brand-ivory px-8 pb-10 pt-20 md:hidden"
            >
              {[{ page: 'home' as PageId, label: c.homeLabel }, ...c.nav].map((n, i) => {
                const on = n.page === current
                return (
                  <motion.a
                    key={n.page}
                    href={href(n.page)}
                    aria-current={on ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.04 + i * 0.05 }}
                    className={`flex items-center justify-between border-b border-black/5 py-5 text-[28px] font-semibold tracking-[-0.01em] ${on ? 'text-brand' : 'text-brand-ink'}`}
                  >
                    {n.label}
                    <ChevronRight className="h-6 w-6 text-brand-gold" />
                  </motion.a>
                )
              })}
            </motion.nav>
          )}
        </AnimatePresence>

        <main>{children(c, isZh)}</main>

        <Footer c={c} current={current} />
      </div>
    </MotionConfig>
  )
}

function Footer({ c, current }: { c: C; current: PageId }) {
  return (
    <footer data-dark className="bg-[#0b111f] pb-10 pt-14 text-brand-apricot/55">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <a href={href('home')} className="flex items-center gap-3">
            <img src={seal} alt="" className="h-11 w-11" width={44} height={44} />
            <div>
              <div className="text-[16px] font-semibold text-brand-ivory">{content.zh.nameFull}</div>
              <div className="text-[12px] tracking-[0.08em] text-brand-gold">{content.en.nameFull}</div>
            </div>
          </a>
          <nav className="grid grid-cols-2 gap-x-10 gap-y-3 text-[15px] sm:grid-cols-3 md:gap-x-12">
            {[{ page: 'home' as PageId, label: c.homeLabel }, ...c.nav].map((n) => (
              <a
                key={n.page}
                href={href(n.page)}
                aria-current={n.page === current ? 'page' : undefined}
                className={`transition-colors hover:text-brand-gold ${n.page === current ? 'text-brand-gold' : 'text-brand-apricot/75'}`}
              >
                {n.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-[13px] leading-relaxed md:flex-row md:justify-between">
          <div>
            {c.footer.contact}
            {c === content.zh ? '：' : ': '}
            <a href={`mailto:${EMAIL}`} className="text-brand-apricot/80 underline-offset-4 hover:text-brand-gold hover:underline">
              {EMAIL}
            </a>
          </div>
          <div className="md:text-right">
            {c.footer.note} {c.footer.rights}
          </div>
        </div>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ */
/* The dark band that opens every inner page                           */
/* ------------------------------------------------------------------ */

export function PageHead({
  eyebrow,
  title,
  lead,
  crumb,
  children,
}: {
  eyebrow: string
  title: string
  lead?: string
  crumb?: { page: PageId; label: string }
  children?: ReactNode
}) {
  return (
    <section data-dark className="night relative overflow-hidden pb-14 pt-28 text-brand-ivory sm:pb-20 sm:pt-40">
      <Twinkles count={36} />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {crumb && (
          <a href={href(crumb.page)} className="mb-5 inline-flex items-center gap-1 text-[15px] text-brand-apricot/70 transition-colors hover:text-brand-gold">
            <ChevronRight className="h-4 w-4 rotate-180" />
            {crumb.label}
          </a>
        )}
        <div className="text-[15px] font-semibold text-brand-gold">{eyebrow}</div>
        <h1 className="mt-3 max-w-4xl text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] [text-wrap:balance] sm:text-[60px] lg:text-[68px]">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-[18px] leading-[1.75] text-brand-apricot/80 sm:text-[20px]">{lead}</p>}
        {children}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Boot one page                                                       */
/* ------------------------------------------------------------------ */

/** title: for pages whose name is not fixed, such as a news article (it then highlights `page` in the nav). */
export function mount(page: PageId, render: (c: C, isZh: boolean) => ReactNode, title?: (isZh: boolean) => string) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Layout page={page} title={title}>
        {render}
      </Layout>
    </StrictMode>,
  )
}
