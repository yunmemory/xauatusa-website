import { ChevronRight } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import type { content } from '@/content'
import { Reveal } from '@/fx'
import { NewYearCard } from '@/newyear-card'
import { CopyLink } from '@/news-sections'
import { href, mount } from '@/site'

type C = (typeof content)['zh']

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
    <NewYearCard c={c} isZh={isZh} />
    <Letter c={c} isZh={isZh} />
  </>
))
