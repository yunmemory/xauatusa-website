import fs from "fs";
import path from "path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** One HTML file per page; each loads src/pages/<name>.tsx. */
const pages: Record<string, string> = {
  home: "index.html",
  about: "about/index.html",
  team: "team/index.html",
  news: "news/index.html",
  events: "events/index.html",
  founding: "events/founding/index.html",
  alma: "alma/index.html",
  join: "join/index.html",
  newyear: "2027/index.html",
  spring: "2027/spring/index.html",
  notfound: "404.html",
};

/**
 * News articles are data (content/news/<slug>.json). Each still needs an HTML file of its own, so that
 * a link shared in WeChat or anywhere else shows the article's title, summary and picture. Those files
 * are written here, every time Vite starts, and are not kept in git.
 */
const SITE = "https://xauatusa.org/";
const ORG = "西安建筑科技大学美国校友会";
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const newsDir = path.resolve(__dirname, "content/news");
for (const file of fs.readdirSync(newsDir).filter((f) => f.endsWith(".json")).sort()) {
  const a = JSON.parse(fs.readFileSync(path.join(newsDir, file), "utf8")) as {
    slug: string; date: string; cover: string; og?: string; page?: string; zh: { title: string; summary: string };
  };
  if (!/^[a-z0-9-]+$/.test(a.slug) || `${a.slug}.json` !== file) throw new Error(`content/news/${file}: "slug" must match the file name (a-z, 0-9, -)`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) throw new Error(`content/news/${file}: "date" must be YYYY-MM-DD`);
  if (!fs.existsSync(path.resolve(__dirname, "public/news", a.slug, a.cover))) throw new Error(`content/news/${file}: cover picture public/news/${a.slug}/${a.cover} is missing`);
  if (a.page) continue; // listed under News, but it opens a page of the site that has its own HTML file
  const url = `${SITE}news/${a.slug}/`;
  const image = SITE + (a.og ?? `news/${a.slug}/${a.cover}`);
  const html = `<!doctype html>
<html lang="zh-CN" data-root="../../" data-article="${a.slug}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(a.zh.title)} · 西建大美国校友会</title>
    <meta name="description" content="${esc(a.zh.summary)}" />
    <meta name="theme-color" content="#0B1226" />
    <link rel="canonical" href="${url}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="${ORG}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(a.zh.title)}" />
    <meta property="og:description" content="${esc(a.zh.summary)}" />
    <meta property="og:image" content="${image}" />
    <meta property="article:published_time" content="${a.date}" />
    <meta name="twitter:card" content="summary_large_image" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/pages/article.tsx"></script>
  </body>
</html>
`;
  const rel = `news/${a.slug}/index.html`;
  fs.mkdirSync(path.resolve(__dirname, path.dirname(rel)), { recursive: true });
  fs.writeFileSync(path.resolve(__dirname, rel), html);
  pages[`news-${a.slug}`] = rel;
}

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.entries(pages).map(([name, file]) => [name, path.resolve(__dirname, file)])),
    },
  },
});
