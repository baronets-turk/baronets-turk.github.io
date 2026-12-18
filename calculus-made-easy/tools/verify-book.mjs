import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const MATH_RE = /\\begin\{(align\*|alignat\*|aligned|equation\*|gather\*)\}[\s\S]*?\\end\{\1\}|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Thompson's text of chapter `key` in `lang` (text/<lang>/<key>.json), or null. */
export function chapterText(root, lang, key) {
  const p = join(root, 'text', lang, key + '.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

/** Calculus's own checks: every chapter shows Thompson's text to the end and in order, the Russian text mirrors the English block for block, tips and figure links resolve, exercise answers check against themselves. */
export default function verifyBook({ root, langs, selected, files, err, warn, plugins }) {
  const math = plugins.math;
  const checkMath = (where, html) => math.checkMath(err, where, html);
  const Expr = math.Expr;
  for (const l of selected) {
    if (!l.chapter) continue;
    const where = `${files[l.id]} (${l.id})`;
    const en = chapterText(root, 'en', l.chapter);
    for (const lang of langs) {
      const tx = chapterText(root, lang, l.chapter);
      const tw = `text/${lang}/${l.chapter}.json`;
      if (!tx) { err(where, `no ${tw}`); continue; }
      tx.blocks.forEach(b => checkMath(`${tw} ${b.id}`, b.html));
      if (lang === 'en' || !en) continue;
      if (tx.blocks.length !== en.blocks.length) err(tw, `${tx.blocks.length} blocks, English has ${en.blocks.length}`);
      en.blocks.forEach((e, i) => {
        const b = tx.blocks[i];
        if (!b) return;
        for (const k of ['id', 'kind', 'mode', 'set', 'n', 'fig', 'src']) if (b[k] !== e[k]) err(`${tw} ${e.id}`, `${k} is ${JSON.stringify(b[k])}, English has ${JSON.stringify(e[k])}`);
        if (b.kind === 'fig') return;
        const refs = s => [...String(s).matchAll(/data-fig="(f\d+)"/g)].map(m => m[1]).join(',');
        if (refs(b.html) !== refs(e.html)) err(`${tw} ${e.id}`, `figure links ${refs(b.html)} differ from English ${refs(e.html)}`);
        const maths = s => [...unesc(String(s)).matchAll(MATH_RE)].map(m => m[0].replace(/\\text\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g, '\\text{}').replace(/\\therefore/g, '').replace(/(\d)\\,(?=\d{3})/g, '$1,').replace(/\s+/g, ''));
        const a = maths(b.html).sort(), c = maths(e.html).sort();
        if (a.join('|') !== c.join('|')) err(`${tw} ${e.id}`, `formulas differ from English (${a.length} vs ${c.length})${a.find((x, j) => x !== c[j]) ? ': ' + a.find((x, j) => x !== c[j]).slice(0, 70) : ''}`);
      });
    }
    if (!en) continue;
    l.blocks.forEach((b, i) => ['notes', 'key'].forEach(f => b[f] && Object.entries(b[f]).forEach(([id, v]) => { if (typeof v === 'string' && /[A-Za-z][a-z]{2,}/.test(v.replace(MATH_RE, '').replace(/<[^>]+>/g, ''))) err(`${where} block ${i} ${f}.${id}`, `not translated (${langs.filter(x => x !== 'en').join(', ')})`); })));
    const all = en.blocks, idx = id => all.findIndex(x => x.id === id);
    let cursor = 0;
    const figsHere = new Set();
    l.blocks.forEach((b, i) => {
      if (b.type === 'widget' && b.figs) b.figs.forEach(x => figsHere.add(x));
      if (b.type === 'exercises') {
        const ex = all.filter(x => x.set === b.set && x.mode === 'ex' && x.n);
        if (!ex.length) err(`${where} block ${i}`, `exercise set ${b.set} not found in the text`);
        for (const n in b.items || {}) {
          const it = b.items[n];
          if (!ex.find(x => x.n === +n)) err(`${where} exercises ${b.set}`, `item ${n} is not in the text`);
          const r = Expr.check(it.answer, it.answer, it.check || {});
          if (!r.ok) err(`${where} exercises ${b.set}.${n}`, `answer “${it.answer}” does not check against itself: ${r.msg}`);
          if (it.hint) checkMath(`${where} exercises ${b.set}.${n}`, it.hint);
        }
        ex.forEach(x => { if (!(b.items || {})[x.n]) warn(`${where}: exercise ${b.set}.${x.n} has no answer check`); });
      }
      if (b.type !== 'orig') return;
      const start = b.from ? idx(b.from) : cursor, end = b.to === 'end' ? all.length - 1 : idx(b.to);
      if (start < 0 || end < 0) { err(`${where} block ${i}`, `orig range ${b.from || ''}..${b.to} not found`); return; }
      if (start !== cursor) err(`${where} block ${i}`, `orig starts at ${all[start].id}, but the previous one ended before ${all[cursor] ? all[cursor].id : 'the end'}`);
      if (end < start) err(`${where} block ${i}`, `orig range is empty or backwards (${all[start].id}..${b.to})`);
      for (const id of [...(b.skip || []), ...Object.keys(b.notes || {}), ...Object.keys(b.figs || {})]) { const k = idx(id); if (k < start || k > end) err(`${where} block ${i}`, `${id} is outside this orig range`); }
      for (const [id, tps] of Object.entries(b.tips || {})) for (const tp of [].concat(tps)) {
        const k = idx(id), tw = `${where} block ${i} tips.${id}`;
        if (k < start || k > end) { err(tw, `${id} is outside this orig range`); continue; }
        for (const lg of langs) {
          const html = String((chapterText(root, lg, l.chapter)?.blocks.find(x => x.id === id) || {}).html || '');
          const want = tp.text || tp.tex;
          const tex = typeof want === 'string' ? want : (want || {})[lg] || '';
          if (!tex || !html.includes(tex)) err(tw, `${tp.text ? 'words' : 'formula'} “${tex.slice(0, 50)}” not found in the ${lg} text`);
          if (!tp.html || typeof tp.html[lg] !== 'string') err(tw, `no ${lg} text`); else checkMath(tw, tp.html[lg]);
        }
      }
      for (let k = start; k <= end; k++) if (all[k].kind === 'fig' && all[k].fig && !(b.skip || []).includes(all[k].id)) figsHere.add(all[k].fig);
      cursor = end + 1;
    });
    const isEx = x => x.mode === 'ex' || x.mode === 'ans' || (x.kind === 'h' && (x.set || x.answers));
    while (cursor < all.length && isEx(all[cursor])) cursor++;
    if (cursor < all.length) err(where, `the text of chapter ${l.chapter} is not shown to the end: stops before ${all[cursor].id}`);
    for (const b of all) for (const m of String(b.html).matchAll(/data-fig="(f\d+)"/g)) if (!figsHere.has(m[1])) err(where, `${b.id} refers to Figure ${m[1].slice(1)}, which is neither shown nor replaced by a widget`);
  }
}
