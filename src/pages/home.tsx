import type { PageId } from '@/content'
import { HeroGate } from '@/hero'
import { Explore, JoinBand, Statement } from '@/home-sections'
import { NewYearCard, newYearAtHome } from '@/newyear-card'
import { LatestNews } from '@/news-sections'
import { href, mount } from '@/site'

// Links shared while the site was one long page point at its #sections; send them to the page that has them now.
const MOVED: Record<string, [PageId, string?]> = {
  founding: ['founding'],
  about: ['about'],
  mission: ['about', 'mission'],
  team: ['team'],
  events: ['events'],
  alma: ['alma'],
  emblem: ['about', 'emblem'],
  timeline: ['about', 'timeline'],
  bylaws: ['about', 'bylaws'],
  join: ['join'],
}
const newYear = newYearAtHome()
const moved = MOVED[window.location.hash.slice(1)]

if (moved) {
  window.location.replace(href(...moved))
} else {
  mount('home', (c, isZh) => (
    <>
      {newYear ? <NewYearCard c={c} isZh={isZh} home /> : <HeroGate c={c} isZh={isZh} />}
      <Statement c={c} isZh={isZh} />
      <LatestNews c={c} isZh={isZh} skip={newYear ? 'newyear' : undefined} />
      <Explore c={c} />
      <JoinBand c={c} />
    </>
  ))
}
