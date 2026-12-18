Course.plugin(E => {
'use strict';
const { h, esc, t, L, rich, richT } = E;
const sources = {};

const words = s => new Set(s.split(' '));
const LANG = {
  rust: {
    kw: words('as break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while dyn macro_rules'),
    ty: words('u8 u16 u32 u64 u128 usize i8 i16 i32 i64 isize bool char str Option Some None Result Ok Err Vec String Box'),
    re: /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|b"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(#!?\[[^\]\n]*\])|(\b0x[0-9a-fA-F_]+\b|\b0b[01_]+\b|\b\d[\d_]*(?:\.\d+)?(?:u8|u16|u32|u64|usize|i32|i64)?\b)|([A-Za-z_][\w]*!)|('[a-z_]+\b)|([A-Za-z_]\w*)/g,
    kinds: ['c', 's', 'a', 'n', 'f', 'k', 'w'],
  },
  c: {
    kw: words('if else for while do return struct union enum typedef static const sizeof break continue goto switch case default extern inline void'),
    ty: words('int char long short unsigned signed uint8_t uint32_t uint64_t size_t atomic_t'),
    re: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|(#\s*\w+)|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|(\.\.\.)|(\u0000)|([A-Za-z_]\w*)/g,
    kinds: ['c', 's', 'd', 'n', 'c', 'x', 'w'],
  },
  asm: {
    kw: words('b bl br ret mov movz movk adrp add sub cmp str ldr stp ldp msr mrs isb dsb dmb wfe wfi lsr lsl and orr eor smc hvc svc b.eq b.ne b.hs b.lo b.hi b.ls cbz cbnz'),
    ty: words('sp xzr wzr lr fp daifset daifclr spsel'),
    re: /(\/\/[^\n]*|;[^\n]*)|("(?:\\.|[^"\\])*")|(^\s*\.[a-z0-9_]+|^\s*[A-Za-z_0-9]+:|\b\d+[bf]\b)|(#?-?\b0x[0-9a-fA-F]+\b|#-?\d+\b|\b\d+\b)|(\b[xw](?:[12]?\d|30)\b)|(:lo12:)|([A-Za-z_][\w.]*)/gm,
    kinds: ['c', 's', 'd', 'n', 'r', 'd', 'w'],
  },
  ld: {
    kw: words('ENTRY SECTIONS KEEP ALIGN NOLOAD DISCARD COMMON'),
    ty: words(''),
    re: /(\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|(\/DISCARD\/|\.[a-z_][\w.]*\*?)|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|(\*)|(\u0000)|([A-Za-z_][\w]*)/g,
    kinds: ['c', 's', 'd', 'n', 'x', 'x', 'w'],
  },
  dts: {
    kw: words('reg ranges compatible model device_type bootargs no-map'),
    ty: words(''),
    re: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|(\/dts-v1\/|[#\w,-]+(?=\s*=)|^\s*[\w,-]+(?:@[0-9a-f]+)?(?=\s*\{))|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|(<|>)|(\u0000)|([A-Za-z_][\w-]*)/gm,
    kinds: ['c', 's', 'd', 'n', 'x', 'x', 'w'],
  },
  toml: {
    kw: words('true false'),
    ty: words(''),
    re: /(#[^\n]*)|("(?:\\.|[^"\\])*")|(^\s*\[[^\]]+\])|(\b\d+\b)|(^\s*[\w.-]+(?=\s*=))|(\u0000)|([A-Za-z_][\w-]*)/gm,
    kinds: ['c', 's', 'd', 'n', 'k', 'x', 'w'],
  },
  sh: {
    kw: words('cargo adb fastboot su cat dtc xxd nm rustup'),
    ty: words(''),
    re: /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^'\n]*')|(^\$ )|(\b0x[0-9a-fA-F]+\b|\b\d+\b)|(\s--?[\w-]+)|(\u0000)|([A-Za-z_][\w./-]*)/gm,
    kinds: ['c', 's', 'p', 'n', 'd', 'x', 'w'],
  },
  console: {
    kw: words('OKAY bye'),
    ty: words(''),
    re: /(\u0000)|(\u0000)|(^\$ [^\n]*)|(\b0x[0-9a-fA-F]+\b|\b\d[\d.]*\b)|(\u0000)|(\u0000)|([A-Za-z_][\w-]*)/gm,
    kinds: ['c', 's', 'p', 'n', 'x', 'x', 'w'],
  },
};
LANG.txt = { kw: words(''), ty: words(''), re: /(\u0000)/g, kinds: ['x'] };
/** Highlights `src` as one of the languages in LANG; returns HTML with spans t-c (comment), t-s (string), t-k (keyword), t-t (type or register), t-n (number), t-f (function or macro), t-d (directive or label), t-a (attribute), t-p (prompt). */
function highlight(src, lg) {
  const L0 = LANG[lg] || LANG.txt;
  const re = new RegExp(L0.re.source, L0.re.flags);
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    if (!m[0]) { re.lastIndex++; continue; }
    out += esc(src.slice(last, m.index));
    const tok = esc(m[0]);
    const g = m.findIndex((x, i) => i > 0 && x !== undefined);
    const kind = L0.kinds[g - 1];
    if (kind === 'w') {
      const w = m[0];
      const lw = lg === 'asm' ? w.toLowerCase() : w;
      if (L0.kw.has(lw)) out += `<span class="t-k">${tok}</span>`;
      else if (L0.ty.has(lw) || (lg === 'asm' && /_el[0-3]$/i.test(w)) || (lg === 'asm' && /^CurrentEL$/.test(w))) out += `<span class="t-t">${tok}</span>`;
      else if ((lg === 'rust' || lg === 'c') && /^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 30))) out += `<span class="t-f">${tok}</span>`;
      else if (lg === 'rust' && /^[A-Z]/.test(w)) out += `<span class="t-t">${tok}</span>`;
      else out += tok;
    }
    else if (kind === 'r') out += `<span class="t-t">${tok}</span>`;
    else if (kind === 'x') out += tok;
    else out += `<span class="t-${kind}">${tok}</span>`;
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
const LANG_OF = { rs: 'rust', S: 'asm', s: 'asm', ld: 'ld', dts: 'dts', toml: 'toml', c: 'c', h: 'c', sh: 'sh' };
/** Parses a line selection '1-13', '61-82,95-96' or [[61, 82], [95, 96]] into [[from, to], …]. */
function parseRanges(sel, total) {
  if (!sel) return [[1, total]];
  const list = Array.isArray(sel) ? sel : String(sel).split(',').map(x => x.trim().split('-').map(Number));
  return list.map(r => Array.isArray(r) ? [r[0], r[1] === undefined ? r[0] : r[1]] : [r, r]);
}
/** The lines a code block shows: [{ n, text } | { gap: true }]. */
function codeLines(b) {
  const text = b.from ? sources[b.from] : L(b.code);
  if (text === undefined) throw new Error('no source for ' + b.from);
  const all = String(text).replace(/\n$/, '').split('\n');
  const out = [];
  parseRanges(b.lines, all.length).forEach(([a, z], k) => {
    if (k) out.push({ gap: true });
    for (let n = a; n <= z; n++) out.push({ n, text: all[n - 1] });
  });
  return out;
}
function renderCode(b, ctx) {
  const lg = b.lang || (b.from ? LANG_OF[b.from.split('.').pop()] : 'txt') || 'txt';
  const rows = codeLines(b);
  const d = h('figure', 'b-code' + (b.notes ? ' annotated' : '') + (lg === 'console' || lg === 'sh' ? ' term-out' : ''));
  const path = b.from ? b.from.split(':').slice(1).join(':') : '';
  const tag = b.from ? b.from.split(':')[0] : '';
  const title = b.title ? rich(b.title) : esc(path);
  if (title || tag) d.append(h('figcaption', 'c-head', `<span class="c-file">${title}</span>${tag ? `<span class="c-tag">${esc(tag)}${b.lines ? ` · ${t('lines')} ${esc(Array.isArray(b.lines) ? b.lines.map(r => r.join('–')).join(', ') : String(b.lines).replace(/-/g, '–'))}` : ''}</span>` : ''}`));
  const notes = Object.entries(b.notes || {}).map(([k, v]) => { const [a, z] = k.split('-').map(Number); return { a, z: z || a, html: v }; }).sort((x, y) => x.a - y.a);
  const body = h('div', 'c-body');
  const numbered = b.from || b.numbers;
  let segNote = null, pending = [];
  const lineHTML = r => {
    if (r.gap) return `<div class="c-ln c-gap"><span class="c-n"></span><span class="c-t">…</span></div>`;
    const lead = r.text.match(/^[ \t]*/)[0], ind = [...lead].reduce((s, c) => s + (c === '\t' ? 4 : 1), 0);
    return `<div class="c-ln"><span class="c-n">${numbered ? r.n : ''}</span><span class="c-t"${ind ? ` style="padding-left:calc(1.2em + ${ind}ch)"` : ''}>${highlight(r.text.slice(lead.length), lg) || ' '}</span></div>`;
  };
  const flush = () => {
    if (!pending.length) return;
    const s = h('div', 'c-seg' + (segNote ? ' has-note' : ''));
    if (segNote) {
      const a = h('aside', 'c-note');
      a.innerHTML = `<span class="c-lines">${segNote.a === segNote.z ? segNote.a : `${segNote.a}–${segNote.z}`}</span>` + richT(segNote.html, ctx);
      s.append(a);
    }
    s.append(h('pre', 'c-pre', pending.map(lineHTML).join('')));
    body.append(s);
    pending = []; segNote = null;
  };
  for (const r of rows) {
    const n = r.gap ? null : r.n;
    const note = n !== null && notes.find(x => x.a === n);
    const inNote = segNote && n !== null && n <= segNote.z && n >= segNote.a;
    if (note) { flush(); segNote = note; pending.push(r); continue; }
    if (segNote && !inNote && !(r.text !== undefined && !r.text.trim())) flush();
    pending.push(r);
  }
  flush();
  d.append(body);
  if (b.caption) d.append(h('div', 'c-cap', richT(b.caption, ctx)));
  return d;
}

return {
  name: 'code',
  ui: { en: { code: 'Code', lines: 'lines', notesHint: 'Point at a line with a note, or tap it.' }, ru: { code: 'Код', lines: 'строки', notesHint: 'Наведите на строку с пояснением или коснитесь её.' } },
  blocks: { code: renderCode },
  course: {
    /** Stores the text of a source file quoted by a code block, key 'tag:path' (injected by the build from `git show tag:path`). */
    source(key, text) { sources[key] = text; },
  },
  highlight,
};
});
