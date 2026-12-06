import { Founding } from '@/official'
import { mount, PageHead } from '@/site'

mount('founding', (c) => (
  <>
    <PageHead eyebrow={c.founding.pageEyebrow} title={c.founding.pageTitle} lead={c.founding.lead} crumb={{ page: 'events', label: c.events.title }} />
    <Founding c={c} />
  </>
))
