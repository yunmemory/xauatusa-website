import { Events } from '@/official'
import { mount, PageHead } from '@/site'

mount('events', (c) => (
  <>
    <PageHead eyebrow={c.events.eyebrow} title={c.events.title} lead={c.events.lead} />
    <Events c={c} />
  </>
))
