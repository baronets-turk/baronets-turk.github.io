import { readFileSync, writeFileSync, readdirSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'parse5';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lib = process.argv[2] || join(root, '..', '..', '..', 'study-library', 'library', 'calculus-made-easy');
const srcDir = join(lib, 'original');
const assetDir = join(lib, 'site', 'assets');
const outDir = join(root, 'text', 'en');
const figDir = join(root, 'figs', 'orig');
mkdirSync(outDir, { recursive: true });
mkdirSync(figDir, { recursive: true });

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (n, k) => (n.attrs || []).find(a => a.name === k)?.value;
const isEl = n => n.nodeName && !n.nodeName.startsWith('#');
const textOf = n => n.nodeName === '#text' ? n.value : (n.childNodes || []).map(textOf).join('');
const assets = existsSync(assetDir) ? readdirSync(assetDir) : [];

function keyOf(file) {
  const m = file.match(/^\d+-(.+)\.html$/);
  const k = m[1];
  if (k === 'prologue') return '00';
  if (/^\d+b?$/.test(k)) return k.replace(/^(\d)(b?)$/, '0$1$2');
  return k;
}

function inline(n, ctx) {
  if (n.nodeName === '#text') return esc(n.value);
  if (n.nodeName === '#comment') return '';
  const kids = () => (n.childNodes || []).map(c => inline(c, ctx)).join('');
  switch (n.nodeName) {
    case 'em': case 'i': return `<i>${kids()}</i>`;
    case 'b': case 'strong': return `<b>${kids()}</b>`;
    case 'sup': return `<sup>${kids()}</sup>`;
    case 'sub': return `<sub>${kids()}</sub>`;
    case 'small': return `<small>${kids()}</small>`;
    case 'u': return `<u>${kids()}</u>`;
    case 'br': return '<br>';
    case 'note': return `<span class="fnote">${kids()}</span>`;
    case 'img': ctx.imgs.push(attr(n, 'src')); return '';
    case 'a': {
      const name = attr(n, 'name') || attr(n, 'id');
      if (name && !ctx.seen.has(name)) { ctx.seen.add(name); ctx.anchors.push(name); }
      const href = attr(n, 'href') || '';
      const fm = href.match(/^#figure(\d+)$/);
      if (fm) return `<button type="button" class="figref" data-fig="f${fm[1]}">${kids()}</button>`;
      return kids();
    }
    case 'table': return '';
    default: return kids();
  }
}

function tableHTML(n, ctx) {
  const rows = [];
  const walk = x => {
    for (const c of x.childNodes || []) {
      if (c.nodeName === 'tr') {
        rows.push('<tr>' + c.childNodes.filter(isEl).map(td => {
          const span = attr(td, 'colspan');
          return `<${td.nodeName}${span ? ` colspan="${span}"` : ''}>${inline(td, ctx).trim()}</${td.nodeName}>`;
        }).join('') + '</tr>');
      } else if (isEl(c)) walk(c);
    }
  };
  walk(n);
  return `<table>${rows.join('')}</table>`;
}

const clean = s => s.replace(/\s+/g, ' ').trim();
const SKIP_TEXT = /^(Next →|Main Page ↑|← Previous|Previous ←|)$/;

function convert(file) {
  const html = readFileSync(join(srcDir, file), 'utf8').replace(/<a\s+((?:name|id)="[^"]*")\s*\/?>/g, '<a $1></a>');
  const doc = parse(html);
  const body = doc.childNodes.find(n => n.nodeName === 'html').childNodes.find(n => n.nodeName === 'body');
  const title = clean(textOf(doc.childNodes.find(n => n.nodeName === 'html').childNodes.find(n => n.nodeName === 'head').childNodes.find(n => n.nodeName === 'title') || { childNodes: [] })).replace(/\s*\|\s*Calculus Made Easy$/, '');
  const ctx = { imgs: [], anchors: [], seen: new Set() };
  const blocks = [];
  let mode = 'text', set = '', promo = false, n = 0;
  const push = b => { n++; blocks.push({ id: 'b' + n, ...b }); };

  const INLINE = new Set(['#text', 'em', 'i', 'b', 'strong', 'sup', 'sub', 'small', 'u', 'br', 'span', 'note']);
  const flow = kids => {
    let buf = [];
    const flush = () => { if (buf.length && buf.some(c => clean(textOf(c)))) handle({ nodeName: 'p', attrs: [], childNodes: buf }); buf = []; };
    for (const c of kids) {
      if (INLINE.has(c.nodeName) || (c.nodeName === 'a' && (attr(c, 'href') || '').startsWith('#')) || (c.nodeName === 'a' && !attr(c, 'href') && !(c.childNodes || []).some(isEl))) buf.push(c);
      else { flush(); handle(c); }
    }
    flush();
  };
  const handle = el => {
    const tag = el.nodeName;
    if (tag === '#text' || tag === '#comment') return;
    if (!isEl(el) || ['script', 'style', 'link', 'meta', 'hr'].includes(tag)) return;
    if (tag === 'h1') return;
    if (/^h[2-5]$/.test(tag)) {
      const t = clean(textOf(el));
      if (/Step-by-Step Solutions/i.test(t)) { promo = true; return; }
      promo = false;
      const em = t.match(/^Exercises\s+([IVXL]+)$/);
      if (em) { mode = 'ex'; set = em[1]; push({ kind: 'h', level: 3, html: esc(t), set }); return; }
      if (attr(el, 'class') === 'answers' || /^Answers\.?$/.test(t)) { mode = 'ans'; push({ kind: 'h', level: 3, html: esc(t), set, answers: true }); return; }
      if (mode !== 'text' && tag !== 'h3') mode = 'text';
      if (mode !== 'text') mode = 'text';
      push({ kind: 'h', level: +tag[1], html: inline(el, ctx).trim() });
      return;
    }
    if (promo) return;
    if (tag === 'p' && (attr(el, 'class') || '').includes('rotatedFloralHeartBullet')) return;
    if (tag === 'a' && attr(el, 'href') && !(attr(el, 'href') || '').startsWith('#')) return;
    if (tag === 'table') { push({ kind: 'table', html: tableHTML(el, ctx), mode, set }); return; }
    if (tag === 'ul' || tag === 'ol') {
      const items = el.childNodes.filter(c => c.nodeName === 'li').map(li => `<li>${clean(inline(li, ctx))}</li>`).join('');
      push({ kind: 'list', html: `<${tag}>${items}</${tag}>`, mode, set });
      return;
    }
    if (tag === 'blockquote') {
      const pre = el.childNodes.find(c => c.nodeName === 'pre');
      if (pre) { push({ kind: 'verse', html: esc(textOf(pre).replace(/^\n+|\s+$/g, '')) }); return; }
      flow(el.childNodes);
      return;
    }
    if (tag === 'center' || tag === 'div' || tag === 'hgroup') { flow(el.childNodes); return; }
    if (tag === 'pre') { push({ kind: 'verse', html: esc(textOf(el).replace(/^\n+|\s+$/g, '')) }); return; }
    const before = ctx.imgs.length, anchorsBefore = ctx.anchors.length;
    const inner = el.childNodes.filter(c => c.nodeName === 'table');
    let h = clean(inline(el, ctx)).replace(/(\s*<br>\s*)+$/, '').replace(/^(\s*<br>\s*)+/, '');
    const imgs = ctx.imgs.slice(before);
    const anchors = ctx.anchors.slice(anchorsBefore);
    if (imgs.length) {
      const fig = anchors.map(a => a.match(/^figure(\d+)$/)).find(Boolean);
      imgs.forEach(src => push({ kind: 'fig', src, fig: fig ? 'f' + fig[1] : null }));
    }
    if (h && !SKIP_TEXT.test(h)) {
      const isNote = el.childNodes.filter(c => isEl(c) || clean(textOf(c))).every(c => c.nodeName === 'note' || (c.nodeName === 'a' && !clean(textOf(c))));
      if (isNote) h = h.replace(/^<span class="fnote">([\s\S]*)<\/span>$/, '$1');
      const b = { kind: isNote ? 'fn' : 'p', html: h };
      if (anchors.length) b.anchors = anchors;
      if (mode !== 'text') { b.mode = mode; b.set = set; const m = h.match(/^\((\d+)\)\s*/); if (m) b.n = +m[1]; }
      push(b);
    }
    inner.forEach(t => push({ kind: 'table', html: tableHTML(t, ctx), mode, set }));
  };
  flow(body.childNodes);
  const kept = blocks.filter(b => !(b.kind === 'fn' && b.html.startsWith('<sup>†</sup>')));
  kept.forEach((b, i) => { b.id = 'b' + (i + 1); b.html = (b.html || '').replace(/<sup>†<\/sup>/g, ''); });
  return { key: keyOf(file), title: title.replace(/^\(b\)\s*/, ''), blocks: kept };
}

const files = readdirSync(srcDir).filter(f => /^\d+-.+\.html$/.test(f) && !/-index\.html$/.test(f)).sort();
const used = new Set();
for (const f of files) {
  const ch = convert(f);
  for (const b of ch.blocks) if (b.kind === 'fig') {
    const base = b.src.split('/').pop();
    const hit = assets.find(a => a.endsWith('-' + base));
    if (hit) { const name = base.replace('.pdf.png-1.png', '.png'); copyFileSync(join(assetDir, hit), join(figDir, name)); b.src = name; used.add(name); }
    else console.warn(`${f}: image not found in assets: ${b.src}`);
  }
  writeFileSync(join(outDir, ch.key + '.json'), JSON.stringify(ch, null, 1) + '\n');
  const kinds = ch.blocks.reduce((s, b) => (s[b.kind] = (s[b.kind] || 0) + 1, s), {});
  console.log(`${ch.key.padEnd(5)} ${ch.title.slice(0, 50).padEnd(50)} ${JSON.stringify(kinds)}`);
}
console.log(`${used.size} figures copied to figs/orig`);
