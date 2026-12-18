import { join, relative, dirname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { writeFileSync, mkdirSync, rmSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright-core';
import { root, config, langs, siteDir, loadLessons, loadPlugins, Ls } from './load.mjs';
import { SITE_URL, pagePath, seoHead, homeDescription, bookName } from './seo.mjs';
import { build } from './build.mjs';

if (!SITE_URL) { console.error('book.config.mjs has no site.url: nothing to publish'); process.exit(1); }
await build(siteDir);

const { lessons } = loadLessons();
const plugins = await loadPlugins();
const plain = s => plugins.reduce((x, p) => p.plain ? p.plain(x) : x, s).replace(/<[^>]+>/g, '').replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').trim();
const glossaryDescription = lang => Ls(config.site.glossaryDescription, lang) || `${bookName(lang)}: ${lang === 'ru' ? 'словарь' : 'glossary'}`;

const pages = [];
for (const lang of langs) {
  pages.push({ lang, route: { kind: 'home' }, home: true, description: homeDescription(lang) });
  for (const l of lessons) pages.push({ lang, id: l.id, lesson: l, route: { kind: 'lesson', id: l.id }, description: plain(Ls(l.summary, lang) || Ls(l.title, lang)) });
  pages.push({ lang, id: 'glossary', route: { kind: 'glossary' }, description: glossaryDescription(lang) });
}

const hash = f => createHash('sha1').update(readFileSync(join(siteDir, 'assets', f))).digest('hex').slice(0, 10);
const ver = { js: hash('book.js'), css: hash('book.css') };
const first = langs[0];
const fileOf = p => p.home && p.lang === first ? join(siteDir, '_home.html') : join(siteDir, pagePath(p.lang, p.id), 'index.html');
const baseOf = file => { const r = relative(dirname(file), siteDir).split(sep).join('/'); return r ? r + '/' : './'; };
const themeScript = `<script>try{var t=localStorage.getItem('${config.runtime.storageKey}.theme');if(t&&t!=='auto')document.documentElement.dataset.theme=t}catch(e){}</script>`;
const shell = (p, file, head, body) => {
  const base = baseOf(file);
  return `<!doctype html>
<html lang="${p.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
${themeScript}
<link rel="stylesheet" href="${base}assets/book.css?v=${ver.css}">
</head>
<body>
${body}
<script>window.BOOK_SITE=${JSON.stringify({ base, lang: p.lang, route: p.route })};</script>
<script src="${base}assets/book.js?v=${ver.js}"></script>
<script>Course.boot();</script>
</body>
</html>
`;
};

for (const lang of langs) rmSync(join(siteDir, lang), { recursive: true, force: true });

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, colorScheme: 'light' });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
let homeSnap = '';
for (const p of pages) {
  const file = fileOf(p);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, shell(p, file, '', ''));
  await page.goto(pathToFileURL(file).href);
  await page.waitForSelector('main.main > *');
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const { title, body } = await page.evaluate(() => {
    document.querySelectorAll('canvas').forEach(c => { c.removeAttribute('width'); c.removeAttribute('height'); });
    return { title: document.title, body: document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '').trim() };
  });
  if (p.home && p.lang === first) {
    homeSnap = body;
    mkdirSync(join(siteDir, 'assets'), { recursive: true });
    await page.screenshot({ path: join(siteDir, 'assets', 'og.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
    rmSync(file);
    continue;
  }
  writeFileSync(file, shell(p, file, seoHead({ lang: p.lang, id: p.id, title, description: p.description, home: p.home, lesson: p.lesson }), body));
}
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

writeFileSync(join(siteDir, 'assets', `home-${first}.html`), homeSnap);
await build(siteDir);

const today = new Date().toISOString().slice(0, 10);
const ids = [undefined, ...lessons.map(l => l.id), 'glossary'];
writeFileSync(join(siteDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${ids.flatMap(id => langs.map(lang => `<url><loc>${SITE_URL + pagePath(lang, id)}</loc><lastmod>${today}</lastmod>${langs.map(l => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL + pagePath(l, id)}"/>`).join('')}</url>`)).join('\n')}
</urlset>
`);
writeFileSync(join(siteDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`);
if (siteDir !== root && !existsSync(join(siteDir, '.nojekyll'))) writeFileSync(join(siteDir, '.nojekyll'), '');
console.log(`Prerendered ${pages.length - 1} pages and the home snapshot into ${relative(root, siteDir) || '.'}; sitemap.xml has ${ids.length * langs.length} addresses, robots.txt points to it`);
