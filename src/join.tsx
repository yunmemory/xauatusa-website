import { ArrowRight, Mail } from 'lucide-react'
import seal from '@/assets/seal-hd.webp'
import { content, EMAIL } from '@/content'
import { Reveal, Twinkles } from '@/fx'

type C = (typeof content)['zh']

export function JoinSection({ c, isZh }: { c: C; isZh: boolean }) {
  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(c.join.mailSubject)}&body=${encodeURIComponent(c.join.mailBody)}`
  return (
    <section id="join" data-dark className="night relative overflow-hidden pb-24 pt-28 text-brand-ivory sm:pb-36 sm:pt-40">
      <Twinkles />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <img src={seal} alt="" className="mx-auto h-24 w-24 drop-shadow-[0_0_40px_rgba(200,155,90,0.45)] sm:h-28 sm:w-28" width={112} height={112} />
          </Reveal>
          <Reveal delay={0.05} className="mt-8">
            <div className="text-[15px] font-semibold text-brand-gold">{c.join.eyebrow}</div>
            <h1 className="mt-3 text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] [text-wrap:balance] sm:text-[60px] lg:text-[68px]">{c.join.title}</h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 text-[19px] leading-[1.8] text-brand-apricot/80 sm:text-[21px]">{c.join.who}</p>
          </Reveal>
        </div>

        <ol className="mt-14 grid gap-4 sm:mt-20 md:grid-cols-3 md:gap-5">
          {c.join.steps.map((s, i) => (
            <li key={s.t}>
              <Reveal delay={0.1 * i} className="h-full">
                <div className="h-full rounded-[28px] border border-white/10 bg-white/[0.06] p-8 backdrop-blur-sm transition-colors duration-500 hover:bg-white/[0.1]">
                  <span className="text-gradient-gold text-[56px] font-bold leading-none tracking-[-0.03em]">{i + 1}</span>
                  <h3 className="mt-5 text-[24px] font-semibold">{s.t}</h3>
                  <p className="mt-3 break-words text-[17px] leading-[1.75] text-brand-apricot/75">{s.d}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>

        <Reveal className="mt-14 text-center">
          <a
            href={mailto}
            className="inline-flex items-center gap-3 rounded-full bg-brand-gold px-9 py-4 text-[19px] font-semibold text-brand-ink shadow-[0_14px_40px_-12px_rgba(200,155,90,0.8)] transition-all duration-300 hover:bg-[#e2bb7e] active:scale-[0.97]"
          >
            <Mail className="h-5 w-5" />
            {c.join.cta}
            <ArrowRight className="h-5 w-5" />
          </a>
          <div className="mt-6 text-[16px] text-brand-apricot/65">
            {c.join.contact}
            {isZh ? '：' : ': '}
            <a href={`mailto:${EMAIL}`} className="font-medium text-brand-gold underline-offset-4 hover:underline">
              {EMAIL}
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
