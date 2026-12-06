import { ChevronRight } from 'lucide-react'
import { href, mount, PageHead } from '@/site'

mount('notFound', (c) => (
  <PageHead eyebrow="404" title={c.notFound.title} lead={c.notFound.body}>
    <a
      href={href('home')}
      className="mt-9 inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 text-[17px] font-semibold text-brand-ink transition-[background-color,transform] duration-200 hover:bg-[#e2bb7e] active:scale-[0.97]"
    >
      {c.notFound.cta}
      <ChevronRight className="h-5 w-5" />
    </a>
  </PageHead>
))
