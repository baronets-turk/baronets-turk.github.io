import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, config, langs, siteDir, loadLessons, loadPlugins, allBlocks, imageFiles, Ls } from './load.mjs';
import { SITE_URL, pagePath } from './seo.mjs';

const errors = [], warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = msg => warns.push(msg);
const only = process.argv.slice(2).filter(a => !a.startsWith('--'));
const noBrowser = process.argv.includes('--no-browser') || (!config.verify.browser && !process.argv.includes('--browser'));
const plugins = await loadPlugins();
const byName = Object.fromEntries(plugins.map(p => [p.name, p]));

/** Calls fn(string, path) for every string inside `obj` (functions and regexps skipped). */
function walkStrings(obj, fn, path = '') {
  if (typeof obj === 'string') return fn(obj, path);
  if (obj instanceof RegExp) return;
  if (Array.isArray(obj)) return obj.forEach((x, i) => walkStrings(x, fn, `${path}[${i}]`));
  if (obj && typeof obj === 'object') for (const k in obj) if (typeof obj[k] !== 'function') walkStrings(obj[k], fn, `${path}.${k}`);
}
const VISIBLE = new Set(['title', 'summary', 'part', 'caption', 'q', 'hint', 'explain', 'placeholder', 'html', 'text', 'why', 'label', 'needs', 'idea', 'alt', 'printAnswer', 'options', 'notes', 'items', 'rows', 'head', 'logTitle', 'key']);
const INTO_OBJECTS = new Set(['notes', 'key']);
const strip = s => plugins.reduce((x, p) => p.strip ? p.strip(x) : x, String(s));
const prose = s => /\p{L}\p{Ll}{2,}/u.test(strip(s).replace(/<[^>]+>/g, '').replace(/\[\[[^\]]*\]\]/g, ''));
/** Reports reader-visible strings that are not { en, ru, … } and language objects missing a language. */
function checkLangs(o, where, field = '') {
  if (typeof o === 'string') { if (langs.length > 1 && VISIBLE.has(field) && prose(o)) err(where, `not translated (needs { ${langs.join(', ')} }): ${o.slice(0, 60)}`); return; }
  if (!o || typeof o !== 'object' || o instanceof RegExp || typeof o === 'function') return;
  if (!Array.isArray(o) && langs[0] in o) {
    for (const x of langs) if (typeof o[x] !== typeof o[langs[0]] || (typeof o[x] === 'string' && !o[x].trim())) err(where, `missing or empty “${x}”`);
    return;
  }
  if (Array.isArray(o)) return o.forEach((x, i) => checkLangs(x, `${where}[${i}]`, field));
  for (const k in o) checkLangs(o[k], `${where}.${k}`, INTO_OBJECTS.has(field) ? field : k);
}

const { lessons, glossary, autoterms, files } = loadLessons();
for (const [pat, key] of autoterms) {
  if (!glossary[key]) err('autoterm', `“${key}” has no glossary entry`);
  if (!pat || !(pat instanceof RegExp || typeof pat === 'string') && !langs.every(x => pat[x])) err('autoterm', `“${key}” needs a pattern for each of ${langs.join(', ')}`);
}
for (const k in glossary) {
  const g = glossary[k];
  if (typeof g === 'string' && langs.length === 1) { walkStrings(g, s => { for (const m of s.matchAll(/\[\[([^\]|]+)/g)) if (!glossary[m[1].trim().toLowerCase()]) err(`glossary ${k}`, `links to undefined term [[${m[1]}]]`); }); continue; }
  if (!g || typeof g !== 'object' || langs.some(x => typeof g[x] !== 'string') || langs.slice(1).some(x => !(g.term && g.term[x]))) err(`glossary ${k}`, `needs { term: { ${langs.slice(1).join(', ')} }, ${langs.join(', ')} }`);
  walkStrings(g, s => { for (const m of s.matchAll(/\[\[([^\]|]+)/g)) if (!glossary[m[1].trim().toLowerCase()]) err(`glossary ${k}`, `links to undefined term [[${m[1]}]]`); });
}

const CORE = ['text', 'h', 'note', 'key', 'callout', 'table', 'recap', 'steps', 'words', 'image', 'lead', 'details', 'widget', 'quiz', 'check'];
const known = new Set([...CORE, ...plugins.flatMap(p => p.types || []), ...(config.verify.types || [])]);
const genericCheck = !plugins.some(p => (p.types || []).includes('check'));
const images = new Set(imageFiles());
const selected = lessons.filter(l => !only.length || only.includes(l.id) || only.includes(l.chapter));
const ids = new Set();
const checks = [];
const raw = config.verify.raw && config.verify.raw.length ? new RegExp(`\\.(${config.verify.raw.join('|')})(\\[|\\.|$)`) : null;
for (const l of selected) {
  const where = `${files[l.id]} (${l.id})`;
  if (ids.has(l.id)) err(where, 'duplicate id'); ids.add(l.id);
  for (const f of ['id', 'num', 'title']) if (l[f] === undefined) err(where, `no ${f}`);
  if (l.passport && !(l.passport.level >= 1 && l.passport.level <= 3)) err(where, 'passport.level must be 1, 2 or 3');
  checkLangs({ title: l.title, summary: l.summary, part: l.part, label: l.label, passport: l.passport }, where);
  walkStrings(l, (s, p) => {
    if (raw && raw.test(p)) return;
    for (const m of s.matchAll(/\[\[([^\]|]+)/g)) if (!glossary[m[1].trim().toLowerCase()]) err(`${where} ${p}`, `glossary term [[${m[1]}]] is not defined`);
    for (const m of s.matchAll(/href="\?ch=([^"#&]+)(?:#([^"]+))?"/g)) {
      const to = lessons.find(x => x.id === m[1]);
      if (!to) err(`${where} ${p}`, `links to unknown chapter ${m[1]}`);
      else if (m[2] && !allBlocks(to.blocks).some(({ b, path }) => b.type === 'h' && `s-${to.id}-${b.id || path}` === m[2])) err(`${where} ${p}`, `links to unknown section #${m[2]}`);
    }
  });
  const blockIds = new Set();
  allBlocks(l.blocks).forEach(({ b, path: i }) => {
    const bw = `${where} block ${i} (${b.type})`;
    if (!known.has(b.type)) { err(bw, `unknown block type ${b.type}`); return; }
    if (b.type !== 'details') checkLangs(b, bw);
    if (b.id) { if (blockIds.has(b.id)) err(bw, `duplicate block id ${b.id}`); blockIds.add(b.id); }
    switch (b.type) {
      case 'details':
        checkLangs({ title: b.title }, bw);
        if (!Array.isArray(b.blocks) || !b.blocks.length) err(bw, 'details needs blocks');
        if (String(i).includes('.')) err(bw, 'details inside details');
        break;
      case 'lead':
        if (b.image && !images.has(b.image)) err(bw, `no img/${b.image}`);
        if (!b.image && typeof b.log !== 'string' && !b.media) err(bw, 'lead needs image, log or media');
        break;
      case 'words': (b.keys || []).forEach(k => { if (!glossary[k]) err(bw, `no glossary entry “${k}”`); }); break;
      case 'image': if (!images.has(b.src)) err(bw, `no img/${b.src}`); break;
      case 'widget': if (typeof b.setup !== 'function') err(bw, 'widget needs setup(el, api)'); break;
      case 'quiz': if (!(b.answer >= 0 && b.answer < b.options.length)) err(bw, 'quiz answer index out of range'); break;
      case 'check': {
        if (!genericCheck) break;
        if (!b.id) err(bw, 'a check needs an id (progress is saved under it)');
        const num = typeof b.answer === 'number';
        if (num && !(Number.isSafeInteger(b.answer) && b.answer >= 0)) err(bw, `answer ${b.answer} must be a whole number ≥ 0 below 2^53`);
        if (!num && !([].concat(b.answer).length && [].concat(b.answer).every(x => typeof x === 'string' && x.trim()))) err(bw, 'answer must be a number, a string or a list of strings');
        checks.push({ where: bw, answer: b.answer, accept: b.accept || [], reject: b.reject || [] });
        break;
      }
    }
  });
}
const ctx = { root, config, langs, lessons, glossary, autoterms, files, selected, err, warn, walkStrings, allBlocks, plugins: byName };
for (const p of plugins) if (p.verify) await p.verify(ctx);
if (config.check) await config.check(ctx);

if (!noBrowser) await browserChecks();
else warn('browser checks skipped' + (config.verify.browser ? ' (--no-browser)' : ' (verify.browser is off in book.config.mjs)'));
seoChecks();

/** Opens every page in headless Chrome (light 1280 px, dark 390 px in the second language, dark 1440 px, print in every language): console errors, failed blocks, every spoiler opened, every canvas hovered and clicked, a term tooltip, glossary links, and the typed answers of generic check blocks in the real engine. */
async function browserChecks() {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.launch({ channel: 'chrome' });
  const base = pathToFileURL(join(root, 'index.html')).href;
  const key = config.runtime.storageKey;
  const pages = ['', '?glossary', ...selected.map(l => '?ch=' + l.id)];
  const second = langs[1] || langs[0];
  const runs = [{ lang: langs[0], theme: 'light', width: 1280 }, { lang: second, theme: 'dark', width: 390 }, { lang: langs[0], theme: 'dark', width: 1440 }];
  let opened = 0;
  for (const run of runs) {
    const bctx = await browser.newContext({ viewport: { width: run.width, height: 900 } });
    await bctx.addInitScript(([k, lg, th]) => { localStorage.setItem(k + '.lang', lg); localStorage.setItem(k + '.theme', th); }, [key, run.lang, run.theme]);
    const page = await bctx.newPage();
    let found = [];
    page.on('pageerror', e => found.push(e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') found.push(m.text()); });
    for (const q of pages) {
      found = [];
      await page.goto(base + q);
      await page.waitForTimeout(250);
      if (q.startsWith('?ch=') && run.width >= 1280 && autoterms.length && config.runtime.glossaryJump) {
        const term = await page.$('.lesson .term:not(.tip)');
        if (!term) err(`browser ${run.lang} ${q}`, 'no glossary term in the text');
        else {
          await term.hover();
          const shown = await page.$eval('.pop', p => !p.hidden && p.textContent.trim().length > 10);
          if (!shown) err(`browser ${run.lang} ${q}`, 'hovering a term shows no tooltip');
          await page.mouse.move(0, 0);
        }
      }
      await page.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; }));
      await page.waitForTimeout(150);
      for (const c of await page.$$('canvas')) {
        if (!(await c.boundingBox())) continue;
        await c.scrollIntoViewIfNeeded();
        const b2 = await c.boundingBox();
        for (const [fx, fy] of [[0.2, 0.3], [0.5, 0.5], [0.8, 0.7], [0.1, 0.9], [0.95, 0.1]]) await page.mouse.move(b2.x + b2.width * fx, b2.y + b2.height * fy);
        await page.mouse.click(b2.x + b2.width * 0.5, b2.y + b2.height * 0.4);
      }
      const bad = await page.$$eval('.cl.bad', els => els.map(e => e.textContent));
      for (const x of [...found, ...bad]) err(`browser ${run.lang}/${run.theme}/${run.width}px ${q || 'home'}`, x);
      opened++;
    }
    if (run.width === 1280 && selected.length) {
      await page.goto(base + '?ch=' + selected[0].id);
      const term = config.runtime.glossaryJump && await page.$('.lesson .term:not(.tip)');
      if (term) {
        const k = await term.getAttribute('data-k');
        await term.click();
        await page.waitForTimeout(100);
        const url = page.url();
        if (!url.includes('?glossary') || !decodeURIComponent(url).includes('#g-' + k)) err('browser term click', `clicking “${k}” did not open its glossary entry (${url})`);
        await page.goto(base + '?ch=' + selected[0].id);
      }
      const res = await page.evaluate(list => list.map(c => {
        const ok = s => window.Course.checkAnswer(s, c);
        const out = [];
        if (typeof c.answer === 'number') {
          const v = BigInt(c.answer), hx = v.toString(16), bin = v.toString(2);
          const forms = ['0x' + hx, '0X' + hx.toUpperCase(), hx.toUpperCase() + 'h', v.toString(), v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '), '0b' + bin, ' 0x' + hx + ' '];
          forms.forEach(f => { if (!ok(f)) out.push(`the engine rejects “${f}” for ${c.answer}`); });
          if (ok('0x' + (v + 1n).toString(16))) out.push(`the engine accepts ${c.answer} + 1`);
        } else {
          [].concat(c.answer).forEach(s => { if (!ok(s)) out.push(`the engine rejects its own answer “${s}”`); if (!ok(s.toUpperCase())) out.push(`the engine rejects “${s.toUpperCase()}” (case)`); });
          if (ok('zzz-not-it')) out.push('the engine accepts anything');
        }
        c.accept.forEach(s => { if (!ok(s)) out.push(`accept “${s}” is rejected`); });
        c.reject.forEach(s => { if (ok(s)) out.push(`reject “${s}” is accepted`); });
        return { where: c.where, out };
      }), checks);
      res.forEach(r => r.out.forEach(m => err(r.where, m)));
    }
    await bctx.close();
  }
  const pctx = await browser.newContext();
  const pp = await pctx.newPage();
  const perr = [];
  pp.on('pageerror', e => perr.push(e.message));
  pp.on('console', m => { if (m.type() === 'error') perr.push(m.text()); });
  for (const lg of langs) {
    await pp.goto(base + '?print&lang=' + lg);
    await pp.waitForSelector('body.print-ready', { timeout: 60000 });
    const bad = await pp.$$eval('.cl.bad', els => els.map(e => e.textContent));
    for (const x of [...perr.splice(0), ...bad]) err(`browser print ${lg}`, x);
    opened++;
  }
  await browser.close();
  console.log(`Opened ${opened} pages in Chrome (${runs.map(r => `${r.lang} ${r.theme} ${r.width} px`).join(', ')}, print in ${langs.join(' and ')}); checked ${checks.length} typed answers in the engine.`);
}

/** Checks the prerendered site (make site): every page exists with its title, description, canonical address, language alternates, Open Graph and Twitter tags, structured data and its text in the HTML; every page is in sitemap.xml; robots.txt points to the sitemap. */
function seoChecks() {
  if (!SITE_URL) { warn('no site.url in book.config.mjs: the book has no search-engine pages'); return; }
  const sm = join(siteDir, 'sitemap.xml');
  if (!existsSync(sm)) { warn(`the site is not built (${sm} missing): run make site to check the search-engine pages`); return; }
  const sitemap = readFileSync(sm, 'utf8');
  const robots = existsSync(join(siteDir, 'robots.txt')) ? readFileSync(join(siteDir, 'robots.txt'), 'utf8') : '';
  if (!robots.includes(`Sitemap: ${SITE_URL}sitemap.xml`)) err('site robots.txt', 'missing, or does not point to the sitemap');
  const plainText = s => s.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');
  const attr = (html, re) => { const m = html.match(re); return m ? m[1] : null; };
  let n = 0;
  for (const lang of langs) for (const id of [undefined, ...lessons.map(l => l.id), 'glossary']) {
    const path = pagePath(lang, id), url = SITE_URL + path;
    const file = join(siteDir, path || '', 'index.html');
    const where = `site ${path || '/'}`;
    if (!existsSync(file)) { err(where, 'page missing: run make site'); continue; }
    n++;
    const html = readFileSync(file, 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    if (!attr(head, /<title>([^<]+)<\/title>/)) err(where, 'no <title>');
    if (!(attr(head, /<meta name="description" content="([^"]*)"/) || '').trim()) err(where, 'no meta description');
    if (attr(head, /<link rel="canonical" href="([^"]+)"/) !== url) err(where, `canonical is not ${url}`);
    for (const l of langs) if (!head.includes(`hreflang="${l}" href="${SITE_URL + pagePath(l, id)}"`)) err(where, `no hreflang ${l}`);
    if (!head.includes('hreflang="x-default"')) err(where, 'no hreflang x-default');
    for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type', 'og:locale']) if (!head.includes(`property="${p}"`)) err(where, `no ${p}`);
    if (!head.includes('name="twitter:card"')) err(where, 'no twitter:card');
    const ld = attr(head, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    try { if (!ld || !JSON.parse(ld)['@type']) throw 0; } catch (e) { err(where, 'no valid structured data (ld+json)'); }
    if (!sitemap.includes(`<loc>${url}</loc>`)) err(where, 'not in sitemap.xml');
    const body = plainText(html.slice(html.indexOf('<body')));
    const l = lessons.find(x => x.id === id);
    const want = l ? plainText(Ls(l.title, lang)).trim() : id === 'glossary' ? null : null;
    if (want && !body.includes(want)) err(where, `the chapter title “${want}” is not in the HTML`);
    if (body.trim().length < (l ? 500 : 200)) err(where, `too little text in the HTML (${body.trim().length} characters): the page must be readable without JavaScript`);
  }
  console.log(`Checked ${n} search-engine pages (site folder: ${relative(root, siteDir) || 'the book folder'}).`);
}

for (const w of warns) console.log('warn: ' + w);
if (errors.length) { for (const e of errors) console.log('ERROR ' + e); console.log(`\n${errors.length} error(s).`); process.exit(1); }
console.log(`All good: ${selected.length} chapters, ${Object.keys(glossary).length} glossary terms, plug-ins: ${plugins.map(p => p.name).join(', ') || 'none'}.`);
