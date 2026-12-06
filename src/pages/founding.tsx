import { ChevronRight } from 'lucide-react'
import { Founding } from '@/official'
import { articleHref, mount, PageHead } from '@/site'

mount('founding', (c) => (
  <>
    <PageHead eyebrow={c.founding.pageEyebrow} title={c.founding.pageTitle} lead={c.founding.lead} crumb={{ page: 'events', label: c.events.title }}>
      <a
        href={articleHref('2026-founding')}
        className="mt-8 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.06] px-5 py-2.5 text-[16px] font-medium text-brand-ivory transition-colors duration-200 hover:border-brand-gold/60 hover:text-brand-gold"
      >
        {c.founding.newsLink}
        <ChevronRight className="h-4 w-4" />
      </a>
    </PageHead>
    <Founding c={c} />
  </>
))
