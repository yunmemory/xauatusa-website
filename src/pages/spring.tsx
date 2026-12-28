import { Letter } from '@/letter'
import { mount } from '@/site'
import { SpringCard } from '@/spring-card'

mount('spring', (c, isZh) => (
  <>
    <SpringCard c={c} isZh={isZh} />
    <Letter c={c} isZh={isZh} t={c.spring} url="https://xauatusa.org/2027/spring/" />
  </>
))
