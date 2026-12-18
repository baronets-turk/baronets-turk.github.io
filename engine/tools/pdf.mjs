import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { root, config, loadLessons, Ls } from './load.mjs';

const lang = process.env.LANG_BOOK || config.runtime.langs[0];
const out = process.argv[2] ? resolve(process.argv[2]) : join(root, 'build', lang === config.runtime.langs[0] ? `${config.name}.pdf` : `${config.name}.${lang}.pdf`);
const WORDS = ({ en: { chapter: 'Chapter', answers: 'Answers' }, ru: { chapter: 'Глава', answers: 'Ответы' } })[lang] || { chapter: 'Chapter', answers: 'Answers' };
mkdirSync(join(out, '..'), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'book-pdf-'));
const { lessons } = loadLessons();
const norm = s => s.replace(/\s+/g, ' ').trim();

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });

async function render(file, params) {
  const url = pathToFileURL(join(root, 'index.html')).href + '?print&lang=' + lang + (params ? '&' + params : '');
  await page.goto(url);
  await page.waitForSelector('body.print-ready', { timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
}

function startPages(file) {
  const pages = execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\f').map(norm);
  const found = {};
  let from = 3;
  for (const l of lessons) {
    const needle = l.label ? `${WORDS.chapter} ${l.label}` : norm(Ls(l.title, lang));
    const i = pages.findIndex((p, k) => k >= from && p.includes(needle));
    if (i < 0) throw new Error(`could not find the start of ${l.id} in the PDF`);
    found[l.id] = i + 1; from = i + 1;
  }
  const a = pages.findIndex((p, k) => k >= from && p.replace(/^\d+ /, '').startsWith(WORDS.answers));
  if (a >= 0) found.answers = a + 1;
  return found;
}

let pad = new Set(), found = {};
const draft = join(tmp, 'draft.pdf');
const pageList = () => Object.entries(found).map(([id, n]) => `${id}:${n}`).join(',');
for (let pass = 0; pass < 4; pass++) {
  await render(draft, `pad=${[...pad].join(',')}&pages=${pageList()}`);
  found = startPages(draft);
  const even = Object.values(found).some(n => n % 2 === 0);
  if (!even && pass > 0) break;
  let shift = 0;
  for (const [id, n] of Object.entries(found)) {
    if ((n + shift) % 2 === 0) { pad.add(id); shift++; }
    found[id] = n + shift;
  }
}
const pageParam = pageList();
await render(out, `pad=${[...pad].join(',')}&pages=${pageParam}`);
await browser.close();
rmSync(tmp, { recursive: true, force: true });
if (errors.length) { console.log('Page errors:\n' + errors.join('\n')); process.exitCode = 1; }
console.log(`Wrote ${out}\nChapters start on pages: ${pageParam}`);
