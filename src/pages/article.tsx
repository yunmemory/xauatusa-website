import { everyArticle, textOf } from '@/news'
import { ArticlePage } from '@/news-sections'
import { href, mount } from '@/site'

// One entry for every article: the page's HTML (written by vite.config.ts) names the article.
const article = everyArticle.find((a) => a.slug === document.documentElement.dataset.article)

if (!article) {
  window.location.replace(href('news'))
} else {
  mount(
    'news',
    (c, isZh) => <ArticlePage a={article} c={c} isZh={isZh} />,
    (isZh) => textOf(article, isZh).title,
  )
}
