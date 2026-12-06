import { NewsList } from '@/news-sections'
import { mount, PageHead } from '@/site'

mount('news', (c, isZh) => (
  <>
    <PageHead eyebrow={c.news.eyebrow} title={c.news.title} lead={c.news.lead} />
    <NewsList c={c} isZh={isZh} />
  </>
))
