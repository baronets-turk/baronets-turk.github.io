Course.plugin(E => {
'use strict';
const { h, esc, t, L, rich, revealer, PRINT, images } = E;
const texts = {};
const tipDefs = new Map();

function chapterText(key) {
  const tx = (texts[E.lang] && texts[E.lang][key]) || (texts.en && texts.en[key]);
  if (!tx) throw new Error('No text for chapter ' + key);
  return tx;
}
function figureImg(b) {
  const src = images[b.src];
  const f = h('figure', 'o-fig');
  if (b.fig) f.dataset.fig = b.fig;
  f.innerHTML = src ? `<img src="${src}" alt="">` : `<div class="o-missing">${esc(b.src)}</div>`;
  if (b.fig) f.append(h('figcaption', '', `${t('figure')} ${b.fig.slice(1)}`));
  return f;
}
function svgFigure(fg, fig) {
  const f = h('figure', 'o-fig svg');
  if (fig) f.dataset.fig = fig;
  f.innerHTML = L(fg.svg) + (fg.caption ? `<figcaption>${fig ? `<b>${t('figure')} ${fig.slice(1)}.</b> ` : ''}${rich(fg.caption)}</figcaption>` : '');
  return f;
}
const renderNote = html => { const a = h('aside', 'mnote'); a.innerHTML = rich(html); return a; };
/** Thompson's text of the chapter from where the previous `orig` block stopped to `to`, with margin notes, key panels, redrawn figures and formula tips. */
function renderOrig(b, ctx) {
  const tx = chapterText(ctx.lesson.chapter);
  const all = tx.blocks;
  const start = b.from ? all.findIndex(x => x.id === b.from) : ctx.cursor;
  const end = b.to === 'end' ? all.length - 1 : all.findIndex(x => x.id === b.to);
  if (start < 0 || end < 0) throw new Error(`orig range ${b.from || ''}..${b.to} not found`);
  ctx.cursor = end + 1;
  const skip = new Set(b.skip || []);
  const d = h('div', 'o-text');
  if (b.pause) d.dataset.pause = '';
  const notes = b.notes || {};
  const key = b.key || {};
  const tips = b.tips || {};
  for (let i = start; i <= end; i++) {
    const x = all[i];
    if (skip.has(x.id) || x.mode === 'ex' || x.mode === 'ans' || (x.kind === 'h' && (x.set || x.answers))) continue;
    const note = notes[x.id] && renderNote(notes[x.id]);
    if (note) d.append(note);
    let el;
    let html = E.autoterm(L(x.html), ctx.seenTerms);
    [].concat(tips[x.id] || []).forEach((tp, j) => {
      const k = `${ctx.lesson.id}:${x.id}:${j}`;
      tipDefs.set(k, tp.html);
      const tex = L(tp.text || tp.tex), inline = !!tp.text || html.includes('$' + tex + '$');
      const find = tp.text || !inline ? tex : '$' + tex + '$';
      html = html.replace(find, m => inline ? `<button type="button" class="term tip" data-tip="${k}">${m}</button>` : `<span class="term tip tip-d" role="button" tabindex="0" data-tip="${k}">${m}</span>`);
    });
    switch (x.kind) {
      case 'h': el = h('h3', 'o-h', rich(html)); break;
      case 'fn': el = h('p', 'o-fn', rich(html)); break;
      case 'verse': el = h('pre', 'o-verse', x.html); break;
      case 'table': el = h('div', 'o-table', rich(html)); break;
      case 'list': el = h('div', 'o-list', rich(html)); break;
      case 'fig': el = (b.figs && b.figs[x.id]) ? svgFigure(b.figs[x.id], x.fig) : figureImg(x); break;
      default: {
        const tidy = html.replace(/\((<button[^>]*class="figref"[^>]*>[^<]*<\/button>)\)/g, '<span class="nw">($1)</span>');
        const num = tidy.match(/^\((\d+)\)\s*/);
        el = h('p', 'o-p' + (num ? ' o-num' : ''), num ? `<span class="o-n" aria-label="${t('example')} ${num[1]}">${num[1]}</span>${rich(tidy.slice(num[0].length))}` : rich(tidy));
        if (key[x.id]) {
          const lone = tidy.trim().match(/^\$([^$]+)\$([.,]?)$/);
          el = h('div', 'o-key', `<span class="o-key-l">${esc(L(key[x.id]))}</span>` + (lone ? rich(`\\[${lone[1]}${lone[2]}\\]`) : `<p class="o-key-t">${rich(tidy)}</p>`));
        }
      }
    }
    el.dataset.b = x.id;
    if (x.kind === 'p' && i > start && all[i - 1].kind === 'h') el.classList.add('first');
    const ref = x.kind === 'fn' && [...d.children].reverse().find(c => !c.matches('.o-fn,.mnote'));
    if (ref) { d.insertBefore(el, ref); el.ref = ref; } else d.append(el);
    if (note) note.ref = el;
  }
  const kids = [...d.children];
  kids.forEach((c, i) => { c.style.order = 2 * i; });
  kids.forEach(c => { if (c.ref) c.style.order = 2 * kids.indexOf(c.ref) + 1; });
  return d;
}
/** Thompson's exercise set `set` with a typed-answer field for every item in `items` and his answers behind a link. */
function renderExercises(b, ctx) {
  const tx = chapterText(ctx.lesson.chapter);
  const ex = tx.blocks.filter(x => x.set === b.set && x.mode === 'ex');
  const ans = tx.blocks.filter(x => x.set === b.set && x.mode === 'ans');
  const head = tx.blocks.find(x => x.kind === 'h' && x.set === b.set && !x.answers);
  const d = h('section', 'b-ex');
  d.append(h('h2', 'b-h', rich(head ? head.html : t('exercises') + ' ' + b.set)));
  const firstItem = ex.findIndex(x => x.n);
  const lastItem = ex.length - 1 - [...ex].reverse().findIndex(x => x.n);
  ex.slice(0, firstItem).forEach(x => d.append(h('p', 'o-p ex-intro', rich(x.html))));
  const group = (arr, upTo) => { const out = []; arr.slice(0, upTo).forEach(x => { if (x.n) out.push({ n: x.n, parts: [x] }); else if (out.length) out[out.length - 1].parts.push(x); }); return out; };
  const strip = s => s.replace(/^\(\d+\)\s*/, '');
  const ansGroups = group(ans, ans.length);
  const list = h('ol', 'ex-list');
  group(ex, lastItem + 1).forEach(gx => {
    const x = gx.parts[0];
    const li = h('li', 'ex-item');
    const q = h('div', 'ex-q');
    gx.parts.forEach((p, k) => q.append(h('div', 'o-p', rich(k ? p.html : strip(p.html)))));
    li.append(h('span', 'ex-n', `(${x.n})`), q);
    const ag = ansGroups.filter(y => y.n === x.n).flatMap(y => y.parts);
    const a = ag.length ? { html: ag.map((p, k) => k ? p.html : strip(p.html)).join('<br>') } : null;
    const item = (b.items || {})[x.n];
    if (PRINT()) { if (a) ctx.answers.push({ label: `${t('exercises')} ${b.set} (${x.n})`, html: rich(a.html) }); }
    else {
      const box = h('div', 'ex-work');
      if (item) box.append(E.plugins.math.answerRow({ key: `${ctx.lesson.id}:ex-${b.set}-${x.n}`, lesson: ctx.lesson, answer: item.answer, check: item.check, keys: item.keys, placeholder: item.placeholder }));
      if (item && item.hint) box.append(revealer(t('hint'), t('hint'), rich(item.hint)));
      if (a) box.append(revealer(t('thompsonAnswer'), t('hideAnswer'), rich(a.html)));
      li.append(box);
    }
    list.append(li);
  });
  d.append(list);
  ex.slice(lastItem + 1).forEach(x => d.append(h('p', 'o-p ex-outro', rich(x.html))));
  return d;
}

document.addEventListener('click', e => {
  const r = e.target.closest && e.target.closest('.figref');
  if (!r) return;
  const f = document.querySelector(`[data-fig~="${r.dataset.fig}"]:not(.figref)`);
  if (!f) return;
  if (f.figGo) f.figGo(+r.dataset.fig.slice(1));
  f.scrollIntoView({ behavior: E.reduceMotion() ? 'auto' : 'smooth', block: 'center' });
  f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash');
});

return {
  name: 'orig',
  ui: { en: { thompsonAnswer: "Thompson's answer", exercises: 'Exercises', example: 'Example' }, ru: { thompsonAnswer: 'Ответ Томпсона', exercises: 'Упражнения', example: 'Пример' } },
  blocks: { orig: renderOrig, exercises: renderExercises },
  progress: (b, l) => b.type === 'exercises' ? Object.keys(b.items || {}).map(n => `${l.id}:ex-${b.set}-${n}`) : [],
  popover: btn => btn.dataset.tip ? { html: rich(tipDefs.get(btn.dataset.tip) || ''), width: 400 } : null,
  course: {
    /** Stores one chapter of the original text for a language (injected by the build). */
    text(key, lng, data) { (texts[lng] = texts[lng] || {})[key] = data; },
  },
};
});
