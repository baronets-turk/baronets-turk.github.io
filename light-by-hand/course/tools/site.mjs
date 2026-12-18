import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { chromium } from 'playwright-core';
import { SITE_URL, pagePath, plain, seoHead, HOME_DESCRIPTION, GLOSSARY_DESCRIPTION } from './meta.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, '..');
const build = () => execFileSync(process.execPath, [join(root, 'tools', 'build.mjs')], { stdio: 'inherit' });
build();

const lessons = [];
const ctx = vm.createContext({ Course: { lesson: l => lessons.push(l), glossary() {} }, console });
for (const f of readdirSync(join(root, 'lessons')).filter(f => f.endsWith('.js')).sort()) vm.runInContext(readFileSync(join(root, 'lessons', f), 'utf8'), ctx, { filename: f });
lessons.sort((a, b) => a.num - b.num);

const pages = [
  { route: { kind: 'home' }, description: HOME_DESCRIPTION },
  ...lessons.map(l => ({ route: { kind: 'lesson', id: l.id }, description: plain(l.summary) })),
  { route: { kind: 'glossary' }, description: GLOSSARY_DESCRIPTION },
];

const hash = f => createHash('sha1').update(readFileSync(join(site, 'assets', f))).digest('hex').slice(0, 10);
const ver = { js: hash('book.js'), css: hash('book.css') };
const fileOf = p => p.route.kind === 'home' ? join(site, '_home.html') : join(site, pagePath(p.route), 'index.html');
const baseOf = file => { const r = relative(dirname(file), site).split(sep).join('/'); return r ? r + '/' : './'; };
const themeScript = `<script>try{var t=localStorage.getItem('lightbyhand.v1.theme');if(t&&t!=='auto')document.documentElement.dataset.theme=t}catch(e){}</script>`;
const shell = (p, file, head, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${baseOf(file)}">
${head}
${themeScript}
<link rel="stylesheet" href="assets/book.css?v=${ver.css}">
</head>
<body>
${body}
<script>window.BOOK_SITE=${JSON.stringify({ route: p.route })};</script>
<script src="assets/book.js?v=${ver.js}"></script>
<script>Course.boot();</script>
</body>
</html>
`;

rmSync(join(site, 'lessons'), { recursive: true, force: true });
rmSync(join(site, 'glossary'), { recursive: true, force: true });

const browser = await chromium.launch({ channel: 'chrome' });
const bctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, colorScheme: 'light' });
const page = await bctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
let home = '';
for (const p of pages) {
  const file = fileOf(p);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, shell(p, file, '', ''));
  await page.goto(pathToFileURL(file).href);
  await page.waitForSelector('main.main > *');
  await page.waitForTimeout(400);
  const { title, body } = await page.evaluate(() => {
    document.querySelectorAll('canvas').forEach(c => { c.removeAttribute('width'); c.removeAttribute('height'); });
    return { title: document.title, body: document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, '').trim() };
  });
  if (p.route.kind === 'home') {
    home = body;
    await page.evaluate(() => document.querySelectorAll('.hero > :not(.hero-top)').forEach(e => { e.style.display = 'none'; }));
    await page.screenshot({ path: join(site, 'assets', 'og.png'), clip: { x: 0, y: 0, width: 1200, height: 630 } });
    rmSync(file);
    continue;
  }
  writeFileSync(file, shell(p, file, seoHead({ route: p.route, title, description: p.description }), body));
}
await browser.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

writeFileSync(join(site, 'assets', 'home.html'), home);
build();

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `<url><loc>${SITE_URL + pagePath(p.route)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`Prerendered ${pages.length - 1} pages and the home snapshot; sitemap.xml has ${pages.length} addresses`);
