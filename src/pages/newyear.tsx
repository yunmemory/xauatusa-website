import { Letter } from '@/letter'
import { NewYearCard } from '@/newyear-card'
import { mount } from '@/site'

mount('newyear', (c, isZh) => (
  <>
    <NewYearCard c={c} isZh={isZh} />
    <Letter c={c} isZh={isZh} t={c.newyear} url="https://xauatusa.org/2027/" />
  </>
))
