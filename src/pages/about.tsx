import { Bylaws, EmblemStory, Intro, Mission, Timeline } from '@/about-sections'
import { mount, PageHead } from '@/site'

mount('about', (c) => (
  <>
    <PageHead eyebrow={c.about.eyebrow} title={c.about.title}>
      <nav className="mt-9 flex flex-wrap gap-2.5" aria-label={c.pageTitles.about}>
        {c.about.sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[15px] font-medium text-brand-ivory transition-colors duration-200 hover:border-brand-gold/60 hover:text-brand-gold"
          >
            {s.label}
          </a>
        ))}
      </nav>
    </PageHead>
    <Intro c={c} />
    <Mission c={c} />
    <EmblemStory c={c} />
    <Timeline c={c} />
    <Bylaws c={c} />
  </>
))
