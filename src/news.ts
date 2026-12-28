import type { PageId } from '@/content'
import { articleHref, asset, href } from '@/site'

/**
 * News articles live in content/news/<slug>.json, their pictures in public/news/<slug>/.
 * Adding a file there is all it takes: the list, the home page and the article's own page pick it up.
 */
export type Picture = { img: string; w: number; h: number; alt: string }
export type Block =
  | { p: string }
  /** one picture; narrow keeps an upright picture from filling the whole column */
  | (Picture & { caption: string; narrow?: boolean })
  /** two pictures side by side under one caption */
  | { pair: [Picture, Picture]; caption: string }
  /** a video with its still; ratio is width / height, the way CSS writes it */
  | { video: string; poster: string; ratio: string; caption: string }
export type ArticleText = { title: string; summary: string; source: string; body: Block[] }
export type Article = {
  slug: string
  /** YYYY-MM-DD */
  date: string
  /** a file in public/news/<slug>/ */
  cover: string
  /** share image, relative to the site root; set in the page's HTML by vite.config.ts */
  og?: string
  /** a page of the site with more on the same subject */
  related?: PageId
  /** the item is a page of the site rather than an article: its card opens that page, and body stays empty */
  page?: PageId
  /** false keeps the item off the home page; it is still listed under News */
  home?: boolean
  zh: ArticleText
  /** optional; without it the Chinese text is shown to English readers, with a note */
  en?: ArticleText
}

const files = import.meta.glob<Article>('../content/news/*.json', { eager: true, import: 'default' })

/** Newest first. */
export const articles: Article[] = Object.values(files).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

export const textOf = (a: Article, isZh: boolean): ArticleText => (isZh ? a.zh : (a.en ?? a.zh))

export const linkOf = (a: Article) => (a.page ? href(a.page) : articleHref(a.slug))

export const imageOf = (a: Article, file: string) => asset(`news/${a.slug}/${file}`)

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function formatDate(date: string, isZh: boolean) {
  const [y, m, d] = date.split('-').map(Number)
  return isZh ? `${y} 年 ${m} 月 ${d} 日` : `${MONTHS[m - 1]} ${d}, ${y}`
}
