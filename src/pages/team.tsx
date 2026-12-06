import { Team } from '@/official'
import { mount, PageHead } from '@/site'

mount('team', (c) => (
  <>
    <PageHead eyebrow={c.team.eyebrow} title={c.team.title} lead={c.team.lead} />
    <Team c={c} />
  </>
))
