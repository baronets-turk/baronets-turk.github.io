(() => {
'use strict';

const UI = {
  en: {
    book: 'Book', author: '', fullTitle: '',
    chapters: 'Chapters', contents: 'Contents', glossary: 'Glossary', terms: 'terms', allTerms: 'All terms →', reference: 'Reference',
    filter: 'Filter terms…', noDef: 'No definition yet.', theme: 'Theme', themeNames: { auto: 'auto', light: 'light', dark: 'dark' },
    chapter: 'Chapter', minutes: 'min', done: 'done', solvedCount: 'questions solved', saved: 'Progress is saved in this browser',
    start: 'Start reading', cont: 'Continue', printBook: 'Book as PDF',
    checkYourself: 'Check yourself', correct: 'Correct.', notQuite: 'Not quite.', thinkAgain: 'Think again, then try another option.', solved: 'Solved.',
    check: 'Check', showAnswer: 'Show the answer', hideAnswer: 'Hide the answer', hint: 'Hint', answer: 'Answer',
    right: 'Right!', try: 'Try it', typeNumber: 'Type a number: hex 0x83200000 or 83200000h, decimal, or binary 0b1010', typeText: 'Type the answer',
    youTyped: 'You typed', binaryNeeds: 'Binary needs 0b in front, for example 0b1010.', notANumber: 'That is not a number I can read.',
    reset: '↺ Reset', resetTitle: 'Put everything back as it was at the start', failed: 'This figure failed to start: ',
    back: '← Back', next: 'Next →', figure: 'Figure', answers: 'Answers', blockFailed: 'Block failed: ',
    chComplete: 'Chapter complete.', bookComplete: 'You have finished the book!', onward: 'On to the next one.',
    level: 'Difficulty', needs: 'Needs chapters', idea: 'The new idea', levelNames: ['', 'easy', 'medium', 'hard'],
    words: 'New words', inGlossary: 'Open in the glossary →', inChapter: 'In this chapter',
  },
  ru: {
    book: 'Книга', author: '', fullTitle: '',
    chapters: 'Главы', contents: 'Содержание', glossary: 'Словарь', terms: 'терминов', allTerms: 'Все термины →', reference: 'Справка',
    filter: 'Найти термин…', noDef: 'Определения пока нет.', theme: 'Тема', themeNames: { auto: 'авто', light: 'светлая', dark: 'тёмная' },
    chapter: 'Глава', minutes: 'мин', done: 'готово', solvedCount: 'вопросов решено', saved: 'Прогресс хранится в этом браузере',
    start: 'Начать читать', cont: 'Продолжить', printBook: 'Книга в PDF',
    checkYourself: 'Проверьте себя', correct: 'Верно.', notQuite: 'Не совсем.', thinkAgain: 'Подумайте ещё и выберите другой вариант.', solved: 'Решено.',
    check: 'Проверить', showAnswer: 'Показать ответ', hideAnswer: 'Скрыть ответ', hint: 'Подсказка', answer: 'Ответ',
    right: 'Правильно!', try: 'Проверь себя', typeNumber: 'Введите число: шестнадцатеричное 0x83200000 или 83200000h, десятичное или двоичное 0b1010', typeText: 'Введите ответ',
    youTyped: 'Вы ввели', binaryNeeds: 'Перед двоичным числом нужно 0b, например 0b1010.', notANumber: 'Не могу прочитать это как число.',
    reset: '↺ Сбросить', resetTitle: 'Вернуть всё как было в начале', failed: 'Рисунок не запустился: ',
    back: '← Назад', next: 'Дальше →', figure: 'Рис.', answers: 'Ответы', blockFailed: 'Блок не отрисовался: ',
    chComplete: 'Глава пройдена.', bookComplete: 'Вы дочитали книгу!', onward: 'Дальше — следующая.',
    level: 'Сложность', needs: 'Нужны главы', idea: 'Новая идея', levelNames: ['', 'лёгкая', 'средняя', 'трудная'],
    words: 'Новые слова', inGlossary: 'Открыть в словаре →', inChapter: 'В этой главе',
  },
};
const addUI = ui => { for (const lg in ui || {}) UI[lg] = Object.assign(UI[lg] || {}, ui[lg]); };

const cfg = {
  storageKey: 'book.v1', langs: ['en', 'ru'], mark: '§', pdf: null, paths: false,
  glossaryJump: false, sidebarToc: false, figureNumbers: false, touchHover: true, autotermBlocks: true,
};
let store = { done: {}, typed: {}, last: null };
const loadStore = () => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(cfg.storageKey) || '{}') || {}; } catch (e) { s = {}; }
  s.done = s.done || {};
  s.typed = s.typed || {};
  s.last = s.last || null;
  store = s;
};
const save = () => { try { localStorage.setItem(cfg.storageKey, JSON.stringify(store)); } catch (e) {} };

let lang = 'en';
const t = k => (UI[lang] && UI[lang][k] !== undefined ? UI[lang][k] : UI.en[k]);
const L = x => (x && typeof x === 'object' && !Array.isArray(x) ? (x[lang] !== undefined ? x[lang] : x.en) : x);

const lessons = [];
const glossary = {};
const autoTerms = [];
const images = {};
const plugins = {};
const blocks = {};
const richHooks = [], protectRes = [], progressHooks = [], widgetHooks = [], popHooks = [];
let disposers = [];
const onDispose = fn => disposers.push(fn);

const Course = window.Course = {
  /** Sets the book's options (storageKey, langs, mark, pdf, paths, glossaryJump, sidebarToc, figureNumbers, touchHover, autotermBlocks, ui); injected by the build from book.config.mjs. */
  config(c) { const { ui, ...rest } = c || {}; Object.assign(cfg, rest); addUI(ui); },
  /** Registers a plug-in: `Course.plugin(E => ({ name, ui, blocks, rich, protect, progress, widget, popover, course }))`; `E` is the engine toolbox. */
  plugin(fn) {
    const p = typeof fn === 'function' ? fn(E) : fn;
    if (p.name) plugins[p.name] = p;
    addUI(p.ui);
    Object.assign(blocks, p.blocks || {});
    if (p.rich) richHooks.push(p.rich);
    if (p.protect) protectRes.push(p.protect.source || String(p.protect));
    if (p.progress) progressHooks.push(p.progress);
    if (p.widget) widgetHooks.push(p.widget);
    if (p.popover) popHooks.push(p.popover);
    Object.assign(Course, p.course || {});
    return p;
  },
  /** Registers one chapter page. See the engine README for the object shape. */
  lesson(l) { lessons.push(l); },
  /** Adds glossary terms: { key: { term: { en, ru }, en, ru } }. */
  glossary(obj) { for (const k in obj) glossary[k.toLowerCase()] = obj[k]; },
  /** Marks phrases as glossary terms: [[{ en: /\bkernel\b/i, ru: /ядр\p{L}*\/iu }, 'kernel'], ['farthing', 'farthing']]. */
  autoterm(list) { list.forEach(x => autoTerms.push(x)); },
  /** Stores an image as a data URL (injected by the build from img/). */
  image(name, url) { images[name] = url; },
  /** Whether `typed` is a right answer to a generic check block (used by the engine's verify). */
  checkAnswer: (typed, b) => checkAnswer(typed, b).ok,
  boot,
};

const $ = (sel, root = document) => root.querySelector(sel);
function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const terms = s => String(s || '').replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, k, x) => `<a class="term" role="button" tabindex="0" data-k="${esc(k.trim().toLowerCase())}">${x || k}</a>`);
const transform = (html, opt) => richHooks.reduce((s, fn) => fn(s, opt || {}), html);
/** A reader-visible string as HTML: the current language, [[term]] links, then every plug-in's text transform (e.g. maths). */
const rich = (s, opt) => transform(terms(L(s)), opt);
/** Links the first use of each glossary phrase in a chapter (the autoterm list); text inside tags such as code, links and plug-in spans (e.g. $…$) is left alone. */
function applyAutoTerms(html, seen) {
  for (const m of html.matchAll(/data-k="([^"]+)"/g)) seen.add(m[1]);
  if (!autoTerms.length) return html;
  const parts = html.split(new RegExp(`(<[^>]+>${protectRes.map(s => '|' + s).join('')})`));
  let depth = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i % 2) {
      const m = p[0] === '<' && p.match(/^<(\/?)(code|button|a|kbd|pre)\b/i);
      if (m) depth = Math.max(0, depth + (m[1] ? -1 : 1));
      continue;
    }
    if (depth || !p.trim()) continue;
    for (const [p0, key] of autoTerms) {
      const pat = p0 instanceof RegExp || typeof p0 === 'string' ? p0 : p0[lang];
      if (!pat || seen.has(key)) continue;
      const re = pat instanceof RegExp ? new RegExp(pat.source, pat.flags.replace('g', '')) : new RegExp(`\\b${pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i');
      const m = parts[i].match(re);
      if (m) {
        seen.add(key);
        parts[i] = parts[i].slice(0, m.index) + `<a class="term" role="button" tabindex="0" data-k="${esc(key)}">${m[0]}</a>` + parts[i].slice(m.index + m[0].length);
      }
    }
  }
  return parts.join('');
}
/** Like rich(), and also links autoterms when the book turns them on in blocks (`autotermBlocks`). */
const richT = (s, ctx, opt) => cfg.autotermBlocks && ctx && ctx.seenTerms ? transform(applyAutoTerms(terms(L(s)), ctx.seenTerms), opt) : rich(s, opt);

function toast(msg, kind = 'ok') {
  const e = h('div', 'toast ' + kind, msg);
  document.body.appendChild(e);
  requestAnimationFrame(() => e.classList.add('in'));
  setTimeout(() => { e.classList.remove('in'); setTimeout(() => e.remove(), 400); }, 2600);
}

const probeEl = h('i');
probeEl.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
const colorCache = new Map();
let colorGen = 0;
const css = name => {
  const key = colorGen + name;
  let c = colorCache.get(key);
  if (c) return c;
  if (!probeEl.isConnected) document.body.appendChild(probeEl);
  probeEl.style.color = `var(${name})`;
  c = getComputedStyle(probeEl).color;
  colorCache.set(key, c);
  return c;
};
const refreshColors = () => { colorGen++; colorCache.clear(); };
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PRINT = () => document.body.classList.contains('print');

function requiredKeys(l) {
  const keys = [];
  l.blocks.forEach((b, i) => {
    if (b.type === 'quiz' || b.type === 'check') keys.push(`${l.id}:${b.id || i}`);
    progressHooks.forEach(fn => keys.push(...(fn(b, l, i) || [])));
  });
  return keys;
}
function lessonProgress(l) {
  const k = requiredKeys(l);
  return { done: k.filter(x => store.done[x]).length, total: k.length };
}
const readKey = l => `${l.id}:read`;
function chapterProgress(l) {
  const p = lessonProgress(l);
  return p.total ? p : { done: store.done[readKey(l)] ? 1 : 0, total: 1 };
}
const chapterDone = l => { const p = chapterProgress(l); return p.done === p.total; };
function markDone(key, lesson) {
  if (store.done[key]) return;
  store.done[key] = true;
  save();
  refreshSidebar();
  const p = lessonProgress(lesson);
  const lp = document.querySelector('.l-prog');
  if (lp) lp.textContent = `${p.done} / ${p.total} ${t('done')}`;
  if (p.total && p.done === p.total) toast(`${t('chComplete')} ${lesson !== lessons[lessons.length - 1] ? t('onward') : t('bookComplete')}`, 'big');
}

function renderText(b, ctx) { return h('div', 'b-text prose', richT(b.html, ctx)); }
const headId = (l, b, i) => `s-${l.id}-${b.id || i}`;
function renderH(b, ctx, i) { const e = h('h2', 'b-h', rich(b.text)); e.id = headId(ctx.lesson, b, i); return e; }
/** A collapsible spoiler (`details`): `kind` (a CSS class k-<kind>), `title`, nested `blocks`; open in print. Terms first linked inside it are linked again in the main text. */
function renderDetails(b, ctx) {
  const d = h('details', 'b-details k-' + (b.kind || 'more'));
  d.append(h('summary', '', `<span class="d-t">${rich(b.title)}</span>`));
  const body = h('div', 'd-body');
  const sub = Object.assign(Object.create(ctx), { seenTerms: new Set(ctx.seenTerms) });
  b.blocks.forEach((x, i) => { const el = renderBlock(x, sub, `${b.id || 'd'}-${i}`); if (el) body.append(el); });
  d.append(body);
  if (PRINT()) d.open = true;
  return d;
}
/** The chapter's opening: a photo (`image`) or any block as `media` (e.g. a log listing), beside 2–3 lines of `html` about what works now. */
function renderLead(b, ctx) {
  const d = h('section', 'b-lead' + (b.log !== undefined || b.media ? ' has-log' : ''));
  const media = h('div', 'ld-media');
  if (b.image) {
    const src = images[b.image];
    media.innerHTML = src ? `<button type="button" class="img-zoom" aria-label="zoom"><img src="${src}" alt="${esc(L(b.alt || ''))}"></button>` : `<div class="o-missing">${esc(b.image)}</div>`;
    const z = media.querySelector('.img-zoom');
    if (z) z.onclick = () => d.classList.toggle('zoomed');
  } else if (b.media || b.log !== undefined) {
    const el = renderBlock(b.media || { type: 'code', code: b.log, lang: 'console', title: b.logTitle }, ctx, 'lead');
    if (el) media.append(el);
  }
  d.append(media, h('div', 'ld-text prose', richT(b.html, ctx)));
  return d;
}
function renderNote(b, ctx) {
  const a = h('aside', 'mnote');
  a.innerHTML = richT(b.html, ctx);
  return a;
}
function renderKey(b, ctx) {
  const d = h('div', 'o-key');
  d.innerHTML = `<span class="o-key-l">${esc(L(b.label))}</span><div class="o-key-t">${richT(b.html, ctx)}</div>`;
  return d;
}
function renderCallout(b, ctx) {
  const d = h('aside', 'b-callout k-' + (b.kind || 'tip'));
  if (b.title) d.append(h('div', 'co-t', rich(b.title)));
  d.append(h('div', 'prose', richT(b.html, ctx)));
  return d;
}
function renderTable(b, ctx) {
  const w = h('div', 'b-table');
  const tb = h('table');
  if (b.head) tb.append(h('thead', '', '<tr>' + b.head.map(c => `<th>${rich(c)}</th>`).join('') + '</tr>'));
  tb.append(h('tbody', '', b.rows.map(r => '<tr>' + r.map(c => `<td>${richT(c, ctx)}</td>`).join('') + '</tr>').join('')));
  w.append(tb);
  if (b.caption) w.append(h('div', 'cap', richT(b.caption, ctx)));
  return w;
}
function renderRecap(b, ctx) {
  const d = h('div', 'b-recap');
  if (b.title) d.append(h('div', 'co-k', rich(b.title)));
  d.append(h('ul', '', b.items.map(x => `<li>${richT(x, ctx)}</li>`).join('')));
  return d;
}
const termName = k => (glossary[k] && glossary[k].term && (glossary[k].term[lang] || glossary[k].term.en)) || k;
function renderWords(b, ctx) {
  const d = h('div', 'b-words');
  d.append(h('div', 'co-k', b.title ? rich(b.title) : t('words')));
  d.append(h('dl', '', b.keys.map(k => { ctx.seenTerms.add(k); return `<dt>${esc(termName(k))}</dt><dd>${rich(glossary[k] || t('noDef'))}</dd>`; }).join('')));
  return d;
}
function renderImage(b, ctx) {
  const f = h('figure', 'b-image' + (b.wide ? ' wide' : ''));
  const src = images[b.src];
  const img = src ? `<img src="${src}" alt="${esc(L(b.alt || ''))}">` : `<div class="o-missing">${esc(b.src)}</div>`;
  f.innerHTML = `<button type="button" class="img-zoom" aria-label="zoom">${img}</button>` + (b.caption ? `<figcaption>${richT(b.caption, ctx)}</figcaption>` : '');
  const z = f.querySelector('.img-zoom');
  z.onclick = () => f.classList.toggle('zoomed');
  return f;
}
function renderPassport(l) {
  const p = l.passport;
  const d = h('div', 'passport');
  const dots = n => [1, 2, 3].map(i => i <= n ? '●' : '○').join('');
  d.innerHTML = `<div><span class="pp-k">${t('level')}</span><span class="pp-v"><b class="pp-dots">${dots(p.level)}</b> ${t('levelNames')[p.level]}</span></div>
    <div><span class="pp-k">${t('needs')}</span><span class="pp-v">${rich(p.needs)}</span></div>
    <div class="pp-idea"><span class="pp-k">${t('idea')}</span><span class="pp-v">${rich(p.idea)}</span></div>`;
  return d;
}
function renderSteps(b, ctx) {
  const d = h('div', 'b-steps');
  if (b.title) d.append(h('div', 'st-title', rich(b.title)));
  if (PRINT()) {
    b.items.forEach((it, i) => d.append(h('div', 'st-body prose', `<h4>${i + 1}. ${rich(it.title)}</h4>${richT(it.html, ctx)}`)));
    return d;
  }
  const nav = h('div', 'st-nav'), body = h('div', 'st-body prose'), foot = h('div', 'st-foot');
  let k = 0;
  const prev = h('button', 'btn', t('back')), next = h('button', 'btn pri', t('next'));
  const show = () => {
    [...nav.children].forEach((c, i) => c.classList.toggle('on', i === k));
    body.innerHTML = `<h4>${rich(b.items[k].title)}</h4>` + rich(b.items[k].html);
    prev.disabled = k === 0; next.disabled = k === b.items.length - 1;
  };
  b.items.forEach((it, i) => { const p = h('button', 'st-pill', `<span>${i + 1}</span>${rich(it.title)}`); p.onclick = () => { k = i; show(); }; nav.append(p); });
  prev.onclick = () => { if (k > 0) { k--; show(); } };
  next.onclick = () => { if (k < b.items.length - 1) { k++; show(); } };
  foot.append(prev, next);
  d.append(nav, body, foot);
  show();
  return d;
}
function renderQuiz(b, ctx, i) {
  const key = `${ctx.lesson.id}:${b.id || i}`;
  const d = h('div', 'b-quiz' + (store.done[key] ? ' solved' : ''));
  d.append(h('div', 'co-k', t('checkYourself')));
  d.append(h('div', 'q', rich(b.q)));
  const opts = h('div', 'opts'), ex = h('div', 'explain prose');
  b.options.forEach((o, k) => {
    const isObj = o && typeof o === 'object' && o.text;
    const text = isObj ? o.text : o, why = isObj ? (o.why || '') : '';
    const btn = h('button', 'opt', `<span class="mk">${String.fromCharCode(65 + k)}</span><span>${rich(text)}</span>`);
    btn.onclick = () => {
      const right = k === b.answer;
      btn.classList.add(right ? 'right' : 'wrong');
      ex.innerHTML = (right ? `<b class="ok">${t('correct')}</b> ` : `<b class="bad">${t('notQuite')}</b> `) + rich(right ? (b.explain || '') : (why || t('thinkAgain')));
      ex.classList.add('in');
      if (right) { d.classList.add('solved'); markDone(key, ctx.lesson); [...opts.children].forEach(c => { c.disabled = true; }); }
    };
    opts.append(btn);
  });
  d.append(opts, ex);
  if (store.done[key]) { const rb = opts.children[b.answer]; rb.classList.add('right'); [...opts.children].forEach(c => { c.disabled = true; }); ex.innerHTML = `<b class="ok">${t('solved')}</b> ` + rich(b.explain || ''); ex.classList.add('in'); }
  return d;
}

/** Reads a typed number: 0x83200000, 83200000h, ac17e000 (hex letters present), 2200961024, 0b1010; `_`, spaces and commas between digits are ignored. Returns a BigInt or null. */
function parseNum(s) {
  const x = String(s).trim().toLowerCase().replace(/[\s_,'’]/g, '');
  if (!x) return null;
  if (/^0x[0-9a-f]+$/.test(x)) return BigInt(x);
  if (/^[0-9a-f]+h$/.test(x)) return BigInt('0x' + x.slice(0, -1));
  if (/^0b[01]+$/.test(x)) return BigInt(x);
  if (/^\d+$/.test(x)) return BigInt(x);
  if (/^[0-9a-f]+$/.test(x) && /[a-f]/.test(x)) return BigInt('0x' + x);
  return null;
}
const groupDec = v => v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const hexOf = v => '0x' + v.toString(16).toUpperCase();
/** Normalises a typed text answer for comparison: lower case, quotes and outer spaces dropped, inner spaces collapsed. */
const normText = s => String(s).toLowerCase().replace(/[“”«»"'`]/g, '').replace(/\s+/g, ' ').trim();
/** Checks one typed answer against a generic check block's answer (a whole number or text); returns { ok, msg }. */
function checkAnswer(typed, b) {
  if (typeof b.answer === 'number') {
    const v = parseNum(typed);
    if (v === null) {
      const raw = String(typed).replace(/[\s_]/g, '');
      return { ok: false, msg: /^[01]{5,}$/.test(raw) && raw.length % 4 === 0 ? t('binaryNeeds') : t('notANumber') };
    }
    if (v === BigInt(b.answer)) return { ok: true };
    return { ok: false, msg: `${t('youTyped')} ${hexOf(v)} = ${groupDec(v)}.` };
  }
  const want = [].concat(b.answer).map(normText);
  return { ok: want.includes(normText(typed)), msg: '' };
}
function answerRow(b, key, lesson) {
  const row = h('div', 'ans' + (store.done[key] ? ' ok' : ''));
  const inp = h('input', 'ans-in');
  inp.type = 'text'; inp.spellcheck = false; inp.autocomplete = 'off';
  inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('autocorrect', 'off');
  inp.placeholder = L(b.placeholder) || (typeof b.answer === 'number' ? '0x…' : t('typeText'));
  inp.value = store.typed[key] || '';
  const val = h('div', 'ans-val'), msg = h('div', 'ans-msg');
  const paintVal = () => {
    if (typeof b.answer !== 'number') { val.innerHTML = ''; return; }
    const v = parseNum(inp.value);
    val.innerHTML = v === null ? (inp.value.trim() ? '' : `<span class="mute">${esc(t('typeNumber'))}</span>`) : `= <b>${hexOf(v)}</b> = <b>${groupDec(v)}</b>`;
  };
  inp.addEventListener('input', () => { store.typed[key] = inp.value; save(); row.classList.remove('miss'); msg.innerHTML = ''; paintVal(); });
  const go = h('button', 'btn pri', t('check'));
  const run = () => {
    if (!inp.value.trim()) return;
    const r = checkAnswer(inp.value, b);
    if (r.ok) {
      row.classList.add('ok'); row.classList.remove('miss');
      msg.innerHTML = `<b class="ok">${t('right')}</b> ${b.explain ? rich(b.explain) : ''}`;
      markDone(key, lesson);
    } else {
      row.classList.remove('ok', 'miss');
      void row.offsetWidth;
      row.classList.add('miss');
      msg.innerHTML = `<b class="bad">${t('notQuite')}</b> ${esc(r.msg)}`;
    }
  };
  go.onclick = run;
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  const line = h('div', 'ans-line');
  line.append(inp, go);
  row.append(line, val, msg);
  paintVal();
  if (store.done[key]) msg.innerHTML = `<b class="ok">${t('right')}</b> ${b.explain ? rich(b.explain) : ''}`;
  return row;
}
/** A link button that shows and hides `html` under it. */
function revealer(label, labelHide, html) {
  const w = h('div', 'reveal');
  const b = h('button', 'link', label);
  const body = h('div', 'reveal-body', html);
  body.hidden = true;
  b.onclick = () => { body.hidden = !body.hidden; b.textContent = body.hidden ? label : labelHide; };
  w.append(b, body);
  return w;
}
/** How a generic check block's answer is printed: numbers as hex and decimal, text as typed. */
function answerText(b) {
  if (b.printAnswer) return rich(b.printAnswer);
  if (typeof b.answer === 'number') { const v = BigInt(b.answer); return `<code>${hexOf(v)}</code> = ${groupDec(v)}`; }
  return `<code>${esc([].concat(b.answer)[0])}</code>`;
}
function renderCheck(b, ctx, i) {
  const key = `${ctx.lesson.id}:${b.id || i}`;
  const d = h('div', 'b-check');
  d.append(h('div', 'co-k', b.title ? rich(b.title) : t('try')));
  d.append(h('div', 'q prose', rich(b.q)));
  if (PRINT()) {
    ctx.tries = (ctx.tries || 0) + 1;
    const label = `${t('try')} ${ctx.tries}`;
    ctx.answers.push({ label, html: answerText(b) });
    d.querySelector('.co-k').textContent = label;
    return d;
  }
  d.append(answerRow(b, key, ctx.lesson));
  if (b.hint) d.append(revealer(t('hint'), t('hint'), rich(b.hint)));
  d.append(revealer(t('showAnswer'), t('hideAnswer'), answerText(b) + (b.explain ? ' ' + rich(b.explain) : '')));
  return d;
}

const EASE_MS = 240;
const easeOut = x => 1 - Math.pow(1 - x, 3);
let themeFigs = [];
const SANS = '-apple-system, "Segoe UI", system-ui, sans-serif';
const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
/** The widget API handed to `setup(el, api)` and `Course.hero(el, api)`; `paint` is passed to plug-in text transforms (e.g. colouring in maths). */
function widgetAPI(el, own, paint = true) {
  const opt = { paint };
  const wr = s => rich(s, opt);
  const api = { css, h, esc, rich: wr, print: PRINT(), lang, L, kit: Course.kit };
  api.fig = (parent, draw, o = {}) => {
    const box = h('div', 'fig');
    box.style.height = (o.height || 320) + 'px';
    if (o.aspect) { box.style.height = 'auto'; box.style.aspectRatio = o.aspect; if (o.height) box.style.maxHeight = o.height + 'px'; }
    const c = h('canvas');
    box.append(c);
    const ro0 = parent.querySelector(':scope > .readout');
    if (ro0) parent.insertBefore(box, ro0); else parent.append(box);
    const g = c.getContext('2d');
    const anims = new Map();
    let raf = 0;
    const f = {
      canvas: c, ctx: g, box, W: 0, H: 0, colL: 0, ptr: { x: -1, y: -1, in: false }, tap: { x: -1, y: -1, in: false },
      redraw() { if (f.W > 0) { g.clearRect(0, 0, f.W, f.H); draw(g, f.W, f.H, f); } },
      left(w) { const r = f.W - f.colL; return w <= r - 20 ? f.colL + (r - w) / 2 : Math.max(0, (f.W - w) / 2); },
      later() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; f.redraw(); }); },
      get at() { return f.ptr.in ? f.ptr : f.tap; },
      anim(key, target) {
        const now = performance.now();
        let a = anims.get(key);
        if (!a || reduceMotion() || api.print) { anims.set(key, { from: target, to: target, t: now, v: target }); return target; }
        if (a.to !== target) { a.from = a.v; a.to = target; a.t = now; }
        const k = Math.min(1, (now - a.t) / EASE_MS);
        a.v = a.from + (a.to - a.from) * easeOut(k);
        if (k < 1) f.later();
        return a.v;
      },
    };
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect(), d = api.print ? 3 : Math.min(devicePixelRatio || 1, 3);
      f.W = r.width; f.H = r.height;
      const cap = c.closest('.b-widget')?.querySelector('.w-cap');
      f.colL = cap ? Math.max(0, Math.min(r.width / 2, cap.getBoundingClientRect().left - r.left)) : 0;
      c.width = Math.max(1, Math.round(r.width * d)); c.height = Math.max(1, Math.round(r.height * d));
      g.setTransform(d, 0, 0, d, 0, 0);
      f.redraw();
    });
    ro.observe(c);
    own(() => { ro.disconnect(); if (raf) cancelAnimationFrame(raf); });
    const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener('pointermove', e => { if (!cfg.touchHover && e.pointerType !== 'mouse') return; const [x, y] = pos(e); f.ptr = { x, y, in: true }; f.redraw(); });
    c.addEventListener('pointerleave', () => { f.ptr = { x: -1, y: -1, in: false }; f.redraw(); });
    c.addEventListener('pointerdown', e => { const [x, y] = pos(e); f.tap = { x, y, in: true }; if (o.onTap) o.onTap(x, y); f.redraw(); });
    themeFigs.push(f);
    return f;
  };
  api.drag = (f, handles, o = {}) => {
    let act = null;
    const pos = e => { const r = f.canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    f.canvas.style.touchAction = 'none';
    f.canvas.addEventListener('pointerdown', e => {
      const [x, y] = pos(e);
      let best = o.radius || 28; act = null;
      for (const hd of handles()) { const dd = Math.hypot(hd.x - x, hd.y - y); if (dd < best) { best = dd; act = hd; } }
      if (!act && o.onEmpty) { o.onEmpty(x, y); f.redraw(); }
      if (act) { f.canvas.setPointerCapture(e.pointerId); e.preventDefault(); document.body.classList.add('dragging'); f.dragging = true; act.set(x, y); f.redraw(); }
    });
    f.canvas.addEventListener('pointermove', e => {
      const [x, y] = pos(e);
      if (!act) { const near = handles().some(hd => Math.hypot(hd.x - x, hd.y - y) < (o.radius || 28)); f.canvas.style.cursor = near ? 'grab' : ''; f.nearHandle = near; return; }
      f.canvas.style.cursor = 'grabbing';
      act.set(x, y); f.redraw();
    });
    const end = () => { if (act) { act = null; f.dragging = false; document.body.classList.remove('dragging'); f.redraw(); } };
    f.canvas.addEventListener('pointerup', end);
    f.canvas.addEventListener('pointercancel', end);
  };
  api.controls = parent => {
    const row = h('div', 'ctl');
    parent.append(row);
    return {
      row,
      slider({ label, min = 0, max = 1, step = 0.01, value = 0, format = v => (+v).toFixed(2), onInput }) {
        const l = h('label', 'ctl-s');
        const top = h('span', 'ctl-top', `<span>${wr(label)}</span>`);
        const out = h('b', '', format(value));
        top.append(out);
        const inp = h('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step; inp.value = value;
        const fill = () => inp.style.setProperty('--p', `${max > min ? (parseFloat(inp.value) - min) / (max - min) * 100 : 0}%`);
        fill();
        inp.addEventListener('input', () => { fill(); out.innerHTML = format(parseFloat(inp.value)); if (onInput) onInput(parseFloat(inp.value)); });
        l.append(top, inp); row.append(l);
        return { input: inp, get value() { return parseFloat(inp.value); }, set(v, mx) { if (mx !== undefined) { inp.max = mx; max = mx; } inp.value = v; fill(); out.innerHTML = format(+v); } };
      },
      seg({ label, options, value, onChange }) {
        const l = h('div', 'ctl-seg');
        if (label) l.append(h('span', 'ctl-lab', wr(label)));
        const g = h('div', 'seg');
        const btns = options.map(([v, text]) => { const b = h('button', '', wr(text)); b.type = 'button'; b.onclick = () => { set(v); if (onChange) onChange(v); }; g.append(b); return [v, b]; });
        const set = v => btns.forEach(([x, b]) => b.classList.toggle('on', x === v));
        set(value);
        l.append(g); row.append(l);
        return { set };
      },
      check({ label, value = false, onChange }) {
        const l = h('label', 'ctl-c');
        const inp = h('input'); inp.type = 'checkbox'; inp.checked = value;
        inp.addEventListener('change', () => onChange && onChange(inp.checked));
        l.append(inp, h('span', '', wr(label))); row.append(l);
        return { input: inp, get value() { return inp.checked; } };
      },
      button({ label, primary, onClick }) {
        const bt = h('button', 'btn' + (primary ? ' pri' : ''), wr(label));
        bt.type = 'button';
        bt.onclick = onClick; row.append(bt);
        return bt;
      },
      text({ label, value = '', maxLength, onInput }) {
        const l = h('label', 'ctl-txt');
        l.append(h('span', 'ctl-lab', wr(label)));
        const inp = h('input'); inp.type = 'text'; inp.value = value; inp.spellcheck = false; inp.autocomplete = 'off';
        if (maxLength) inp.maxLength = maxLength;
        inp.addEventListener('input', () => onInput && onInput(inp.value));
        l.append(inp); row.append(l);
        return { input: inp, get value() { return inp.value; }, set(v) { inp.value = v; } };
      },
    };
  };
  api.toggle = (f, { options, value, onChange }) => {
    const g = h('div', 'fig-tog');
    const btns = options.map(([v, icon, title]) => {
      const b = h('button', '', icon); b.type = 'button';
      b.title = L(title); b.setAttribute('aria-label', L(title));
      b.onclick = () => { set(v); if (onChange) onChange(v); };
      g.append(b); return [v, b];
    });
    const set = v => btns.forEach(([x, b]) => { b.classList.toggle('on', x === v); b.setAttribute('aria-pressed', x === v); });
    set(value);
    f.box.append(g);
    return { set };
  };
  api.readout = parent => { const r = h('div', 'readout'); parent.append(r); return r; };
  api.line = (g, a, b, color, w = 2, dash) => { g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); };
  api.arrow = (g, a, b, color, w = 2, dash) => {
    api.line(g, a, b, color, w, dash);
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = 7 + w * 1.2;
    g.fillStyle = color; g.beginPath(); g.moveTo(b[0], b[1]);
    g.lineTo(b[0] - s * Math.cos(an - 0.42), b[1] - s * Math.sin(an - 0.42));
    g.lineTo(b[0] - s * Math.cos(an + 0.42), b[1] - s * Math.sin(an + 0.42));
    g.closePath(); g.fill();
  };
  api.dim = (g, a, b, color, label, side = 1) => {
    const an = Math.atan2(b[1] - a[1], b[0] - a[0]), nx = -Math.sin(an) * side, ny = Math.cos(an) * side;
    api.line(g, a, b, color, 1.2);
    [a, b].forEach(p => api.line(g, [p[0] - nx * 5, p[1] - ny * 5], [p[0] + nx * 5, p[1] + ny * 5], color, 1.2));
    if (label) api.label(g, label, (a[0] + b[0]) / 2 + nx * 14, (a[1] + b[1]) / 2 + ny * 14, color, 'center');
  };
  api.span = (g, a, b, color, label, off = 10, side = 1) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / len * side, ny = (b[0] - a[0]) / len * side;
    const p = [a[0] + nx * off, a[1] + ny * off], q = [b[0] + nx * off, b[1] + ny * off], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const ext = api.alpha(color, 0.5);
    if (off > 4) [[a, p], [b, q]].forEach(([s, e]) => api.line(g, [s[0] + nx * 3, s[1] + ny * 3], [e[0] + nx * 3, e[1] + ny * 3], ext, 0.8));
    if (len > 22) { api.arrow(g, m, p, color, 1); api.arrow(g, m, q, color, 1); }
    else { api.line(g, p, q, color, 1); [p, q].forEach(e => api.line(g, [e[0] - nx * 4, e[1] - ny * 4], [e[0] + nx * 4, e[1] + ny * 4], color, 1)); }
    if (label) api.label(g, label, m[0] + nx * 11, m[1] + ny * 11, color, 'center');
    return { m, n: [nx, ny] };
  };
  api.circle = (g, c, r, stroke, fill, w = 2) => { g.beginPath(); g.arc(c[0], c[1], r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  api.rect = (g, x, y, w, hh, stroke, fill, lw = 1) => { if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, hh); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeRect(x + 0.5, y + 0.5, w - 1, hh - 1); } };
  api.knob = (g, p, color, hot = 0) => {
    if (api.print) { api.circle(g, p, 2.6, null, color); return; }
    if (hot > 0.01) api.circle(g, p, 9 + 7 * hot, null, color.replace('rgb(', 'rgba(').replace(')', `, ${0.16 * hot})`));
    api.circle(g, p, 5.5 + hot, css('--bg'), color, 2);
  };
  api.text = (g, s, x, y, color, align = 'left', size = 13, weight = 500, halo = true) => {
    g.font = `${weight} ${size}px ${SANS}`;
    g.textAlign = align; g.textBaseline = 'middle';
    if (halo) { g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = css('--bg'); g.strokeText(s, x, y); }
    g.fillStyle = color; g.fillText(s, x, y);
  };
  api.mono = (g, s, x, y, color, align = 'left', size = 12.5, weight = 500, halo = true) => {
    g.font = `${weight} ${size}px ${MONO}`;
    g.textAlign = align; g.textBaseline = 'middle';
    if (halo) { g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = css('--bg'); g.strokeText(s, x, y); }
    g.fillStyle = color; g.fillText(s, x, y);
  };
  api.label = (g, s, x, y, color, align = 'center', size = 15) => {
    g.font = `italic ${size}px "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif`;
    g.textAlign = align; g.textBaseline = 'middle';
    g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = css('--bg'); g.strokeText(s, x, y);
    g.fillStyle = color; g.fillText(s, x, y);
  };
  api.measure = (g, s, size = 13, weight = 500, mono = false) => { g.font = `${weight} ${size}px ${mono ? MONO : SANS}`; return g.measureText(s).width; };
  api.alpha = (color, a) => color.startsWith('rgba') ? color.replace(/[\d.]+\)$/, a + ')') : color.replace('rgb(', 'rgba(').replace(')', `, ${a})`);
  api.mix = (c1, c2, k) => {
    const p = c => { const v = c.match(/[\d.]+/g).map(Number); if (v.length < 4) v[3] = 1; return v; };
    const a = p(c1), b = p(c2), m = i => a[i] + (b[i] - a[i]) * k;
    return `rgba(${Math.round(m(0))}, ${Math.round(m(1))}, ${Math.round(m(2))}, ${+m(3).toFixed(3)})`;
  };
  api.inRect = (p, x, y, w, hh) => p.in && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + hh;
  api.near = (p, x, y, r = 14) => p.in && Math.hypot(p.x - x, p.y - y) <= r;
  api.segDist = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    const k = L2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)) : 0;
    return Math.hypot(p[0] - a[0] - k * dx, p[1] - a[1] - k * dy);
  };
  api.hex = (n, digits = 8) => '0x' + Number(n).toString(16).toUpperCase().padStart(digits, '0');
  api.dec = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  api.plot = (f, o) => {
    const pad = Object.assign({ l: 46, r: 18, t: 16, b: 34 }, o.pad || {});
    const [x0, x1] = o.x, [y0, y1] = o.y;
    const W = f.W - pad.l - pad.r, H = f.H - pad.t - pad.b;
    const P = {
      pad, W, H,
      X: x => pad.l + (x - x0) / (x1 - x0) * W,
      Y: y => pad.t + (1 - (y - y0) / (y1 - y0)) * H,
      iX: px => x0 + (px - pad.l) / W * (x1 - x0),
      iY: py => y0 + (1 - (py - pad.t) / H) * (y1 - y0),
      inside: p => p.in && p.x >= pad.l && p.x <= pad.l + W && p.y >= pad.t && p.y <= pad.t + H,
      grid(g, go = {}) {
        const step = (a, b, n) => { const raw = (b - a) / n, m = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= raw); };
        const sx = go.dx || step(x0, x1, 6), sy = go.dy || step(y0, y1, 5);
        const ink = css('--ink'), mute = css('--mute');
        const ay = y0 <= 0 && y1 >= 0 ? P.Y(0) : pad.t + H, ax = x0 <= 0 && x1 >= 0 ? P.X(0) : pad.l;
        const ex = pad.l + W + Math.min(12, pad.r - 2), ey = pad.t - Math.min(10, pad.t - 2);
        api.arrow(g, [pad.l - 4, ay], [ex, ay], ink, 1);
        api.arrow(g, [ax, pad.t + H + 4], [ax, ey], ink, 1);
        const fmt = v => Math.abs(v) < 1e-9 ? '0' : +v.toFixed(4) + '';
        g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
        for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) { g.moveTo(P.X(x), ay); g.lineTo(P.X(x), ay + 4); }
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { g.moveTo(ax, P.Y(y)); g.lineTo(ax - 4, P.Y(y)); }
        g.stroke();
        for (let x = Math.ceil(x0 / sx) * sx; x <= x1 + 1e-9; x += sx) if (Math.abs(x) > 1e-9 || ax !== P.X(0)) api.text(g, fmt(x), P.X(x), ay + 14, mute, 'center', 11.5, 400);
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) if (Math.abs(y) > 1e-9 || ay !== P.Y(0)) api.text(g, fmt(y), ax - 8, P.Y(y), mute, 'right', 11.5, 400);
        if (ax === P.X(0) && ay === P.Y(0)) api.text(g, '0', ax - 8, ay + 12, mute, 'right', 11.5, 400);
        if (go.xl) api.label(g, go.xl, ex - 2, ay - 12, ink, 'right', 15);
        if (go.yl) api.label(g, go.yl, ax + 10, ey + 6, ink, 'left', 15);
      },
      curve(g, fn, color, w = 2.5, from = x0, to = x1) {
        g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath();
        let pen = false;
        const n = Math.max(80, Math.round(W));
        for (let i = 0; i <= n; i++) {
          const x = from + (to - from) * i / n, y = fn(x);
          if (!Number.isFinite(y) || y < y0 - (y1 - y0) * 2 || y > y1 + (y1 - y0) * 2) { pen = false; continue; }
          if (pen) g.lineTo(P.X(x), P.Y(y)); else { g.moveTo(P.X(x), P.Y(y)); pen = true; }
        }
        g.stroke();
      },
      clip(g) { g.save(); g.beginPath(); g.rect(pad.l, pad.t, W, H); g.clip(); },
    };
    return P;
  };
  api.onDispose = own;
  api.loop = fn => {
    let raf = 0, vis = false, last = performance.now(), alive = true;
    const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !raf && alive) { last = performance.now(); raf = requestAnimationFrame(tick); } });
    io.observe(el);
    function tick(now) {
      raf = 0;
      if (!alive || !vis) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (fn(dt, now / 1000) === false) { alive = false; return; }
      raf = requestAnimationFrame(tick);
    }
    const ctl = { stop() { alive = false; if (raf) cancelAnimationFrame(raf); raf = 0; }, start() { alive = true; if (!raf && vis) { last = performance.now(); raf = requestAnimationFrame(tick); } } };
    own(() => { alive = false; io.disconnect(); if (raf) cancelAnimationFrame(raf); });
    return ctl;
  };
  widgetHooks.forEach(fn => fn(api, opt));
  return api;
}
function renderWidget(b, ctx) {
  const d = h('figure', 'b-widget');
  if (b.figs) d.dataset.fig = b.figs.join(' ');
  const paint = b.colors !== false;
  const el = h('div', 'w-body');
  d.append(el);
  const cap = h('figcaption', 'w-cap');
  const nums = (b.figs || []).map(x => x.slice(1));
  const run = nums.length > 2 && nums.every((n, i) => i === 0 || +n === +nums[i - 1] + 1);
  const figText = n => `${t('figure')} ${n}`;
  let lab = '';
  if (nums.length) lab = `<span class="w-lab">${figText(run ? `${nums[0]}–${nums[nums.length - 1]}` : nums.join(', '))}</span>`;
  else if (cfg.figureNumbers) { ctx.count.figs++; lab = `<span class="w-lab">${figText(`${ctx.lesson.label}.${ctx.count.figs}`)}</span>`; }
  cap.append(h('div', 'w-text', `${lab}${b.title ? `<span class="w-title">${rich(b.title, { paint })}${b.caption && !/[.?!:]$/.test(L(b.title).trim()) ? '.' : ''}</span>` : ''}${b.caption ? ` ${richT(b.caption, ctx, { paint })}` : ''}`));
  const bReset = h('button', 'w-reset', t('reset'));
  bReset.type = 'button'; bReset.title = t('resetTitle');
  cap.append(bReset);
  d.append(cap);
  let mine = [];
  const stopMine = () => { mine.forEach(fn => { try { fn(); } catch (e) {} }); mine = []; };
  onDispose(stopMine);
  const start = () => {
    try {
      const api = widgetAPI(el, fn => mine.push(fn), paint);
      api.showFig = n => { const x = cap.querySelector('.w-lab'); if (x) x.textContent = figText(n); };
      api.onFig = fn => { d.figGo = fn; };
      d.figGo = null;
      b.setup(el, api);
    }
    catch (e) { console.error(e); el.append(h('div', 'cl bad', t('failed') + esc(e.message))); }
  };
  bReset.onclick = () => {
    el.style.minHeight = el.offsetHeight + 'px';
    stopMine();
    el.innerHTML = '';
    themeFigs = themeFigs.filter(f => f.canvas.isConnected);
    start();
    requestAnimationFrame(() => { el.style.minHeight = ''; });
  };
  if (PRINT()) start(); else setTimeout(start, 0);
  return d;
}

const pop = h('div', 'pop');
pop.hidden = true;
let popFor = null;
/** The first sentence of a glossary definition (HTML), for the one-line tooltip. */
function firstSentence(html) {
  const parts = html.split(/(<[^>]+>)/);
  let depth = 0, out = '';
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i % 2) { const m = p.match(/^<(\/?)code\b/i); if (m) depth += m[1] ? -1 : 1; out += p; continue; }
    const m = depth ? null : p.match(/[.:](?=\s+[\p{Lu}<«“(]|\s*$)/u);
    if (m && (m.index + 1 < p.length || i < parts.length - 1)) return out + p.slice(0, m.index) + '.';
    out += p;
  }
  return out;
}
let lastPointer = 'mouse';
document.addEventListener('pointerdown', e => { lastPointer = e.pointerType || 'mouse'; }, true);
function showPop(btn) {
  const k = btn.dataset.k, def = glossary[k];
  let width = 340, custom = null;
  for (const fn of popHooks) { custom = fn(btn); if (custom) break; }
  if (custom) { pop.innerHTML = custom.html; width = custom.width || width; }
  else if (cfg.glossaryJump) pop.innerHTML = `<b>${esc(termName(k))}</b>${def ? firstSentence(rich(def)) : `<i>${t('noDef')}</i>`}<a href="${GLOSSARY_HREF()}#g-${esc(k)}">${t('inGlossary')}</a>`;
  else pop.innerHTML = `<b>${btn.innerHTML}</b>${def ? rich(def) : `<i>${t('noDef')}</i>`}<a href="${GLOSSARY_HREF()}">${t('allTerms')}</a>`;
  pop.hidden = false;
  popFor = btn;
  const r = btn.getBoundingClientRect(), pw = Math.min(width, innerWidth - 24);
  pop.style.width = pw + 'px';
  let x = r.left + r.width / 2 - pw / 2 + scrollX;
  x = Math.max(12 + scrollX, Math.min(x, scrollX + innerWidth - pw - 12));
  pop.style.left = x + 'px';
  pop.style.top = (r.bottom + 10 + scrollY) + 'px';
  const ph = pop.getBoundingClientRect().height;
  if (r.bottom + 10 + ph > innerHeight && r.top - ph - 10 > 0) pop.style.top = (r.top - ph - 10 + scrollY) + 'px';
}
function hidePop() { pop.hidden = true; popFor = null; }
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const x = e.target.closest && e.target.closest('.term'); if (x) showPop(x); else if (popFor && !e.target.closest('.pop')) hidePop(); });
document.addEventListener('click', e => {
  const x = e.target.closest && e.target.closest('.term');
  if (!x) { if (!e.target.closest('.pop')) hidePop(); return; }
  e.preventDefault();
  if (cfg.glossaryJump && x.dataset.k && (lastPointer === 'mouse' || e.detail === 0)) { hidePop(); navigate(`${GLOSSARY_HREF()}#g-${encodeURIComponent(x.dataset.k)}`); return; }
  if (popFor === x && !pop.hidden) hidePop(); else showPop(x);
});
addEventListener('keydown', e => {
  if (e.key === 'Escape') hidePop();
  const x = (e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('.term');
  if (x && x.tagName !== 'BUTTON') { e.preventDefault(); x.click(); }
});

let sideEl, mainEl;
const SITE = window.BOOK_SITE || null;
let ONLINE = false, PATHS = false;
const BASE = SITE ? SITE.base : './';
const pathFor = (r, lg = lang) => r.kind === 'lesson' ? `${BASE}${lg}/${r.id}/` : r.kind === 'glossary' ? `${BASE}${lg}/glossary/` : lg === 'en' ? BASE : `${BASE}${lg}/`;
const lessonHref = id => PATHS ? pathFor({ kind: 'lesson', id }) : '?ch=' + encodeURIComponent(id);
const GLOSSARY_HREF = () => PATHS ? pathFor({ kind: 'glossary' }) : '?glossary';
const PDF_HREF = () => { const p = cfg.pdf; return typeof p === 'string' ? p : p ? (p[lang] || p.en) : ''; };
const HOME_HREF = () => PATHS ? pathFor({ kind: 'home' }) : '?';
/** The route of a `?ch=…` / `?glossary` / `?` link. */
function routeOf(search) {
  const q = new URLSearchParams(search);
  if (q.has('ch')) return { kind: 'lesson', id: q.get('ch') };
  if (q.has('glossary')) return { kind: 'glossary' };
  if (q.has('print')) return { kind: 'print' };
  return { kind: 'home' };
}
/** A `?ch=…#x` link as the address it has on this page: unchanged offline, a static page path on the published site. */
const linkFor = href => { if (!PATHS || href[0] !== '?') return href; const i = href.indexOf('#'); return pathFor(routeOf(i < 0 ? href : href.slice(0, i))) + (i < 0 ? '' : href.slice(i)); };
/** The browser-tab title of a route, also used as the <title> of the prerendered pages. */
function pageTitle(r) {
  if (r.kind === 'glossary') return `${t('glossary')} — ${t('book')}`;
  const l = r.kind === 'lesson' && lessons.find(x => x.id === r.id);
  if (!l) return t('book');
  return `${l.label ? `${t('chapter')} ${l.label}. ` : ''}${L(l.title)} — ${t('book')}`;
}
function currentRoute() {
  if (SITE) return SITE.route;
  return routeOf(location.search);
}
const routeKey = r => r.kind === 'lesson' ? 'ch:' + r.id : r.kind;
function navigate(url) {
  if (PATHS) { location.href = linkFor(url); return; }
  try { history.pushState(null, '', url); } catch (e) { location.href = url; return; }
  route();
}
function closeNav() { document.body.classList.remove('nav-open'); }
function partsOf() {
  const parts = [];
  lessons.forEach(l => { const name = L(l.part); let p = parts.find(x => x.name === name); if (!p) { p = { name, items: [] }; parts.push(p); } p.items.push(l); });
  return parts;
}
function ring(p) {
  const f = p.total ? p.done / p.total : 0, C = 2 * Math.PI * 7;
  return `<svg class="ring${f >= 1 ? ' full' : ''}" viewBox="0 0 18 18" width="18" height="18"><circle cx="9" cy="9" r="7" class="r0"/><circle cx="9" cy="9" r="7" class="r1" stroke-dasharray="${(f * C).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 9 9)"/></svg>`;
}
const nextLang = () => cfg.langs[(cfg.langs.indexOf(lang) + 1) % cfg.langs.length];
const LANG_NAMES = { en: 'English', ru: 'Русский' };
/** The section headings of a chapter, as links for the sidebar. */
function tocOf(l) {
  const items = l.blocks.map((b, i) => b.type === 'h' ? `<li><a href="#${headId(l, b, i)}" data-sec="${headId(l, b, i)}">${rich(b.text).replace(/<button[^>]*>|<\/button>/g, '')}</a></li>` : '').join('');
  return items ? `<ol class="toc">${items}</ol>` : '';
}
/** Marks the sidebar link of the section being read. */
function spySections() {
  const links = [...document.querySelectorAll('.toc a')];
  if (!links.length) return;
  const heads = links.map(a => document.getElementById(a.dataset.sec)).filter(Boolean);
  let on = null;
  for (const e of heads) if (e.getBoundingClientRect().top < 120) on = e.id;
  links.forEach(a => a.classList.toggle('on', a.dataset.sec === on));
}
addEventListener('scroll', () => requestAnimationFrame(spySections), { passive: true });
function refreshSidebar() {
  if (!sideEl) return;
  const cur = routeKey(currentRoute());
  const total = lessons.reduce((s, l) => { const p = lessonProgress(l); return [s[0] + p.done, s[1] + p.total]; }, [0, 0]);
  sideEl.innerHTML = `
    <a class="brand" href="${HOME_HREF()}"><span class="mark">${cfg.mark}</span>${t('book')}</a>
    ${total[1] ? `<div class="overall"><div class="bar"><i style="width:${(100 * total[0] / total[1]).toFixed(1)}%"></i></div><span>${total[0]} / ${total[1]} ${t('solvedCount')}</span><div class="sync">${t('saved')}</div></div>` : ''}
    ${partsOf().map(p => `<div class="part"><div class="pn">${esc(p.name)}</div>${p.items.map(l => `<a class="li${cur === 'ch:' + l.id ? ' on' : ''}" href="${lessonHref(l.id)}">${ring(chapterProgress(l))}<span class="n">${esc(l.label || '')}</span><span class="t">${esc(L(l.title))}</span></a>${cfg.sidebarToc && cur === 'ch:' + l.id ? tocOf(l) : ''}`).join('')}</div>`).join('')}
    <div class="part"><div class="pn">${t('reference')}</div><a class="li${cur === 'glossary' ? ' on' : ''}" href="${GLOSSARY_HREF()}"><span class="n">Aa</span><span class="t">${t('glossary')} (${Object.keys(glossary).length} ${t('terms')})</span></a></div>
    <div class="side-foot"><button class="btn ghost" id="themeBtn">${t('theme')}: ${t('themeNames')[document.documentElement.dataset.theme || 'auto']}</button>${cfg.langs.length > 1 ? `<button class="btn ghost" id="langBtn" lang="${nextLang()}">${LANG_NAMES[nextLang()] || nextLang().toUpperCase()}</button>` : ''}</div>`;
  $('#themeBtn', sideEl).onclick = () => {
    const order = ['auto', 'light', 'dark'], curT = document.documentElement.dataset.theme || 'auto';
    const next = order[(order.indexOf(curT) + 1) % 3];
    if (next === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = next;
    try { localStorage.setItem(cfg.storageKey + '.theme', next); } catch (e) {}
    refreshColors();
    refreshSidebar();
    themeFigs.forEach(f => f.redraw());
  };
  const lb = $('#langBtn', sideEl);
  if (lb) lb.onclick = () => {
    lang = nextLang();
    try { localStorage.setItem(cfg.storageKey + '.lang', lang); localStorage.setItem(cfg.storageKey + '.langChosen', '1'); } catch (e) {}
    if (PATHS) { location.href = pathFor(currentRoute()); return; }
    document.documentElement.lang = lang;
    route();
  };
}
function dispose() { disposers.forEach(fn => { try { fn(); } catch (e) {} }); disposers = []; themeFigs = []; hidePop(); }

function showHome() {
  const last = Object.keys(store.done).length > 0 || !!store.last;
  const go = lessons.find(l => !chapterDone(l)) || lessons.find(l => l.id === store.last) || lessons[0];
  mainEl.innerHTML = '';
  const hero = h('section', 'hero');
  const epi = t('epigraph') ? `\n    <blockquote class="epi"><p>${t('epigraph')}</p><cite>${t('epigraphSrc') || ''}</cite></blockquote>` : '';
  hero.innerHTML = `<div class="hero-top"><div>
      <div class="hero-kicker">${t('author')}</div>
      <h1>${t('book')}</h1>
      <p class="sub">${t('fullTitle')}</p>
      <div class="hero-cta"><a class="btn pri big" href="${lessonHref(go ? go.id : '')}">${last && go ? `${t('cont')}: ${esc(L(go.title))}` : t('start')}</a><a class="btn big" href="${GLOSSARY_HREF()}">${t('glossary')}</a>${PDF_HREF() ? `<a class="btn big" href="${PDF_HREF()}">${t('printBook')}</a>` : ''}</div>
    </div>${epi}</div>`;
  const stage = h('div', 'hero-stage');
  hero.append(stage);
  mainEl.append(hero);
  if (Course.hero) {
    const el = h('div', 'w-body');
    stage.append(el);
    try { Course.hero(el, widgetAPI(el, onDispose)); } catch (e) { console.error(e); }
  }
  const dots = n => [1, 2, 3].map(i => i <= n ? '●' : '○').join('');
  const map = h('section', 'home-sec');
  map.innerHTML = `<h2>${t('contents')}</h2>` + partsOf().map(p => `<div class="map-part"><div class="pn">${esc(p.name)}</div><div class="map">${p.items.map(l => { const pr = chapterProgress(l); return `<a href="${lessonHref(l.id)}" class="${pr.done === pr.total ? 'done' : ''}"><small>${l.label ? `${t('chapter')} ${esc(l.label)}${l.passport ? ` · <span class="pp-dots">${dots(l.passport.level)}</span>` : ''} · ` : ''}${l.minutes || 15} ${t('minutes')}</small><b>${esc(L(l.title))}</b><span>${rich(l.summary || '')}</span><i class="mbar"><i style="width:${pr.total ? 100 * pr.done / pr.total : 0}%"></i></i></a>`; }).join('')}</div></div>`).join('');
  mainEl.append(map);
}

function showGlossary() {
  mainEl.innerHTML = '';
  const s = h('section', 'lesson');
  s.append(h('div', 'l-kicker', t('reference')));
  s.append(h('h1', '', t('glossary')));
  const inp = h('input', 'gl-search'); inp.placeholder = t('filter'); inp.type = 'search';
  s.append(inp);
  const list = h('dl', 'gl');
  const keys = Object.keys(glossary).sort((a, b) => termName(a).localeCompare(termName(b), lang));
  const paint = q => { list.innerHTML = keys.filter(k => !q || termName(k).toLowerCase().includes(q) || String(L(glossary[k])).toLowerCase().includes(q)).map(k => `<dt id="g-${esc(k)}">${esc(termName(k))}</dt><dd>${rich(glossary[k])}</dd>`).join(''); };
  inp.oninput = () => paint(inp.value.trim().toLowerCase());
  paint('');
  s.append(list);
  mainEl.append(s);
  if (location.hash) { const x = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (x) setTimeout(() => { x.scrollIntoView({ block: 'center' }); x.classList.add('flash-dt'); }, 0); }
}

const CORE_BLOCKS = {
  details: renderDetails, lead: renderLead, note: renderNote, text: renderText, h: renderH, key: renderKey, callout: renderCallout,
  table: renderTable, recap: renderRecap, words: renderWords, steps: renderSteps, image: renderImage, check: renderCheck,
  quiz: (b, ctx, i) => PRINT() ? null : renderQuiz(b, ctx, i),
  widget: (b, ctx) => (PRINT() && b.print === false) ? null : renderWidget(b, ctx),
};
/** Renders one block; `i` is its index (used for ids and saved progress). Plug-in blocks override core blocks of the same type. */
function renderBlock(b, ctx, i) {
  let el;
  try {
    const fn = blocks[b.type] || CORE_BLOCKS[b.type];
    el = fn ? fn(b, ctx, i) : h('div', 'cl bad', 'Unknown block type: ' + esc(b.type));
  } catch (e) { console.error(e); el = h('div', 'cl bad', `${t('blockFailed')}${i}: ${esc(e.message)}`); }
  return el;
}
function renderBlocks(l, s, ctx) {
  l.blocks.forEach((b, i) => { const el = renderBlock(b, ctx, i); if (el) s.append(el); });
}
const newCtx = l => ({ lesson: l, cursor: 0, seenTerms: new Set(), answers: [], count: { figs: 0 } });

function showLesson(id) {
  const idx = lessons.findIndex(l => l.id === id);
  if (idx < 0) return showHome();
  const l = lessons[idx];
  if (store.last !== l.id) { store.last = l.id; save(); }
  mainEl.innerHTML = '';
  const s = h('article', 'lesson');
  s.append(h('header', 'l-head', `${l.label ? `<div class="l-num"><span>${t('chapter')}</span>${esc(l.label)}</div>` : `<div class="l-kicker">${esc(L(l.part))}</div>`}<h1>${esc(L(l.title))}</h1>`));
  if (l.passport) s.append(renderPassport(l));
  renderBlocks(l, s, newCtx(l));
  const nav = h('div', 'l-nav');
  const prev = lessons[idx - 1], next = lessons[idx + 1];
  const pr = lessonProgress(l);
  nav.innerHTML = `${prev ? `<a class="btn" href="${lessonHref(prev.id)}">← ${esc(L(prev.title))}</a>` : '<span></span>'}<span class="l-prog">${pr.total ? `${pr.done} / ${pr.total} ${t('done')}` : ''}</span>${next ? `<a class="btn pri" href="${lessonHref(next.id)}">${esc(L(next.title))} →</a>` : '<span></span>'}`;
  const markRead = () => { if (!store.done[readKey(l)]) { store.done[readKey(l)] = true; save(); refreshSidebar(); } };
  if (!pr.total && next) nav.querySelector('.btn.pri').addEventListener('click', markRead);
  if (!pr.total && !next) markRead();
  s.append(nav);
  mainEl.append(s);
}

function showPrint() {
  document.body.classList.add('print');
  document.body.innerHTML = '';
  const q = new URLSearchParams(location.search);
  const pages = Object.fromEntries((q.get('pages') || '').split(',').filter(Boolean).map(x => x.split(':')));
  const pad = new Set((q.get('pad') || '').split(',').filter(Boolean));
  const book = h('div', 'book');
  const pageCss = [];
  const epi = t('epigraph') ? `<div class="tt-mid"><p class="tt-epi">${t('epigraph')}</p><p class="tt-epis">${t('epigraphSrc') || ''}</p></div>` : '';
  book.innerHTML = `<section class="pg-title"><div class="tt-top"><h1>${t('book')}</h1><p class="tt-sub">${t('fullTitle')}</p></div>${epi}<div class="tt-bot">${t('author')}</div></section><section class="pg-blank"></section>`;
  const toc = h('section', 'pg-toc');
  const tocRow = (id, n, title) => `<li><a href="#p-${id}"><span class="tn">${n}</span><span class="tt">${title}</span><span class="tp">${pages[id] || ''}</span></a></li>`;
  book.append(toc);
  const blank = id => { if (pad.has(id)) book.append(h('section', 'pg-blank')); };
  const answers = [];
  lessons.forEach(l => {
    blank(l.id);
    const s = h('article', 'pchap');
    s.id = 'p-' + l.id;
    s.dataset.mark = l.id;
    s.style.page = 'c-' + l.id;
    const run = esc(L(l.title)).replace(/"/g, '\\"');
    pageCss.push(`@page c-${l.id}:left{@top-left{content:counter(page) "\\2003\\2003 ${t('book')}"}}@page c-${l.id}:right{@top-right{content:"${run}\\2003\\2003" counter(page)}}`);
    s.append(h('div', 'pc-num', l.label ? `${t('chapter')} ${esc(l.label)}` : ''));
    s.append(h('h1', 'pc-title', esc(L(l.title))));
    if (l.passport) s.append(renderPassport(l));
    const ctx = newCtx(l);
    renderBlocks(l, s, ctx);
    if (ctx.answers.length) answers.push({ l, items: ctx.answers });
    book.append(s);
  });
  toc.innerHTML = `<h2>${t('contents')}</h2><ol>${lessons.map(l => tocRow(l.id, esc(l.label || ''), esc(L(l.title)))).join('')}${answers.length ? tocRow('answers', '', t('answers')) : ''}</ol>`;
  if (answers.length) {
    blank('answers');
    const ap = h('section', 'pchap pg-answers');
    ap.id = 'p-answers';
    ap.innerHTML = `<h1 class="pc-title">${t('answers')}</h1>` + answers.map(a => `<h3>${a.l.label ? `${t('chapter')} ${esc(a.l.label)}. ` : ''}${esc(L(a.l.title))}</h3><ol class="pa-list">${a.items.map((x, i) => `<li><b>${x.label || i + 1}</b> ${x.html}</li>`).join('')}</ol>`).join('');
    book.append(ap);
  }
  const st = h('style', '', pageCss.join('\n'));
  document.head.append(st);
  document.body.append(book);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    themeFigs.forEach(f => f.redraw());
    book.querySelectorAll('.fig canvas').forEach(c => {
      try { const img = new Image(); img.src = c.toDataURL('image/png'); img.className = 'fig-img'; c.replaceWith(img); } catch (e) {}
    });
    document.body.classList.add('print-ready');
  }));
}

function route() {
  dispose();
  const r = currentRoute();
  document.title = pageTitle(r);
  if (r.kind === 'print') return showPrint();
  if (r.kind === 'lesson') showLesson(r.id);
  else if (r.kind === 'glossary') showGlossary();
  else showHome();
  if (PATHS) mainEl.querySelectorAll('a[href^="?"]').forEach(a => { a.setAttribute('href', linkFor(a.getAttribute('href'))); });
  refreshSidebar();
  closeNav();
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (r.kind === 'lesson' && target) setTimeout(() => target.scrollIntoView(), 0);
  else if (!(r.kind === 'glossary' && location.hash)) window.scrollTo(0, 0);
  spySections();
}

/** Hides the phone header while the page scrolls down and shows it again on scrolling up. */
function autoHide(bar) {
  let before = scrollY;
  addEventListener('scroll', () => {
    const now = scrollY;
    if (Math.abs(now - before) < 8) return;
    bar.classList.toggle('away', now > before && now > bar.offsetHeight);
    before = now;
  }, { passive: true });
}

/** The engine toolbox that plug-ins receive. */
const E = {
  get lang() { return lang; }, get config() { return cfg; }, get store() { return store; },
  t, L, h, esc, rich, richT, terms, autoterm: applyAutoTerms, save, markDone, PRINT, css, reduceMotion, onDispose, toast,
  images, glossary, lessons, plugins, renderBlock, revealer, widgetAPI, termName,
};

function boot() {
  loadStore();
  lessons.sort((a, b) => a.num - b.num);
  ONLINE = !!cfg.paths && !SITE && /\.github\.io$/.test(location.hostname);
  PATHS = !!SITE || ONLINE;
  try { const x = localStorage.getItem(cfg.storageKey + '.theme'); if (x && x !== 'auto') document.documentElement.dataset.theme = x; } catch (e) {}
  try { const x = new URLSearchParams(location.search).get('lang') || localStorage.getItem(cfg.storageKey + '.lang'); if (x && cfg.langs.includes(x)) lang = x; } catch (e) {}
  if (SITE) { lang = SITE.lang; try { localStorage.setItem(cfg.storageKey + '.lang', lang); } catch (e) {} }
  if (ONLINE) {
    const r = currentRoute();
    if (r.kind !== 'home' && r.kind !== 'print' || lang !== cfg.langs[0]) { location.replace(pathFor(r) + location.hash); return; }
  }
  document.documentElement.lang = lang;
  if (new URLSearchParams(location.search).has('print')) { document.documentElement.dataset.theme = 'light'; return showPrint(); }
  document.body.innerHTML = '';
  const top = h('header', 'topbar', `<button class="btn ghost" id="navBtn" aria-label="${t('chapters')}"><span aria-hidden="true">☰</span><span class="nb-t">${t('chapters')}</span></button><a href="${HOME_HREF()}" class="brand"><span class="mark">${cfg.mark}</span>${t('book')}</a>`);
  sideEl = h('nav', 'side');
  mainEl = h('main', 'main');
  const scrim = h('div', 'scrim');
  document.body.append(top, sideEl, scrim, mainEl, pop);
  $('#navBtn').onclick = () => document.body.classList.toggle('nav-open');
  autoHide(top);
  scrim.addEventListener('click', closeNav);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeNav(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { refreshColors(); themeFigs.forEach(f => f.redraw()); });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target) return;
    const href = a.getAttribute('href');
    if (href.startsWith('#')) { closeNav(); return; }
    if (!href.startsWith('?')) return;
    e.preventDefault();
    hidePop();
    navigate(href);
  });
  addEventListener('popstate', route);
  document.addEventListener('selectstart', e => { if (document.body.classList.contains('dragging')) e.preventDefault(); });
  route();
}
})();

;
Course.config({"langs":["en","ru"],"storageKey":"metalbook.v1","mark":"Cu","paths":true,"sidebarToc":true,"autotermBlocks":false,"ui":{"en":{"book":"Metal: from nugget to single crystal","author":"An interactive textbook","fullTitle":"For ten thousand years, people have been learning to work metal. This book follows their discoveries and the changes inside the metal. Each chapter begins with something people noticed. Then we try their method, explore what they thought was happening, and look inside to see what really happens."},"ru":{"book":"Металл: от самородка до монокристалла","author":"Интерактивный учебник","fullTitle":"Десять тысяч лет люди учатся работать с металлом. Эта книга рассказывает об их открытиях и о переменах внутри металла. Каждая глава начинается с того, что люди заметили. Затем мы пробуем их приём, разбираем их представления и смотрим внутрь, чтобы понять, что происходит на самом деле."}}});
;
(() => {
'use strict';
const kit = window.Course.kit = window.Course.kit || {};

/** The `n` binary digits of `v`, most significant first: bits(5, 8) = '00000101'. */
kit.bits = (v, n = 32) => (v >>> 0).toString(2).padStart(n, '0').slice(-n);
/** The binary digits of `v` in groups of four: groups(5, 8) = '0000 0101'. */
kit.groups = (v, n = 32) => kit.bits(v, n).replace(/(.{4})(?=.)/g, '$1 ');

/** A dependency map: boxes at relative positions with arrows between them; pointing at a box lights its arrows and the boxes it depends on, and `info(k)` (HTML) shows in the readout. nodes [{ k, x (0..1), y (0..1), name, muted, isNew }] (muted: dashed grey, isNew: dashed), edges [[from, to, dashed]]. */
kit.depMap = (el, api, nodes, edges, info, opts = {}) => {
  const out = api.readout(el);
  const hint = opts.hint ? api.L(opts.hint) : '';
  out.innerHTML = `<span class="mute">${hint}</span>`;
  let shown = null;
  const f = api.fig(el, (g, W, H, f) => {
    const narrow = W < 560, fs = narrow ? 11 : 12.5;
    const pos = {};
    nodes.forEach(n => {
      const w = Math.max(api.measure(g, n.name, fs, 600, true) + 18, narrow ? 52 : 70);
      pos[n.k] = { x: 12 + n.x * (W - 24), y: 22 + n.y * (H - 44), w, h: narrow ? 26 : 30 };
    });
    const p = f.at;
    let hot = null;
    nodes.forEach(n => { const q = pos[n.k]; if (api.inRect(p, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h)) hot = n.k; });
    const deps = new Set(edges.filter(e => e[0] === hot).map(e => e[1]));
    const ink = api.css('--ink'), mute = api.css('--mute'), acc = api.css('--accent'), hotc = api.css('--hot'), line = api.css('--line');
    edges.forEach(([a, b, dashed]) => {
      const A = pos[a], B = pos[b];
      const on = a === hot;
      const k = f.anim('e' + a + b, on ? 1 : 0);
      const ang = Math.atan2(B.y - A.y, B.x - A.x);
      const cut = (q, s) => { const tx = q.w / 2 / Math.abs(Math.cos(ang) || 1e-9), ty = q.h / 2 / Math.abs(Math.sin(ang) || 1e-9), d = Math.min(tx, ty) + 3; return [q.x + s * d * Math.cos(ang), q.y + s * d * Math.sin(ang)]; };
      api.arrow(g, cut(A, 1), cut(B, -1), k > 0.02 ? api.mix(line, hotc, Math.max(k, 0.25)) : api.mix(line, mute, 0.35), 1.2 + 0.6 * k, dashed ? [4, 4] : null);
    });
    nodes.forEach(n => {
      const q = pos[n.k], on = n.k === hot, dep = deps.has(n.k);
      const k = f.anim('n' + n.k, on ? 1 : dep ? 0.6 : 0);
      const y = q.y - 2 * (on ? k : 0);
      g.beginPath(); g.roundRect(q.x - q.w / 2, y - q.h / 2, q.w, q.h, 6);
      g.fillStyle = api.css('--card'); g.fill();
      if (k > 0.01) { g.fillStyle = api.alpha(hotc, 0.08 * k); g.fill(); }
      g.setLineDash(n.muted || n.isNew ? [4, 3] : []);
      g.strokeStyle = k > 0.01 ? api.mix(n.muted ? mute : acc, hotc, k) : (n.muted ? mute : acc);
      g.lineWidth = 1.3 + 0.5 * k; g.stroke(); g.setLineDash([]);
      api.mono(g, n.name, q.x, y + 0.5, on ? hotc : ink, 'center', fs, 600, false);
    });
    if (hot !== shown) { shown = hot; out.innerHTML = hot ? info(hot) : `<span class="mute">${hint}</span>`; }
  }, { height: opts.height || 300 });
  return f;
};

/** An address map: regions listed from low addresses to high, each a bar with its start address; pointing at one shows its name, range, size and `what` beside the map (or under it when narrow). rows [{ a, z, name, kind, what, isNew } | { gap: true, name }]; opts.kinds(api) → { kind: { color, alpha } } (alpha 0.35 by default; isNew adds a magenta outline). */
kit.addressMap = (el, api, R, opts = {}) => {
  const out = api.readout(el);
  const hint = opts.hint ? api.L(opts.hint) : '';
  let shown = -2;
  api.fig(el, (g, W, H, f) => {
    const narrow = W < 560, addrW = narrow ? 86 : 104, bx = addrW + 8, bw = narrow ? W - bx - 6 : Math.min(300, W * 0.42);
    const rh = (H - 12) / R.length;
    const p = f.at;
    let hot = -1;
    R.forEach((r, i) => { if (!r.gap && api.inRect(p, 0, 6 + i * rh, W, rh)) hot = i; });
    let right = bx + bw;
    R.forEach(r => { if (!r.gap && api.measure(g, api.L(r.name), 12.5, 600) >= bw - 12) right = Math.max(right, bx + bw + 8 + api.measure(g, api.L(r.name), 12, 500)); });
    const left = right + 32, side = !api.print && W - left >= 280;
    if (side !== out.side) {
      out.side = side;
      if (side) { f.box.append(out); Object.assign(out.style, { position: 'absolute', top: '4px', right: '0', margin: '0', pointerEvents: 'none' }); }
      else { f.box.after(out); out.removeAttribute('style'); }
    }
    if (side) out.style.left = left + 'px';
    const kinds = opts.kinds ? opts.kinds(api) : {};
    const fill = r => { const c = kinds[r.kind] || { color: api.css('--accent') }; return api.alpha(c.color, c.alpha === undefined ? 0.35 : c.alpha); };
    R.forEach((r, i) => {
      const y = 6 + i * rh;
      if (r.gap) { api.mono(g, '⋮', bx + 14, y + rh / 2, api.css('--mute'), 'left', 13, 400, false); if (r.name) api.text(g, api.L(r.name), bx + 34, y + rh / 2, api.css('--mute'), 'left', 12, 400); return; }
      const k = f.anim('r' + i, hot === i ? 1 : 0);
      const x = bx + 3 * k;
      g.fillStyle = api.mix(fill(r), api.alpha(api.css('--hot'), 0.35), k);
      g.fillRect(x, y + 1, bw, rh - 2);
      if (r.isNew) { g.strokeStyle = api.css('--hot'); g.lineWidth = 1.5; g.strokeRect(x + 0.75, y + 1.75, bw - 1.5, rh - 3.5); }
      api.mono(g, api.hex(r.a), addrW, y + rh / 2, k > 0.5 ? api.css('--hot') : api.css('--mute'), 'right', narrow ? 10.5 : 11.5, k > 0.5 ? 600 : 400);
      const nm = api.L(r.name);
      if (api.measure(g, nm, 12.5, 600) < bw - 12) api.text(g, nm, x + 8, y + rh / 2, api.css('--ink'), 'left', 12.5, k > 0.5 ? 600 : 500, false);
      else if (!narrow || bx + bw + 8 + api.measure(g, nm, 12, 500) < W) api.text(g, nm, x + bw + 8, y + rh / 2, api.css('--ink'), 'left', 12, 500);
    });
    if (hot !== shown) {
      shown = hot;
      const r = R[hot];
      if (!r) { out.innerHTML = `<span class="mute">${hint}</span>`; return; }
      const size = r.z ? r.z - r.a : 0;
      const B = api.L({ en: 'bytes', ru: 'байт' });
      const sz = size >= 1 << 20 ? `${api.dec(size)} ${B} (${+(size / (1 << 20)).toFixed(2)} MB)` : size ? `${api.dec(size)} ${B}` : '';
      out.innerHTML = `<b class="h">${api.esc(api.L(r.name))}</b> · <code>${api.hex(r.a)}</code>${r.z ? ` – <code>${api.hex(r.z)}</code>` : ''}${sz ? ' · ' + sz : ''}<br>${api.L(r.what)}`;
    }
  }, { height: R.length * 25 + 12 });
};

/** A chain of stages, each handing over to the next: boxes with arrows, left to right (top to bottom when narrow); pointing at one shows `what`. steps [{ name, note, what, ours, off }] (ours: tinted, the reader's own stage; off: dashed, not running). */
kit.chain = (el, api, S) => {
  const out = api.readout(el);
  let shown = -2;
  return api.fig(el, (g, W, H, f) => {
    const narrow = W < 560, n = S.length, gap = narrow ? 14 : 26;
    const bw = narrow ? W - 20 : (W - 20 - gap * (n - 1)) / n, bh = narrow ? 40 : 62;
    const pos = S.map((s, i) => narrow ? [10, 6 + i * (bh + gap)] : [10 + i * (bw + gap), 20]);
    const p = f.at;
    let hot = -1;
    pos.forEach(([x, y], i) => { if (api.inRect(p, x, y, bw, bh)) hot = i; });
    const acc = api.css('--accent'), hotc = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute'), line = api.css('--line');
    S.forEach((s, i) => {
      const [x, y] = pos[i], k = f.anim('s' + i, hot === i ? 1 : 0);
      g.beginPath(); g.roundRect(x, y - 2 * k, bw, bh, 6); g.fillStyle = api.css('--card'); g.fill();
      if (s.ours) { g.fillStyle = api.alpha(acc, 0.14); g.fill(); }
      g.setLineDash(s.off ? [4, 3] : []);
      g.strokeStyle = api.mix(s.ours ? acc : s.off ? mute : line, hotc, k); g.lineWidth = 1.3; g.stroke(); g.setLineDash([]);
      const tx = narrow ? x + 12 : x + bw / 2, al = narrow ? 'left' : 'center';
      api.text(g, api.L(s.name), tx, y + (narrow ? bh / 2 : 22) - 2 * k, s.off ? mute : k > 0.5 ? hotc : ink, al, 13.5, 600);
      api.text(g, api.L(s.note), narrow ? x + bw - 12 : tx, y + (narrow ? bh / 2 : 44) - 2 * k, mute, narrow ? 'right' : 'center', 11.5, 400);
      if (i < n - 1) narrow ? api.arrow(g, [x + 30, y + bh + 1], [x + 30, y + bh + gap - 2], mute, 1.2) : api.arrow(g, [x + bw + 3, y + bh / 2], [x + bw + gap - 3, y + bh / 2], mute, 1.2);
    });
    if (hot !== shown) { shown = hot; out.innerHTML = hot >= 0 ? `<b class="h">${api.esc(api.L(S[hot].name))}</b> · ${api.L(S[hot].what)}` : ''; }
  }, { height: el.clientWidth < 560 ? S.length * 54 + 4 : 104 });
};
})();

;
window.PLACES = [
  ['Anatolia', 'Today: the larger, Asian part of Turkey.'],
  ['Asia Minor', 'Another name for Anatolia. Today: the larger, Asian part of Turkey.'],
  ['Mesopotamia', 'Today: roughly Iraq, the land along the rivers Tigris and Euphrates.'],
  ['Near East(?:ern)?', 'The lands around the eastern Mediterranean, from Turkey and Egypt to Iraq. Also called the Middle East.'],
  ['Assur', 'Today: ruins on the river Tigris in Iraq.'],
  ['Kanesh', 'Today: the archaeological site of Kültepe in central Turkey.'],
  ['Iberia', 'Today: Spain and Portugal.'],
  ['Erzgebirge', 'The Ore Mountains, on the border of Germany and the Czech Republic.'],
  ['Çayönü(?: Tepesi)?', 'An early settlement in south-eastern Turkey. Today an archaeological site.'],
  ['Çatalhöyük', 'A very large early settlement in southern Turkey. Today an archaeological site.'],
  ['Belovode', 'An archaeological site in Serbia.'],
  ['Pločnik', 'An archaeological site in Serbia.'],
  ['Vinča', 'The Vinča culture: people of south-eastern Europe about 5400–4500 BCE, named after an archaeological site.'],
  ['Yumuktepe', 'A settlement mound inside today’s city of Mersin, Turkey.'],
  ['Norşuntepe', 'A settlement mound in Elazığ Province, Turkey, now partly under Lake Keban.'],
  ['Kestel', 'An ancient tin mine in southern Turkey.'],
  ['Erlitou', 'An archaeological site in the Yellow River valley, China. Its culture is dated to about 1750–1500 BCE.'],
  ['Anyang', 'A city in Henan province, China.'],
  ['Shang', 'A dynasty that ruled in the Yellow River valley, China, in the second millennium BCE.'],
  ['Uluburun', 'A cape on the south coast of Turkey, near the town of Kaş.'],
  ['Arslantepe', 'An archaeological site near Malatya, Turkey.'],
  ['Minoan Crete', 'Crete is the largest island of Greece. Minoan is the name of its Bronze Age culture.'],
  ['Nebra', 'A town in Saxony-Anhalt, Germany.'],
  ['Varna', 'A city in Bulgaria.'],
  ['Brittany', 'A peninsula in north-western France.'],
  ['Cornwall', 'A county in south-western England.'],
  ['Devon', 'A county in south-western England.'],
  ['Great Lakes', 'Five large lakes on the border of Canada and the United States.'],
  ['Uruk', 'An ancient city. Today: ruins in Iraq.'],
  ['Bodrum', 'A port town in Turkey.'],
  ['Taipei', 'The capital of Taiwan.'],
  ['Анатоли(?:я|и|ю|ей)', 'Сейчас: бо́льшая, азиатская часть Турции.'],
  ['Мал(?:ая|ой|ую) Ази(?:я|и|ю|ей)', 'Другое название Анатолии. Сейчас: бо́льшая, азиатская часть Турции.'],
  ['Месопотами(?:я|и|ю|ей)', 'Сейчас: примерно Ирак, земли вдоль рек Тигр и Евфрат.'],
  ['(?:Ближн|Передн)(?:ий|его|ему|ем) Восток(?:а|е|у)?', 'Земли вокруг востока Средиземного моря, от Турции и Египта до Ирака. Называют и Ближним, и Передним Востоком.'],
  ['Ашшур(?:а|у|е|ом)?', 'Сейчас: руины на реке Тигр в Ираке.'],
  ['Канеш(?:а|у|е|ем)?', 'Сейчас: место раскопок Кюльтепе в центральной Турции.'],
  ['Рудн(?:ые|ых) гор(?:ы|ах)?', 'Горы на границе Германии и Чехии. Немецкое название: Эрцгебирге.'],
  ['Чайоню(?:-Тепеси)?', 'Раннее поселение на юго-востоке Турции. Сейчас место раскопок.'],
  ['Чатал-Хююк(?:а|е)?', 'Очень большое раннее поселение на юге Турции. Сейчас место раскопок.'],
  ['Беловоде', 'Место раскопок в Сербии.'],
  ['Плочник(?:а|е)?', 'Место раскопок в Сербии.'],
  ['Винча', 'Культура Винча: люди юго-востока Европы примерно 5400–4500 до н. э. Названа по месту раскопок.'],
  ['Юмуктепе', 'Холм древнего поселения в черте нынешнего города Мерсин, Турция.'],
  ['Норшунтепе', 'Холм древнего поселения в провинции Элязыг, Турция. Сейчас частично под водой озера Кебан.'],
  ['Кестел(?:ь|я|е)', 'Древний оловянный рудник на юге Турции.'],
  ['Эрлитоу', 'Место раскопок в долине реки Хуанхэ, Китай. Его культуру датируют примерно 1750–1500 до н. э.'],
  ['Аньян(?:а|е)?', 'Город в провинции Хэнань, Китай.'],
  ['Шан', 'Династия, правившая в долине реки Хуанхэ в Китае во втором тысячелетии до н. э.'],
  ['Улубурун(?:а|е)?', 'Мыс на южном побережье Турции, рядом с городом Каш.'],
  ['Арслантепе', 'Место раскопок рядом с городом Малатья, Турция.'],
  ['минойского Крита', 'Крит: самый большой остров Греции. Минойской называют его культуру бронзового века.'],
  ['Небр(?:а|ы|е|у)', 'Город в земле Саксония-Анхальт, Германия.'],
  ['Варн(?:а|ы|е|у)', 'Город в Болгарии.'],
  ['Бретан(?:ь|и)', 'Полуостров на северо-западе Франции.'],
  ['Корнуолл(?:а|е)?', 'Графство на юго-западе Англии.'],
  ['Девон(?:а|е)?', 'Графство на юго-западе Англии.'],
  ['Пиренейск(?:ий|ого|ом) полуостров(?:а|е)?', 'Испания и Португалия.'],
  ['Велик(?:ие|их) оз[её]р(?:а)?', 'Пять больших озёр на границе Канады и США.'],
  ['Урук(?:а|е)?', 'Древний город. Сейчас: руины в Ираке.'],
  ['Бодрум(?:а|е)?', 'Портовый город в Турции.'],
  ['Тайбэ(?:й|я|е)', 'Столица Тайваня.']
];

;
window.MB = (function () {
  let scope = null;
  const el = (id) => (scope && scope.querySelector('#' + CSS.escape(id))) || document.getElementById(id);
  const renders = [];
  const P = {};
  const starters = {};

  function readPalette() {
    const css = getComputedStyle(document.documentElement);
    const rgb = (name) => {
      const v = css.getPropertyValue(name).trim();
      return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
    };
    Object.assign(P, {
      atom: rgb('--atom'),
      hot: rgb('--atom-hot'),
      bond: rgb('--bond'),
      danger: rgb('--danger'),
      move: css.getPropertyValue('--fold-move').trim(),
      stuck: css.getPropertyValue('--patina').trim(),
      muted: css.getPropertyValue('--muted').trim(),
      stoneA: css.getPropertyValue('--stone-a').trim(),
      stoneB: css.getPropertyValue('--stone-b').trim()
    });
  }

  readPalette();
  let themeKey = '';
  function themeChanged() {
    const key = getComputedStyle(document.documentElement).getPropertyValue('--atom').trim();
    if (key === themeKey) {
      return;
    }
    themeKey = key;
    window.dispatchEvent(new Event('themechange'));
  }
  window.addEventListener('themechange', () => {
    readPalette();
    renders.slice().forEach((f) => f());
  });
  new MutationObserver(themeChanged).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);
  themeKey = getComputedStyle(document.documentElement).getPropertyValue('--atom').trim();

  function setupCanvas(canvas, w, h) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function mix(a, b, t) {
    return 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
  }

  function jolt(node) {
    node.classList.remove('jolt');
    void node.getBoundingClientRect();
    node.classList.add('jolt');
  }

  function drawLattice(ctx, g, dislocs, crack, opts) {
    const o = opts || {};
    const base = o.base || P.atom;
    ctx.clearRect(0, 0, g.w, g.h);
    const rh = g.a * 0.866;
    const extra = g.bulk ? dislocs.length + 22 : 0;
    for (let r = 0; r < g.rows; r++) {
      for (let c = -extra; c < g.cols + extra; c++) {
        const x0 = g.left + c * g.a + (r % 2 ? g.a / 2 : 0);
        let u = 0;
        let heat = 0;
        for (const d of dislocs) {
          const dy = r - d.p - 0.5;
          const dx = (x0 - d.x) / g.a;
          heat += 1 / (1 + 0.9 * (dx * dx + dy * dy));
          if (dy > 0) {
            const hw = 2 + 0.9 * (dy - 0.5);
            const t = Math.max(0, Math.min(1, 0.5 - (d.dir * dx) / (2 * hw)));
            u += t * t * (3 - 2 * t);
          }
        }
        let x = x0 + u * g.a;
        if (x < -g.r || x > g.w + g.r) {
          continue;
        }
        let y = g.bottom - r * rh;
        if (crack && x < g.left + crack.len) {
          const k = crack.gap * (1 - (x - g.left) / crack.len);
          y += r > crack.p ? -k : k;
        }
        if (o.skip && o.skip(x, y)) {
          continue;
        }
        if (o.jig) {
          const j = o.jig(r, c);
          x += j[0];
          y += j[1];
        }
        const kind = o.kind ? o.kind(r, c) : null;
        ctx.beginPath();
        ctx.arc(x, y, kind ? g.r * kind.scale : g.r, 0, Math.PI * 2);
        ctx.fillStyle = kind ? kind.fill : mix(base, P.hot, Math.min(1, heat * 0.9));
        ctx.fill();
      }
    }
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const d of dislocs) {
      const y = g.bottom - (d.p + 0.5) * rh;
      const arm = g.a * 0.55;
      ctx.strokeStyle = d.state === 'stuck' ? P.stuck : P.move;
      ctx.beginPath();
      ctx.moveTo(d.x - arm, y);
      ctx.lineTo(d.x + arm, y);
      ctx.moveTo(d.x, y);
      ctx.lineTo(d.x, y - d.dir * arm * 1.3);
      ctx.stroke();
    }
  }

  function fmt(text, values) {
    return text.replace(/\{(\w+)\}/g, (m, k) => values[k]);
  }

  function tr(node, key) {
    const widget = node.closest('.widget');
    const path = key.split('.');
    const value = ((widget && widget.strings) || window.T)[path[0]];
    return path.length > 1 ? value[path[1]] : value;
  }

  function say(node, ...parts) {
    node.said = parts;
    node.textContent = parts.map((p) => (typeof p === 'string' ? tr(node, p) : fmt(tr(node, p[0]), p[1]))).join(' ');
  }

  /** Registers a chapter's widget starters: [[id of an element inside the widget, start function], …]. */
  function register(chapter, list) {
    starters[chapter] = list;
  }

  /** Starts one widget block inside the engine: puts its markup into `body` and runs the chapter's starters whose element it holds. */
  function mount(chapter, markup, strings, body, onDispose) {
    body.innerHTML = markup;
    const w = body.firstElementChild;
    w.strings = strings;
    window.T = strings;
    const before = renders.length;
    scope = w;
    try {
      (starters[chapter] || []).forEach(([probe, start]) => {
        if (w.id === probe || w.querySelector('#' + CSS.escape(probe))) {
          start();
        }
      });
    } finally {
      scope = null;
    }
    const mine = renders.slice(before);
    onDispose(() => {
      mine.forEach((f) => {
        const i = renders.indexOf(f);
        if (i >= 0) {
          renders.splice(i, 1);
        }
      });
    });
  }

  return { el, renders, P, setupCanvas, mix, jolt, drawLattice, fmt, tr, say, register, mount };
})();

;
(function () {
  const { el, renders, P, setupCanvas, mix, jolt, drawLattice, tr, say } = window.MB;

  function experimentHit() {
    const pieces = Array.from(document.querySelectorAll('#flint .piece'));
    const stages = [
      ['', '', '', '', ''],
      ['', 'translate(-10px,-26px) rotate(-14deg)', '', '', ''],
      ['', 'translate(-10px,-26px) rotate(-14deg)', '', '', 'translate(-20px,10px) rotate(10deg)'],
      [
        'translate(-22px,14px) rotate(-18deg)',
        'translate(-14px,-30px) rotate(-24deg)',
        'translate(24px,-10px) rotate(16deg)',
        'translate(22px,12px) rotate(-10deg)',
        'translate(-12px,8px) rotate(22deg)'
      ]
    ];
    const blob = el('copper-blob');
    const caption = el('w1-caption');
    let f = 0;
    let c = 0;

    function render() {
      pieces.forEach((p, i) => { p.style.transform = stages[f][i]; });
      const k = 1 + 0.16 * c;
      blob.style.transform = 'scale(' + k + ',' + 1 / k + ')';
    }

    el('hit-flint').onclick = () => {
      f = Math.min(3, f + 1);
      render();
      jolt(el('flint-svg'));
      say(caption, 'flint.' + (f - 1));
    };
    el('hit-copper').onclick = () => {
      c = Math.min(5, c + 1);
      render();
      jolt(el('copper-svg'));
      say(caption, 'copper.' + (c - 1));
    };
    el('reset-w1').onclick = () => {
      f = 0;
      c = 0;
      render();
      say(caption, 'hitStart');
    };
  }

  function experimentShift() {
    const W = 780;
    const H = 250;
    const ctx = setupCanvas(el('w2-canvas'), W, H);
    const slider = el('w2-slider');
    const a = 40;
    const cols = 7;
    const R = 15;
    let s = 0;
    let broken = false;
    let raf = 0;

    function atomPos(panelX, row, col, shift, lift) {
      const top = row >= 2;
      return {
        x: panelX + 48 + col * a + (top ? shift * a : 0),
        y: 205 - row * a - (top ? lift : 0)
      };
    }

    function drawMetal() {
      const px = 0;
      for (const top of [false, true]) {
        const p0 = atomPos(px, top ? 3 : 1, 0, s, 0);
        ctx.fillStyle = 'rgba(217,138,78,0.2)';
        ctx.beginPath();
        ctx.roundRect(p0.x - R - 6, p0.y - R - 6, (cols - 1) * a + 2 * R + 12, a + 2 * R + 12, 18);
        ctx.fill();
      }
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < cols; c++) {
          const p = atomPos(px, r, c, s, 0);
          ctx.beginPath();
          ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
          ctx.fillStyle = mix(P.atom, P.hot, 0);
          ctx.fill();
        }
      }
    }

    function drawStone() {
      const px = W / 2;
      const lift = broken ? 14 : 0;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < cols; c++) {
          const p = atomPos(px, r, c, s, lift);
          ctx.strokeStyle = mix(P.bond, P.bond, 0);
          if (c < cols - 1) {
            const q = atomPos(px, r, c + 1, s, lift);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
          if (r === 0 || r === 2) {
            const q = atomPos(px, r + 1, c, s, lift);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
          if (r === 1) {
            const q = atomPos(px, 2, c, s, lift);
            if (broken) {
              ctx.strokeStyle = mix(P.danger, P.danger, 0);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x + 5, p.y - R - 7);
              ctx.moveTo(q.x, q.y);
              ctx.lineTo(q.x - 5, q.y + R + 7);
              ctx.stroke();
            } else {
              ctx.strokeStyle = mix(P.bond, P.danger, Math.min(1, s / 0.3));
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
      }
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < cols; c++) {
          const p = atomPos(px, r, c, s, lift);
          ctx.beginPath();
          ctx.arc(p.x, p.y, R - 2, 0, Math.PI * 2);
          ctx.fillStyle = (r + c) % 2 ? P.stoneA : P.stoneB;
          ctx.fill();
        }
      }
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = P.muted;
      ctx.font = '600 13px -apple-system, sans-serif';
      ctx.fillText(tr(ctx.canvas, 'labelMetal'), 20, 26);
      ctx.fillText(tr(ctx.canvas, 'labelStone'), W / 2 + 20, 26);
      drawMetal();
      drawStone();
      say(el('w2-metal'), s === 0 ? 'metalStill' : s >= 1 ? 'metalDone' : 'metalMoving');
      say(el('w2-stone'), broken ? 'stoneBroken' : s === 0 ? 'stoneStill' : 'stoneStretch');
    }

    function settle() {
      const target = Math.round(s);
      cancelAnimationFrame(raf);
      const tick = () => {
        s += (target - s) * 0.25;
        if (Math.abs(target - s) < 0.01) {
          s = target;
        } else {
          raf = requestAnimationFrame(tick);
        }
        slider.value = s * 100;
        render();
      };
      tick();
    }

    slider.oninput = () => {
      cancelAnimationFrame(raf);
      s = slider.value / 100;
      if (s > 0.3) {
        broken = true;
      }
      render();
    };
    slider.onchange = settle;
    el('w2-reset').onclick = () => {
      cancelAnimationFrame(raf);
      s = 0;
      broken = false;
      slider.value = 0;
      render();
    };
    renders.push(render);
    render();
  }

  function experimentFold() {
    const g = { w: 780, h: 240, a: 28, cols: 25, rows: 8, r: 11.5, left: 32, bottom: 212, bulk: false };
    const ctx = setupCanvas(el('w3-canvas'), g.w, g.h);
    const stops = [-14, 5, 10, 15, 20, 40].map((k) => g.left + k * g.a);
    const d = { p: 3, x: stops[0], dir: 1, state: 'move' };
    let step = 0;
    let raf = 0;

    function render() {
      drawLattice(ctx, g, [d], null);
      say(el('w3-caption'), 'fold.' + step);
    }

    function animateTo(target) {
      cancelAnimationFrame(raf);
      const tick = () => {
        d.x += (target - d.x) * 0.16;
        if (Math.abs(target - d.x) < 0.5) {
          d.x = target;
        } else {
          raf = requestAnimationFrame(tick);
        }
        render();
      };
      tick();
    }

    el('w3-hit').onclick = () => {
      if (step >= stops.length - 1) {
        return;
      }
      step++;
      jolt(el('w3'));
      animateTo(stops[step]);
    };
    el('w3-reset').onclick = () => {
      cancelAnimationFrame(raf);
      step = 0;
      d.x = stops[0];
      render();
    };
    renders.push(render);
    render();
  }

  function lens() {
    const g = { w: 920, h: 400, a: 20, cols: 46, rows: 22, r: 8.2, left: 0, bottom: 388, bulk: true };
    const ctx = setupCanvas(el('lens-canvas'), g.w, g.h);
    const SMAX = 24;
    const SPEED = 1000;
    const caption = el('lens-caption');
    let ds = [];
    let blows = 0;
    let done = 0;
    let crack = null;
    let busy = false;
    let last = 0;

    function meters() {
      const k = Math.min(1, ds.length / SMAX);
      const root = Math.sqrt(k);
      el('m-hard').textContent = '×' + (1 + root).toFixed(1);
      el('b-hard').style.width = (10 + 90 * root) + '%';
      el('m-duct').textContent = Math.round(100 * (1 - k)) + '%';
      el('b-duct').style.width = 100 * (1 - k) + '%';
      el('m-blows').textContent = blows;
      el('m-stuck').textContent = ds.length;
      const f = 1 + 0.9 * (1 - Math.exp(-done / 50));
      const w = 80 * f;
      const h = 46 / f;
      const nugget = el('nugget');
      nugget.setAttribute('x', 110 - w / 2);
      nugget.setAttribute('width', w);
      nugget.setAttribute('y', 92 - h);
      nugget.setAttribute('height', h);
      nugget.setAttribute('rx', Math.min(14, h / 2.4));
      const cracks = el('nugget-cracks');
      cracks.setAttribute('visibility', crack ? 'visible' : 'hidden');
      if (crack) {
        const xl = 110 - w / 2;
        const xr = 110 + w / 2;
        const ym = 92 - h / 2;
        el('crack-l').setAttribute('d', 'M' + (xl - 1) + ' ' + ym + ' l9 -3 l6 4 l8 -2');
        el('crack-r').setAttribute('d', 'M' + (xr + 1) + ' ' + (ym + 2) + ' l-8 2 l-7 -5 l-6 2');
      }
    }

    function render() {
      drawLattice(ctx, g, ds, crack);
    }

    function advance(dt) {
      for (const d of ds) {
        if (d.state !== 'move') {
          continue;
        }
        const before = d.x;
        d.x += d.dir * d.v * dt;
        for (const e of ds) {
          if (e === d || e.dead || d.dead || d.state !== 'move') {
            continue;
          }
          const dp = Math.abs(e.p - d.p);
          const was = (e.x - before) * d.dir;
          const ahead = (e.x - d.x) * d.dir;
          if (was < 0) {
            continue;
          }
          if (dp === 0) {
            if (e.dir !== d.dir && ahead < 0.6 * g.a) {
              d.dead = true;
              e.dead = true;
              done += 2;
            } else if (e.dir === d.dir && e.state === 'stuck' && ahead < 2.2 * g.a) {
              d.state = 'stuck';
              d.x = e.x - d.dir * 2 * g.a;
            }
          } else if (dp <= 2 && ahead < 1.2 * g.a && (e.state === 'stuck' || e.dir !== d.dir)) {
            d.state = 'stuck';
            e.state = 'stuck';
            d.x = e.x - d.dir * g.a;
          }
        }
        if (!d.dead && d.state === 'move' && (d.x < -2 * g.a || d.x > g.w + 2 * g.a)) {
          d.dead = true;
          done++;
        }
      }
      ds = ds.filter((d) => !d.dead);
    }

    function startCrack() {
      const counts = {};
      let best = ds[0].p;
      for (const d of ds) {
        counts[d.p] = (counts[d.p] || 0) + 1;
        if (counts[d.p] > counts[best]) {
          best = d.p;
        }
      }
      crack = { p: best, len: 1, gap: 0 };
      const target = g.w * 0.55;
      const tick = () => {
        crack.len += (target - crack.len) * 0.12;
        crack.gap = 16 * (crack.len / target);
        render();
        if (target - crack.len > 1) {
          requestAnimationFrame(tick);
        }
      };
      tick();
      say(caption, 'lensCrack');
      el('lens-hit').disabled = true;
      meters();
    }

    function finish(doneBefore, stuckBefore) {
      busy = false;
      const passed = done - doneBefore;
      const stuckNew = ds.length - stuckBefore;
      meters();
      if (ds.length >= SMAX) {
        startCrack();
        return;
      }
      const parts = [['lensBlow', { n: blows, passed, stuck: Math.max(0, stuckNew) }]];
      if (ds.length === 0) {
        parts.push('lensClean');
      } else if (ds.length > SMAX * 0.6) {
        parts.push('lensFull');
      } else if (stuckNew > 0) {
        parts.push('lensBlocked');
      }
      say(caption, ...parts);
    }

    function hit() {
      if (busy || crack) {
        return;
      }
      busy = true;
      blows++;
      jolt(el('w4'));
      const doneBefore = done;
      const stuckBefore = ds.length;
      for (let i = 0; i < 3; i++) {
        const p = 1 + Math.floor(Math.random() * (g.rows - 3));
        const x = g.w * (0.2 + 0.6 * Math.random());
        for (const dir of [1, -1]) {
          ds.push({
            p: p,
            x: x + dir * 1.2 * g.a,
            dir: dir,
            v: SPEED * (0.4 + 1.2 * Math.random()),
            state: 'move'
          });
        }
      }
      last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.03, (now - last) / 1000);
        last = now;
        advance(dt);
        render();
        if (ds.some((d) => d.state === 'move')) {
          requestAnimationFrame(tick);
        } else {
          finish(doneBefore, stuckBefore);
        }
      };
      requestAnimationFrame(tick);
    }

    el('lens-hit').onclick = hit;
    el('lens-reset').onclick = () => {
      if (busy) {
        return;
      }
      ds = [];
      blows = 0;
      done = 0;
      crack = null;
      el('lens-hit').disabled = false;
      say(caption, 'lensStart');
      meters();
      render();
    };
    renders.push(render);
    meters();
    render();
  }

  function experimentSteps() {
    const N = 7;
    const A = 38;
    const R = 10;
    const UP = 3;
    const DOWN = 2;
    const PAD = 22;
    const TOP = 42;
    const W = PAD * 2 + (N + 1) * A;
    const H = TOP + (UP + DOWN - 1) * A + 28;
    const smooth = (t) => {
      const k = Math.max(0, Math.min(1, t));
      return k * k * (3 - 2 * k);
    };

    function panel(key, last, shift, core, captions) {
      const ctx = setupCanvas(el(key + '-canvas'), W, H);
      let pos = 0;
      let target = 0;
      let speed = 2;
      let worst = 0;
      let raf = 0;
      let prev = 0;

      const upX = (r, c) => PAD + A / 2 + (c + shift(pos, r, c)) * A;
      const upY = (r) => TOP + (UP - r) * A;
      const lowX = (c) => PAD + A / 2 + c * A;
      const lowY = (q) => TOP + (UP + q - 1) * A;

      function line(x1, y1, x2, y2, color) {
        ctx.strokeStyle = color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      function render() {
        ctx.clearRect(0, 0, W, H);
        ctx.lineCap = 'round';
        ctx.lineWidth = 2.5;
        const calm = mix(P.bond, P.bond, 0);
        for (let q = 1; q <= DOWN; q++) {
          for (let c = 0; c < N; c++) {
            if (c < N - 1) {
              line(lowX(c), lowY(q), lowX(c + 1), lowY(q), calm);
            }
            if (q < DOWN) {
              line(lowX(c), lowY(q), lowX(c), lowY(q + 1), calm);
            }
          }
        }
        for (let r = 1; r <= UP; r++) {
          for (let c = 0; c < N; c++) {
            if (c < N - 1) {
              line(upX(r, c), upY(r), upX(r, c + 1), upY(r), calm);
            }
            if (r < UP) {
              line(upX(r, c), upY(r), upX(r + 1, c), upY(r + 1), calm);
            }
          }
        }
        let tense = 0;
        for (let c = 0; c < N; c++) {
          const near = [];
          for (let i = 0; i < N; i++) {
            near.push([Math.abs(upX(1, i) - lowX(c)), i]);
          }
          near.sort((p, q) => p[0] - q[0]);
          const best = near[0];
          if (best[0] > 0.51 * A) {
            continue;
          }
          const color = mix(P.bond, P.danger, Math.min(1, best[0] / (0.4 * A)));
          line(lowX(c), lowY(1), upX(1, best[1]), upY(1), color);
          if (near[1][0] - best[0] < 0.04 * A) {
            line(lowX(c), lowY(1), upX(1, near[1][1]), upY(1), color);
          }
          if (best[0] > 0.15 * A) {
            tense++;
          }
        }
        if (pos === 0) {
          worst = 0;
        }
        worst = Math.max(worst, tense);
        const xd = core ? core(pos) : null;
        for (let q = 1; q <= DOWN; q++) {
          for (let c = 0; c < N; c++) {
            ctx.beginPath();
            ctx.arc(lowX(c), lowY(q), R, 0, Math.PI * 2);
            ctx.fillStyle = mix(P.atom, P.hot, 0);
            ctx.fill();
          }
        }
        for (let r = 1; r <= UP; r++) {
          for (let c = 0; c < N; c++) {
            const k = xd === null ? 0 : Math.max(0, 1 - Math.abs(c - xd));
            ctx.beginPath();
            ctx.arc(upX(r, c), upY(r), R, 0, Math.PI * 2);
            ctx.fillStyle = mix(P.atom, P.hot, k);
            ctx.fill();
          }
        }
        if (xd !== null && xd > -0.5 && xd < N - 0.5) {
          const x = PAD + A / 2 + (xd + 0.5) * A;
          const y = (upY(1) + lowY(1)) / 2 + 4;
          ctx.lineWidth = 3;
          line(x - 9, y, x + 9, y, P.move);
          line(x, y, x, y - 11, P.move);
        }
        ctx.fillStyle = P.muted;
        ctx.font = '600 13px -apple-system, sans-serif';
        ctx.fillText(tr(ctx.canvas, 'pushLabel'), PAD, 22);
        el(key + '-now').textContent = tense;
        el(key + '-max').textContent = worst;
        say(el(key + '-cap'), captions(Math.round(pos)));
        el(key + '-back').disabled = target === 0 && pos === 0;
        el(key + '-step').disabled = target === last;
      }

      function tick(now) {
        const dt = Math.min(0.05, (now - prev) / 1000);
        prev = now;
        const dir = Math.sign(target - pos);
        pos += dir * speed * dt;
        if ((target - pos) * dir <= 0) {
          pos = target;
        }
        raf = pos === target ? 0 : requestAnimationFrame(tick);
        render();
      }

      function go(to, v) {
        target = Math.max(0, Math.min(last, to));
        speed = v;
        if (!raf && target !== pos) {
          prev = performance.now();
          raf = requestAnimationFrame(tick);
        }
        render();
      }

      el(key + '-step').onclick = () => go(Math.floor(pos + 1e-6) + 1, 2);
      el(key + '-back').onclick = () => go(Math.ceil(pos - 1e-6) - 1, 2);
      el(key + '-play').onclick = () => {
        if (pos >= last) {
          pos = 0;
        }
        go(last, 0.8);
      };
      renders.push(render);
      render();
    }

    panel('w5a', 4, (p) => p / 4, null, (i) => 'whole.' + i);

    const core = (p) => (p <= 1 ? -2.5 + 2.5 * p : p <= N ? p - 1 : N - 1 + 2.5 * (p - N));
    panel('w5b', N + 1, (p, r, c) => smooth(0.5 - (c - core(p)) / (2 * (1.5 + 0.5 * (r - 1)))), core, (i) => (
      i === 0 ? 'whole.0' : i === 1 ? 'stepIn' : i <= N ? 'stepMove' : 'stepOut'
    ));
  }

  function source() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const g = NARROW
      ? { w: 360, h: 170, a: 20, cols: 18, rows: 8, r: 9.2, left: 10, bottom: 154, bulk: true }
      : { w: 760, h: 260, a: 26, cols: 29, rows: 10, r: 12, left: 13, bottom: 240, bulk: true };
    const PLANE = g.rows / 2 - 1;
    const MARK = Math.floor(g.cols / 2);
    const STEPS = [
      { view: 'block' },
      { view: 'rows', gap: null },
      { view: 'loop' },
      { view: 'rows', gap: 1.3 },
      { view: 'rows', gap: NARROW ? 5.5 : 9 }
    ];
    const ctx = setupCanvas(el('p-canvas'), g.w, g.h);
    const rh = g.a * 0.866;
    const cx = g.left + MARK * g.a;
    const cy = g.bottom - (PLANE + 0.5) * rh;
    let step = 0;
    let gap = null;
    let from = 0;
    let started = 0;
    let running = false;
    let text = '';

    function arrow(x1, y1, x2, y2, width) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = width * 3.2;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.moveTo(x2 - head * Math.cos(angle - 0.5), y2 - head * Math.sin(angle - 0.5));
      ctx.lineTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle + 0.5), y2 - head * Math.sin(angle + 0.5));
      ctx.stroke();
    }

    function block() {
      const s = NARROW ? 42 : 84;
      const d = NARROW ? 5 : 8;
      const mx = g.w / 2;
      const my = g.h / 2 + 6;
      ctx.clearRect(0, 0, g.w, g.h);
      ctx.fillStyle = mix(P.atom, P.atom, 0);
      [[-1, 1, [[-s, -s], [s, -s], [-s, s]]], [1, -1, [[s, -s], [s, s], [-s, s]]]].forEach(([dx, dy, shape]) => {
        ctx.beginPath();
        shape.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](mx + x + dx * d, my + y + dy * d));
        ctx.closePath();
        ctx.fill();
      });
      ctx.strokeStyle = text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(mx + s + d, my - s - d);
      ctx.lineTo(mx - s - d, my + s + d);
      ctx.stroke();
      ctx.setLineDash([]);
      arrow(mx, my - s - d - 28, mx, my - s - d - 6, 4);
      arrow(mx, my + s + d + 28, mx, my + s + d + 6, 4);
      ctx.strokeStyle = P.move;
      arrow(mx - s * 0.1, my - s * 0.55, mx - s * 0.55, my - s * 0.1, 3);
      arrow(mx + s * 0.1, my + s * 0.55, mx + s * 0.55, my + s * 0.1, 3);
    }

    function loop() {
      const w = NARROW ? 300 : 440;
      const h = NARROW ? 130 : 200;
      const r = h * 0.3;
      const mx = g.w / 2;
      const my = g.h / 2;
      ctx.clearRect(0, 0, g.w, g.h);
      ctx.fillStyle = mix(P.atom, P.atom, 0);
      ctx.globalAlpha = 0.55;
      ctx.fillRect(mx - w / 2, my - h / 2, w, h);
      ctx.globalAlpha = 1;
      ctx.fillStyle = mix(P.hot, P.hot, 0);
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, 6.2832);
      ctx.fill();
      ctx.strokeStyle = P.move;
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const angle = i * 0.7854 + 0.3927;
        arrow(mx + Math.cos(angle) * (r + 8), my + Math.sin(angle) * (r + 8), mx + Math.cos(angle) * (r + 24), my + Math.sin(angle) * (r + 24), 2);
      }
      ctx.strokeStyle = text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(mx - w / 2, my);
      ctx.lineTo(mx + w / 2, my);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = P.move;
      [-r, r].forEach((dx) => {
        ctx.beginPath();
        ctx.arc(mx + dx, my, 7, 0, 6.2832);
        ctx.fill();
      });
    }

    function rows() {
      const folds = gap === null ? [] : [
        { x: cx - gap * g.a, p: PLANE, dir: -1, state: 'moving' },
        { x: cx + gap * g.a, p: PLANE, dir: 1, state: 'moving' }
      ];
      const kind = (r, c) => c === (r > PLANE && folds.length ? MARK - 1 : MARK) ? { scale: 1, fill: P.stuck } : null;
      drawLattice(ctx, g, folds, null, { kind });
      ctx.strokeStyle = text;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(g.w, cy);
      ctx.stroke();
      ctx.setLineDash([]);
      if (gap === null) {
        ctx.strokeStyle = P.move;
        arrow(g.w * 0.12, cy - rh * 1.5, g.w * 0.26, cy - rh * 1.5, 3);
        arrow(g.w * 0.88, cy + rh * 1.5, g.w * 0.74, cy + rh * 1.5, 3);
      }
    }

    function render() {
      text = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
      ({ block, loop, rows })[STEPS[step].view]();
    }

    function labels() {
      say(el('p-count'), ['stepCount', { n: step + 1, total: STEPS.length }]);
      say(el('p-caption'), 'source.' + step);
      el('p-back').disabled = step === 0;
      el('p-next').disabled = step === STEPS.length - 1;
    }

    function frame(t) {
      const k = Math.max(0, Math.min(1, (t - started) / 1000));
      gap = from + (STEPS[step].gap - from) * k * k * (3 - 2 * k);
      render();
      if (k < 1 && STEPS[step].gap) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const before = STEPS[step];
      step = Math.max(0, Math.min(STEPS.length - 1, to));
      labels();
      const now = STEPS[step];
      if (now.gap && before.gap && now.gap > before.gap) {
        from = gap;
        started = performance.now();
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
        return;
      }
      gap = now.gap || null;
      render();
    }

    el('p-back').onclick = () => go(step - 1);
    el('p-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function wall() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const g = NARROW
      ? { w: 360, h: 170, a: 20, cols: 18, rows: 8, r: 9.2, left: 10, bottom: 154, bulk: true }
      : { w: 760, h: 260, a: 26, cols: 29, rows: 10, r: 12, left: 13, bottom: 240, bulk: true };
    const PLANE = g.rows / 2 - 1;
    const EDGE = g.w * 0.66;
    const TILT = 0.42;
    const FAR = -(EDGE / g.a) - 3;
    const STEPS = NARROW
      ? [[], [-8], [-1.6], [-1.6, -4.4, -7.4]]
      : [[], [-15], [-1.6], [-1.6, -4.6, -8]];
    const ctx = setupCanvas(el('b-canvas'), g.w, g.h);
    let step = 0;
    let at = [];
    let from = [];
    let started = 0;
    let running = false;

    function render() {
      const folds = at.map((x) => ({ x: EDGE + x * g.a, p: PLANE, dir: 1, state: step >= 2 ? 'stuck' : 'moving' }));
      drawLattice(ctx, g, folds, null, { skip: (x) => x > EDGE - g.r * 0.7 });
      ctx.fillStyle = mix(P.atom, P.atom, 0);
      const rh = g.a * 0.866;
      const cos = Math.cos(TILT);
      const sin = Math.sin(TILT);
      for (let r = -22; r < 22; r++) {
        for (let c = -22; c < 22; c++) {
          const u = c * g.a + (r % 2 ? g.a / 2 : 0);
          const v = r * rh;
          const x = EDGE + g.a * 0.8 + u * cos - v * sin;
          const y = g.h / 2 + u * sin + v * cos;
          if (x > EDGE + g.r * 0.7 && x < g.w + g.r && y > g.bottom - (g.rows - 1) * rh - 2 && y < g.bottom + 2) {
            ctx.beginPath();
            ctx.arc(x, y, g.r, 0, 6.2832);
            ctx.fill();
          }
        }
      }
    }

    function labels() {
      say(el('b-count'), ['stepCount', { n: step + 1, total: STEPS.length }]);
      say(el('b-caption'), 'wall.' + step);
      el('b-back').disabled = step === 0;
      el('b-next').disabled = step === STEPS.length - 1;
    }

    function frame(t) {
      const k = Math.max(0, Math.min(1, (t - started) / 1100));
      const e = k * k * (3 - 2 * k);
      at = STEPS[step].map((to, i) => from[i] + (to - from[i]) * e);
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const forward = to > step;
      step = Math.max(0, Math.min(STEPS.length - 1, to));
      labels();
      if (!forward) {
        at = STEPS[step].slice();
        render();
        return;
      }
      from = STEPS[step].map((_, i) => (i < at.length ? at[i] : FAR - i * 3));
      started = performance.now();
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    el('b-back').onclick = () => go(step - 1);
    el('b-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function notch() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const W = NARROW ? 320 : 440;
    const H = NARROW ? 130 : 150;
    const SIDE = 44;
    const TOP = 26;
    const THICK = H - 2 * TOP;
    const DEEP = THICK * 0.26;
    const LINES = 8;

    function panel(id, cut) {
      const ctx = setupCanvas(el(id), W, H);
      return () => {
        const css = getComputedStyle(document.documentElement);
        const text = css.getPropertyValue('--text').trim();
        const mid = W / 2;
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = mix(P.atom, P.atom, 0);
        ctx.fillRect(SIDE, TOP, W - 2 * SIDE, THICK);
        if (cut) {
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.moveTo(mid - DEEP * 0.4, TOP - 1);
          ctx.lineTo(mid, TOP + DEEP);
          ctx.lineTo(mid + DEEP * 0.4, TOP - 1);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.strokeStyle = text;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < LINES; i++) {
          const depth = (THICK * (i + 0.5)) / LINES;
          const push = cut ? (DEEP + 5 - Math.min(depth, 5)) * Math.exp(-depth / (DEEP * 1.6)) : 0;
          ctx.beginPath();
          for (let x = SIDE; x <= W - SIDE; x += 2) {
            const bump = Math.exp(-(((x - mid) / (DEEP * 0.9)) ** 2));
            ctx[x === SIDE ? 'moveTo' : 'lineTo'](x, TOP + depth + push * bump);
          }
          ctx.stroke();
        }
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        [[SIDE - 8, SIDE - 34], [W - SIDE + 8, W - SIDE + 34]].forEach(([x1, x2]) => {
          const way = x2 > x1 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(x1, H / 2);
          ctx.lineTo(x2, H / 2);
          ctx.moveTo(x2 - way * 9, H / 2 - 7);
          ctx.lineTo(x2, H / 2);
          ctx.lineTo(x2 - way * 9, H / 2 + 7);
          ctx.stroke();
        });
        if (cut) {
          ctx.fillStyle = 'rgb(' + P.danger.join(',') + ')';
          ctx.beginPath();
          ctx.arc(mid, TOP + DEEP + 1, 4, 0, 6.2832);
          ctx.fill();
        }
      };
    }

    [panel('x-smooth', false), panel('x-cut', true)].forEach((render) => {
      renders.push(render);
      render();
    });
  }

  MB.register('ch1', [['w-notch', notch], ['p-canvas', source], ['b-canvas', wall], ['copper-blob', experimentHit], ['w2-canvas', experimentShift], ['w3-canvas', experimentFold], ['w5a-canvas', experimentSteps], ['lens-canvas', lens]]);
})();

;
(function () {
  const { el, renders, P, setupCanvas, mix, jolt, drawLattice, say } = window.MB;
  const MELT = 1085;
  const GLOW = [
    [525, [70, 8, 4]],
    [700, [140, 24, 12]],
    [800, [190, 44, 22]],
    [900, [228, 72, 30]],
    [1000, [248, 112, 44]],
    [1100, [255, 150, 56]],
    [1200, [255, 188, 96]]
  ].map((row, i) => row.concat('glow.' + i));

  function glow(t) {
    if (t < GLOW[0][0]) {
      return null;
    }
    for (let i = GLOW.length - 1; i >= 0; i--) {
      if (t >= GLOW[i][0]) {
        const a = GLOW[i];
        const b = GLOW[Math.min(i + 1, GLOW.length - 1)];
        const k = b === a ? 0 : (t - a[0]) / (b[0] - a[0]);
        return { rgb: a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k)), name: (k > 0.5 ? b : a)[2] };
      }
    }
    return null;
  }

  function atomRgb(t) {
    const g = glow(t);
    if (!g) {
      return P.atom;
    }
    const k = Math.min(1, 0.25 + (t - 525) / 300);
    return P.atom.map((v, i) => Math.round(v + (g.rgb[i] - v) * k));
  }

  function amplitude(t, a) {
    return a * 0.15 * Math.sqrt((t + 273) / (MELT + 273));
  }

  function hash(a, b) {
    const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  function onScreen(node) {
    const r = node.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }

  function experimentVibration() {
    const W = 780;
    const H = 260;
    const a = 30;
    const cols = 24;
    const rows = 8;
    const canvas = el('v-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const slider = el('v-slider');
    const atoms = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        atoms.push({
          x: 36 + c * a + (r % 2 ? a / 2 : 0),
          y: 228 - r * a * 0.866,
          f1: hash(r, c) * 6.28,
          f2: hash(c, r + 7) * 6.28,
          w1: 5 + hash(r + 3, c) * 4,
          w2: 5 + hash(r, c + 5) * 4,
          dx: 0,
          dy: 0
        });
      }
    }
    let last = 0;

    function caption(t) {
      const g = glow(t);
      el('v-temp').textContent = t + ' °C';
      say(el('v-glow'), g ? g.name : 'noGlow');
      if (t >= MELT) {
        return 'heatMelt';
      }
      if (t >= 525) {
        return 'heatGlow';
      }
      if (t >= 200) {
        return 'heatAnneal';
      }
      return 'heatRoom';
    }

    function frame(now) {
      requestAnimationFrame(frame);
      if (!onScreen(canvas)) {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = +slider.value;
      const amp = amplitude(t, a);
      const melted = t >= MELT;
      const sec = now / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = mix(atomRgb(t), P.atom, 0);
      for (const p of atoms) {
        if (melted) {
          p.dx += (Math.random() - 0.5) * 60 * dt;
          p.dy += (Math.random() - 0.5) * 60 * dt;
          p.dx = Math.max(-p.x + 12, Math.min(W - p.x - 12, p.dx));
          p.dy = Math.max(-p.y + 12, Math.min(H - p.y - 12, p.dy));
        } else {
          p.dx *= 0.9;
          p.dy *= 0.9;
        }
        ctx.beginPath();
        ctx.arc(p.x + p.dx + amp * Math.sin(sec * p.w1 + p.f1), p.y + p.dy + amp * Math.sin(sec * p.w2 + p.f2), 11, 0, 6.2832);
        ctx.fill();
      }
    }

    slider.oninput = () => {
      say(el('v-caption'), caption(+slider.value));
    };
    slider.oninput();
    requestAnimationFrame(frame);
  }

  function lens() {
    const g = { w: 920, h: 400, a: 20, cols: 46, rows: 22, r: 8.2, left: 0, bottom: 388, bulk: true };
    const rh = g.a * 0.866;
    const canvas = el('a-canvas');
    const ctx = setupCanvas(canvas, g.w, g.h);
    const slider = el('a-slider');
    const SMAX = 24;
    const ANGLES = [12, -18, 25];
    const SHADES = [[255, 255, 255], [0, 0, 0], [120, 60, 20]];
    let ds = [];
    let grains = [];
    let running = false;
    let done = false;
    let recovery = 0;
    let incubation = 0;
    let annihilated = 0;
    let pair = null;
    let recoveryOver = false;
    let start = 0;
    let last = 0;

    function seed() {
      ds = [];
      let guard = 0;
      while (ds.length < 20 && guard < 2000) {
        guard++;
        const d = {
          p: 3 + Math.floor(Math.random() * (g.rows - 7)),
          x: g.w * (0.2 + 0.6 * Math.random()),
          dir: Math.random() < 0.5 ? 1 : -1,
          state: 'stuck'
        };
        if (!ds.some((e) => e.p === d.p && Math.abs(e.x - d.x) < 4 * g.a)) {
          ds.push(d);
        }
      }
      grains = [];
      running = false;
      done = false;
      recovery = 0;
      incubation = 0;
      annihilated = 0;
      pair = null;
      recoveryOver = false;
      start = ds.length;
    }

    function yOf(d) {
      return g.bottom - (d.p + 0.5) * rh;
    }

    function owner(x, y) {
      let best = -1;
      let depth = 0;
      for (let i = 0; i < grains.length; i++) {
        const v = grains[i].r - Math.hypot(x - grains[i].x, y - grains[i].y);
        if (v > depth) {
          depth = v;
          best = i;
        }
      }
      return best;
    }

    function covered() {
      for (let x = 0; x <= g.w; x += 46) {
        for (let y = 0; y <= g.h; y += 40) {
          if (owner(x, y) < 0) {
            return false;
          }
        }
      }
      return true;
    }

    function stage(t) {
      if (done) {
        return 'annealDone';
      }
      if (!running) {
        return grains.length || annihilated ? 'annealOut' : 'annealStart';
      }
      if (t < 250 && grains.length) {
        return 'annealStalled';
      }
      if (t < 150) {
        return 'annealCold';
      }
      if (t < 250) {
        return recoveryOver ? 'recoveryOver' : 'recovery';
      }
      return 'recryst';
    }

    function meters() {
      const t = +slider.value;
      const k = Math.sqrt(Math.min(1, ds.length / SMAX));
      el('a-temp').textContent = t + ' °C';
      el('a-hard').textContent = '×' + (1 + k).toFixed(1);
      el('a-hard-bar').style.width = (10 + 90 * k) + '%';
      say(el('a-left'), ['leftOf', { n: ds.length, total: start }]);
      el('a-grains').textContent = grains.length;
      say(el('a-caption'), stage(t));
      say(el('a-fire'), running ? 'fireOut' : 'fireIn');
      el('a-fire').disabled = done;
    }

    function render(now) {
      const t = running ? +slider.value : 20;
      const amp = amplitude(t, g.a) * 0.4;
      const sec = (now || 0) / 1000;
      const jig = (r, c) => [
        amp * Math.sin(sec * (6 + 3 * hash(r, c)) + hash(c, r) * 6.28),
        amp * Math.sin(sec * (6 + 3 * hash(c + 9, r)) + hash(r + 4, c) * 6.28)
      ];
      const base = atomRgb(t);
      drawLattice(ctx, g, ds, null, { skip: (x, y) => owner(x, y) >= 0, jig: jig, base: base });
      grains.forEach((gr, i) => {
        ctx.fillStyle = mix(base, SHADES[i], 0.14);
        const n = Math.ceil(gr.r / rh) + 1;
        const cos = Math.cos(gr.ang);
        const sin = Math.sin(gr.ang);
        for (let row = -n; row <= n; row++) {
          for (let col = -n; col <= n; col++) {
            const lx = (col + (row & 1 ? 0.5 : 0)) * g.a;
            const ly = row * rh;
            const x = gr.x + lx * cos - ly * sin;
            const y = gr.y + lx * sin + ly * cos;
            if (x < -g.r || x > g.w + g.r || y < -g.r || y > g.h + g.r) {
              continue;
            }
            if (Math.hypot(lx, ly) > gr.r || owner(x, y) !== i) {
              continue;
            }
            const j = jig(row + 31 * i, col);
            ctx.beginPath();
            ctx.arc(x + j[0], y + j[1], g.r, 0, 6.2832);
            ctx.fill();
          }
        }
      });
    }

    function closestPair() {
      let best = null;
      let dist = 4 * g.a;
      for (let i = 0; i < ds.length; i++) {
        for (let k = i + 1; k < ds.length; k++) {
          if (ds[i].dir === ds[k].dir) {
            continue;
          }
          const v = Math.hypot(ds[i].x - ds[k].x, yOf(ds[i]) - yOf(ds[k]));
          if (v < dist) {
            dist = v;
            best = [ds[i], ds[k]];
          }
        }
      }
      return best;
    }

    function advance(dt) {
      const t = +slider.value;
      if (t < 150 || done) {
        return;
      }
      const speed = Math.min(10, Math.exp((t - 300) / 180));
      const slow = Math.max(0.6, speed);
      if (pair && !(ds.includes(pair[0]) && ds.includes(pair[1]))) {
        pair.forEach((d) => {
          d.state = 'stuck';
        });
        pair = null;
      }
      if (pair) {
        const dir = Math.sign(pair[1].x - pair[0].x) || 1;
        pair[0].x += dir * 40 * slow * dt;
        pair[1].x -= dir * 40 * slow * dt;
        if ((pair[1].x - pair[0].x) * dir <= g.a) {
          ds = ds.filter((d) => d !== pair[0] && d !== pair[1]);
          annihilated += 2;
          pair = null;
        }
      } else if (annihilated >= 4) {
        recoveryOver = true;
      } else if (!recoveryOver) {
        recovery += dt * slow;
        if (recovery > 1.5) {
          recovery = 0;
          pair = closestPair();
          if (pair) {
            pair.forEach((d) => {
              d.state = 'move';
            });
          } else {
            recoveryOver = true;
          }
        }
      }
      if (t < 250) {
        return;
      }
      incubation += dt * speed;
      const free = ds.filter((d) => owner(d.x, yOf(d)) < 0);
      if (grains.length < ANGLES.length && free.length && incubation > 1 + grains.length * 2.5) {
        const crowd = (c) => ds.filter((e) => Math.hypot(e.x - c.x, yOf(e) - yOf(c)) < 4 * g.a).length;
        const d = free.reduce((best, c) => (crowd(c) > crowd(best) ? c : best));
        grains.push({ x: d.x, y: yOf(d), r: 3, ang: ANGLES[grains.length] * Math.PI / 180 });
      }
      for (const gr of grains) {
        gr.r += 7 * speed * dt;
      }
      ds = ds.filter((d) => owner(d.x, yOf(d)) < 0);
      if (grains.length && covered()) {
        done = true;
        running = false;
      }
    }

    function frame(now) {
      if (!running) {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (onScreen(canvas)) {
        advance(dt);
        render(now);
        meters();
      }
      if (running) {
        requestAnimationFrame(frame);
      } else {
        render(0);
        meters();
      }
    }

    el('a-fire').onclick = () => {
      running = !running;
      jolt(el('w-anneal'));
      meters();
      if (running) {
        last = performance.now();
        requestAnimationFrame(frame);
      } else {
        render(0);
      }
    };
    el('a-reset').onclick = () => {
      seed();
      render(0);
      meters();
    };
    slider.oninput = meters;
    renders.push(() => render(0));
    seed();
    render(0);
    meters();
  }

  function cycleGame() {
    const LIMIT = 5;
    const GOAL = 5;
    let thick = 20;
    let hard = 0;
    let blows = 0;
    let anneals = 0;
    let broken = false;

    function render(text) {
      const w = 60 * 20 / thick;
      const h = thick * 2.4;
      const bar = el('c-bar');
      bar.setAttribute('x', 160 - w / 2);
      bar.setAttribute('width', w);
      bar.setAttribute('y', 96 - h);
      bar.setAttribute('height', h);
      bar.setAttribute('rx', Math.min(8, h / 2.5));
      el('c-cracks').setAttribute('visibility', broken ? 'visible' : 'hidden');
      el('c-crack-l').setAttribute('d', 'M' + (160 - w / 2 - 1) + ' ' + (96 - h / 2) + ' l10 -2 l7 3 l9 -2');
      el('c-crack-r').setAttribute('d', 'M' + (160 + w / 2 + 1) + ' ' + (96 - h / 2) + ' l-9 2 l-8 -3 l-8 2');
      say(el('c-thick'), ['thickness', { n: thick.toFixed(1) }]);
      el('c-reserve').textContent = Math.round(100 * (1 - hard / LIMIT)) + '%';
      el('c-reserve-bar').style.width = 100 * (1 - hard / LIMIT) + '%';
      say(el('c-count'), ['cycleCount', { blows, anneals }]);
      el('c-hit').disabled = broken || thick <= GOAL;
      el('c-anneal').disabled = broken || thick <= GOAL;
      say(el('c-caption'), text);
    }

    el('c-hit').onclick = () => {
      jolt(el('w-cycle'));
      if (hard >= LIMIT) {
        broken = true;
        render('cycleBroken');
        return;
      }
      blows++;
      hard++;
      thick *= 0.88;
      if (thick <= GOAL) {
        render(['cycleDone', { blows, anneals }]);
        return;
      }
      render(hard >= LIMIT ? 'cycleLimit' : 'cycleHit');
    };
    el('c-anneal').onclick = () => {
      if (hard === 0) {
        render('cycleWasted');
        return;
      }
      hard = 0;
      anneals++;
      render('cycleAnneal');
    };
    el('c-reset').onclick = () => {
      thick = 20;
      hard = 0;
      blows = 0;
      anneals = 0;
      broken = false;
      render('cycleStart');
    };
    el('c-reset').onclick();
  }

  function oxide() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const W = NARROW ? 360 : 760;
    const H = NARROW ? 200 : 240;
    const R = NARROW ? 10 : 13;
    const O = R * 0.62;
    const A = R * 2.1;
    const TAU = 6.2832;
    const ROW = A * 0.866;
    const BASE = H - R - 4;
    const PAIRS = NARROW ? [[0.5, 0.28], [0.16, 0.2], [0.84, 0.36]] : [[0.5, 0.28], [0.14, 0.2], [0.3, 0.42], [0.72, 0.36], [0.9, 0.16]];
    const MID = Math.round(W / 2 / A);
    const ctx = setupCanvas(el('o-canvas'), W, H);
    const K = {};
    let step = 0;
    let k = 0;
    let started = 0;
    let running = false;

    function ball(x, y, r, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }

    function metal(rows, top) {
      for (let r = 0; r < rows; r++) {
        for (let c = -1; c * A < W + A; c++) {
          ball(c * A + (r % 2 ? A / 2 : 0), top + r * ROW, R, K.atom);
        }
      }
    }

    function pair(x, y, gap) {
      ball(x - gap, y, O, K.oxygen);
      ball(x + gap, y, O, K.oxygen);
    }

    function meeting() {
      const top = BASE - ROW;
      metal(2, top);
      PAIRS.slice(1).forEach(([x, y]) => pair(x * W, y * H, O * 0.85));
      const land = top - R - O * 0.55;
      const fall = step === 0 ? 0 : step === 1 ? k : 1;
      const open = step === 2 ? k : 0;
      const x = MID * A + A / 2;
      const y = PAIRS[0][1] * H + (land - O * 1.6 - PAIRS[0][1] * H) * fall + O * 1.6 * open;
      pair(x, y, O * 0.85 + (A / 2 - O * 0.85) * open);
      if (step > 0) {
        ctx.strokeStyle = K.text;
        ctx.lineWidth = 2;
        [-1, 1].forEach((side) => {
          const cx = x + side * A / 2;
          ctx.beginPath();
          if (step === 2 && k === 1) {
            ctx.ellipse(cx, top - O * 0.6, R + 4, R + O + 5, 0, 0, TAU);
          } else {
            ctx.arc(cx, top, R + 3, 0, TAU);
          }
          ctx.stroke();
        });
      }
    }

    function layers() {
      const rows = [[1, K.oxide], [2, K.cuprite]];
      let y = R + 6;
      rows.forEach(([copper, tint]) => {
        ctx.fillStyle = tint;
        ctx.globalAlpha = 0.45;
        ctx.fillRect(0, y - R - 3, W, 2 * ROW + 4);
        ctx.globalAlpha = 1;
        for (let r = 0; r < 2; r++) {
          let x = -A + (r ? A * 0.7 : 0);
          for (let i = 0; x < W + A; i++) {
            const oxygen = i % (copper + 1) === copper;
            ball(x, y + r * ROW, oxygen ? O : R, oxygen ? K.oxygen : K.atom);
            x += oxygen ? R + O : (i + 1) % (copper + 1) === copper ? R + O : A;
          }
        }
        y += 2 * ROW + 6;
      });
      metal(Math.max(2, Math.floor((H - y) / ROW) + 1), y + 2);
    }

    function render() {
      const css = getComputedStyle(document.documentElement);
      ['oxygen', 'oxide', 'cuprite', 'text'].forEach((name) => {
        K[name] = css.getPropertyValue('--' + name).trim();
      });
      K.atom = 'rgb(' + P.atom.join(',') + ')';
      ctx.clearRect(0, 0, W, H);
      if (step === 3) {
        layers();
      } else {
        meeting();
      }
    }

    function labels() {
      say(el('o-count'), ['stepCount', { n: step + 1, total: 4 }]);
      say(el('o-caption'), 'oxide.' + step);
      el('o-back').disabled = step === 0;
      el('o-next').disabled = step === 3;
    }

    function frame(t) {
      const p = Math.max(0, Math.min(1, (t - started) / 900));
      k = p * p * (3 - 2 * p);
      render();
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const forward = to > step;
      step = Math.max(0, Math.min(3, to));
      labels();
      k = forward && (step === 1 || step === 2) ? 0 : 1;
      if (k === 0) {
        started = performance.now();
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
      }
      render();
    }

    el('o-back').onclick = () => go(step - 1);
    el('o-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function cancel() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const g = NARROW
      ? { w: 360, h: 170, a: 20, cols: 18, rows: 8, r: 9.2, left: 10, bottom: 154, bulk: true }
      : { w: 760, h: 260, a: 26, cols: 29, rows: 10, r: 12, left: 13, bottom: 240, bulk: true };
    const PLANE = g.rows / 2 - 1;
    const GAPS = [NARROW ? 5 : 8, 1.3, 0];
    const ctx = setupCanvas(el('r-canvas'), g.w, g.h);
    const cx = g.left + Math.floor(g.cols / 2) * g.a;
    let step = 0;
    let gap = GAPS[0];
    let from = gap;
    let started = 0;
    let running = false;

    function render() {
      drawLattice(ctx, g, gap < 0.05 ? [] : [
        { x: cx - gap * g.a, p: PLANE, dir: -1, state: 'moving' },
        { x: cx + gap * g.a, p: PLANE, dir: 1, state: 'moving' }
      ], null, {});
    }

    function labels() {
      say(el('r-count'), ['stepCount', { n: step + 1, total: GAPS.length }]);
      say(el('r-caption'), 'cancel.' + step);
      el('r-back').disabled = step === 0;
      el('r-next').disabled = step === GAPS.length - 1;
    }

    function frame(t) {
      const k = Math.max(0, Math.min(1, (t - started) / 1100));
      gap = from + (GAPS[step] - from) * k * k * (3 - 2 * k);
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const forward = to > step;
      step = Math.max(0, Math.min(GAPS.length - 1, to));
      labels();
      if (!forward) {
        gap = GAPS[step];
        render();
        return;
      }
      from = gap;
      started = performance.now();
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    el('r-back').onclick = () => go(step - 1);
    el('r-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function grow() {
    const NARROW = window.matchMedia('(max-width: 700px)').matches;
    const W = NARROW ? 360 : 760;
    const H = NARROW ? 180 : 220;
    const CELL = 4;
    const COUNTS = [60, 22, 7, 60];
    const ctx = setupCanvas(el('n-canvas'), W, H);
    const seeds = (set) => Array.from({ length: 60 }, (_, i) => ({
      x: hash(i + set * 100, 1) * W,
      y: hash(i + set * 100, 2) * H,
      tone: 0.08 + 0.42 * hash(i + set * 100, 3)
    }));
    const SETS = [seeds(0), seeds(1)];
    let step = 0;
    let k = 1;
    let started = 0;
    let running = false;

    function render() {
      const set = SETS[step === 3 ? 1 : 0];
      const before = step === 0 || step === 3 ? 60 : COUNTS[step - 1];
      const keep = COUNTS[step];
      const cols = Math.ceil(W / CELL);
      const rows = Math.ceil(H / CELL);
      const owner = new Int16Array(cols * rows);
      const fade = (1 - k) * (1 - k);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c + 0.5) * CELL;
          const y = (r + 0.5) * CELL;
          let best = 0;
          let low = Infinity;
          for (let i = 0; i < before; i++) {
            const dx = x - set[i].x;
            const dy = y - set[i].y;
            const d = dx * dx + dy * dy + (i >= keep ? (k >= 1 ? Infinity : (W * W * k) / Math.max(fade, 0.001) / 40) : 0);
            if (d < low) {
              low = d;
              best = i;
            }
          }
          owner[r * cols + c] = best;
        }
      }
      const line = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const o = owner[r * cols + c];
          const edge = (c + 1 < cols && owner[r * cols + c + 1] !== o) || (r + 1 < rows && owner[(r + 1) * cols + c] !== o);
          ctx.fillStyle = edge ? line : mix(P.atom, P.bond, set[o].tone);
          ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
        }
      }
    }

    function labels() {
      say(el('n-count'), ['stepCount', { n: step + 1, total: COUNTS.length }]);
      say(el('n-caption'), 'grow.' + step);
      el('n-back').disabled = step === 0;
      el('n-next').disabled = step === COUNTS.length - 1;
    }

    function frame(t) {
      k = Math.max(0, Math.min(1, (t - started) / 1400));
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const forward = to > step;
      step = Math.max(0, Math.min(COUNTS.length - 1, to));
      labels();
      if (forward && (step === 1 || step === 2)) {
        k = 0;
        started = performance.now();
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
        return;
      }
      k = 1;
      render();
    }

    el('n-back').onclick = () => go(step - 1);
    el('n-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  MB.register('ch2', [['n-canvas', grow], ['o-canvas', oxide], ['r-canvas', cancel], ['v-canvas', experimentVibration], ['a-canvas', lens], ['c-bar', cycleGame]]);
})();

;
(function () {
  const { el, renders, P, setupCanvas, mix, jolt, say, tr } = window.MB;
  const MELT = 1085;
  const TAU = 6.2832;
  const GLOW = [
    [525, [70, 8, 4]],
    [700, [140, 24, 12]],
    [800, [190, 44, 22]],
    [900, [228, 72, 30]],
    [1000, [248, 112, 44]],
    [1100, [255, 150, 56]],
    [1200, [255, 188, 96]]
  ];
  const K = {};
  const NARROW = window.matchMedia('(max-width: 700px)').matches;

  function readColours() {
    const css = getComputedStyle(document.documentElement);
    ['oxygen', 'carbon', 'hydrogen', 'ore', 'oxide', 'clay', 'wood', 'liquid', 'air', 'well', 'on-accent', 'text', 'line', 'sans'].forEach((name) => {
      K[name] = css.getPropertyValue('--' + name).trim();
    });
  }

  function rgbOf(hex) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }

  function glow(t) {
    if (t < GLOW[0][0]) {
      return null;
    }
    for (let i = GLOW.length - 1; i >= 0; i--) {
      if (t >= GLOW[i][0]) {
        const a = GLOW[i];
        const b = GLOW[Math.min(i + 1, GLOW.length - 1)];
        const k = b === a ? 0 : (t - a[0]) / (b[0] - a[0]);
        return a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k));
      }
    }
    return null;
  }

  function hotRgb(base, t) {
    const g = glow(t);
    if (!g) {
      return base;
    }
    const k = Math.min(1, 0.25 + (t - 525) / 300);
    return base.map((v, i) => Math.round(v + (g[i] - v) * k));
  }

  function css(rgb) {
    return 'rgb(' + rgb.join(',') + ')';
  }

  function hash(a, b) {
    const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  function onScreen(node) {
    const r = node.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }

  function clamp(v) {
    return Math.max(0, Math.min(1, v));
  }

  function part(t, a, b) {
    const k = clamp((t - a) / (b - a));
    return k * k * (3 - 2 * k);
  }

  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  function choice(id, onChange) {
    const box = el(id);
    const buttons = Array.from(box.querySelectorAll('button'));
    const pick = (b) => {
      buttons.forEach((x) => x.classList.toggle('on', x === b));
      box.dataset.value = b.dataset.value;
    };
    buttons.forEach((b) => {
      b.onclick = () => {
        pick(b);
        onChange();
      };
    });
    pick(buttons.find((b) => b.classList.contains('on')) || buttons[0]);
    return () => box.dataset.value;
  }

  function fire() {
    const W = 920;
    const H = 360;
    const TEMP = {
      wood: { open: [600, 680, 760], pit: [660, 760, 880] },
      charcoal: { open: [750, 860, 980], pit: [820, 1000, 1250] }
    };
    const MARKS = [525, 600, 1085, 1200];
    const canvas = el('f-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const cx = 340;
    const ground = 286;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 600;
    let last = 0;
    let time = 0;
    const fuel = choice('f-fuel', change);
    const walls = choice('f-walls', change);
    const air = choice('f-air', change);

    function target() {
      return TEMP[fuel()][walls()][+air()];
    }

    function scaleY(t) {
      return 326 - (t / 1400) * 296;
    }

    function pipe(x0, y0, x1, y1) {
      ctx.strokeStyle = K.wood;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.strokeStyle = K.clay;
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(lerp(x0, x1, 0.86), lerp(y0, y1, 0.86));
      ctx.lineTo(x1, y1);
      ctx.stroke();
      const ux = (x1 - x0) / Math.hypot(x1 - x0, y1 - y0);
      const uy = (y1 - y0) / Math.hypot(x1 - x0, y1 - y0);
      ctx.strokeStyle = K.carbon;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      [0.25, 0.5, 0.72].forEach((k) => {
        const nx = lerp(x0, x1, k);
        const ny = lerp(y0, y1, k);
        ctx.beginPath();
        ctx.moveTo(nx - uy * 4, ny + ux * 4);
        ctx.lineTo(nx + uy * 4, ny - ux * 4);
        ctx.stroke();
      });
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = P.muted;
      ctx.beginPath();
      ctx.ellipse(x0 - ux * 30, y0 - uy * 30 + 34, 30, 20, 0, Math.PI, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x0 - ux * 17, y0 - uy * 17, 17, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = K.air;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      const drift = (time * 60) % 16;
      ctx.setLineDash([6, 10]);
      ctx.lineDashOffset = -drift;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x1 + ux * 8 - uy * i * 5, y1 + uy * 8 + ux * i * 5);
        ctx.quadraticCurveTo(x1 + ux * 30 - uy * i * 9, y1 + uy * 30 + ux * i * 9 + 4, x1 + ux * 52 - uy * i * 16, y1 + uy * 52 + ux * i * 16);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    }

    function log(x, y, len, r, ang) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = K.wood;
      ctx.beginPath();
      ctx.roundRect(-len / 2, -r, len, r * 2, r * 0.45);
      ctx.fill();
      ctx.strokeStyle = K.carbon;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.55;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(-len / 2 + 8, i * r * 0.45);
        ctx.bezierCurveTo(-len / 6, i * r * 0.45 + 3, len / 6, i * r * 0.45 - 3, len / 2 - r, i * r * 0.45);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = mix(rgbOf(K.wood), rgbOf(K.clay), 0.7);
      ctx.beginPath();
      ctx.ellipse(len / 2 - r * 0.2, 0, r * 0.5, r * 0.94, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = K.wood;
      ctx.lineWidth = 1.2;
      [0.62, 0.3].forEach((k) => {
        ctx.beginPath();
        ctx.ellipse(len / 2 - r * 0.2, 0, r * 0.5 * k, r * 0.94 * k, 0, 0, TAU);
        ctx.stroke();
      });
      ctx.restore();
    }

    function tongue(x, y, w, h, sway, fill, alpha) {
      ctx.fillStyle = fill;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y);
      ctx.bezierCurveTo(x - w / 2, y - h * 0.45, x - w * 0.18 + sway, y - h * 0.62, x + sway, y - h);
      ctx.bezierCurveTo(x + w * 0.12 + sway * 0.5, y - h * 0.55, x + w / 2, y - h * 0.4, x + w / 2, y);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    function flames(y, list, g, lift) {
      const outer = mix(GLOW[3][1], g, 0.25);
      const core = css(GLOW[6][1]);
      const mid = css(GLOW[5][1]);
      list.forEach((f, i) => {
        const beat = 0.86 + 0.14 * Math.sin(time * 7 + i * 1.9);
        const sway = 7 * Math.sin(time * 3.1 + i * 1.3);
        const h = (f[2] + lift) * beat;
        tongue(f[0], y, f[1], h, sway, outer, 0.85);
        tongue(f[0], y, f[1] * 0.62, h * 0.68, sway * 0.7, mid, 0.9);
        tongue(f[0], y, f[1] * 0.3, h * 0.38, sway * 0.4, core, 0.95);
      });
    }

    function lumpShape(x, y, r, i) {
      ctx.beginPath();
      for (let v = 0; v < 7; v++) {
        const a = (v / 7) * TAU + hash(i, 20) * 2;
        const d = r * (0.72 + 0.4 * hash(i * 7 + v, 21));
        const px = x + Math.cos(a) * d * 1.15;
        const py = y + Math.sin(a) * d * 0.85;
        if (v === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
    }

    function soil(pit, base) {
      ctx.fillStyle = mix(rgbOf(K.clay), rgbOf(K.wood), 0.45);
      ctx.globalAlpha = 0.5;
      ctx.fillRect(0, ground, 700, H - ground);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = K.wood;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, ground);
      ctx.lineTo(700, ground);
      ctx.stroke();
      ctx.fillStyle = K.clay;
      for (let i = 0; i < 16; i++) {
        const x = 20 + hash(i, 51) * 660;
        if (Math.abs(x - cx) < 190) {
          continue;
        }
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(x, ground + 12 + hash(i, 52) * 46, 5 + 6 * hash(i, 53), 3 + 3 * hash(i, 54), 0, 0, TAU);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (pit) {
        ctx.fillStyle = K.well;
        ctx.beginPath();
        ctx.moveTo(cx - 150, ground - 40);
        ctx.lineTo(cx - 118, base + 14);
        ctx.lineTo(cx + 118, base + 14);
        ctx.lineTo(cx + 150, ground - 40);
        ctx.closePath();
        ctx.fill();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        [[K.wood, 24], [K.clay, 20]].forEach((pass) => {
          ctx.strokeStyle = pass[0];
          ctx.lineWidth = pass[1];
          ctx.beginPath();
          ctx.moveTo(cx - 158, ground - 44);
          ctx.lineTo(cx - 124, base + 18);
          ctx.lineTo(cx + 124, base + 18);
          ctx.lineTo(cx + 158, ground - 44);
          ctx.stroke();
        });
        ctx.strokeStyle = K.wood;
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.6;
        for (let i = 0; i < 9; i++) {
          const k = hash(i, 61);
          const side = i % 2 ? 1 : -1;
          const x = cx + side * lerp(156, 126, k);
          const y = lerp(ground - 38, base + 8, k);
          ctx.beginPath();
          ctx.moveTo(x - 5, y - 4);
          ctx.lineTo(x + 4, y + 5);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    function render() {
      const pit = walls() === 'pit';
      const wood = fuel() === 'wood';
      const pipes = +air();
      const g = glow(cur);
      const base = pit ? ground + 26 : ground;
      ctx.clearRect(0, 0, W, H);
      soil(pit, base);
      if (g) {
        const k = clamp((cur - 500) / 700);
        const halo = ctx.createRadialGradient(cx, base - 40, 10, cx, base - 40, 120 + 90 * k);
        halo.addColorStop(0, 'rgba(' + g.join(',') + ',' + (0.35 + 0.45 * k) + ')');
        halo.addColorStop(1, 'rgba(' + g.join(',') + ',0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, 700, H);
      }
      const lift = (cur - 600) * 0.2;
      const melted = cur >= MELT;
      const py = base - (wood ? 52 : 66);
      if (wood) {
        log(cx - 62, base - 12, 150, 13, 0.05);
        log(cx + 58, base - 12, 150, 13, -0.06);
        if (g) {
          flames(base - 22, [[cx - 72, 44, 96], [cx - 8, 54, 128], [cx + 60, 46, 104]], g, lift);
        }
        log(cx - 6, base - 34, 172, 12, -0.14);
        log(cx + 8, base - 40, 168, 12, 0.2);
      } else {
        const cold = rgbOf(K.carbon);
        const lump = hotRgb(cold, cur);
        if (g && pipes) {
          flames(base - 44, [[cx - 54, 26, 30], [cx + 6, 30, 40], [cx + 62, 24, 28]], g, lift * 0.3);
        }
        for (let i = 0; i < 34; i++) {
          const row = i < 13 ? 0 : i < 24 ? 1 : i < 31 ? 2 : 3;
          const inRow = i - [0, 13, 24, 31][row];
          const count = [13, 11, 7, 3][row];
          const x = cx + (inRow - (count - 1) / 2) * 18 + (hash(i, 1) - 0.5) * 6;
          const y = base - 8 - row * 15 + (hash(i, 2) - 0.5) * 4;
          const edge = Math.abs(inRow - (count - 1) / 2) / count;
          const pulse = pipes ? 0.06 * Math.sin(time * 5 + i) : 0;
          ctx.fillStyle = css(lump.map((v, j) => Math.round(lerp(v, cold[j], clamp(edge * 1.1 + (pipes ? 0 : 0.25) + pulse)))));
          lumpShape(x, y, 10 + 3 * hash(i, 4), i);
          ctx.fill();
          ctx.strokeStyle = K.well;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
      if (melted) {
        ctx.fillStyle = K.liquid;
        ctx.beginPath();
        ctx.ellipse(cx, py + 6, 32, 10, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = css(GLOW[6][1]);
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.ellipse(cx - 8, py + 3, 12, 3, 0, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = css(hotRgb(P.atom, cur));
        ctx.beginPath();
        ctx.moveTo(cx - 24, py + 4);
        ctx.bezierCurveTo(cx - 28, py - 8, cx - 12, py - 14, cx - 2, py - 10);
        ctx.bezierCurveTo(cx + 6, py - 16, cx + 26, py - 10, cx + 24, py + 2);
        ctx.bezierCurveTo(cx + 22, py + 12, cx - 18, py + 12, cx - 24, py + 4);
        ctx.fill();
        ctx.strokeStyle = K.text;
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = css(GLOW[6][1]);
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.ellipse(cx - 8, py - 4, 9, 3, -0.3, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (wood && g) {
        flames(base - 30, [[cx - 40, 30, 62], [cx + 34, 32, 70]], g, lift * 0.6);
        ctx.fillStyle = P.muted;
        for (let i = 0; i < 5; i++) {
          const rise = (time * 22 + i * 37) % 110;
          ctx.globalAlpha = 0.22 * (1 - rise / 110);
          ctx.beginPath();
          ctx.arc(cx - 30 + i * 16 + 10 * Math.sin(time + i), base - 170 - rise, 9 + rise * 0.12, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (g && pipes) {
        ctx.fillStyle = css(GLOW[6][1]);
        for (let i = 0; i < 9; i++) {
          const rise = (time * 70 + i * 53) % 150;
          ctx.globalAlpha = 0.9 * (1 - rise / 150);
          ctx.beginPath();
          ctx.arc(cx + (hash(i, 71) - 0.5) * 150 + 8 * Math.sin(time * 2 + i), base - 60 - rise, 1.6, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (pipes >= 1) {
        pipe(70, 150, cx - (pit ? 100 : 80), base - 30);
      }
      if (pipes >= 2) {
        pipe(610, 150, cx + (pit ? 100 : 80), base - 30);
        pipe(150, 96, cx - 46, base - 58);
        pipe(530, 96, cx + 46, base - 58);
      }
      ctx.fillStyle = K.line;
      ctx.beginPath();
      ctx.roundRect(752, 22, 18, 312, 9);
      ctx.fill();
      ctx.fillStyle = g ? css(g) : css(P.atom);
      ctx.beginPath();
      ctx.roundRect(752, scaleY(cur), 18, 334 - scaleY(cur), 9);
      ctx.fill();
      ctx.font = (NARROW ? 28 : 13) + 'px ' + K.sans;
      ctx.textBaseline = 'middle';
      MARKS.forEach((m) => {
        if (NARROW && (m === 525 || m === 1200)) {
          return;
        }
        const y = scaleY(m);
        ctx.strokeStyle = m === MELT ? css(P.atom) : P.muted;
        ctx.lineWidth = m === MELT ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(744, y);
        ctx.lineTo(784, y);
        ctx.stroke();
        ctx.fillStyle = m === MELT ? K.text : P.muted;
        ctx.fillText(m + ' °C', 792, y);
      });
    }

    function meters() {
      const t = target();
      el('f-temp').textContent = Math.round(cur / 10) * 10 + ' °C';
      let key = 'fireCharcoalOne';
      if (t >= MELT) {
        key = 'fireDone';
      } else if (fuel() === 'wood') {
        key = walls() === 'open' && air() === '0' ? 'fireCamp' : 'fireWood';
      } else if (air() === '0') {
        key = 'fireNoAir';
      } else if (walls() === 'open') {
        key = 'fireOpen';
      }
      say(el('f-caption'), key);
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = target();
      const settled = cur === t;
      requestAnimationFrame(frame);
      if (!onScreen(canvas) || (still && settled)) {
        return;
      }
      cur += (t - cur) * Math.min(1, dt * 3);
      if (Math.abs(t - cur) < 1) {
        cur = t;
      }
      time = still ? 0 : now / 1000;
      render();
      el('f-temp').textContent = Math.round(cur / 10) * 10 + ' °C';
    }

    function change() {
      meters();
    }

    renders.push(render);
    render();
    meters();
    requestAnimationFrame(frame);
  }

  function smelt() {
    const W = NARROW ? 520 : 920;
    const H = 380;
    const R = { Cu: 15, O: 11, C: 12, H: 7 };
    const EQ = [
      'Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub> → 2CuO + CO<sub>2</sub> + H<sub>2</sub>O',
      'C + O<sub>2</sub> → CO<sub>2</sub>',
      'CO<sub>2</sub> + C → 2CO',
      'CuO + CO → Cu + CO<sub>2</sub>',
      'Cu + Cu + Cu + …'
    ];
    const SPOT = [[152, 206], [92, 214], [128, 246], [170, 240], [132, 276]];
    const DUR = [5, 5, 5, 6, 7];
    const canvas = el('s-canvas');
    const ctx = setupCanvas(canvas, W, H);
    let step = 0;
    let t = 0;
    let last = 0;
    let playing = false;

    function ball(kind, x, y) {
      const colour = { Cu: css(P.atom), O: K.oxygen, C: K.carbon, H: K.hydrogen }[kind];
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, y, R[kind], 0, TAU);
      ctx.fill();
      if (kind !== 'H') {
        ctx.fillStyle = K['on-accent'];
        ctx.font = '600 ' + (kind === 'Cu' ? 12 : 11) + 'px ' + K.sans;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(kind, x, y + 0.5);
        ctx.textAlign = 'left';
      }
    }

    function heat(x, y, k) {
      if (k <= 0) {
        return;
      }
      const g = GLOW[6][1];
      const halo = ctx.createRadialGradient(x, y, 4, x, y, 90);
      halo.addColorStop(0, 'rgba(' + g.join(',') + ',' + 0.7 * k + ')');
      halo.addColorStop(1, 'rgba(' + g.join(',') + ',0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x - 90, y - 90, 180, 180);
    }

    function lumpSites(x0, y0, cols, rows) {
      const sites = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols - (r % 2); c++) {
          sites.push([x0 + c * 25 + (r % 2 ? 12.5 : 0), y0 + r * 21.6]);
        }
      }
      return sites;
    }

    function inset() {
      ctx.strokeStyle = K.clay;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(34, 196);
      ctx.quadraticCurveTo(50, 300, 132, 300);
      ctx.quadraticCurveTo(214, 300, 230, 196);
      ctx.stroke();
      for (let i = 0; i < 26; i++) {
        const row = i < 5 ? 0 : i < 12 ? 1 : i < 20 ? 2 : 3;
        const inRow = i - [0, 5, 12, 20][row];
        const count = [5, 7, 8, 6][row];
        const x = 132 + (inRow - (count - 1) / 2) * 19 + (hash(i, 11) - 0.5) * 5;
        const y = 280 - row * 17 + (hash(i, 12) - 0.5) * 4;
        const hotness = clamp(1 - Math.hypot(x - 100, y - 222) / 90);
        ctx.fillStyle = mix(rgbOf(K.carbon), GLOW[5][1], hotness * 0.8);
        ctx.beginPath();
        ctx.ellipse(x, y, 9 + 2 * hash(i, 13), 7 + 2 * hash(i, 14), hash(i, 15) * 3, 0, TAU);
        ctx.fill();
      }
      [[152, 206], [170, 240], [118, 262], [196, 226]].forEach((p, i) => {
        if (i === 1 && step === 4) {
          return;
        }
        ctx.fillStyle = i <= 1 && step >= 1 ? K.oxide : K.ore;
        ctx.beginPath();
        ctx.roundRect(p[0] - 7, p[1] - 5, 14, 10, 3);
        ctx.fill();
      });
      if (step === 4) {
        ctx.fillStyle = t > 0.55 ? K.liquid : css(P.atom);
        ctx.beginPath();
        ctx.arc(132, 280, 6, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = K.wood;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(8, 150);
      ctx.lineTo(78, 208);
      ctx.stroke();
      ctx.strokeStyle = K.air;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(82, 212);
      ctx.lineTo(104, 228);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = P.move;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(SPOT[step][0], SPOT[step][1], 20, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = K.line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(262, 24);
      ctx.lineTo(262, H - 24);
      ctx.stroke();
    }

    function malachite() {
      const shake = (i) => 2.2 * part(t, 0, 0.25) * (1 - part(t, 0.85, 1)) * Math.sin(t * 90 + i * 2.1);
      const leave = part(t, 0.3, 0.8);
      const leave2 = part(t, 0.42, 0.92);
      const turn = part(t, 0.4, 0.95);
      [470, 720].forEach((ux, u) => {
        const uy = 250;
        ctx.fillStyle = mix(rgbOf(K.ore), rgbOf(K.oxide), turn);
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.roundRect(ux - 100, uy - 20, 200, 84, 18);
        ctx.fill();
        ctx.globalAlpha = 1;
        const k = u ? leave2 : leave;
        const gx = ux + (u ? 60 : -40) * k;
        const gy = uy - 44 - 230 * k;
        const wx = ux - 62 + (u ? 40 : -90) * k;
        const wy = uy + 34 - 300 * k;
        ball('O', lerp(ux - 22, gx - 23, part(k, 0, 0.3)) + shake(1), lerp(uy - 62, gy, part(k, 0, 0.3)));
        ball('O', lerp(ux + 22, gx + 23, part(k, 0, 0.3)) + shake(2), lerp(uy - 62, gy, part(k, 0, 0.3)));
        ball('C', gx + shake(3), gy);
        ball('O', lerp(ux, ux - 12, k) + shake(4), lerp(uy - 16, uy + 22, k));
        ball('Cu', ux - 36 + shake(5), uy + 22);
        ball('Cu', ux + 36 + shake(6), uy + 22);
        ball('O', lerp(ux + 62, ux + 60, k) + shake(7), lerp(uy + 34, uy + 22, k));
        ball('O', wx + shake(8), wy);
        ball('H', wx - 13, wy - 10);
        ball('H', lerp(ux + 76, wx + 13, part(k, 0, 0.35)), lerp(uy + 24, wy - 10, part(k, 0, 0.35)));
      });
    }

    function burn() {
      const sites = lumpSites(520, 232, 9, 5);
      const taken = [0, 8];
      heat(sites[0][0], sites[0][1] - 10, part(t, 0.38, 0.5) * (1 - part(t, 0.62, 0.9)));
      heat(sites[8][0], sites[8][1] - 10, part(t, 0.58, 0.7) * (1 - part(t, 0.82, 1)));
      sites.forEach((s, i) => {
        if (!taken.includes(i)) {
          ball('C', s[0], s[1]);
        }
      });
      taken.forEach((i, n) => {
        const a = part(t, 0.05 + n * 0.2, 0.4 + n * 0.2);
        const b = part(t, 0.45 + n * 0.2, 0.9 + n * 0.1);
        const sx = sites[i][0];
        const sy = sites[i][1];
        const cxm = lerp(sx, sx + (n ? 60 : -60), b);
        const cym = lerp(sy, 40 - 40, b);
        const ox = lerp(300 + n * 10, sx, a);
        const oy = lerp(90 + n * 70, sy - 46, a);
        const join = part(t, 0.38 + n * 0.2, 0.46 + n * 0.2);
        ball('O', lerp(ox - 11, cxm - 23, join), lerp(oy, cym, join));
        ball('O', lerp(ox + 11, cxm + 23, join), lerp(oy, cym, join));
        ball('C', cxm, cym);
      });
    }

    function monoxide() {
      const sites = lumpSites(520, 232, 9, 5);
      const taken = [2, 6];
      sites.forEach((s, i) => {
        if (!taken.includes(i)) {
          ball('C', s[0], s[1]);
        }
      });
      taken.forEach((i, n) => {
        const a = part(t, 0.04 + n * 0.22, 0.38 + n * 0.22);
        const b = part(t, 0.46 + n * 0.22, 0.95);
        const sx = sites[i][0];
        const sy = sites[i][1];
        const mx = lerp(300, sx, a);
        const my = lerp(300 - n * 180, sy - 48, a);
        const split = part(t, 0.38 + n * 0.22, 0.46 + n * 0.22);
        const c1x = lerp(mx, sx - 150 - n * 20, b);
        const c1y = lerp(my, -30, b);
        const c2x = lerp(sx, sx + 110 + n * 20, b);
        const c2y = lerp(sy, -30, b);
        ball('O', lerp(mx - 23, c1x - 20, split), lerp(my, c1y, split));
        ball('C', c1x, c1y);
        ball('O', lerp(mx + 23, c2x + 20, split), lerp(my, c2y, split));
        ball('C', c2x, c2y);
      });
    }

    function reduce() {
      const cells = [];
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 4; c++) {
          cells.push({ kind: (r + c) % 2 ? 'O' : 'Cu', x: 560 + c * 27, y: 236 + r * 27 });
        }
      }
      const coppers = cells.filter((c) => c.kind === 'Cu');
      const oxygens = cells.filter((c) => c.kind === 'O');
      const home = [[588, 250], [614, 250], [601, 272.5], [627, 272.5]];
      const pull = part(t, 0.8, 1);
      ctx.fillStyle = mix(rgbOf(K.oxide), P.atom, part(t, 0.3, 0.9));
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.roundRect(530, 208, 150, 86, 18);
      ctx.fill();
      ctx.globalAlpha = 1;
      coppers.forEach((c, i) => {
        ball('Cu', lerp(c.x, home[i][0], pull), lerp(c.y, home[i][1], pull));
      });
      oxygens.forEach((o, i) => {
        const wave = i < 2 ? 0 : 0.34;
        const a = part(t, 0.02 + wave, 0.3 + wave);
        const b = part(t, 0.34 + wave, 0.64 + wave);
        const side = o.y < 250 ? -1 : 1;
        const sx = 300 + i * 12;
        const sy = side < 0 ? 60 + i * 30 : 340 - i * 20;
        const cx0 = lerp(sx, o.x, a);
        const cy0 = lerp(sy, o.y + side * 46, a);
        const ex = o.x + (i % 2 ? 120 : -60);
        const ey = side < 0 ? -40 : H + 40;
        const mx = lerp(cx0, ex, b);
        const my = lerp(cy0, ey, b);
        const grab = part(t, 0.3 + wave, 0.36 + wave);
        ball('O', mx - 20 * (1 - grab) - 23 * grab, my);
        ball('C', mx, my);
        ball('O', lerp(o.x, mx + 23, grab), lerp(o.y, my, grab));
      });
    }

    function gather() {
      const sites = [];
      for (let r = -2; r <= 2; r++) {
        const count = 5 - Math.abs(r);
        for (let c = 0; c < count; c++) {
          sites.push([600 + (c - (count - 1) / 2) * 30, 236 + r * 26]);
        }
      }
      const late = [3, 7, 15, 18];
      const melt = part(t, 0.58, 0.82);
      const colour = melt > 0 ? mix(P.atom, rgbOf(K.liquid), melt) : css(P.atom);
      const sec = t * DUR[4];
      heat(600, 236, melt * 0.8);
      sites.forEach((s, i) => {
        const n = late.indexOf(i);
        let x = s[0];
        let y = s[1];
        if (n >= 0) {
          const a = part(t, 0.03 + n * 0.1, 0.25 + n * 0.1);
          x = lerp(300 + n * 10, s[0], a);
          y = lerp(n % 2 ? 330 : 70, s[1], a);
        }
        x = lerp(x, s[0] + (hash(i, 21) - 0.5) * 12 + 3 * Math.sin(sec * 3 + i), melt);
        y = lerp(y, s[1] + (hash(i, 22) - 0.5) * 12 + 3 * Math.sin(sec * 2.6 + i * 2), melt);
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(x, y, R.Cu, 0, TAU);
        ctx.fill();
      });
      if (melt > 0) {
        ctx.globalAlpha = melt;
        ctx.fillStyle = K.text;
        ctx.font = '600 ' + (NARROW ? 22 : 15) + 'px ' + K.sans;
        ctx.fillText('> ' + MELT + ' °C', NARROW ? 700 : 780, 60);
        ctx.globalAlpha = 1;
      }
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (NARROW) {
        ctx.translate(-340, 0);
      } else {
        inset();
        ctx.beginPath();
        ctx.rect(264, 0, W - 264, H);
        ctx.clip();
      }
      ctx.translate(600, 250);
      ctx.scale(NARROW ? 1.1 : 1.25, NARROW ? 1.1 : 1.25);
      ctx.translate(-600, -250);
      [malachite, burn, monoxide, reduce, gather][step]();
      ctx.restore();
    }

    function show() {
      el('s-count').textContent = (step + 1) + ' / ' + EQ.length;
      el('s-eq').innerHTML = EQ[step];
      el('s-back').disabled = step === 0;
      el('s-next').disabled = step === EQ.length - 1;
      say(el('s-caption'), 'smelt.' + step);
    }

    function frame(now) {
      if (!playing) {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (onScreen(canvas)) {
        t = Math.min(1, t + dt / DUR[step]);
        render();
      }
      if (t >= 1) {
        playing = false;
        return;
      }
      requestAnimationFrame(frame);
    }

    function play(to) {
      step = to;
      t = 0;
      show();
      render();
      if (!playing) {
        playing = true;
        last = performance.now();
        requestAnimationFrame(frame);
      }
    }

    el('s-back').onclick = () => play(step - 1);
    el('s-next').onclick = () => play(step + 1);
    el('s-again').onclick = () => play(step);
    renders.push(render);
    show();
    render();
    const starter = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        starter.disconnect();
        play(0);
      }
    }, { threshold: 0.6 });
    starter.observe(canvas);
  }

  function freeze() {
    const W = 640;
    const H = 400;
    const a = 20;
    const r = 8.2;
    const rh = a * 0.866;
    const GW = 300;
    const GH = 400;
    const SPAN = 18;
    const MODE = { slow: { rate: 90, grow: 40, nuclei: 3 }, fast: { rate: 260, grow: 75, nuclei: 8 } };
    const ANGLES = [0, 14, -14, 26, -26, 7, -20, 20];
    const SHADES = [[255, 255, 255], [0, 0, 0], [120, 60, 20], [255, 220, 150], [60, 30, 10]];
    const canvas = el('z-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const graph = el('z-graph');
    const gtx = setupCanvas(graph, GW, GH);
    const liquid = [];
    for (let row = 0; row < 25; row++) {
      for (let col = 0; col < 34; col++) {
        liquid.push({ x: -10 + col * a + (row % 2 ? a / 2 : 0), y: -8 + row * rh, dx: 0, dy: 0, i: liquid.length });
      }
    }
    const runs = { slow: [], fast: [] };
    let grains = [];
    let phase = 'solid';
    let mode = 'slow';
    let temp = 20;
    let disorder = 0;
    let clock = 0;
    let last = 0;
    let running = false;
    let doneMode = '';

    function whole() {
      grains = [{ x: W / 2, y: H / 2, r: 2000, ang: 0 }];
    }

    function owner(x, y) {
      let best = -1;
      let depth = 0;
      for (let i = 0; i < grains.length; i++) {
        const v = grains[i].r - Math.hypot(x - grains[i].x, y - grains[i].y);
        if (v > depth) {
          depth = v;
          best = i;
        }
      }
      return best;
    }

    function solidShare() {
      let n = 0;
      let all = 0;
      for (let x = 0; x <= W; x += 20) {
        for (let y = 0; y <= H; y += 20) {
          all++;
          if (owner(x, y) >= 0) {
            n++;
          }
        }
      }
      return n / all;
    }

    function nucleate() {
      grains = [];
      disorder = 0;
      let guard = 0;
      let gap = mode === 'slow' ? 230 : 130;
      const turn = Math.floor(Math.random() * ANGLES.length);
      while (grains.length < MODE[mode].nuclei) {
        guard++;
        if (guard % 400 === 0) {
          gap *= 0.9;
        }
        const g = { x: 40 + Math.random() * (W - 80), y: 40 + Math.random() * (H - 80), r: 2, ang: ANGLES[(grains.length + turn) % ANGLES.length] * Math.PI / 180 };
        if (!grains.some((e) => Math.hypot(e.x - g.x, e.y - g.y) < gap)) {
          grains.push(g);
        }
      }
    }

    function render(now) {
      const sec = (now || 0) / 1000;
      const amp = a * 0.06 * Math.sqrt((temp + 273) / (MELT + 273));
      const base = hotRgb(P.atom, temp).map((v, i) => Math.round(lerp(v, P.atom[i], 0.35)));
      const wild = disorder * a * 0.3;
      ctx.clearRect(0, 0, W, H);
      if (phase === 'superheat' || phase === 'liquid' || phase === 'cooling' || phase === 'growing') {
        ctx.fillStyle = K.liquid;
        for (const p of liquid) {
          const x = p.x + p.dx;
          const y = p.y + p.dy;
          if (grains.length && owner(x, y) >= 0) {
            continue;
          }
          ctx.beginPath();
          ctx.arc(x, y, r, 0, TAU);
          ctx.fill();
        }
      }
      grains.forEach((g, i) => {
        ctx.fillStyle = grains.length > 1 ? mix(base, SHADES[i % SHADES.length], 0.14) : css(base);
        const n = Math.ceil(Math.min(g.r, 760) / rh) + 1;
        const cos = Math.cos(g.ang);
        const sin = Math.sin(g.ang);
        for (let row = -n; row <= n; row++) {
          for (let col = -n; col <= n; col++) {
            const lx = (col + (row & 1 ? 0.5 : 0)) * a;
            const ly = row * rh;
            let x = g.x + lx * cos - ly * sin;
            let y = g.y + lx * sin + ly * cos;
            if (x < -r || x > W + r || y < -r || y > H + r) {
              continue;
            }
            if (Math.hypot(lx, ly) > g.r || owner(x, y) !== i) {
              continue;
            }
            x += amp * Math.sin(sec * (6 + 3 * hash(row, col)) + hash(col, row) * TAU) + wild * (hash(row + 5, col) - 0.5) * 2;
            y += amp * Math.sin(sec * (6 + 3 * hash(col + 9, row)) + hash(row + 4, col) * TAU) + wild * (hash(row, col + 8) - 0.5) * 2;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TAU);
            ctx.fill();
          }
        }
      });
    }

    function plot() {
      const x0 = 62;
      const y0 = GH - 40;
      const px = (s) => x0 + (s / SPAN) * (GW - x0 - 12);
      const py = (v) => y0 - ((v - 500) / 800) * (y0 - 20);
      gtx.clearRect(0, 0, GW, GH);
      gtx.font = '12px ' + K.sans;
      gtx.textBaseline = 'middle';
      gtx.strokeStyle = P.muted;
      gtx.lineWidth = 1;
      gtx.beginPath();
      gtx.moveTo(x0, 14);
      gtx.lineTo(x0, y0);
      gtx.lineTo(GW - 8, y0);
      gtx.stroke();
      gtx.fillStyle = P.muted;
      [600, 800, 1000, 1200].forEach((v) => {
        gtx.textAlign = 'right';
        gtx.fillText(v, x0 - 6, py(v));
        gtx.beginPath();
        gtx.moveTo(x0 - 3, py(v));
        gtx.lineTo(x0, py(v));
        gtx.stroke();
      });
      gtx.setLineDash([4, 5]);
      gtx.strokeStyle = css(P.atom);
      gtx.beginPath();
      gtx.moveTo(x0, py(MELT));
      gtx.lineTo(GW - 8, py(MELT));
      gtx.stroke();
      gtx.setLineDash([]);
      gtx.textAlign = 'right';
      gtx.fillStyle = K.text;
      gtx.fillText(MELT + ' °C', GW - 10, py(MELT) - 10);
      gtx.fillStyle = P.muted;
      gtx.textAlign = 'center';
      gtx.fillText(tr(graph, 'freezeAxisTime'), (x0 + GW) / 2, GH - 14);
      gtx.save();
      gtx.translate(12, (y0 + 14) / 2);
      gtx.rotate(-Math.PI / 2);
      gtx.fillText(tr(graph, 'freezeAxisTemp'), 0, 0);
      gtx.restore();
      gtx.textAlign = 'left';
      [['slow', K.air], ['fast', K.liquid]].forEach((pair) => {
        const run = runs[pair[0]];
        if (run.length < 2) {
          return;
        }
        gtx.strokeStyle = pair[1];
        gtx.lineWidth = 2.5;
        gtx.lineJoin = 'round';
        gtx.beginPath();
        run.forEach((p, i) => {
          if (i) {
            gtx.lineTo(px(p[0]), py(p[1]));
          } else {
            gtx.moveTo(px(p[0]), py(p[1]));
          }
        });
        gtx.stroke();
      });
    }

    function meters() {
      el('z-temp').textContent = Math.round(temp / 5) * 5 + ' °C';
      el('z-grains').textContent = phase === 'liquid' || phase === 'cooling' ? 0 : grains.length;
      el('z-melt').disabled = running || phase === 'liquid';
      el('z-slow').disabled = phase !== 'liquid';
      el('z-fast').disabled = phase !== 'liquid';
      const key = {
        solid: doneMode ? (doneMode === 'slow' ? 'freezeDoneSlow' : 'freezeDoneFast') : 'freezeStart',
        heating: 'freezeHeating',
        melting: 'freezeMelting',
        superheat: 'freezeSuperheat',
        liquid: 'freezeLiquid',
        cooling: 'freezeCooling',
        growing: 'freezeGrowing',
        cooled: 'freezeCooled'
      }[phase];
      say(el('z-caption'), key);
    }

    function advance(dt) {
      if (phase === 'heating') {
        temp = Math.min(MELT, temp + 520 * dt);
        if (temp >= MELT) {
          phase = 'melting';
        }
      } else if (phase === 'melting') {
        disorder = Math.min(1, disorder + dt / 1.6);
        if (disorder >= 1) {
          phase = 'superheat';
          grains = [];
          for (const p of liquid) {
            p.dx = (hash(p.i, 3) - 0.5) * a * 0.6;
            p.dy = (hash(p.i, 4) - 0.5) * a * 0.6;
          }
        }
      } else if (phase === 'superheat') {
        temp = Math.min(1200, temp + 200 * dt);
        if (temp >= 1200) {
          phase = 'liquid';
          running = false;
        }
      } else if (phase === 'cooling') {
        clock += dt;
        temp = Math.max(MELT, temp - MODE[mode].rate * dt);
        runs[mode].push([clock, temp]);
        if (temp <= MELT) {
          phase = 'growing';
          nucleate();
        }
      } else if (phase === 'growing') {
        clock += dt;
        for (const g of grains) {
          g.r += MODE[mode].grow * dt;
        }
        runs[mode].push([clock, MELT]);
        if (solidShare() >= 1) {
          phase = 'cooled';
          disorder = 0;
        }
      } else if (phase === 'cooled') {
        clock += dt;
        temp = Math.max(600, temp - MODE[mode].rate * dt);
        runs[mode].push([clock, temp]);
        if (temp <= 600) {
          phase = 'solid';
          doneMode = mode;
          running = false;
        }
      }
      if (phase === 'superheat' || phase === 'liquid' || phase === 'cooling' || phase === 'growing') {
        for (const p of liquid) {
          p.dx = Math.max(-a * 0.3, Math.min(a * 0.3, p.dx + (Math.random() - 0.5) * 40 * dt));
          p.dy = Math.max(-a * 0.3, Math.min(a * 0.3, p.dy + (Math.random() - 0.5) * 40 * dt));
        }
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (onScreen(canvas)) {
        advance(dt);
        render(now);
        plot();
        meters();
      }
      if (running || phase === 'liquid') {
        requestAnimationFrame(frame);
      } else {
        render(0);
        meters();
      }
    }

    function start() {
      running = true;
      last = performance.now();
      requestAnimationFrame(frame);
    }

    function draw() {
      render(0);
      plot();
    }

    el('z-melt').onclick = () => {
      phase = 'heating';
      disorder = 0;
      jolt(el('w-freeze'));
      meters();
      start();
    };
    ['slow', 'fast'].forEach((m) => {
      el('z-' + m).onclick = () => {
        mode = m;
        phase = 'cooling';
        clock = 0;
        runs[m] = [[0, temp]];
        running = true;
        meters();
      };
    });
    el('z-reset').onclick = () => {
      running = false;
      phase = 'solid';
      doneMode = '';
      temp = 20;
      disorder = 0;
      runs.slow = [];
      runs.fast = [];
      whole();
      draw();
      meters();
    };
    renders.push(draw);
    whole();
    draw();
    meters();
  }

  function cast() {
    const W = 920;
    const H = 360;
    const canvas = el('k-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const damp = choice('k-damp', reset);
    const warm = choice('k-warm', reset);
    const hot = choice('k-hot', reset);
    const riser = choice('k-riser', reset);
    let t = -1;
    let last = 0;
    let playing = false;

    function cavity() {
      const wide = riser() === 'yes';
      const path = new Path2D();
      path.moveTo(wide ? 226 : 262, 86);
      path.lineTo(wide ? 354 : 298, 86);
      path.lineTo(wide ? 340 : 298, 176);
      path.lineTo(430, 180);
      path.lineTo(700, 214);
      path.lineTo(700, 226);
      path.lineTo(430, 262);
      path.lineTo(214, 262);
      path.quadraticCurveTo(196, 262, 196, 244);
      path.lineTo(196, 196);
      path.quadraticCurveTo(196, 178, 214, 178);
      path.lineTo(wide ? 240 : 262, 176);
      path.closePath();
      return path;
    }

    function faults() {
      return {
        misrun: warm() === 'no' && hot() === 'no',
        gasDamp: damp() === 'yes',
        gasHot: hot() === 'yes',
        pipe: riser() === 'no'
      };
    }

    function label(key, x, y, tx, ty) {
      ctx.strokeStyle = K.text;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.fillStyle = K.text;
      ctx.font = '13px ' + K.sans;
      ctx.textBaseline = 'middle';
      ctx.textAlign = tx > 600 ? 'right' : 'left';
      ctx.fillText(tr(canvas, key), tx + (tx > 600 ? 0 : 4), ty + (ty > 200 ? 10 : -10));
      ctx.textAlign = 'left';
    }

    function render() {
      const f = faults();
      const path = cavity();
      const fill = part(t, 0, 0.42);
      const set = part(t, 0.46, 0.9);
      const end = part(t, 0.86, 1);
      const reach = f.misrun ? 590 : 706;
      const metal = hot() === 'yes' ? GLOW[6][1] : GLOW[5][1];
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = warm() === 'yes' ? mix(rgbOf(K.clay), GLOW[2][1], 0.22) : K.clay;
      ctx.beginPath();
      ctx.roundRect(140, 86, 620, 230, 10);
      ctx.fill();
      if (damp() === 'yes') {
        ctx.fillStyle = K.air;
        for (let i = 0; i < 46; i++) {
          ctx.globalAlpha = 0.55;
          ctx.beginPath();
          ctx.arc(152 + hash(i, 31) * 596, 98 + hash(i, 32) * 206, 2.2, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = K.well;
      ctx.fill(path);
      if (t >= 0) {
        ctx.save();
        ctx.clip(path);
        const level = lerp(262, 86, part(fill, 0.75, 1));
        const front = lerp(196, reach, part(fill, 0, 0.8));
        ctx.fillStyle = css(metal);
        ctx.beginPath();
        ctx.rect(190, level, front - 190, 262 - level + 4);
        ctx.fill();
        if (fill < 1) {
          ctx.fillRect(272, 80, 12, 190);
        }
        if (f.misrun) {
          ctx.fillStyle = K.well;
          ctx.beginPath();
          ctx.rect(reach, 150, 200, 140);
          ctx.fill();
          ctx.fillStyle = css(metal);
          ctx.beginPath();
          ctx.ellipse(reach, 220, 10 * part(fill, 0.7, 1), 16, 0, 0, TAU);
          ctx.fill();
        }
        if (set > 0) {
          const fed = riser() === 'yes';
          ctx.strokeStyle = css(P.atom);
          ctx.fillStyle = css(P.atom);
          ctx.lineJoin = 'round';
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, fed ? 176 : 0, W, H);
          ctx.clip();
          ctx.lineWidth = set * 96;
          ctx.stroke(path);
          if (set >= 1) {
            ctx.fill(path);
          }
          ctx.restore();
          if (fed) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, W, 176);
            ctx.clip();
            ctx.lineWidth = set * 52 + end * 90;
            ctx.stroke(path);
            if (end >= 1) {
              ctx.fill(path);
            }
            ctx.restore();
          }
          if (f.misrun) {
            ctx.fillStyle = K.well;
            ctx.beginPath();
            ctx.moveTo(reach + 8, 150);
            ctx.lineTo(reach + 200, 150);
            ctx.lineTo(reach + 200, 290);
            ctx.lineTo(reach + 8, 290);
            ctx.quadraticCurveTo(reach + 14, 220, reach + 8, 150);
            ctx.fill();
          }
        }
        if (end > 0) {
          ctx.fillStyle = K.well;
          ctx.globalAlpha = end;
          const holes = (f.gasDamp ? 16 : 0) + (f.gasHot ? 7 : 0);
          for (let i = 0; i < holes; i++) {
            const x = 214 + hash(i, 41) * (f.misrun ? 330 : 420);
            const half = x < 430 ? 34 : lerp(34, 4, (x - 430) / 270);
            ctx.beginPath();
            ctx.arc(x, 220 + (hash(i, 42) - 0.5) * 2 * (half - 4), 2.5 + 2.5 * hash(i, 43), 0, TAU);
            ctx.fill();
          }
          ctx.beginPath();
          if (f.pipe) {
            ctx.moveTo(266, 196);
            ctx.quadraticCurveTo(300, 190, 340, 198);
            ctx.quadraticCurveTo(318, 226, 304, 244);
            ctx.quadraticCurveTo(290, 226, 266, 196);
          } else {
            ctx.moveTo(244, 84);
            ctx.lineTo(338, 84);
            ctx.quadraticCurveTo(304, 108, 290, 150);
            ctx.quadraticCurveTo(278, 108, 244, 84);
          }
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.restore();
        if (fill > 0 && fill < 1) {
          ctx.fillStyle = css(metal);
          ctx.fillRect(272, 24, 12, 64);
        }
        if (end >= 1 && !NARROW) {
          if (f.misrun) {
            label('castLabelMisrun', 640, 220, 742, 150);
          }
          if (f.gasDamp || f.gasHot) {
            label('castLabelGas', 400, 236, 400, 296);
          }
          label(f.pipe ? 'castLabelPipe' : 'castLabelPipeSafe', f.pipe ? 304 : 290, f.pipe ? 214 : 110, f.pipe ? 180 : 420, f.pipe ? 60 : 60);
        }
      }
    }

    function result() {
      const f = faults();
      const parts = [];
      if (f.misrun) {
        parts.push('castMisrun');
      }
      if (f.gasDamp) {
        parts.push('castGasDamp');
      }
      if (f.gasHot) {
        parts.push('castGasHot');
      }
      parts.push(f.pipe ? 'castPipe' : 'castPipeSafe');
      if (parts.length === 1 && !f.pipe) {
        parts.unshift('castGood');
      }
      say(el('k-caption'), ...parts);
    }

    function frame(now) {
      if (!playing) {
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (onScreen(canvas)) {
        t = Math.min(1, t + dt / 6);
        render();
      }
      if (t >= 1) {
        playing = false;
        el('k-pour').disabled = false;
        result();
        return;
      }
      requestAnimationFrame(frame);
    }

    function reset() {
      playing = false;
      t = -1;
      el('k-pour').disabled = false;
      say(el('k-caption'), 'castStart');
      render();
    }

    el('k-pour').onclick = () => {
      t = 0;
      playing = true;
      el('k-pour').disabled = true;
      say(el('k-caption'), 'castPouring');
      jolt(el('w-cast'));
      last = performance.now();
      requestAnimationFrame(frame);
    };
    renders.push(render);
    reset();
  }

  function gas() {
    const g = NARROW
      ? { w: 360, h: 176, a: 20, r: 8.4, cols: 17, rows: 8 }
      : { w: 760, h: 240, a: 26, r: 11, cols: 28, rows: 9 };
    const WALL = 12;
    const COUNT = 14;
    const KEPT = 0;
    const STEPS = [
      { front: 0, bubble: 0, join: 0 },
      { front: 0.35, bubble: 0, join: 0 },
      { front: 0.6, bubble: 0, join: 0 },
      { front: 0.66, bubble: 1, join: 1 },
      { front: 1.1, bubble: 1, join: 1 }
    ];
    const ctx = setupCanvas(el('g-canvas'), g.w, g.h);
    const rh = g.a * 0.866;
    const top = (g.h - (g.rows - 1) * rh) / 2;
    const hole = { x: g.w * 0.82, y: g.h / 2, r: g.a * 1.55 };
    const homes = Array.from({ length: COUNT }, (_, i) => ({
      x: i === KEPT ? g.w * 0.16 : WALL + 14 + hash(i, 3) * (g.w - WALL - 28),
      y: 14 + hash(i, 7) * (g.h - 28)
    }));
    let step = 0;
    let now = Object.assign({}, STEPS[0]);
    let from = now;
    let started = 0;
    let running = false;

    function gasAt(i) {
      const home = homes[i];
      if (i === KEPT) {
        return home;
      }
      const front = now.front * g.w;
      const pushed = home.x < front + 10 ? Math.min(front + 10 + hash(i, 11) * g.w * 0.16, g.w - 10) : home.x;
      const angle = hash(i, 13) * TAU;
      const reach = hole.r * 0.62 * Math.sqrt(hash(i, 17));
      return {
        x: lerp(pushed, hole.x + Math.cos(angle) * reach, now.join),
        y: lerp(home.y, hole.y + Math.sin(angle) * reach, now.join)
      };
    }

    function render() {
      readColours();
      ctx.clearRect(0, 0, g.w, g.h);
      ctx.fillStyle = K.clay;
      ctx.fillRect(0, 0, WALL, g.h);
      const front = now.front * g.w;
      const solid = 'rgb(' + P.atom.join(',') + ')';
      for (let r = 0; r < g.rows; r++) {
        for (let c = 0; c < g.cols; c++) {
          const x0 = WALL + g.r + 2 + c * g.a + (r % 2 ? g.a / 2 : 0);
          const y0 = top + r * rh;
          const frozen = x0 < front;
          const x = frozen ? x0 : x0 + (hash(r, c) - 0.5) * g.a * 0.5;
          const y = frozen ? y0 : y0 + (hash(c, r + 40) - 0.5) * g.a * 0.5;
          if (x > g.w + g.r || Math.hypot(x - hole.x, y - hole.y) < hole.r * now.bubble + g.r * 0.6 * now.bubble) {
            continue;
          }
          ctx.fillStyle = frozen ? solid : K.liquid;
          ctx.beginPath();
          ctx.arc(x, y, g.r, 0, TAU);
          ctx.fill();
        }
      }
      ctx.fillStyle = K.hydrogen;
      ctx.strokeStyle = K.well;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < COUNT; i++) {
        const p = gasAt(i);
        ctx.beginPath();
        ctx.arc(p.x, p.y, g.r * 0.42, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }

    function labels() {
      say(el('g-count'), ['stepCount', { n: step + 1, total: STEPS.length }]);
      say(el('g-caption'), 'gas.' + step);
      el('g-back').disabled = step === 0;
      el('g-next').disabled = step === STEPS.length - 1;
    }

    function frame(t) {
      const k = part(t, started, started + 1000);
      now = {};
      for (const key of Object.keys(STEPS[step])) {
        now[key] = lerp(from[key], STEPS[step][key], k);
      }
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      step = Math.max(0, Math.min(STEPS.length - 1, to));
      from = now;
      started = performance.now();
      labels();
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    el('g-back').onclick = () => go(step - 1);
    el('g-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function beds() {
    const W = NARROW ? 320 : 280;
    const H = NARROW ? 150 : 190;
    const FLOOR = H - 20;
    const STREAMS = [0.25, 0.75];

    function panel(id, size, gap, reach, spent) {
      const ctx = setupCanvas(el(id), W, H);
      return () => {
        readColours();
        const muted = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim();
        ctx.clearRect(0, 0, W, H);
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        STREAMS.forEach((sx, n) => {
          const top = FLOOR - (FLOOR - 8) * reach;
          const turn = FLOOR - (FLOOR - 8) * spent;
          [[H - 3, Math.max(top, turn), K.oxygen], [turn, top, muted]].forEach(([from, to, colour]) => {
            if (from <= to) {
              return;
            }
            ctx.strokeStyle = colour;
            ctx.beginPath();
            for (let y = from; y >= to; y -= 2) {
              const x = sx * W + (y < FLOOR ? Math.sin((FLOOR - y) / (size * 1.1) + n) * Math.min(size * 0.35, 5) : 0);
              ctx[y === from ? 'moveTo' : 'lineTo'](x, y);
            }
            ctx.stroke();
          });
        });
        ctx.fillStyle = K.carbon;
        const step = size * 2 + gap;
        for (let r = 0; r < 40; r++) {
          for (let c = -1; c * step < W + step; c++) {
            const wide = gap > size;
            const x = wide ? (c * W) / 2 + (hash(r, c) - 0.5) * 10 : c * step + (r % 2 ? step / 2 : 0) + (hash(r, c) - 0.5) * gap * 0.6;
            const y = FLOOR - size - r * (wide ? size * 2 + 8 : step * 0.9) + (hash(c, r + 9) - 0.5) * (wide ? 8 : gap * 0.6);
            if (y > size * 0.9 && (wide ? c >= 0 && c <= 2 : gap < 3 || STREAMS.every((sx) => Math.abs(x - sx * W) > size + gap / 2 - 1))) {
              ctx.beginPath();
              ctx.arc(x, y, size, 0, TAU);
              ctx.fill();
            }
          }
        }
        STREAMS.forEach((sx) => {
          const top = FLOOR - (FLOOR - 8) * reach;
          ctx.strokeStyle = spent < reach ? muted : K.oxygen;
          ctx.beginPath();
          ctx.moveTo(sx * W - 7, top + 8);
          ctx.lineTo(sx * W, top);
          ctx.lineTo(sx * W + 7, top + 8);
          ctx.stroke();
        });
      };
    }

    [panel('q-dust', 3, 1, 0, 1), panel('q-even', 11, 5, 1, 0.45), panel('q-big', 30, 44, 1, 1)].forEach((render) => {
      renders.push(render);
      render();
    });
  }

  readColours();
  renders.push(readColours);
  MB.register('ch3', [['q-dust', beds], ['g-canvas', gas], ['f-canvas', fire], ['s-canvas', smelt], ['z-canvas', freeze], ['k-canvas', cast]]);
})();

;
(function () {
  const { el, renders, P, setupCanvas, mix, jolt, drawLattice, say } = window.MB;
  const TAU = 6.2832;
  const K = {};
  const NARROW = window.matchMedia('(max-width: 700px)').matches;

  function readColours() {
    const css = getComputedStyle(document.documentElement);
    ['tin', 'tin-rich', 'delta', 'bronze', 'liquid', 'well', 'text', 'line', 'muted', 'patina', 'danger', 'copper', 'squeeze', 'stretch', 'lead', 'sans'].forEach((name) => {
      K[name] = css.getPropertyValue('--' + name).trim();
    });
  }

  function rgbOf(hex) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }

  function hash(a, b) {
    const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
    return s - Math.floor(s);
  }

  function clamp(v) {
    return Math.max(0, Math.min(1, v));
  }

  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  function along(table, x) {
    if (x <= table[0][0]) {
      return table[0].slice(1);
    }
    for (let i = 1; i < table.length; i++) {
      if (x <= table[i][0]) {
        const a = table[i - 1];
        const b = table[i];
        const k = (x - a[0]) / (b[0] - a[0]);
        return a.slice(1).map((v, j) => lerp(v, b[j + 1], k));
      }
    }
    return null;
  }

  function choice(id, onChange) {
    const box = el(id);
    const buttons = Array.from(box.querySelectorAll('button'));
    const pick = (b) => {
      buttons.forEach((x) => x.classList.toggle('on', x === b));
      box.dataset.value = b.dataset.value;
    };
    buttons.forEach((b) => {
      b.onclick = () => {
        pick(b);
        onChange();
      };
    });
    pick(buttons.find((b) => b.classList.contains('on')) || buttons[0]);
    return () => box.dataset.value;
  }

  function mixture() {
    const COLOUR = [
      [0.2, 243, 191, 168], [1.1, 245, 197, 176], [2.1, 246, 201, 179], [3.0, 246, 201, 178],
      [4.3, 240, 196, 173], [5.2, 241, 199, 174], [6.2, 243, 204, 179], [7.3, 244, 204, 178],
      [8.2, 245, 208, 183], [9.3, 244, 209, 184], [10.6, 243, 211, 186], [11.8, 245, 216, 193],
      [13.2, 238, 212, 190], [14.0, 241, 215, 192], [15.4, 239, 216, 194], [16.7, 239, 216, 194],
      [17.4, 236, 214, 191], [18.9, 231, 209, 186], [19.4, 233, 215, 196], [21.4, 231, 212, 191],
      [26.1, 222, 207, 189], [31.5, 218, 209, 199]
    ];
    const FREEZE = [[0, 1085, 1085], [5, 1049, 954], [10, 999, 843], [16, 950, 818], [19, 889, 818]];
    const ZONES = [[7, 15, 'patina'], [17, 19, 'danger'], [20, 25, 'delta']];
    const W = NARROW ? 360 : 760;
    const H = 150;
    const M = NARROW ? 26 : 34;
    const TOP = 44;
    const BAR = 54;
    const ctx = setupCanvas(el('x-chart'), W, H);
    const xOf = (tin) => M + (W - 2 * M) * tin / 30;

    function render() {
      ctx.clearRect(0, 0, W, H);
      const paint = ctx.createLinearGradient(xOf(0), 0, xOf(30), 0);
      paint.addColorStop(0, 'rgb(' + COLOUR[0].slice(1).join(',') + ')');
      for (const row of COLOUR) {
        if (row[0] <= 30) {
          paint.addColorStop(row[0] / 30, 'rgb(' + row.slice(1).join(',') + ')');
        }
      }
      paint.addColorStop(1, 'rgb(' + along(COLOUR, 30).map(Math.round).join(',') + ')');
      ctx.fillStyle = paint;
      ctx.fillRect(xOf(0), TOP, xOf(30) - xOf(0), BAR);
      ctx.font = '12px ' + K.sans;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 1;
      FREEZE.forEach(([tin, starts, ends], i) => {
        const y = i % 2 ? 26 : 10;
        ctx.strokeStyle = K.muted;
        ctx.beginPath();
        ctx.moveTo(xOf(tin), y + 8);
        ctx.lineTo(xOf(tin), TOP);
        ctx.stroke();
        ctx.fillStyle = K.text;
        ctx.fillText(starts === ends ? starts : starts + '–' + ends, xOf(tin), y);
      });
      ctx.fillStyle = K.muted;
      ctx.textBaseline = 'top';
      for (let tin = 0; tin <= 30; tin += 5) {
        ctx.fillText(tin, xOf(tin), TOP + BAR + 6);
      }
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (const [from, to, colour] of ZONES) {
        ctx.strokeStyle = K[colour];
        ctx.beginPath();
        ctx.moveTo(xOf(from) + 3, TOP + BAR + 34);
        ctx.lineTo(xOf(to) - 3, TOP + BAR + 34);
        ctx.stroke();
      }
    }

    renders.push(render);
    render();
  }

  function atoms() {
    const SIZE = { cu: 135, sn: 145, error: 5 };
    const PILE = { cu: [5, 4, 3, 2, 1], sn: [4, 3, 1] };
    const W = NARROW ? 360 : 760;
    const SCALE = NARROW ? 0.36 : 0.4;
    const GAP = 22;
    const PAIR = 2 * (SIZE.cu + SIZE.sn) * SCALE + GAP;
    const MID = NARROW ? W / 2 : 210;
    const PX = (NARROW ? W / 2 : 560) - PAIR / 2;
    const ARM = 80;
    const PR = 9;
    const BEAM = NARROW ? 104 : 118;
    const BASE = NARROW ? BEAM + 44 + 2 * (SIZE.sn + SIZE.error) * SCALE : 152;
    const H = BASE + 28;
    const ctx = setupCanvas(el('a-canvas'), W, H);
    const fillOf = (tin) => tin ? K.tin : 'rgb(' + P.atom.join(',') + ')';

    function pile(x, rows, r, fill) {
      rows.forEach((n, j) => {
        for (let i = 0; i < n; i++) {
          disc(x + (i - (n - 1) / 2) * r * 2.06, BEAM - 3 - r - j * r * 1.78, r, fill, 1);
        }
      });
    }

    function disc(x, y, r, fill, alpha) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    function sized(x, size, fill) {
      const y = BASE - size * SCALE;
      disc(x, y, (size + SIZE.error) * SCALE, fill, 0.35);
      disc(x, y, (size - SIZE.error) * SCALE, fill, 1);
      ctx.fillStyle = K.text;
      ctx.fillText(size, x, BASE + 16);
    }

    function render() {
      ctx.clearRect(0, 0, W, H);
      ctx.font = '12px ' + K.sans;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = K.muted;
      ctx.fillStyle = K.muted;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(MID - ARM - 54, BEAM);
      ctx.lineTo(MID + ARM + 54, BEAM);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(MID, BEAM + 2);
      ctx.lineTo(MID - 12, BEAM + 24);
      ctx.lineTo(MID + 12, BEAM + 24);
      ctx.closePath();
      ctx.fill();
      pile(MID - ARM, PILE.sn, PR * SIZE.sn / SIZE.cu, fillOf(true));
      pile(MID + ARM, PILE.cu, PR, fillOf(false));
      const cx = PX + SIZE.cu * SCALE;
      const sx = PX + 2 * SIZE.cu * SCALE + GAP + SIZE.sn * SCALE;
      sized(cx, SIZE.cu, fillOf(false));
      sized(sx, SIZE.sn, fillOf(true));
      ctx.strokeStyle = K.muted;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(PX - 6, BASE - 2 * SIZE.cu * SCALE);
      ctx.lineTo(PX + PAIR + 6, BASE - 2 * SIZE.cu * SCALE);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    renders.push(render);
    render();
  }

  function delta() {
    const W = NARROW ? 320 : 440;
    const H = NARROW ? 170 : 210;
    const A = NARROW ? 19 : 22;
    const R = A * 0.43;
    const SIZE = 145 / 135;
    const BAND = A * 4.2;
    const B = A * 0.9;

    function ball(ctx, x, y, tin) {
      ctx.fillStyle = tin ? K.tin : 'rgb(' + P.atom.join(',') + ')';
      ctx.beginPath();
      ctx.arc(x, y, tin ? R * SIZE : R, 0, TAU);
      ctx.fill();
    }

    function panel(id, share, split) {
      const ctx = setupCanvas(el(id), W, H);
      const rh = A * 0.866;
      const mid = W / 2;
      return () => {
        ctx.clearRect(0, 0, W, H);
        for (let r = -1; r * rh < H + A; r++) {
          for (let c = -1; c * A < W + A; c++) {
            const x = c * A + (r % 2 ? A / 2 : 0);
            if (!split || Math.abs(x - mid) > BAND / 2 + R) {
              ball(ctx, x, r * rh + 4, hash(r + 3, c + 9) < share);
            }
          }
        }
        if (!split) {
          return;
        }
        ctx.fillStyle = K.delta;
        ctx.globalAlpha = 0.28;
        ctx.fillRect(mid - BAND / 2 - R - 4, 0, BAND + 2 * R + 8, H);
        ctx.globalAlpha = 1;
        const n = Math.floor(BAND / B);
        for (let j = -1; j * B < H + B; j++) {
          for (let i = 0; i < n; i++) {
            ball(ctx, mid - ((n - 1) * B) / 2 + i * B, j * B + 6, (i + 2 * j + 50) % 5 === 0);
          }
        }
        ctx.strokeStyle = K.well;
        ctx.lineWidth = 7;
        ctx.lineJoin = 'round';
        const path = () => {
          ctx.beginPath();
          for (let k = 0; k <= 8; k++) {
            ctx[k ? 'lineTo' : 'moveTo'](mid + (hash(k, 5) - 0.5) * BAND * 0.5, (H * k) / 8);
          }
          ctx.stroke();
        };
        path();
        ctx.strokeStyle = K.danger;
        ctx.lineWidth = 2;
        path();
      };
    }

    function drops(id) {
      const ctx = setupCanvas(el(id), W, H);
      const rh = A * 0.866;
      const wide = A * 1.33;
      const inside = (x, y, grow) => ((x - W / 2) / (A * 3.4 + grow)) ** 2 + ((y - H / 2) / (A * 2.3 + grow)) ** 2 < 1;
      return () => {
        ctx.clearRect(0, 0, W, H);
        for (let r = -1; r * rh < H + A; r++) {
          for (let c = -1; c * A < W + A; c++) {
            const x = c * A + (r % 2 ? A / 2 : 0);
            if (!inside(x, r * rh + 4, R)) {
              ball(ctx, x, r * rh + 4, hash(r + 3, c + 9) < 1 / 18);
            }
          }
        }
        ctx.fillStyle = K.lead;
        for (let r = -6; r <= 6; r++) {
          for (let c = -6; c <= 6; c++) {
            const x = W / 2 + c * wide + (r % 2 ? wide / 2 : 0);
            const y = H / 2 + r * wide * 0.866;
            if (inside(x, y, -R * 1.33)) {
              ctx.beginPath();
              ctx.arc(x, y, R * 1.33, 0, TAU);
              ctx.fill();
            }
          }
        }
      };
    }

    [panel('d-low', 1 / 18, false), panel('d-high', 1 / 12, true), drops('d-lead')].forEach((render) => {
      renders.push(render);
      render();
    });
  }

  function hold() {
    const g = NARROW
      ? { w: 360, h: 170, a: 20, cols: 18, rows: 9, r: 9.2, left: 10, bottom: 158, bulk: true }
      : { w: 760, h: 276, a: 26, cols: 29, rows: 11, r: 12, left: 13, bottom: 258, bulk: true };
    const PLANE = NARROW ? 4 : 5;
    const TIN = { r: PLANE, c: NARROW ? 11 : 18 };
    const SIZE = 145 / 135;
    const PUSH = 0.07;
    const EASE = 0.3;
    const STEPS = [
      { tin: false, at: null },
      { tin: true, at: null },
      { tin: false, at: 0.5 },
      { tin: true, at: 0.18 },
      { tin: true, at: 'tin' },
      { tin: true, at: 'tin', shake: true },
      { tin: true, at: 0.86 },
      { tin: false, small: true, at: 'tin' }
    ];
    const SMALL = { r: PLANE + 1, c: TIN.c - (PLANE % 2 ? 0 : 1), scale: 0.84 };
    const ctx = setupCanvas(el('h-canvas'), g.w, g.h);
    const rh = g.a * 0.866;
    const home = (r, c) => g.left + c * g.a + (r % 2 ? g.a / 2 : 0);
    const tinX = home(TIN.r, TIN.c);
    const tinY = g.bottom - TIN.r * rh;
    const place = (at) => at === 'tin' ? tinX : at * g.w;
    let step = 0;
    let x = null;
    let from = null;
    let started = 0;
    let running = false;

    function shifted(r, c) {
      const x0 = home(r, c);
      const dy = r - PLANE - 0.5;
      if (x === null || dy < 0) {
        return x0;
      }
      const hw = 2 + 0.9 * (dy - 0.5);
      const t = clamp(0.5 - (x0 - x) / g.a / (2 * hw));
      return x0 + t * t * (3 - 2 * t) * g.a;
    }

    function ease() {
      return x !== null && STEPS[step].tin ? lerp(1, EASE, clamp(1 - Math.abs(x - tinX) / (2 * g.a))) : 1;
    }

    function near(r, c) {
      const dx = (shifted(r, c) - tinX) / g.a;
      const dy = (g.bottom - r * rh - tinY) / g.a;
      return { dx, dy, k: Math.exp(-(dx * dx + dy * dy) / 1.4) };
    }

    function beside(r, c) {
      const dx = (shifted(r, c) - tinX) / g.a;
      const dy = (g.bottom - r * rh - (tinY - rh)) / g.a;
      return { dx, dy, k: Math.exp(-(dx * dx + dy * dy) / 1.4) };
    }

    function jig(r, c) {
      if (STEPS[step].small && !(r === SMALL.r && c === SMALL.c)) {
        const n = beside(r, c);
        const d = Math.hypot(n.dx, n.dy) || 1;
        return [-PUSH * 0.8 * g.a * n.k * n.dx / d, -PUSH * 0.8 * g.a * n.k * n.dy / d];
      }
      if (!STEPS[step].tin || (r === TIN.r && c === TIN.c)) {
        return [0, 0];
      }
      const n = near(r, c);
      const d = Math.hypot(n.dx, n.dy) || 1;
      const push = PUSH * g.a * n.k * ease();
      return [push * n.dx / d, push * n.dy / d];
    }

    function kind(r, c) {
      if (STEPS[step].tin && r === TIN.r && c === TIN.c) {
        return { scale: SIZE, fill: K.tin };
      }
      if (STEPS[step].small && r === SMALL.r && c === SMALL.c) {
        return { scale: SMALL.scale, fill: K['tin-rich'] };
      }
      let squeeze = STEPS[step].tin ? near(r, c).k * ease() : 0;
      let stretch = 0;
      if (x !== null) {
        const dx = (shifted(r, c) - x) / g.a;
        const dy = r - PLANE - 0.5;
        const k = Math.exp(-(dx * dx * 0.3 + dy * dy * 0.45));
        if (dy > 0) {
          squeeze = Math.max(squeeze, STEPS[step].small ? k * (1 - 0.7 * beside(r, c).k) : k);
        } else {
          stretch = k;
        }
      }
      const side = squeeze >= stretch ? 'squeeze' : 'stretch';
      return { scale: 1, fill: mix(P.atom, rgbOf(K[side]), clamp(Math.max(squeeze, stretch) * 1.15)) };
    }

    function render() {
      const held = x !== null && (STEPS[step].tin || STEPS[step].small) && Math.abs(x - tinX) < g.a;
      drawLattice(ctx, g, x === null ? [] : [{ x, p: PLANE, dir: 1, state: held ? 'stuck' : 'moving' }], null, { kind, jig });
    }

    function labels() {
      say(el('h-count'), ['stepCount', { n: step + 1, total: STEPS.length }]);
      say(el('h-caption'), 'hold.' + step);
      el('h-back').disabled = step === 0;
      el('h-next').disabled = step === STEPS.length - 1;
    }

    function frame(t) {
      const k = clamp((t - started) / 900);
      const to = place(STEPS[step].at);
      x = STEPS[step].shake ? to - Math.sin(k * 3.1416) * g.a * 0.45 : lerp(from, to, k * k * (3 - 2 * k));
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      const forward = to === step + 1;
      step = Math.max(0, Math.min(STEPS.length - 1, to));
      labels();
      const s = STEPS[step];
      if (s.at === null) {
        x = null;
      } else if (forward && x !== null && STEPS[step - 1].tin === s.tin) {
        from = x;
        started = performance.now();
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
        return;
      } else {
        x = place(s.at);
      }
      render();
    }

    el('h-back').onclick = () => go(step - 1);
    el('h-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function lensTin() {
    const g = { w: 920, h: 400, a: 20, cols: 46, rows: 22, r: 8.2, left: 0, bottom: 388, bulk: true };
    const SMAX = 24;
    const SPEED = 900;
    const BUDGET = 3;
    const SIZE = 145 / 135;
    const canvas = el('t-canvas');
    const ctx = setupCanvas(canvas, g.w, g.h);
    const caption = el('t-caption');
    let ds = [];
    let blows = 0;
    let left = 0;
    let busy = false;
    let last = 0;
    let seedShift = 0;

    const amount = choice('t-amount', reset);

    function isTin(r, c) {
      const n = +amount();
      return n > 0 && hash(r * 3 + 1 + seedShift, c * 7 + 2) < 1 / n;
    }

    function shiftOf(r, x0, skip) {
      let u = 0;
      for (const d of ds) {
        const dy = r - d.p - 0.5;
        if (d === skip || dy <= 0) {
          continue;
        }
        const hw = 2 + 0.9 * (dy - 0.5);
        const t = clamp(0.5 - (d.dir * (x0 - d.x) / g.a) / (2 * hw));
        u += t * t * (3 - 2 * t);
      }
      return u * g.a;
    }

    function tinAhead(d, before) {
      const extra = ds.length + 22;
      let best = null;
      for (const r of [d.p, d.p + 1]) {
        for (let c = -extra; c < g.cols + extra; c++) {
          if (!isTin(r, c)) {
            continue;
          }
          const x0 = g.left + c * g.a + (r % 2 ? g.a / 2 : 0);
          const x = x0 + shiftOf(r, x0, d);
          const was = (x - before) * d.dir;
          const now = (x - d.x) * d.dir;
          if (was > 0 && now <= 0 && (!best || was < best.was)) {
            best = { x: x, was: was };
          }
        }
      }
      return best;
    }

    function render() {
      const fill = K.tin;
      drawLattice(ctx, g, ds, null, { kind: (r, c) => (isTin(r, c) ? { scale: SIZE, fill: fill } : null) });
    }

    function meters() {
      el('t-blows').textContent = blows;
      el('t-left').textContent = left;
      el('t-inside').textContent = ds.length;
      const full = ds.length >= SMAX;
      el('t-light').disabled = full;
      el('t-hard').disabled = full;
    }

    function advance(dt) {
      for (const d of ds) {
        if (d.state !== 'move' || d.dead) {
          continue;
        }
        const before = d.x;
        d.x += d.dir * d.v * dt;
        const tin = tinAhead(d, before);
        if (tin) {
          if (d.budget > 0) {
            d.budget--;
          } else {
            d.state = 'stuck';
            d.held = true;
            d.x = tin.x - d.dir * 0.5 * g.a;
            continue;
          }
        }
        for (const e of ds) {
          if (e === d || e.dead || d.dead || d.state !== 'move') {
            continue;
          }
          const dp = Math.abs(e.p - d.p);
          const was = (e.x - before) * d.dir;
          const ahead = (e.x - d.x) * d.dir;
          if (was < 0) {
            continue;
          }
          if (dp === 0) {
            if (e.dir !== d.dir && ahead < 0.6 * g.a) {
              d.dead = true;
              e.dead = true;
              left += 2;
            } else if (e.dir === d.dir && e.state === 'stuck' && ahead < 2.2 * g.a) {
              d.state = 'stuck';
              d.held = false;
              d.x = e.x - d.dir * 2 * g.a;
            }
          } else if (dp <= 2 && ahead < 1.2 * g.a && (e.state === 'stuck' || e.dir !== d.dir)) {
            d.state = 'stuck';
            e.state = 'stuck';
            d.held = false;
            e.held = false;
            d.x = e.x - d.dir * g.a;
          }
        }
        if (!d.dead && d.state === 'move' && (d.x < -2 * g.a || d.x > g.w + 2 * g.a)) {
          d.dead = true;
          left++;
        }
      }
      ds = ds.filter((d) => !d.dead);
    }

    function finish(hard, leftBefore, freed) {
      busy = false;
      meters();
      const parts = [['tinBlow', { passed: left - leftBefore, inside: ds.length }]];
      if (ds.length >= SMAX) {
        parts.push('tinFull');
      } else if (+amount() === 0) {
        parts.push('tinPure');
      } else if (hard) {
        parts.push(freed ? 'tinHardFreed' : 'tinHard');
      } else {
        parts.push('tinLight');
      }
      say(caption, ...parts);
    }

    function hit(hard) {
      if (busy || ds.length >= SMAX) {
        return;
      }
      busy = true;
      blows++;
      jolt(el('w-tin'));
      const leftBefore = left;
      let freed = 0;
      if (hard) {
        for (const d of ds) {
          if (d.held) {
            d.held = false;
            d.state = 'move';
            d.budget = BUDGET;
            d.v = SPEED * (0.6 + 0.8 * Math.random());
            freed++;
          }
        }
      }
      for (let i = 0; i < 3; i++) {
        const p = 1 + Math.floor(Math.random() * (g.rows - 3));
        const x = g.w * (0.2 + 0.6 * Math.random());
        for (const dir of [1, -1]) {
          ds.push({
            p: p,
            x: x + dir * 1.2 * g.a,
            dir: dir,
            v: SPEED * (0.4 + 1.2 * Math.random()),
            budget: hard ? BUDGET : 0,
            state: 'move'
          });
        }
      }
      last = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.03, (now - last) / 1000);
        last = now;
        advance(dt);
        render();
        if (ds.some((d) => d.state === 'move')) {
          requestAnimationFrame(tick);
        } else {
          finish(hard, leftBefore, freed);
        }
      };
      requestAnimationFrame(tick);
    }

    function reset() {
      if (busy) {
        return;
      }
      ds = [];
      blows = 0;
      left = 0;
      seedShift = Math.floor(Math.random() * 50);
      say(caption, +amount() === 0 ? 'tinStartPure' : 'tinStart');
      meters();
      render();
    }

    el('t-light').onclick = () => hit(false);
    el('t-hard').onclick = () => hit(true);
    el('t-reset').onclick = reset;
    renders.push(render);
    reset();
  }

  function cored() {
    const W = NARROW ? 360 : 560;
    const H = 360;
    const GW = 300;
    const STEPS = [
      { grow: 0, temp: 1100, x: 0.07 },
      { grow: 0.14, temp: 1000, x: 0.2 },
      { grow: 0.6, temp: 920, x: 0.41 },
      { grow: 0.94, temp: 840, x: 0.62 },
      { grow: 1, temp: 700, x: 0.82, solid: 1 },
      { grow: 1, temp: 700, x: 0.82, solid: 1, even: 1 }
    ];
    const COPPER = [[0, 1150], [0.09, 1085], [0.42, 1085], [1, 640]];
    const BRONZE = [[0, 1150], [0.2, 1000], [0.62, 840], [0.9, 640]];
    const LAYERS = 5;
    const canvas = el('c-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const graph = el('c-graph');
    const gtx = setupCanvas(graph, GW, H);
    const seeds = [];
    for (let i = 0; i < 8; i++) {
      seeds.push({
        x: W * (0.13 + 0.25 * (i % 4) + 0.1 * (hash(i, 3) - 0.5) + (i > 3 ? -0.03 : 0.03)),
        y: H * (0.27 + 0.46 * Math.floor(i / 4) + 0.16 * (hash(i + 5, 9) - 0.5)),
        ang: hash(i, 17) * TAU,
        len: (NARROW ? 62 : 84) * (0.75 + 0.5 * hash(i + 2, 4))
      });
    }
    let step = 0;
    let now = Object.assign({ solid: 0, even: 0 }, STEPS[0]);
    let from = now;
    let started = 0;
    let running = false;

    function arms(seed, len) {
      const out = [];
      for (let k = 0; k < 4; k++) {
        const a = seed.ang + k * TAU / 4;
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        out.push([seed.x, seed.y, seed.x + dx * len, seed.y + dy * len]);
        for (const pos of [0.35, 0.6, 0.82]) {
          if (len < seed.len * pos) {
            continue;
          }
          const bx = seed.x + dx * seed.len * pos;
          const by = seed.y + dy * seed.len * pos;
          const side = Math.min(seed.len * 0.42 * (1.1 - pos), len - seed.len * pos);
          out.push([bx, by, bx - dy * side, by + dx * side]);
          out.push([bx, by, bx + dy * side, by - dx * side]);
        }
      }
      return out;
    }

    function render() {
      const cu = P.atom;
      const sn = rgbOf(K['tin-rich']);
      const flat = cu.map((v, i) => Math.round(lerp(v, sn[i], 0.45)));
      const shade = (k) => {
        const rgb = cu.map((v, i) => Math.round(lerp(lerp(v, sn[i], k), flat[i], now.even)));
        return 'rgb(' + rgb.join(',') + ')';
      };
      const rest = rgbOf(K.liquid).map((v, i) => lerp(lerp(v, rgbOf(K.delta)[i], now.solid), flat[i], now.even));
      ctx.fillStyle = 'rgb(' + rest.map(Math.round).join(',') + ')';
      ctx.fillRect(0, 0, W, H);
      ctx.lineCap = 'round';
      for (let j = LAYERS - 1; j >= 0; j--) {
        const born = j / LAYERS;
        if (now.grow <= born) {
          continue;
        }
        const done = Math.min(now.grow, (j + 1) / LAYERS);
        ctx.strokeStyle = shade(j / (LAYERS - 1));
        ctx.lineWidth = 2 * (3 + 21 * done);
        for (const seed of seeds) {
          const reach = seed.len * (0.12 + 0.88 * done);
          ctx.beginPath();
          for (const s of arms(seed, reach)) {
            ctx.moveTo(s[0], s[1]);
            ctx.lineTo(s[2], s[3]);
          }
          ctx.stroke();
        }
      }
      drawGraph();
    }

    function drawGraph() {
      const M = { l: 44, r: 10, t: 14, b: 16 };
      const xOf = (v) => M.l + (GW - M.l - M.r) * v;
      const yOf = (t) => M.t + (H - M.t - M.b) * (1150 - t) / (1150 - 600);
      gtx.clearRect(0, 0, GW, H);
      gtx.font = '12px ' + K.sans;
      gtx.textAlign = 'right';
      gtx.textBaseline = 'middle';
      gtx.lineWidth = 1;
      for (const t of [1085, 1000, 840]) {
        gtx.strokeStyle = K.line;
        gtx.setLineDash([4, 4]);
        gtx.beginPath();
        gtx.moveTo(M.l, yOf(t));
        gtx.lineTo(GW - M.r, yOf(t));
        gtx.stroke();
        gtx.setLineDash([]);
        gtx.fillStyle = K.muted;
        gtx.fillText(t, M.l - 6, yOf(t));
      }
      [[COPPER, 'rgb(' + P.atom.join(',') + ')'], [BRONZE, K['tin-rich']]].forEach(([curve, colour]) => {
        gtx.strokeStyle = colour;
        gtx.lineWidth = 2.5;
        gtx.beginPath();
        curve.forEach((p, i) => {
          gtx[i ? 'lineTo' : 'moveTo'](xOf(p[0]), yOf(p[1]));
        });
        gtx.stroke();
      });
      if (!now.even) {
        gtx.fillStyle = K.text;
        gtx.beginPath();
        gtx.arc(xOf(now.x), yOf(along(BRONZE, now.x)[0]), 6, 0, TAU);
        gtx.fill();
      }
    }

    function labels() {
      say(el('c-count'), ['stepCount', { n: step + 1, total: STEPS.length }]);
      say(el('c-caption'), 'cored.' + step);
      if (STEPS[step].even) {
        say(el('c-temp'), 'coredHeat');
      } else {
        el('c-temp').textContent = STEPS[step].temp + ' °C';
      }
      el('c-back').disabled = step === 0;
      el('c-next').disabled = step === STEPS.length - 1;
    }

    function frame(t) {
      const k = clamp((t - started) / 900);
      const e = k * k * (3 - 2 * k);
      const to = Object.assign({ solid: 0, even: 0 }, STEPS[step]);
      now = {};
      for (const key of Object.keys(to)) {
        now[key] = lerp(from[key], to[key], e);
      }
      render();
      if (k < 1) {
        requestAnimationFrame(frame);
      } else {
        running = false;
      }
    }

    function go(to) {
      step = Math.max(0, Math.min(STEPS.length - 1, to));
      from = now;
      started = performance.now();
      labels();
      if (!running) {
        running = true;
        requestAnimationFrame(frame);
      }
    }

    el('c-back').onclick = () => go(step - 1);
    el('c-next').onclick = () => go(step + 1);
    renders.push(render);
    labels();
    render();
  }

  function edge() {
    const W = NARROW ? 360 : 920;
    const H = NARROW ? 250 : 260;
    const LIMIT = 3;
    const NEED = 5;
    const canvas = el('e-canvas');
    const ctx = setupCanvas(canvas, W, H);
    const caption = el('e-caption');
    let hits = 0;
    let total = 0;
    let anneals = 0;
    let cracked = false;
    let done = false;

    function hardness(k) {
      return clamp(1 - k / 0.3) * hits / (LIMIT + 1);
    }

    function render() {
      const bronze = rgbOf(K.bronze);
      const x0 = W * 0.06;
      const x1 = W * 0.94;
      const mid = H * 0.36;
      const thin = Math.min(1, total / NEED);
      ctx.clearRect(0, 0, W, H);
      const n = 60;
      for (let i = 0; i < n; i++) {
        const k0 = i / n;
        const k1 = (i + 1) / n;
        const half = (k) => H * (0.1 + 0.2 * Math.pow(1 - k, 1.6) + 0.02 * thin * clamp(1 - k / 0.2));
        ctx.fillStyle = mix(bronze, P.hot, 0.85 * hardness(1 - k1));
        ctx.beginPath();
        ctx.moveTo(lerp(x0, x1, k0), mid - half(1 - k0));
        ctx.lineTo(lerp(x0, x1, k1) + 0.6, mid - half(1 - k1));
        ctx.lineTo(lerp(x0, x1, k1) + 0.6, mid + half(1 - k1));
        ctx.lineTo(lerp(x0, x1, k0), mid + half(1 - k0));
        ctx.fill();
      }
      const base = H * 0.86;
      for (let i = 0; i < n; i++) {
        const k0 = i / n;
        const k1 = (i + 1) / n;
        const thick = (k) => {
          const edgeward = clamp(1 - k / 0.3);
          const taper = lerp(1, lerp(0.55, 0.12, thin), edgeward * edgeward);
          return H * 0.13 * taper * (k < 0.02 ? k / 0.02 : 1);
        };
        ctx.fillStyle = mix(bronze, P.hot, 0.85 * hardness(1 - k1));
        ctx.beginPath();
        ctx.moveTo(lerp(x0, x1, k0), base - thick(1 - k0));
        ctx.lineTo(lerp(x0, x1, k1) + 0.6, base - thick(1 - k1));
        ctx.lineTo(lerp(x0, x1, k1) + 0.6, base);
        ctx.lineTo(lerp(x0, x1, k0), base);
        ctx.fill();
      }
      if (cracked) {
        ctx.strokeStyle = K.danger;
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(x1 + 2, mid - H * 0.05);
        ctx.lineTo(x1 - W * 0.03, mid - H * 0.02);
        ctx.lineTo(x1 - W * 0.045, mid + H * 0.04);
        ctx.lineTo(x1 - W * 0.08, mid + H * 0.03);
        ctx.stroke();
      }
    }

    function meters() {
      const e = 1 + 0.25 * hits;
      el('e-edge').textContent = '×' + e.toFixed(2);
      el('e-edge-bar').style.width = (100 * e / 2) + '%';
      el('e-body').textContent = '×1.00';
      el('e-body-bar').style.width = '50%';
      say(el('e-count'), ['edgeCount', { blows: total, anneals: anneals }]);
      el('e-hit').disabled = cracked || done;
      el('e-anneal').disabled = cracked || done;
    }

    function hit() {
      hits++;
      total++;
      jolt(el('w-edge'));
      if (hits > LIMIT) {
        cracked = true;
        say(caption, 'edgeCrack');
      } else if (total >= NEED) {
        done = true;
        say(caption, ['edgeDone', { blows: total, anneals: anneals }]);
      } else if (hits === LIMIT) {
        say(caption, 'edgeLimit');
      } else {
        say(caption, 'edgeHit');
      }
      meters();
      render();
    }

    function anneal() {
      if (hits === 0) {
        say(caption, 'edgeWasted');
      } else {
        say(caption, 'edgeAnneal');
      }
      anneals++;
      hits = 0;
      meters();
      render();
    }

    el('e-hit').onclick = hit;
    el('e-anneal').onclick = anneal;
    el('e-reset').onclick = () => {
      hits = 0;
      total = 0;
      anneals = 0;
      cracked = false;
      done = false;
      say(caption, 'edgeStart');
      meters();
      render();
    };
    renders.push(render);
    say(caption, 'edgeStart');
    meters();
    render();
  }

  readColours();
  renders.unshift(readColours);
  MB.register('ch4', [['w-mix', mixture], ['w-atoms', atoms], ['w-hold', hold], ['w-delta', delta], ['w-tin', lensTin], ['w-cored', cored], ['w-edge', edge]]);
})();

;
Course.plugin(E => {
  const { h, esc, L, rich, richT } = E;
  const base = () => (window.BOOK_SITE ? window.BOOK_SITE.base : './');

  window.Metal = {
    /** Starts a widget block: its markup in the reader's language, then the chapter's widget code. */
    mount(b, el, api) {
      const lesson = E.lessons.find(l => l.blocks.includes(b));
      MB.mount(lesson ? lesson.id : '', L(b.html), lesson ? L(lesson.strings) : {}, el, api.onDispose);
    },
  };

  function renderH(b, ctx, i) {
    const e = h('h2', 'b-h', (b.kicker ? `<span class="h-kick">${rich(b.kicker)}</span>` : '') + rich(b.text));
    e.id = `s-${ctx.lesson.id}-${b.id || i}`;
    return e;
  }
  function renderIntro(b, ctx) {
    const d = h('div', 'b-intro');
    if (ctx.lesson.era) d.append(h('div', 'in-era', rich(ctx.lesson.era)));
    d.append(h('p', 'in-lead', richT(b.html, ctx)));
    return d;
  }
  function renderPhoto(b, ctx) {
    const f = h('figure', 'b-photo');
    f.innerHTML = `<img src="${base()}assets/img/${esc(b.src)}" alt="${esc(L(b.alt))}" width="${b.width}" height="${b.height}" loading="lazy"><figcaption>${richT(b.caption, ctx)}</figcaption>`;
    return f;
  }
  function renderSources(b) {
    const ol = h('ol', 'b-sources');
    ol.innerHTML = b.items.map(x => `<li id="${esc(x.id)}">${rich(x.html)}</li>`).join('');
    ol.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
    return ol;
  }
  function renderText(b, ctx) {
    return h('div', 'b-text prose' + (b.cls ? ' ' + b.cls : ''), richT(b.html, ctx));
  }

  const SKIP = '.old-name, .npop, script, style, canvas, button, a, nav, .side, .topbar, .b-sources, .b-quiz, .mw, .in-era';
  let placeAny = null;
  let placeEach = [];
  try {
    const list = window.PLACES || [];
    placeAny = list.length ? new RegExp('(?<![\\p{L}])(?:' + list.map(p => p[0]).join('|') + ')(?![\\p{L}])', 'gu') : null;
    placeEach = list.map(p => [new RegExp('^(?:' + p[0] + ')$', 'u'), p[1]]);
  } catch (e) {
    placeAny = null;
  }
  function places(root) {
    if (!placeAny) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement && !node.parentElement.closest(SKIP)) nodes.push(node);
    }
    for (const node of nodes) {
      const text = node.nodeValue;
      placeAny.lastIndex = 0;
      let at = 0;
      let m = placeAny.exec(text);
      if (!m) continue;
      const parts = document.createDocumentFragment();
      while (m) {
        const entry = placeEach.find(p => p[0].test(m[0]));
        if (entry) {
          parts.append(text.slice(at, m.index));
          const span = h('span', 'old-name');
          span.tabIndex = 0;
          span.dataset.now = entry[1];
          span.textContent = m[0];
          parts.append(span);
          at = m.index + m[0].length;
        }
        m = placeAny.exec(text);
      }
      parts.append(text.slice(at));
      node.replaceWith(parts);
    }
  }

  function footnotes(root) {
    root.querySelectorAll('.lesson, .pchap').forEach(ch => {
      const items = [...ch.querySelectorAll('.b-sources > li')];
      ch.querySelectorAll('a.fn').forEach(a => {
        const n = items.findIndex(li => '#' + li.id === a.getAttribute('href')) + 1;
        a.textContent = n ? '[' + n + ']' : '[?]';
        a.setAttribute('aria-label', E.t('footnote').replace('{n}', n));
      });
    });
  }

  function upcoming(main) {
    const map = main.querySelector('.home-sec .map');
    if (!map || map.dataset.metal) return;
    map.dataset.metal = '1';
    map.querySelectorAll('a').forEach(a => {
      const l = E.lessons.find(x => a.getAttribute('href').includes(x.id));
      if (l && l.era) a.querySelector('small').insertAdjacentHTML('afterend', `<span class="era">${rich(l.era)}</span>`);
    });
    (Course.upcoming || []).forEach(x => {
      map.insertAdjacentHTML('beforeend', `<div class="soon"><small>${E.t('chapter')} ${esc(x.num)}</small><span class="era">${rich(x.era)}</span><b>${rich(x.title)}</b><span>${rich(x.summary)}</span></div>`);
    });
    if (Course.upcomingNote) map.insertAdjacentHTML('afterend', `<p class="soon-note">${rich(Course.upcomingNote)}</p>`);
  }

  function decorate() {
    const main = document.querySelector('main.main') || document.querySelector('.book');
    if (!main) return;
    upcoming(main);
    places(main);
    footnotes(main);
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; decorate(); }); } };
  new MutationObserver(records => {
    if (records.some(r => r.target === document.body || (r.target.matches && r.target.matches('main.main, .book')))) queue();
  }).observe(document.documentElement, { childList: true, subtree: true });

  const pop = h('div', 'npop');
  pop.hidden = true;
  const tip = h('div', 'deg-tip');
  tip.hidden = true;
  const attach = () => { if (!pop.isConnected) document.body.append(pop, tip); };
  const touch = matchMedia('(hover: none)');
  let popFor = null;
  let popTimer = 0;
  function hideNote() { pop.hidden = true; popFor = null; }
  function showNote(a) {
    attach();
    clearTimeout(popTimer);
    const now = a.dataset.now;
    const item = now ? null : document.getElementById(a.getAttribute('href').slice(1));
    if ((!item && !now) || popFor === a) return;
    popFor = a;
    if (now) pop.textContent = now; else pop.innerHTML = item.innerHTML;
    pop.hidden = false;
    const rect = a.getBoundingClientRect();
    const left = Math.max(12, Math.min(innerWidth - pop.offsetWidth - 12, rect.left - 24));
    const above = rect.top > pop.offsetHeight + 70;
    pop.style.left = left + scrollX + 'px';
    pop.style.top = (above ? rect.top - pop.offsetHeight - 6 : rect.bottom + 6) + scrollY + 'px';
  }
  function noteLink(e) {
    const a = e.target.closest ? e.target.closest('a.fn, .old-name') : null;
    return a && !pop.contains(a) ? a : null;
  }
  document.addEventListener('mouseover', e => {
    const a = noteLink(e);
    if (a) showNote(a); else if (pop.contains(e.target)) clearTimeout(popTimer);
  });
  document.addEventListener('mouseout', e => {
    if (noteLink(e) || pop.contains(e.target)) { clearTimeout(popTimer); popTimer = setTimeout(hideNote, 300); }
  });
  let openAtDown = false;
  document.addEventListener('pointerdown', () => { openAtDown = !pop.hidden || !tip.hidden; }, true);
  document.addEventListener('click', e => {
    const a = noteLink(e);
    const wasOpen = openAtDown || !pop.hidden;
    openAtDown = false;
    if (a && a.dataset.now) { e.stopImmediatePropagation(); tip.hidden = true; showNote(a); return; }
    if (a && touch.matches) { e.preventDefault(); tip.hidden = true; showNote(a); return; }
    const hit = touch.matches && !a && !pop.contains(e.target) ? celsiusAt(e.clientX, e.clientY) : null;
    if (hit) { hideNote(); showTip(hit, e.clientX); e.stopImmediatePropagation(); }
    else if (!pop.contains(e.target) && (wasOpen || (touch.matches && !tip.hidden))) { hideNote(); tip.hidden = true; }
  }, true);

  const NUM = /[−-]?\d+(?:[.,]\d+)?/g;
  const CELSIUS = /([−-]?\d+(?:[.,]\d+)?(?:(?:–|,? (?:to|and|до|и) |, )[−-]?\d+(?:[.,]\d+)?)*)\s*°C/g;
  function fahrenheit(text) {
    return text.replace(NUM, n => {
      const mark = /[.,]/.exec(n);
      const digits = mark ? n.length - mark.index - 1 : 0;
      const f = parseFloat(n.replace('−', '-').replace(',', '.')) * 1.8 + 32;
      return f.toFixed(digits).replace('-', '−').replace('.', mark ? mark[0] : '.');
    }) + ' °F';
  }
  function caretAt(x, y) {
    if (document.caretPositionFromPoint) { const pos = document.caretPositionFromPoint(x, y); return pos && { node: pos.offsetNode, offset: pos.offset }; }
    if (document.caretRangeFromPoint) { const range = document.caretRangeFromPoint(x, y); return range && { node: range.startContainer, offset: range.startOffset }; }
    return null;
  }
  function celsiusAt(x, y) {
    const caret = caretAt(x, y);
    if (!caret || caret.node.nodeType !== 3) return null;
    for (const m of caret.node.nodeValue.matchAll(CELSIUS)) {
      if (caret.offset < m.index || caret.offset > m.index + m[0].length) continue;
      const range = document.createRange();
      range.setStart(caret.node, m.index);
      range.setEnd(caret.node, m.index + m[0].length);
      const rect = [...range.getClientRects()].find(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
      if (rect) return { rect, text: fahrenheit(m[1]) };
    }
    return null;
  }
  function showTip(hit, at) {
    attach();
    tip.hidden = false;
    tip.textContent = hit.text;
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.max(half + 4, Math.min(innerWidth - half - 4, at)) + 'px';
    tip.style.top = hit.rect.top + 'px';
  }
  document.addEventListener('mousemove', e => {
    if (document.body.classList.contains('dragging')) return;
    const hit = celsiusAt(e.clientX, e.clientY);
    tip.hidden = !hit;
    if (hit) showTip(hit, e.clientX);
  });
  document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

  return {
    name: 'metal',
    ui: {
      en: { footnote: 'Source {n} in the list at the end of the chapter' },
      ru: { footnote: 'Источник {n} в списке в конце главы' },
    },
    blocks: { h: renderH, intro: renderIntro, sub: (b) => h('h3', 'b-sub', rich(b.text)), photo: renderPhoto, sources: renderSources, text: renderText },
  };
});

;
(function () {
  if (!['127.0.0.1', 'localhost'].includes(location.hostname)) {
    return;
  }
  const KEY = 'metal-book-feedback';
  const TAGS = ['Непонятно', 'Похоже на ошибку', 'Хочу подробнее', 'Другое'];
  const pageName = () => {
    const r = window.BOOK_SITE ? window.BOOK_SITE.route : null;
    const id = r ? r.id : new URLSearchParams(location.search).get('ch');
    return (id || 'index') + ' (' + document.documentElement.lang + ')';
  };
  let items = load();
  let pending = null;
  let tag = TAGS[0];

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch (e) {
      return;
    }
  }

  function h(tagName, cls, text) {
    const node = document.createElement(tagName);
    if (cls) {
      node.className = cls;
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function sectionFor(node) {
    let found = '';
    document.querySelectorAll('h1, h2, h3').forEach((x) => {
      if (x.closest('.fb')) {
        return;
      }
      if (x.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) {
        found = x.textContent.trim();
      }
    });
    return found;
  }

  function widgetInfo(w) {
    const title = w.querySelector('.w-title');
    const inner = w.querySelector('.mw');
    const state = Array.from(w.querySelectorAll('.mw .caption, .mw .meter-head'))
      .map((x) => Array.from(x.childNodes).map((c) => c.textContent).join(' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(' | ');
    return { widgetId: inner ? inner.id : '', widgetTitle: title ? title.textContent.trim().replace(/\.$/, '') : '', state: state };
  }

  function exportText() {
    const pages = [];
    items.forEach((it) => {
      if (!pages.includes(it.page)) {
        pages.push(it.page);
      }
    });
    const out = ['Замечания к учебнику metal-book', ''];
    let n = 0;
    pages.forEach((p) => {
      const list = items.filter((it) => it.page === p);
      out.push('Файл: ' + p + ' (' + list[0].pageTitle + ')');
      list.forEach((it) => {
        n++;
        out.push(n + '. [' + it.tag + '] Раздел: «' + it.section + '»');
        if (it.widgetId) {
          out.push('   Опыт: «' + it.widgetTitle + '» (#' + it.widgetId + ')');
        }
        if (it.quote) {
          out.push('   Выделенный текст: «' + it.quote + '»');
        }
        if (it.state) {
          out.push('   Состояние опыта: ' + it.state);
        }
        out.push('   Комментарий: ' + (it.comment || 'нет'));
      });
      out.push('');
    });
    return out.join('\n');
  }

  const root = h('div', 'fb');
  const markBtn = h('button', 'fb-mark', 'Отметить это место');
  const fab = h('button', 'fb-fab');
  const dialog = h('div', 'fb-card fb-dialog');
  const drawer = h('div', 'fb-card fb-drawer');
  root.append(markBtn, fab, dialog, drawer);

  function refreshFab() {
    fab.textContent = 'Замечания: ' + items.length;
  }

  function openDialog(data) {
    pending = data;
    tag = TAGS[0];
    markBtn.style.display = 'none';
    drawer.style.display = 'none';
    dialog.textContent = '';
    dialog.append(h('strong', '', data.widgetId && !data.quote ? 'Замечание к опыту «' + data.widgetTitle + '»' : 'Замечание к тексту'));
    if (data.quote) {
      dialog.append(h('blockquote', '', data.quote));
    }
    const chips = h('div', 'fb-chips');
    TAGS.forEach((t) => {
      const chip = h('button', 'fb-chip' + (t === tag ? ' on' : ''), t);
      chip.onclick = () => {
        tag = t;
        chips.querySelectorAll('.fb-chip').forEach((c) => c.classList.toggle('on', c === chip));
      };
      chips.append(chip);
    });
    const area = h('textarea');
    area.placeholder = 'Что именно не так или непонятно (можно оставить пустым)';
    const row = h('div', 'fb-row');
    const ok = h('button', '', 'Сохранить');
    const cancel = h('button', 'ghost', 'Отмена');
    ok.onclick = () => {
      items.push(Object.assign({ page: pageName(), pageTitle: document.title, tag: tag, comment: area.value.trim() }, pending));
      save();
      refreshFab();
      dialog.style.display = 'none';
    };
    cancel.onclick = () => {
      dialog.style.display = 'none';
    };
    row.append(ok, cancel);
    dialog.append(chips, area, row);
    dialog.style.display = 'block';
    area.focus();
  }

  function copy(text, done) {
    const fallback = () => {
      const area = h('textarea');
      area.value = text;
      document.body.append(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      area.remove();
      done(ok);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => done(true), fallback);
    } else {
      fallback();
    }
  }

  function openDrawer() {
    dialog.style.display = 'none';
    drawer.textContent = '';
    drawer.append(h('strong', '', 'Замечания для доработки'));
    if (!items.length) {
      drawer.append(h('p', 'fb-muted', 'Пока пусто. Выдели любой текст на странице или нажми «Отметить» в углу опыта.'));
    }
    const list = h('div', 'fb-list');
    items.forEach((it, i) => {
      const item = h('div', 'fb-item');
      item.append(h('b', '', it.tag + ' · ' + it.page));
      item.append(h('div', 'fb-muted', it.quote ? '«' + it.quote.slice(0, 140) + (it.quote.length > 140 ? '…' : '') + '»' : 'Опыт «' + it.widgetTitle + '»'));
      if (it.comment) {
        item.append(h('div', '', it.comment));
      }
      const del = h('button', 'ghost fb-mini', 'Удалить');
      del.onclick = () => {
        items.splice(i, 1);
        save();
        refreshFab();
        openDrawer();
      };
      item.append(del);
      list.append(item);
    });
    const row = h('div', 'fb-row');
    const copyBtn = h('button', '', 'Скопировать для Claude');
    const clear = h('button', 'ghost', 'Очистить всё');
    const close = h('button', 'ghost', 'Закрыть');
    const manual = h('textarea', 'fb-manual');
    manual.readOnly = true;
    manual.style.display = 'none';
    copyBtn.disabled = !items.length;
    copyBtn.onclick = () => {
      const text = exportText();
      copy(text, (ok) => {
        copyBtn.textContent = ok ? 'Скопировано. Вставь в чат' : 'Не вышло: скопируй вручную ниже';
        if (!ok) {
          manual.value = text;
          manual.style.display = 'block';
          manual.select();
        }
      });
    };
    clear.onclick = () => {
      items = [];
      save();
      refreshFab();
      drawer.style.display = 'none';
    };
    close.onclick = () => {
      drawer.style.display = 'none';
    };
    row.append(copyBtn, clear, close);
    drawer.append(list, row, manual);
    drawer.style.display = 'block';
  }

  function onSelection() {
    const sel = window.getSelection();
    const text = sel ? sel.toString().replace(/\s+/g, ' ').trim() : '';
    if (!text || !sel.rangeCount) {
      markBtn.style.display = 'none';
      return;
    }
    const range = sel.getRangeAt(0);
    const start = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
    if (!start || start.closest('.fb')) {
      return;
    }
    const rect = range.getBoundingClientRect();
    const w = start.closest('.b-widget');
    const data = Object.assign({ quote: text.slice(0, 600), section: sectionFor(start) }, w ? widgetInfo(w) : {});
    markBtn.style.display = 'block';
    markBtn.style.top = Math.min(window.innerHeight - 50, rect.bottom + 8) + 'px';
    markBtn.style.left = Math.max(8, Math.min(window.innerWidth - 190, rect.left)) + 'px';
    markBtn.onclick = () => openDialog(data);
  }

  markBtn.onmousedown = (e) => e.preventDefault();
  document.addEventListener('mouseup', () => setTimeout(onSelection, 0));
  document.addEventListener('touchend', () => setTimeout(onSelection, 0));
  document.addEventListener('scroll', () => {
    markBtn.style.display = 'none';
  }, { passive: true });
  fab.onclick = openDrawer;

  function scan() {
    if (!root.isConnected && document.querySelector('main.main')) {
      document.body.append(root);
    }
    document.querySelectorAll('.b-widget > .w-cap').forEach((cap) => {
      if (cap.querySelector('.fb-mini')) {
        return;
      }
      const w = cap.parentElement;
      const btn = h('button', 'fb-mini', 'Отметить');
      btn.onclick = () => openDialog(Object.assign({ quote: '', section: sectionFor(w) }, widgetInfo(w)));
      cap.append(btn);
    });
  }

  new MutationObserver((records) => {
    if (records.some((r) => r.target === document.body || (r.target.matches && r.target.matches('main.main')))) {
      scan();
    }
  }).observe(document.documentElement, { childList: true, subtree: true });

  refreshFab();
})();

;

;
/* 00-book.js */
{
Course.glossary({
  "atom": {
    "term": {
      "en": "Atom",
      "ru": "Атом"
    },
    "en": "a tiny ball of matter",
    "ru": "крошечный шарик вещества"
  },
  "crystal": {
    "term": {
      "en": "Crystal",
      "ru": "Кристалл"
    },
    "en": "atoms arranged in regular rows",
    "ru": "атомы, расположенные ровными рядами"
  },
  "metallic bonding": {
    "term": {
      "en": "Metallic bonding",
      "ru": "Металлическая связь"
    },
    "en": "the shared “glue” between all the atoms in a metal",
    "ru": "общий «клей» между всеми атомами металла"
  },
  "dislocation": {
    "term": {
      "en": "Dislocation",
      "ru": "Дислокация"
    },
    "en": "a fold in the rows of atoms that can travel through a crystal",
    "ru": "складка в рядах атомов, которая может двигаться по кристаллу"
  },
  "work hardening": {
    "term": {
      "en": "Work hardening",
      "ru": "Наклёп"
    },
    "en": "making metal stronger by hammering it",
    "ru": "упрочнение металла ковкой"
  },
  "grain": {
    "term": {
      "en": "Grain",
      "ru": "Зерно"
    },
    "en": "one small crystal in a piece of metal; the piece contains many grains",
    "ru": "один маленький кристалл в куске металла; таких зёрен в куске много"
  },
  "internal stresses": {
    "term": {
      "en": "Internal stresses",
      "ru": "Внутренние напряжения"
    },
    "en": "forces within metal that pull or push on neighbouring parts",
    "ru": "силы внутри металла, которые тянут или толкают соседние части"
  },
  "cu": {
    "term": {
      "en": "Cu",
      "ru": "Cu"
    },
    "en": "the chemical symbol for copper",
    "ru": "химическое обозначение меди"
  },
  "temperature": {
    "term": {
      "en": "Temperature",
      "ru": "Температура"
    },
    "en": "a measure of how much atoms shake",
    "ru": "мера того, насколько сильно дрожат атомы"
  },
  "annealing": {
    "term": {
      "en": "Annealing",
      "ru": "Отжиг"
    },
    "en": "heating that makes work-hardened metal soft again",
    "ru": "нагрев, который снова делает наклёпанный металл мягким"
  },
  "ductility": {
    "term": {
      "en": "Ductility",
      "ru": "Пластичность"
    },
    "en": "the ability to change shape without cracking",
    "ru": "способность менять форму без трещин"
  },
  "molecule": {
    "term": {
      "en": "Molecule",
      "ru": "Молекула"
    },
    "en": "a group of atoms joined together",
    "ru": "группа атомов, соединённых вместе"
  },
  "recovery": {
    "term": {
      "en": "Recovery",
      "ru": "Возврат"
    },
    "en": "the first stage of annealing: folds move, and some cancel each other out",
    "ru": "первая стадия отжига: складки движутся, и часть из них уничтожает друг друга"
  },
  "recrystallisation": {
    "term": {
      "en": "Recrystallisation",
      "ru": "Рекристаллизация"
    },
    "en": "the second stage: new grains without folds replace old grains",
    "ru": "вторая стадия: новые зёрна без складок заменяют старые"
  },
  "grain growth": {
    "term": {
      "en": "Grain growth",
      "ru": "Рост зёрен"
    },
    "en": "the third stage, caused by overheating: grains get bigger and the metal weakens",
    "ru": "третья стадия, вызванная перегревом: зёрна становятся крупнее, металл слабеет"
  },
  "o2, oxygen": {
    "term": {
      "en": "O2, oxygen",
      "ru": "O2, кислород"
    },
    "en": "a gas in the air that joins with metal when it is heated",
    "ru": "газ из воздуха, который соединяется с металлом при нагреве"
  },
  "cuo, copper oxide": {
    "term": {
      "en": "CuO, copper oxide",
      "ru": "CuO, оксид меди"
    },
    "en": "a black substance that breaks easily: copper joined with oxygen",
    "ru": "чёрное вещество, которое легко крошится: медь, соединённая с кислородом"
  },
  "ore": {
    "term": {
      "en": "Ore",
      "ru": "Руда"
    },
    "en": "stone from which metal can be got",
    "ru": "камень, из которого можно получить металл"
  },
  "smelting": {
    "term": {
      "en": "Smelting",
      "ru": "Выплавка"
    },
    "en": "getting metal out of ore with heat and charcoal",
    "ru": "получение металла из руды с помощью жара и угля"
  },
  "charcoal": {
    "term": {
      "en": "Charcoal",
      "ru": "Древесный уголь"
    },
    "en": "light black fuel made by heating wood with very little air; mostly carbon",
    "ru": "лёгкое чёрное топливо, полученное нагревом дерева почти без воздуха; в основном углерод"
  },
  "crucible": {
    "term": {
      "en": "Crucible",
      "ru": "Тигель"
    },
    "en": "a container that holds ore or metal during strong heating",
    "ru": "сосуд для сильного нагрева руды или металла"
  },
  "fire clay": {
    "term": {
      "en": "Fire clay",
      "ru": "Огнеупорная глина"
    },
    "en": "clay that withstands more than 1500 °C",
    "ru": "глина, которая выдерживает больше 1500 °C"
  },
  "slag": {
    "term": {
      "en": "Slag",
      "ru": "Шлак"
    },
    "en": "glassy waste from stone, ash and parts of the crucible",
    "ru": "стекловидные отходы из породы, золы и частиц тигля"
  },
  "mould": {
    "term": {
      "en": "Mould",
      "ru": "Литейная форма"
    },
    "en": "a hollow with the shape of the object to be cast",
    "ru": "полость с очертаниями будущей отливки"
  },
  "casting": {
    "term": {
      "en": "Casting",
      "ru": "Литьё; отливка"
    },
    "en": "pouring liquid metal into a mould; also the object made this way",
    "ru": "заливка жидкого металла в форму; вещь, полученная этим способом"
  },
  "reduction": {
    "term": {
      "en": "Reduction",
      "ru": "Восстановление"
    },
    "en": "here, taking oxygen from copper oxide to leave copper metal",
    "ru": "здесь: удаление кислорода из оксида меди, после которого остаётся металл"
  },
  "co, carbon monoxide": {
    "term": {
      "en": "CO, carbon monoxide",
      "ru": "CO, угарный газ"
    },
    "en": "a deadly gas that takes oxygen from copper oxide",
    "ru": "смертельно опасный газ, который забирает кислород у оксида меди"
  },
  "h, hydrogen": {
    "term": {
      "en": "H, hydrogen",
      "ru": "H, водород"
    },
    "en": "one of the two kinds of atom in water",
    "ru": "один из двух видов атомов в воде"
  },
  "malachite": {
    "term": {
      "en": "Malachite",
      "ru": "Малахит"
    },
    "en": "a bright green stone from which copper can be got",
    "ru": "ярко-зелёный камень, из которого можно получить медь"
  },
  "azurite": {
    "term": {
      "en": "Azurite",
      "ru": "Азурит"
    },
    "en": "a blue stone found beside native copper",
    "ru": "синий камень, встречающийся рядом с самородной медью"
  },
  "blowpipe": {
    "term": {
      "en": "Blowpipe",
      "ru": "Духовая трубка"
    },
    "en": "a tube for blowing air into charcoal by mouth",
    "ru": "трубка, через которую ртом подают воздух в уголь"
  },
  "bellows": {
    "term": {
      "en": "Bellows",
      "ru": "Мехи"
    },
    "en": "a device that pushes air when squeezed",
    "ru": "приспособление, которое выталкивает воздух при сжатии"
  },
  "prills": {
    "term": {
      "en": "Prills",
      "ru": "Корольки"
    },
    "en": "small beads of metal left by smelting",
    "ru": "маленькие капли металла, полученные при выплавке"
  },
  "copper age": {
    "term": {
      "en": "Copper Age",
      "ru": "Медный век"
    },
    "en": "the time when people began to use copper from ore",
    "ru": "время, когда люди начали пользоваться медью из руды"
  },
  "furnace": {
    "term": {
      "en": "Furnace",
      "ru": "Горн"
    },
    "en": "a place built to hold a very hot fire",
    "ru": "устройство для получения сильного жара"
  },
  "lost-wax casting": {
    "term": {
      "en": "Lost-wax casting",
      "ru": "Литьё по выплавляемой модели"
    },
    "en": "making a clay mould around wax, melting the wax out, then filling the hollow with metal",
    "ru": "восковую модель покрывают глиной, воск выплавляют, а в полость заливают металл"
  },
  "nitrogen": {
    "term": {
      "en": "Nitrogen",
      "ru": "Азот"
    },
    "en": "the gas that makes up most of the air; here it only carries heat",
    "ru": "газ, которого в воздухе больше всего; здесь он только переносит тепло"
  },
  "nucleus": {
    "term": {
      "en": "Nucleus",
      "ru": "Зародыш"
    },
    "en": "a small starting group of atoms in regular rows, which grows into a crystal",
    "ru": "маленькая начальная группа атомов с правильными рядами, из которой растёт кристалл"
  },
  "grain boundary": {
    "term": {
      "en": "Grain boundary",
      "ru": "Граница зёрен"
    },
    "en": "the place where grains with different row directions meet",
    "ru": "место встречи зёрен с разным направлением рядов"
  },
  "dissolved gas": {
    "term": {
      "en": "Dissolved gas",
      "ru": "Растворённый газ"
    },
    "en": "gas spread through liquid metal rather than gathered in bubbles",
    "ru": "газ, распределённый по жидкому металлу, а не собранный в пузырьки"
  },
  "misrun": {
    "term": {
      "en": "Misrun",
      "ru": "Недолив"
    },
    "en": "a casting that froze before the metal filled the mould",
    "ru": "изъян отливки: металл застыл, не заполнив форму"
  },
  "reservoir": {
    "term": {
      "en": "Reservoir",
      "ru": "Прибыль"
    },
    "en": "an extra pocket of liquid metal that feeds a casting as it shrinks",
    "ru": "дополнительная полость с жидким металлом, который питает отливку при её сжатии"
  },
  "shaft furnace": {
    "term": {
      "en": "Shaft furnace",
      "ru": "Шахтная печь"
    },
    "en": "a tall hollow furnace filled with ore and charcoal",
    "ru": "высокая полая печь, заполненная рудой и углём"
  },
  "tin": {
    "term": {
      "en": "Tin",
      "ru": "Олово"
    },
    "en": "a soft metal added to copper to make bronze",
    "ru": "мягкий металл, который добавляют к меди для получения бронзы"
  },
  "alloy": {
    "term": {
      "en": "Alloy",
      "ru": "Сплав"
    },
    "en": "a metal made by mixing a metal with another substance, usually another metal",
    "ru": "металл, полученный смешиванием металла с другим веществом, чаще всего тоже металлом"
  },
  "bronze": {
    "term": {
      "en": "Bronze",
      "ru": "Бронза"
    },
    "en": "here, an alloy of copper and tin",
    "ru": "здесь: сплав меди и олова"
  },
  "arsenic": {
    "term": {
      "en": "Arsenic",
      "ru": "Мышьяк"
    },
    "en": "a substance found in some copper ores that changes copper's properties; its fumes are poisonous",
    "ru": "вещество из некоторых медных руд, которое меняет свойства меди; его испарения ядовиты"
  },
  "arsenical copper": {
    "term": {
      "en": "Arsenical copper",
      "ru": "Мышьяковая медь"
    },
    "en": "copper containing arsenic, whether from the ore or added separately",
    "ru": "медь, содержащая мышьяк, попавший с рудой или добавленный отдельно"
  },
  "oxide": {
    "term": {
      "en": "Oxide",
      "ru": "Оксид"
    },
    "en": "a compound with oxygen",
    "ru": "соединение с кислородом"
  },
  "bronze age": {
    "term": {
      "en": "Bronze Age",
      "ru": "Бронзовый век"
    },
    "en": "the period of a culture that made bronze or traded for it; its dates vary by region",
    "ru": "период культуры, которая производила бронзу или получала её через торговлю; его даты различаются по регионам"
  },
  "cassiterite": {
    "term": {
      "en": "Cassiterite",
      "ru": "Касситерит"
    },
    "en": "a dark, heavy stone that is the main ore of tin",
    "ru": "тёмный тяжёлый камень, главная руда олова"
  },
  "phosphorus": {
    "term": {
      "en": "Phosphorus",
      "ru": "Фосфор"
    },
    "en": "a substance added in small amounts to some modern bronzes",
    "ru": "вещество, которое в небольшом количестве добавляют в некоторые современные бронзы"
  },
  "jin": {
    "term": {
      "en": "Jin",
      "ru": "Цзинь"
    },
    "en": "one of the two casting ingredients named in the Kaogong ji; possibly a prepared alloy",
    "ru": "одно из двух веществ для литья в Каогун цзи; возможно, готовый сплав"
  },
  "xi": {
    "term": {
      "en": "Xi",
      "ru": "Си"
    },
    "en": "the other casting ingredient in the Kaogong ji; not certainly pure tin",
    "ru": "второе вещество для литья в Каогун цзи; не обязательно чистое олово"
  },
  "solid solution": {
    "term": {
      "en": "Solid solution",
      "ru": "Твёрдый раствор"
    },
    "en": "a solid with atoms of a second kind scattered among those of the first",
    "ru": "твёрдое вещество, в котором атомы второго вида рассеяны среди атомов первого"
  },
  "stiffness": {
    "term": {
      "en": "Stiffness",
      "ru": "Жёсткость"
    },
    "en": "how strongly a material resists being deformed",
    "ru": "то, насколько сильно материал сопротивляется изменению формы"
  },
  "brinell scale": {
    "term": {
      "en": "Brinell scale",
      "ru": "Шкала Бринелля"
    },
    "en": "a hardness scale; larger numbers mean harder metal",
    "ru": "шкала твёрдости; чем больше число, тем твёрже металл"
  },
  "vickers scale": {
    "term": {
      "en": "Vickers scale",
      "ru": "Шкала Виккерса"
    },
    "en": "another hardness scale, with numbers roughly similar to Brinell numbers but not identical; comparison across the scales is difficult",
    "ru": "другая шкала твёрдости, с числами, примерно похожими на числа Бринелля, но не совпадающими точно; сравнение между шкалами затруднено"
  },
  "delta phase": {
    "term": {
      "en": "Delta phase",
      "ru": "Дельта-фаза"
    },
    "en": "a hard, brittle crystal compound of copper and tin, with about a third tin by weight",
    "ru": "твёрдое хрупкое кристаллическое соединение меди и олова, где на олово приходится около трети массы"
  },
  "coring": {
    "term": {
      "en": "Coring",
      "ru": "Дендритная ликвация"
    },
    "en": "uneven composition inside a crystal: in bronze, less tin at the centre and more near the outside",
    "ru": "неравномерный состав кристалла: в бронзе олова меньше в середине и больше снаружи"
  },
  "lead": {
    "term": {
      "en": "Lead",
      "ru": "Свинец"
    },
    "en": "a very soft metal that gathers between copper grains rather than dissolving in their rows",
    "ru": "очень мягкий металл, который собирается между зёрнами меди, а не растворяется в их рядах"
  },
  "core": {
    "term": {
      "en": "Core",
      "ru": "Стержень"
    },
    "en": "a piece placed inside a mould to leave a hollow in the casting",
    "ru": "деталь внутри литейной формы, которая оставляет полость в отливке"
  },
  "socket": {
    "term": {
      "en": "Socket",
      "ru": "Втулка"
    },
    "en": "a hollow in a tool where the handle fits",
    "ru": "полость в орудии для рукояти"
  },
  "ding": {
    "term": {
      "en": "Ding",
      "ru": "Дин"
    },
    "en": "a Chinese ceremonial vessel",
    "ru": "китайский церемониальный сосуд"
  },
  "wrought iron": {
    "term": {
      "en": "Wrought iron",
      "ru": "Кованое железо"
    },
    "en": "iron shaped by hammering rather than cast",
    "ru": "железо, которому придают форму ковкой, а не литьём"
  }
});
Course.upcoming = [
  {
    "num": "5",
    "era": {
      "en": "from 1200 BCE",
      "ru": "с 1200 до н. э."
    },
    "title": {
      "en": "Iron from the furnace",
      "ru": "Железо из горна"
    },
    "summary": {
      "en": "A furnace is an oven built for very high heat. Here it produces a lump of iron that people shape with a hammer, without melting it.",
      "ru": "Горн представляет собой печь для очень сильного нагрева. Здесь в нём получают кусок железа, которому придают форму молотом, не расплавляя его."
    }
  },
  {
    "num": "6",
    "era": {
      "en": "antiquity and the Middle Ages",
      "ru": "античность и средневековье"
    },
    "title": {
      "en": "Steel, hardening and tempering",
      "ru": "Сталь, закалка и отпуск"
    },
    "summary": {
      "en": "Steel is iron with added carbon, the substance in charcoal. Hardening makes it harder; tempering makes hardened steel less likely to break. Two ways to make patterned steel: melting it in a pot, or joining layers of metal.",
      "ru": "Сталь состоит из железа с добавкой углерода, вещества древесного угля. Закалка делает её твёрже; отпуск уменьшает склонность закалённой стали ломаться. Два способа получить узорчатую сталь: расплавить её в горшке или соединить слои металла."
    }
  },
  {
    "num": "7",
    "era": {
      "en": "Bohemia, 1403",
      "ru": "Богемия, 1403 год"
    },
    "title": {
      "en": "A smith’s workshop in the time of the game Kingdom Come",
      "ru": "Мастерская кузнеца во времена игры Kingdom Come"
    },
    "summary": {
      "en": "Wheels driven by water, large furnaces for melting iron, iron poured into shapes, and groups of craftspeople who share a trade.",
      "ru": "Колёса, которые вращает вода, большие печи для плавки железа, железо, разлитое в формы, и объединения мастеров одного ремесла."
    }
  },
  {
    "num": "8",
    "era": {
      "en": "sixteenth–eighteenth centuries",
      "ru": "шестнадцатый–восемнадцатый века"
    },
    "title": {
      "en": "From alchemy to chemistry",
      "ru": "От алхимии к химии"
    },
    "summary": {
      "en": "From alchemy, with its attempts to turn one metal into another, to chemistry, the study of substances and how they change. Testing what is in a metal, changing ideas about burning, and finding oxygen and carbon.",
      "ru": "От алхимии с её попытками превратить один металл в другой к химии, науке о веществах и их превращениях. Как проверяли состав металла, меняли представления о горении и находили кислород и углерод."
    }
  },
  {
    "num": "9",
    "era": {
      "en": "nineteenth century",
      "ru": "девятнадцатый век"
    },
    "title": {
      "en": "Rivers of steel, and metal under the microscope",
      "ru": "Реки стали и металл под микроскопом"
    },
    "summary": {
      "en": "Making steel in large amounts. A microscope magnifies the view of the metal’s tiny grains, each a region of ordered atoms. A chart shows how iron changes with temperature and the amount of carbon in it.",
      "ru": "Как получать сталь в больших количествах. Микроскоп даёт увеличенное изображение крошечных зёрен металла, участков с упорядоченными атомами. Схема показывает, как железо меняется в зависимости от температуры и количества углерода в нём."
    }
  },
  {
    "num": "10",
    "era": {
      "en": "twentieth century and beyond",
      "ru": "двадцатый век и дальше"
    },
    "title": {
      "en": "Designing the structure",
      "ru": "Как спроектировать структуру"
    },
    "summary": {
      "en": "Looking inside metal with X-rays, a kind of light that can pass through it. Understanding folds in the rows of atoms and making steel that resists rust. Blades for rotating engines, each made as one crystal: a single region of regularly arranged atoms.",
      "ru": "Как заглянуть внутрь металла с помощью рентгеновских лучей, вида света, который может проходить сквозь него. Как понять складки в рядах атомов и получить сталь, которая сопротивляется ржавлению. Лопатки для вращающихся двигателей, каждая из одного кристалла: единого участка с правильным расположением атомов."
    }
  }
];
Course.upcomingNote = {
  "en": "Dates and descriptions for chapters 5–10 are provisional. Chapters 1–4 have been checked against sources, listed at the end of each chapter.",
  "ru": "Даты и описания глав 5–10 пока предварительные. Главы 1–4 сверены с источниками, перечисленными в конце каждой главы."
};
}

;
/* 01-ch1.js */
{
Course.lesson({
  "id": "ch1",
  "num": 1,
  "label": "1",
  "part": {
    "en": "Chapters",
    "ru": "Главы"
  },
  "title": {
    "en": "The stone that would not chip",
    "ru": "Камень, который не хочет колоться"
  },
  "era": {
    "en": "about 8500–7500 BCE · <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: the larger, Asian part of Turkey.\">Anatolia</span>, the <span class=\"old-name\" tabindex=\"0\" data-now=\"The lands around the eastern Mediterranean, from Turkey and Egypt to Iraq. Also called the Middle East.\">Near East</span>",
    "ru": "около 8500–7500 до н. э. · <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: бо́льшая, азиатская часть Турции.\">Анатолия</span>, <span class=\"old-name\" tabindex=\"0\" data-now=\"Земли вокруг востока Средиземного моря, от Турции и Египта до Ирака. Другое название: Ближний Восток.\">Передний Восток</span>"
  },
  "summary": {
    "en": "Native copper dents under a blow. Then it hardens and cracks. Meet atoms, the tiny balls that make up matter.",
    "ru": "Самородная медь мнётся от удара. Затем твердеет и трескается. Знакомься с атомами, крошечными шариками, из которых состоит вещество."
  },
  "minutes": 20,
  "strings": {
    "en": {
      "stepCount": "Step {n} of {total}",
      "wall": [
        "Two grains side by side. In each, the atoms stand in rows, but the rows of the right grain point a different way. The place where the grains meet is a grain boundary.",
        "A blow sets a fold moving in the left grain. It runs along the rows towards the boundary.",
        "The fold has reached the boundary and stopped. In the next grain the rows point another way, so there is no row for it to carry on along.",
        "More folds come along the same rows and stop behind the first. A queue of stopped folds forms at the boundary. In a metal with small grains, a fold meets a boundary after a short run."
      ],
      "source": [
        "A blow squeezes the whole piece from above and below. Inside it, the two halves on either side of a slanted plane try to slide past each other. The lens looks along such a plane, so in the next steps the plane is drawn level.",
        "Rows of copper atoms along such a plane. The force pushes the rows above the dashed line to the right and the rows below it to the left. One column of atoms is marked so that a shift will be easy to see.",
        "The same plane seen from above. A source inside the grain has released a fold as a closed loop. Inside the loop, the layer has already shifted by one atom. The loop grows in every direction. Our flat picture is the dashed line, and it crosses the loop in two places.",
        "Back to the view from the side. The two crossings are two folds. One has its extra half-row above it, the other below: they are of opposite signs.",
        "The same force drives them apart, one to the left and one to the right. Between them, the upper rows have moved one atom to the right. Look at the marked column: its upper half no longer stands over the lower half."
      ],
      "hitStart": "The two pieces look alike. Both are hard. Both are heavy.",
      "flint": [
        "Flint: a sharp flake breaks off. This is what you want for a knife or scraper.",
        "Flint: another flake. Each blow takes something away.",
        "The flint has split. Stone cannot change shape this way. It either stays whole or breaks."
      ],
      "copper": [
        "Copper: a dent. Nothing breaks off.",
        "Copper: the piece is lower and wider.",
        "Copper: wider again. There is just as much copper as before.",
        "Copper: almost flat now.",
        "Copper: a flat piece. The same copper has a new shape, with no fragments lost."
      ],
      "labelMetal": "COPPER",
      "labelStone": "STONE",
      "metalStill": "Copper: the rows are in place.",
      "metalMoving": "Copper: the layer slides. The shared glue holds the atoms in every position.",
      "metalDone": "Copper: the layer is one step further along. The bonds are intact. The shape has changed.",
      "stoneStill": "Stone: stiff bonds hold each atom to particular neighbours.",
      "stoneStretch": "Stone: the bonds between layers stretch…",
      "stoneBroken": "Stone: the bonds have broken. They do not join up again. This is a crack.",
      "fold": [
        "The crystal is whole. There is no fold yet.",
        "A fold enters from the left. Above the coloured area, the top half has one more row of atoms than the bottom half.",
        "The fold moves. To its left, the top has already shifted by one atom. To its right, it has not.",
        "Another step. Only one line of bonds breaks and joins up again, so little force is needed.",
        "Almost at the edge.",
        "The fold comes out. The lattice is regular again, but the top has moved by one atom. Steps remain at the edges."
      ],
      "pushLabel": "top pushed this way →",
      "whole": [
        "The layer is in place. Each line joins atoms facing each other across the slip plane.",
        "The whole top layer moves. All bonds across the plane stretch at once.",
        "Halfway. All bonds are stretched to their limit at once. Getting past this point takes an enormous force.",
        "Each lower atom now faces the next neighbour above. The bonds shorten again.",
        "The layer has moved by one atom. Steps remain at the edges."
      ],
      "stepIn": "Only the leftmost column moves. It now sits between two lower atoms, with no partner below. This is the fold.",
      "stepMove": "The fold moves to the next column. The lower atom to its right lets go of its neighbour and takes the atom without a partner. The other bonds stay as they were.",
      "stepOut": "The fold comes out on the right. The layer has moved by one atom, just as in the left window. But only one bond was stretched at a time.",
      "lensStart": "A fresh nugget. In this small window, the rows are regular and no folds are visible. Strike it. Watch how many folds pass through and how many get trapped.",
      "lensBlow": "Blow {n}: three pairs of folds formed. Left the window: {passed}. Trapped: {stuck}.",
      "lensClean": "The lattice is regular again. Outside, the piece is flatter.",
      "lensFull": "Almost every path is blocked. The metal is hard and close to cracking.",
      "lensBlocked": "Trapped folds block the path of the next ones.",
      "lensCrack": "A crack. The folds had almost nowhere to move. The metal could not give way by changing shape, so it split where folds were most crowded."
    },
    "ru": {
      "stepCount": "Шаг {n} из {total}",
      "wall": [
        "Два зерна рядом. В каждом атомы стоят рядами, но ряды правого зерна направлены иначе. Место, где зёрна встречаются, это граница зёрен.",
        "Удар приводит в движение складку в левом зерне. Она идёт вдоль рядов к границе.",
        "Складка дошла до границы и остановилась. В соседнем зерне ряды направлены иначе, и ряда, по которому она могла бы идти дальше, нет.",
        "По тем же рядам приходят новые складки и останавливаются за первой. У границы собирается очередь остановленных складок. В металле с мелкими зёрнами складка встречает границу после короткого пути."
      ],
      "source": [
        "Удар сжимает весь кусок сверху и снизу. Внутри него две половины по разные стороны наклонной плоскости стремятся скользить друг по другу. Линза смотрит вдоль такой плоскости, поэтому на следующих шагах плоскость нарисована горизонтально.",
        "Ряды атомов меди вдоль такой плоскости. Сила толкает ряды над пунктиром вправо, а ряды под ним влево. Один столбик атомов помечен, чтобы сдвиг было легко увидеть.",
        "Та же плоскость, вид сверху. Источник внутри зерна выпустил складку замкнутой петлёй. Внутри петли слой уже сдвинулся на один атом. Петля растёт во все стороны. Наша плоская картинка это пунктир, и он пересекает петлю в двух местах.",
        "Снова вид сбоку. Два пересечения это две складки. У одной лишний полуряд сверху, у другой снизу: у них противоположные знаки.",
        "Та же сила разводит их, одну влево, другую вправо. Между ними верхние ряды сдвинулись на один атом вправо. Посмотри на помеченный столбик: его верхняя половина больше не стоит над нижней."
      ],
      "hitStart": "Куски похожи. Оба твёрдые. Оба тяжёлые.",
      "flint": [
        "Кремень: откололась острая пластина. То, что нужно для ножа или скребка.",
        "Кремень: ещё одна пластина. Каждый удар что-то отнимает.",
        "Кремень раскололся. Камень не может так менять форму. Он либо остаётся целым, либо ломается."
      ],
      "copper": [
        "Медь: вмятина. Ничего не откололось.",
        "Медь: кусок стал ниже и шире.",
        "Медь: ещё шире. Самой меди столько же, сколько было.",
        "Медь: уже почти плоская.",
        "Медь: плоский кусок. Та же медь приняла новую форму, не потеряв ни осколка."
      ],
      "labelMetal": "МЕДЬ",
      "labelStone": "КАМЕНЬ",
      "metalStill": "Медь: ряды на своих местах.",
      "metalMoving": "Медь: слой скользит. Общий клей удерживает атомы в любом положении.",
      "metalDone": "Медь: слой сдвинулся на шаг. Связи целы. Форма изменилась.",
      "stoneStill": "Камень: жёсткие связи держат каждый атом рядом с определёнными соседями.",
      "stoneStretch": "Камень: связи между слоями растягиваются…",
      "stoneBroken": "Камень: связи разорвались. Снова они не соединяются. Это трещина.",
      "fold": [
        "Кристалл целый. Складки пока нет.",
        "Складка входит слева. Над выделенным цветом местом в верхней половине на один ряд атомов больше, чем в нижней.",
        "Складка движется. Слева от неё верх уже сдвинут на один атом. Справа ещё нет.",
        "Ещё шаг. Разрывается и вновь соединяется только одна линия связей, поэтому нужно мало усилий.",
        "Почти у края.",
        "Складка выходит. Решётка снова правильная, но верх сдвинут на один атом. На краях остаются ступеньки."
      ],
      "pushLabel": "верх толкают сюда →",
      "whole": [
        "Слой на месте. Каждая линия соединяет атомы напротив друг друга через плоскость сдвига.",
        "Движется весь верхний слой. Все связи через плоскость тянутся разом.",
        "Середина пути. Все связи одновременно натянуты до предела. Чтобы пройти дальше, нужна огромная сила.",
        "Напротив каждого нижнего атома теперь следующий сосед сверху. Связи снова укорачиваются.",
        "Слой сдвинулся на один атом. На краях остались ступеньки."
      ],
      "stepIn": "Сдвинулся только крайний левый столбик. Теперь он стоит между двумя нижними атомами, без пары снизу. Это и есть складка.",
      "stepMove": "Складка переходит к следующему столбику. Нижний атом справа отпускает своего соседа и берёт атом без пары. Остальные связи остаются прежними.",
      "stepOut": "Складка выходит справа. Слой сдвинулся на один атом, как и в левом окне. Но в каждый момент тянулась лишь одна связь.",
      "lensStart": "Свежий самородок. В этом маленьком окне ряды ровные, складок не видно. Ударь по нему. Следи, сколько складок проходит насквозь, а сколько застревает.",
      "lensBlow": "Удар {n}: появились три пары складок. Вышло из окна: {passed}. Застряло: {stuck}.",
      "lensClean": "Решётка снова ровная. Снаружи кусок стал более плоским.",
      "lensFull": "Почти все пути перекрыты. Металл твёрдый и близок к трещине.",
      "lensBlocked": "Застрявшие складки перекрывают дорогу следующим.",
      "lensCrack": "Трещина. Складкам почти некуда было двигаться. Металл не смог уступить удару изменением формы и разошёлся там, где складкам было теснее всего."
    }
  },
  "blocks": [
    {
      "type": "intro",
      "html": {
        "en": "For more than two and a half million years, people and their ancestors struck stone against stone.<a class=\"fn\" href=\"#s-tools\"></a> Then someone struck a piece that behaved quite differently.",
        "ru": "Больше двух с половиной миллионов лет люди и их предки били камнем по камню.<a class=\"fn\" href=\"#s-tools\"></a> Но однажды под удар попал кусок, который повёл себя совсем иначе."
      }
    },
    {
      "type": "key",
      "label": {
        "en": "The chapter in a few words",
        "ru": "Глава в нескольких словах"
      },
      "html": {
        "en": "Hit copper, and it dents instead of splitting. Its <span class=\"term\">atoms</span>, the tiny balls that make up matter, can slide in rows and still hold together. But each blow leaves trapped “folds” in those rows. These make the metal harder. Eventually, it cracks.",
        "ru": "Ударь по меди, и вместо скола получишь вмятину. Её <span class=\"term\">атомы</span>, крошечные шарики, из которых состоит вещество, могут сдвигаться рядами и при этом держаться вместе. Но каждый удар оставляет в рядах застрявшие «складки». Из-за них металл твердеет. В конце концов он трескается."
      }
    },
    {
      "type": "h",
      "id": "a-dent-instead-of-a",
      "text": {
        "en": "A dent instead of a chip",
        "ru": "Вместо скола вмятина"
      },
      "kicker": {
        "en": "Step 1 · What people noticed",
        "ru": "Шаг 1 · Что заметили"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In the Stone Age, a key skill was knowing how to strike <span class=\"dterm\">flint</span>, a stone, to knock off a sharp flake. Making tools this way was an ordinary, widespread skill. So when someone found an unfamiliar stone, hitting it was a natural thing to try.",
        "ru": "В каменном веке важно было уметь ударить по камню, который называют <span class=\"dterm\">кремнем</span>, так, чтобы отколоть острую пластину. Делать так орудия было обычным, широко распространённым умением. Поэтому, найдя незнакомый камень, человек привычно пробовал по нему ударить."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Sometimes a riverbed or a rock face held a heavy, reddish lump with a green crust. This was <span class=\"dterm\">native copper</span>: pure metal found ready-made in nature. Picture someone striking it and expecting a flake to break off. Nothing breaks away. The blow leaves a dent.",
        "ru": "Иногда в русле реки или в скале находили тяжёлый красноватый кусок с зелёной коркой. Это была <span class=\"dterm\">самородная медь</span>: чистый металл, который встречается в природе уже готовым. Представь: человек бьёт по куску и ждёт, что отколется пластина. Но ничего не откалывается. Остаётся вмятина."
      }
    },
    {
      "type": "photo",
      "src": "native-copper.jpg",
      "width": 1280,
      "height": 1147,
      "alt": {
        "en": "A rough, bright piece of reddish copper",
        "ru": "Неровный блестящий кусок красноватой меди"
      },
      "caption": {
        "en": "<p>A piece of native copper about 4 cm across, seen close up. Its bright, clean surface has none of the green crust described above.</p> <p class=\"credit\">Photo: Jonathan Zander, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Native_Copper_Macro_Digon3.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Кусок самородной меди около 4 см в поперечнике, снятый крупным планом. Здесь видна чистая блестящая поверхность без зелёной корки, о которой говорилось выше.</p> <p class=\"credit\">Фото: Jonathan Zander, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Native_Copper_Macro_Digon3.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "widget",
      "id": "w1",
      "title": {
        "en": "Experiment 1. Strike both pieces",
        "ru": "Опыт 1. Ударь по обоим кускам"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w1\"><div class=\"w-sub\"><span>try several blows</span></div><div class=\"duo\"><div class=\"cell\"><h4>Flint</h4><svg viewBox=\"0 0 220 150\" id=\"flint-svg\"><line x1=\"20\" y1=\"132\" x2=\"200\" y2=\"132\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><g id=\"flint\"><polygon class=\"piece\" points=\"30,60 60,25 100,70 40,100\" fill=\"#8d949c\"></polygon><polygon class=\"piece\" points=\"60,25 110,15 100,70\" fill=\"#a4abb3\"></polygon><polygon class=\"piece\" points=\"110,15 160,35 175,80 100,70\" fill=\"#7b828a\"></polygon><polygon class=\"piece\" points=\"175,80 150,115 90,125 100,70\" fill=\"#969da5\"></polygon><polygon class=\"piece\" points=\"90,125 40,100 100,70\" fill=\"#6f767e\"></polygon></g></svg></div><div class=\"cell\"><h4>Native copper</h4><svg viewBox=\"0 0 220 150\" id=\"copper-svg\"><line x1=\"5\" y1=\"132\" x2=\"215\" y2=\"132\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><g id=\"copper-g\"><ellipse id=\"copper-blob\" cx=\"110\" cy=\"88\" rx=\"52\" ry=\"42\" fill=\"#c97b4a\"></ellipse></g></svg></div></div><div class=\"controls\"><button id=\"hit-flint\">Strike the flint</button><button id=\"hit-copper\">Strike the copper</button><button class=\"ghost\" id=\"reset-w1\">Reset</button></div><div class=\"caption\" id=\"w1-caption\">The two pieces look alike. Both are hard. Both are heavy.</div></div>",
        "ru": "<div class=\"widget mw\" id=\"w1\"><div class=\"w-sub\"><span>попробуй несколько ударов</span></div><div class=\"duo\"><div class=\"cell\"><h4>Кремень</h4><svg viewBox=\"0 0 220 150\" id=\"flint-svg\"><line x1=\"20\" y1=\"132\" x2=\"200\" y2=\"132\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><g id=\"flint\"><polygon class=\"piece\" points=\"30,60 60,25 100,70 40,100\" fill=\"#8d949c\"></polygon><polygon class=\"piece\" points=\"60,25 110,15 100,70\" fill=\"#a4abb3\"></polygon><polygon class=\"piece\" points=\"110,15 160,35 175,80 100,70\" fill=\"#7b828a\"></polygon><polygon class=\"piece\" points=\"175,80 150,115 90,125 100,70\" fill=\"#969da5\"></polygon><polygon class=\"piece\" points=\"90,125 40,100 100,70\" fill=\"#6f767e\"></polygon></g></svg></div><div class=\"cell\"><h4>Самородная медь</h4><svg viewBox=\"0 0 220 150\" id=\"copper-svg\"><line x1=\"5\" y1=\"132\" x2=\"215\" y2=\"132\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><g id=\"copper-g\"><ellipse id=\"copper-blob\" cx=\"110\" cy=\"88\" rx=\"52\" ry=\"42\" fill=\"#c97b4a\"></ellipse></g></svg></div></div><div class=\"controls\"><button id=\"hit-flint\">Ударить по кремню</button><button id=\"hit-copper\">Ударить по меди</button><button class=\"ghost\" id=\"reset-w1\">Заново</button></div><div class=\"caption\" id=\"w1-caption\">Куски похожи. Оба твёрдые. Оба тяжёлые.</div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Flint changes shape under these blows by losing flakes. It cannot spread out as copper does. Copper changes shape without losing material.<a class=\"fn\" href=\"#s-volume\"></a> In the drawing, the copper keeps exactly the same area at every step: the increase in width exactly balances the decrease in height. The number of blows is chosen for the picture: three to break the flint, five to flatten the copper. Real flint does not have five ready-made pieces. Where you strike and the angle of the blow determine how a flake breaks off. Real copper also gets harder with each blow and can crack at the edges.<a class=\"fn\" href=\"#s-replica\"></a> This experiment leaves that out; the rest of the chapter explains it.",
            "ru": "Под такими ударами кремень меняет форму, теряя сколы. Он не может расплющиваться, как медь. Медь меняет форму без потери материала.<a class=\"fn\" href=\"#s-volume\"></a> На рисунке её площадь на каждом шаге остаётся точно такой же: увеличение ширины в точности компенсирует уменьшение высоты. Число ударов выбрано для рисунка: три, чтобы расколоть кремень, пять, чтобы расплющить медь. Настоящий кремень не состоит из пяти готовых частей. То, как отойдёт скол, зависит от места и угла удара. Настоящая медь с каждым ударом ещё и твердеет, а по краям может треснуть.<a class=\"fn\" href=\"#s-replica\"></a> В этом опыте такие изменения не показаны; остальная часть главы их объясняет."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "To that person, this looked like a stone with a new property. You could hammer it into a shape, and it would keep that shape. None of the stones those people knew behaved like this.",
        "ru": "Для него это был словно камень с новым свойством. Ударами ему можно придать форму, и он её сохранит. Ни один из знакомых тем людям камней так себя не вёл."
      }
    },
    {
      "type": "callout",
      "kind": "aside",
      "title": {
        "en": "Why copper can be found as metal",
        "ru": "Почему медь можно найти уже в виде металла"
      },
      "html": {
        "en": "Almost all metals in the ground are joined to other substances. They look like ordinary rock. Almost any stone contains a little metal. We call a rock [[ore|ore]] only when it contains enough to make extracting the metal worth the work.<a class=\"fn\" href=\"#s-ore\"></a> Copper, gold and silver do not readily join other substances in this way. So, occasionally, they occur pure. The chemical symbol for copper is <b>Cu</b>. It comes from the Latin word cuprum, “metal from Cyprus”.",
        "ru": "Почти все металлы в земле соединены с другими веществами. На вид это обычная горная порода. Немного металла есть почти в любом камне. Но [[ore|рудой]] породу называют лишь тогда, когда металла в ней достаточно, чтобы его добыча стоила труда.<a class=\"fn\" href=\"#s-ore\"></a> Медь, золото и серебро неохотно образуют такие соединения. Поэтому изредка они встречаются чистыми. Химическое обозначение меди, <b>Cu</b>, происходит от латинского слова cuprum: «металл с Кипра»."
      }
    },
    {
      "type": "h",
      "id": "cold-forging",
      "text": {
        "en": "Cold forging",
        "ru": "Холодная ковка"
      },
      "kicker": {
        "en": "Step 2 · What people learned to do",
        "ru": "Шаг 2 · Чему научились"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "That discovery became a craft. Put a piece of copper on a flat stone and strike it with another stone. Flatten it into a sheet. Roll the sheet into a little tube, and you have a bead. Or hammer the copper into an <span class=\"dterm\">awl</span>, a pointed tool for making holes, a hook or a pin. This needs no fire. Shaping metal with blows without heating it is called <span class=\"dterm\">cold forging</span>.",
        "ru": "Из открытия выросло ремесло. Положи медь на плоский камень и бей по ней другим камнем. Расплющи в лист. Сверни лист в маленькую трубочку, и получится бусина. Или выкуй <span class=\"dterm\">шило</span>, острый инструмент для прокалывания отверстий, крючок либо булавку. Огонь здесь не нужен. Когда металлу придают форму ударами без нагрева, это называют <span class=\"dterm\">холодной ковкой</span>."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The best-known early collection comes from the settlement of Çayönü Tepesi, in what is now southeastern Turkey. It contains about 113 beads, hooks, awls and pins made from native copper. They date to 8200–7500 BCE.<a class=\"fn\" href=\"#s-foll\"></a> Some finds may be older: copper beads from Aşıklı Höyük, possibly from 8500 BCE or earlier,<a class=\"fn\" href=\"#s-foll\"></a> and a pendant from northern Iraq, dated to about 8700 BCE.<a class=\"fn\" href=\"#s-copper\"></a></span>",
        "ru": "<span class=\"history\">Самое известное раннее собрание таких вещей нашли в поселении Чайоню-Тепеси, на юго-востоке нынешней Турции. В нём около 113 бусин, крючков, шил и булавок из самородной меди. Их датируют 8200–7500 годами до н. э.<a class=\"fn\" href=\"#s-foll\"></a> Некоторые находки могут быть старше: медные бусины из Ашиклы-Хёюка, возможно, относятся к 8500 году до н. э. или более раннему времени,<a class=\"fn\" href=\"#s-foll\"></a> а подвеску из северного Ирака датируют примерно 8700 годом до н. э.<a class=\"fn\" href=\"#s-copper\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "cayonu.jpg",
      "width": 1280,
      "height": 796,
      "alt": {
        "en": "Low stone foundations outlining buildings at an excavation",
        "ru": "Низкие каменные основания построек на раскопках"
      },
      "caption": {
        "en": "<p>Excavated stone foundations at Çayönü in south-eastern Turkey, photographed in 2017. This is the settlement named above, but the photograph does not identify the part or period shown.</p> <p class=\"credit\">Photo: Dûrzan Cîrano, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%C3%87ayonu.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Раскопанные каменные основания построек в Чайоню на юго-востоке Турции, снимок 2017 года. Это поселение, о котором говорится выше, но фотография не указывает, какая его часть и какой период показаны.</p> <p class=\"credit\">Фото: Dûrzan Cîrano, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%C3%87ayonu.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">People near the Great Lakes in North America made the same discovery independently. Wood and cord left on their copper objects date from 8500 to 3580 years ago. They forged the copper and used [[annealing|annealing]], heating it to make it soft again. Archaeologists still debate whether they also melted it and <span class=\"dterm\">cast</span> it, pouring the melted metal into a shape.<a class=\"fn\" href=\"#s-lakes\"></a></span>",
        "ru": "<span class=\"history\">Люди у Великих озёр в Северной Америке пришли к тому же независимо. Остатки дерева и шнуров на их медных вещах имеют возраст от 8500 до 3580 лет. Медь ковали и применяли [[annealing|отжиг]]: нагрев, который возвращает ей мягкость. Археологи всё ещё спорят, плавили ли её также и применяли ли <span class=\"dterm\">литьё</span>, придавая форму расплавленному металлу.<a class=\"fn\" href=\"#s-lakes\"></a></span>"
      }
    },
    {
      "type": "callout",
      "kind": "aside",
      "title": {
        "en": "The order of events is less clear",
        "ru": "С порядком событий не всё ясно"
      },
      "html": {
        "en": "The usual story puts cold forging first and heating later. Yet the objects from Çayönü already show signs of heating between rounds of hammering. So far, the finds reveal no clear period when people only forged copper cold. Perhaps that period was short. Perhaps its objects have simply not been found. We study cold forging on its own because it is a separate physical process. This is not a claim about which came first.",
        "ru": "В привычном рассказе сначала идёт холодная ковка, а потом нагрев. Но вещи из Чайоню уже хранят следы нагрева между проковками. Пока находки не показывают отдельного периода, когда медь ковали только холодной. Возможно, он был коротким. Возможно, вещи той поры просто ещё не нашли. Мы изучаем холодную ковку отдельно, потому что это отдельный физический процесс. Это не утверждение о том, что было раньше."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The craft brought two lessons. The more you hammer a piece, the harder it gets. That is useful: an awl made from hammered copper is sharper and does not bend. But every blow also brings the piece closer to cracking at the edges. Then the work must be thrown away.",
        "ru": "Работа с медью дала два урока. Чем дольше куёшь кусок, тем он твёрже. Это полезно: шило из прокованной меди острее и не гнётся. Но каждый удар приближает появление трещин по краям. Тогда работу придётся выбросить."
      }
    },
    {
      "type": "h",
      "id": "they-left-no-written-explanation",
      "text": {
        "en": "They left no written explanation",
        "ru": "Письменных объяснений не осталось"
      },
      "kicker": {
        "en": "Step 3 · How people explained it then",
        "ru": "Шаг 3 · Как это объясняли тогда"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Writing was still almost five thousand years away. The first tablets from Uruk date to 3350–3200 BCE.<a class=\"fn\" href=\"#s-uruk\"></a> So we have no explanations from the people who first worked copper. We do not know what they thought it was. It is plausible that they saw it as a special kind of stone. But that is a guess, not a fact.</span>",
        "ru": "<span class=\"history\">До появления письма было ещё почти пять тысяч лет. Первые таблички из Урука датируют 3350–3200 годами до н. э.<a class=\"fn\" href=\"#s-uruk\"></a> Поэтому объяснений первых мастеров у нас нет. Мы не знаем, чем они считали медь. Возможно, особым видом камня. Это правдоподобная догадка, но не факт.</span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The objects themselves tell us how people worked. Cut an ancient bead open and look at the cut surface through a microscope. The pattern in the metal shows whether it was hammered and whether it was heated afterwards.</span> We will return to the microscope in chapter nine. For now, we will look deeper than it can show us.",
        "ru": "<span class=\"history\">О работе мастеров рассказывают сами вещи. Разрежь древнюю бусину и посмотри на срез под микроскопом. По рисунку металла видно, ковали ли его и нагревали ли потом.</span> К микроскопу мы вернёмся в девятой главе. А сейчас заглянем глубже, чем он позволяет."
      }
    },
    {
      "type": "h",
      "id": "what-a-blow-does-inside",
      "text": {
        "en": "What a blow does inside the metal",
        "ru": "Что удар меняет внутри металла"
      },
      "kicker": {
        "en": "Step 4 · A look inside",
        "ru": "Шаг 4 · Взгляд внутрь"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Meet the atom",
        "ru": "Знакомься: атом"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "All matter is made of atoms. For now, picture them as very small balls. In copper and other metals, they do not sit in a jumble. They form neat rows, like oranges stacked on a stall. This regular arrangement is called a [[crystal|crystal]]. Not every solid has it. In glass, for example, the pattern of atoms does not repeat over long distances.<a class=\"fn\" href=\"#s-amorph\"></a>",
        "ru": "Любое вещество состоит из атомов. Пока представляй их очень маленькими шариками. В меди и других металлах они лежат не как попало. Они выстроены ровными рядами, как апельсины на прилавке. Такое правильное расположение называют [[crystal|кристаллом]]. Не у каждого твёрдого вещества оно есть. Например, в стекле рисунок расположения атомов не повторяется на больших расстояниях.<a class=\"fn\" href=\"#s-amorph\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In copper, neighbouring atoms are 0.256 nanometres apart. A <span class=\"dterm\">nanometre</span> is a millionth of a millimetre.<a class=\"fn\" href=\"#s-copper\"></a> About four million copper atoms fit in a row one millimetre long. The balls in the pictures below are enlarged tens of millions of times.",
        "ru": "В меди соседние атомы находятся на расстоянии 0,256 нанометра друг от друга. <span class=\"dterm\">Нанометр</span> равен миллионной доле миллиметра.<a class=\"fn\" href=\"#s-copper\"></a> В ряд длиной один миллиметр помещается около четырёх миллионов атомов меди. Шарики на рисунках ниже увеличены в десятки миллионов раз."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Why stone splits and copper dents",
        "ru": "Почему камень колется, а медь мнётся"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The difference lies in what holds those tiny balls together.",
        "ru": "Всё дело в том, что удерживает эти крошечные шарики вместе."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Flint is made of <span class=\"dterm\">quartz</span>, a substance in which silicon and oxygen are joined together: SiO<sub>2</sub>.<a class=\"fn\" href=\"#s-flint\"></a> Each atom is held to particular neighbours by stiff links, called <span class=\"dterm\">bonds</span>. Imagine little rods between them. Slide one layer past another, and the rods break. They do not join up again. A crack has formed.",
        "ru": "Кремень состоит из <span class=\"dterm\">кварца</span>, вещества, в котором соединены кремний и кислород: SiO<sub>2</sub>.<a class=\"fn\" href=\"#s-flint\"></a> Каждый атом удерживают рядом с определёнными соседями жёсткие <span class=\"dterm\">связи</span>. Представь маленькие стержни между атомами. Сдвинь один слой относительно другого, и стержни разорвутся. Заново они не соединятся. Появилась трещина."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In metal, the atoms are not tied to particular neighbours. A shared “glue” spreads between them all and holds them together. In chapter six, we will meet the <span class=\"dterm\">electrons</span> that provide this glue. Move a layer by one step. Each atom now has a new neighbour, but the glue is still there. This way of holding atoms together is called [[metallic bonding|metallic bonding]].",
        "ru": "В металле атомы не привязаны к определённым соседям. Их держит общий «клей», распределённый между всеми сразу. В шестой главе мы познакомимся с <span class=\"dterm\">электронами</span>, которые и служат этим клеем. Сдвинь слой на один шаг. У каждого атома теперь новый сосед, но клей остался. Такой способ удерживать атомы вместе называют [[metallic bonding|металлической связью]]."
      }
    },
    {
      "type": "widget",
      "id": "w2",
      "title": {
        "en": "Experiment 2. Slide the top layer",
        "ru": "Опыт 2. Сдвинь верхний слой"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w2\"><div class=\"w-sub\"><span>drag the slider, then release it</span></div><canvas id=\"w2-canvas\"></canvas><div class=\"controls\"><span>Slide</span><input type=\"range\" id=\"w2-slider\" min=\"0\" max=\"100\" value=\"0\"><button class=\"ghost\" id=\"w2-reset\">Reset</button></div><div class=\"duo\" style=\"margin-top:12px\"><div class=\"caption\" id=\"w2-metal\"></div><div class=\"caption\" id=\"w2-stone\"></div></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w2\"><div class=\"w-sub\"><span>тяни ползунок, потом отпусти</span></div><canvas id=\"w2-canvas\"></canvas><div class=\"controls\"><span>Сдвиг</span><input type=\"range\" id=\"w2-slider\" min=\"0\" max=\"100\" value=\"0\"><button class=\"ghost\" id=\"w2-reset\">Заново</button></div><div class=\"duo\" style=\"margin-top:12px\"><div class=\"caption\" id=\"w2-metal\"></div><div class=\"caption\" id=\"w2-stone\"></div></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "In metal, bonds are not tied to particular neighbours. They form again after a layer slides. In stone, the bonds point in particular directions and do not form again once broken. Those differences are real. The picture is simplified: real crystals have depth, and the <span class=\"dterm\">lattice</span>, the repeating arrangement of atoms, is more complex in quartz than a square grid. A real stone does not split because a whole layer slides at once. A crack starts at a small flaw and runs through the piece, breaking bonds one after another. Nor does a whole layer move at once in copper. The next experiment shows why.",
            "ru": "В металле связи не привязаны к определённым соседям. После сдвига они возникают снова. В камне связи направлены определённым образом и после разрыва не восстанавливаются. Эти различия настоящие. Рисунок упрощён: у кристаллов есть глубина, а <span class=\"dterm\">решётка</span>, повторяющееся расположение атомов, у кварца сложнее квадратной сетки. Настоящий камень раскалывается не от сдвига целого слоя. Трещина начинается с маленького изъяна и проходит через кусок, разрывая связи одну за другой. В меди тоже не движется сразу весь слой. Почему, покажет следующий опыт."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "Try releasing the slider before the halfway point. The copper layer moves back. This return to its old shape is called <span class=\"dterm\">elasticity</span>. It is why a copper sheet springs back. Release the slider after halfway, and the layer jumps forward by one step and stays there. That is the dent. In real copper, the movement that can spring back is much smaller than half a step. The next section explains why.",
        "ru": "Попробуй отпустить ползунок до середины. Слой меди вернётся назад. Возвращение к прежней форме называют <span class=\"dterm\">упругостью</span>. Именно поэтому медная пластина пружинит. Отпусти ползунок после середины, и слой перескочит на шаг вперёд и останется там. Это и есть вмятина. В настоящей меди сдвиг, после которого слой ещё может вернуться, гораздо меньше половины шага. В следующем разделе разберём почему."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "The layer moves a little at a time",
        "ru": "Слой сдвигается понемногу"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Moving a whole layer of atoms at once would take an enormous force. For copper, the calculation gives several <span class=\"dterm\">gigapascals</span>, units that measure force per area. Yet real, pure metal starts to flow under a load about a thousand times smaller.<a class=\"fn\" href=\"#s-strength\"></a> Something must make movement easier.",
        "ru": "Чтобы сдвинуть весь слой атомов разом, нужна огромная сила. Для меди расчёт даёт несколько <span class=\"dterm\">гигапаскалей</span>, единиц, которыми измеряют силу на площадь. Но настоящий чистый металл начинает течь при нагрузке примерно в тысячу раз меньше.<a class=\"fn\" href=\"#s-strength\"></a> Значит, что-то облегчает движение."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Try pulling a large carpet across the floor by its edge. It is hard work. Now make a fold and push it from one end to the other. The carpet moves by the width of the fold with almost no effort. Something similar happens in a crystal. A small “fold” travels through it: a place with an extra row of atoms. At any moment, only one line of bonds breaks and joins up again.",
        "ru": "Попробуй сдвинуть большой ковёр по полу, потянув за край. Тяжело. Теперь сделай складку и протолкни её от одного края до другого. Ковёр почти без усилия переместится на ширину складки. В кристалле происходит похожее. По нему движется маленькая «складка»: место с лишним рядом атомов. В каждый момент разрывается и заново соединяется лишь одна линия связей."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The scientific name for this fold is a [[dislocation|dislocation]]. It is what makes the metal soft.",
        "ru": "Научное название такой складки: [[dislocation|дислокация]]. Именно она делает металл мягким."
      }
    },
    {
      "type": "widget",
      "id": "w3",
      "title": {
        "en": "Experiment 3. Move a fold through the crystal",
        "ru": "Опыт 3. Проведи складку через кристалл"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w3\"><div class=\"w-sub\"><span>coloured atoms: where the lattice is most distorted</span></div><canvas id=\"w3-canvas\"></canvas><div class=\"controls\"><button id=\"w3-hit\">Strike</button><button class=\"ghost\" id=\"w3-reset\">Reset</button></div><div class=\"caption\" id=\"w3-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w3\"><div class=\"w-sub\"><span>цветные атомы: здесь решётка искажена сильнее всего</span></div><canvas id=\"w3-canvas\"></canvas><div class=\"controls\"><button id=\"w3-hit\">Ударить</button><button class=\"ghost\" id=\"w3-reset\">Заново</button></div><div class=\"caption\" id=\"w3-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The fold has the right structure: an extra half-row of atoms above it. It shifts the crystal by exactly one atom and leaves a step at the edge when it comes out. The picture is a flat slice. In a crystal with depth, the fold is a line running into the screen. The atoms near it follow a smooth curve drawn for the model. Their positions were not calculated from the forces between atoms.",
            "ru": "Устройство складки показано верно: над ней есть лишний полуряд атомов. Она сдвигает кристалл ровно на один атом и, выйдя наружу, оставляет ступеньку на краю. Рисунок показывает плоский срез. В объёмном кристалле складка представляет собой линию, которая уходит вглубь экрана. Атомы рядом с ней расположены по плавной кривой, нарисованной для модели. Их положения не рассчитаны по силам между атомами."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "Now watch the same process one step at a time, with lines between the atoms. Each line joins two atoms facing each other across the <span class=\"dterm\">slip plane</span>, the surface along which the layers slide. The more a line stretches, the redder it gets. In both windows, the top layer ends up one atom further along. Watch how many lines are stretched at any one moment.",
        "ru": "Теперь проследи тот же процесс по шагам, с линиями между атомами. Каждая линия соединяет два атома напротив друг друга по обе стороны <span class=\"dterm\">плоскости сдвига</span>, поверхности, вдоль которой скользят слои. Чем сильнее растянута линия, тем она краснее. В обоих окнах верхний слой в конце сдвинется на один атом. Следи, сколько линий натянуто одновременно."
      }
    },
    {
      "type": "widget",
      "id": "w5",
      "title": {
        "en": "Experiment 4. Two ways to move a layer, step by step",
        "ru": "Опыт 4. Два способа сдвинуть слой по шагам"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w5\"><div class=\"w-sub\"><span>press Step in each window</span></div><div class=\"steps-duo\"><div><h4>The whole layer at once</h4><canvas id=\"w5a-canvas\"></canvas><div class=\"controls\"><button class=\"ghost\" id=\"w5a-back\">Back</button><button id=\"w5a-step\">Step</button><button class=\"ghost\" id=\"w5a-play\">Play</button></div><div class=\"meter-head\" style=\"margin-top:12px\"><span>Bonds stretched now</span><b id=\"w5a-now\"></b></div><div class=\"meter-head\"><span>Most stretched at once</span><b id=\"w5a-max\"></b></div><div class=\"caption\" id=\"w5a-cap\"></div></div><div><h4>With a fold</h4><canvas id=\"w5b-canvas\"></canvas><div class=\"controls\"><button class=\"ghost\" id=\"w5b-back\">Back</button><button id=\"w5b-step\">Step</button><button class=\"ghost\" id=\"w5b-play\">Play</button></div><div class=\"meter-head\" style=\"margin-top:12px\"><span>Bonds stretched now</span><b id=\"w5b-now\"></b></div><div class=\"meter-head\"><span>Most stretched at once</span><b id=\"w5b-max\"></b></div><div class=\"caption\" id=\"w5b-cap\"></div></div></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w5\"><div class=\"w-sub\"><span>нажимай «Шаг» в каждом окне</span></div><div class=\"steps-duo\"><div><h4>Весь слой разом</h4><canvas id=\"w5a-canvas\"></canvas><div class=\"controls\"><button class=\"ghost\" id=\"w5a-back\">Назад</button><button id=\"w5a-step\">Шаг</button><button class=\"ghost\" id=\"w5a-play\">Играть</button></div><div class=\"meter-head\" style=\"margin-top:12px\"><span>Натянуто связей сейчас</span><b id=\"w5a-now\"></b></div><div class=\"meter-head\"><span>Больше всего одновременно</span><b id=\"w5a-max\"></b></div><div class=\"caption\" id=\"w5a-cap\"></div></div><div><h4>Складкой</h4><canvas id=\"w5b-canvas\"></canvas><div class=\"controls\"><button class=\"ghost\" id=\"w5b-back\">Назад</button><button id=\"w5b-step\">Шаг</button><button class=\"ghost\" id=\"w5b-play\">Играть</button></div><div class=\"meter-head\" style=\"margin-top:12px\"><span>Натянуто связей сейчас</span><b id=\"w5b-now\"></b></div><div class=\"meter-head\"><span>Больше всего одновременно</span><b id=\"w5b-max\"></b></div><div class=\"caption\" id=\"w5b-cap\"></div></div></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "If the whole layer moves at once, all bonds across the slip plane stretch together. When a fold passes, one bond changes neighbours at a time. Both routes give the same final shift: one atom.<a class=\"fn\" href=\"#s-glide\"></a> The drawing is a flat, square grid. Copper has a more closely packed lattice with depth. The lines are only guides. A metal atom does not have a separate bond to one particular neighbour: remember the shared glue. Each line simply marks the nearest atom opposite. The counter calls a line stretched when its sideways movement exceeds 15% of the distance between atoms. That threshold was chosen to make the picture clear; it is not a measured value. The atoms near the fold follow a drawn curve, not a calculation of forces.",
            "ru": "Если весь слой едет разом, все связи через плоскость сдвига тянутся одновременно. Когда проходит складка, за один раз меняет соседа одна связь. Итог одинаков: сдвиг на один атом.<a class=\"fn\" href=\"#s-glide\"></a> На рисунке плоская квадратная сетка. У меди решётка объёмная и более плотная. Линии служат лишь подсказками. Отдельной связи с одним определённым соседом у атома металла нет: вспомни общий клей. Каждая линия просто указывает ближайший атом напротив. Счётчик считает линию натянутой, когда её отклонение вбок превышает 15% расстояния между атомами. Этот порог выбран для наглядности, а не взял из измерений. Атомы рядом со складкой расположены по нарисованной кривой, а не по расчёту сил."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Why hammering makes copper harder",
        "ru": "Почему ковка делает медь твёрже"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Every blow creates new folds. When there are few, they can travel freely through the metal, and the piece changes shape easily. But folds get in each other’s way. Two meet on neighbouring rows and lock together. A third runs into them. A fourth runs into the third.",
        "ru": "Каждый удар создаёт новые складки. Пока их мало, они свободно проходят через металл, и кусок легко меняет форму. Но складки мешают друг другу. Две встречаются на соседних рядах и сцепляются. В них упирается третья. В третью упирается четвёртая."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "With its folds trapped, the metal is harder to reshape: nothing is free to move. You can feel the difference through the hammer. This strengthening by blows is called [[work hardening|work hardening]]. Copper hardened in this way is about twice as hard as soft copper. A native copper axe from the Great Lakes was left as it was after cold forging. Its hardness is 116 on the [[vickers scale|Vickers scale]], a scale for measuring hardness. A spearhead heated in a fire after forging measures 59.<a class=\"fn\" href=\"#s-hard\"></a> When folds have almost nowhere to go, the metal can no longer give way to a blow by changing shape. The load builds up in the most crowded places, and cracks open there.",
        "ru": "Когда складки застряли, металлу труднее придать форму: свободно двигаться уже нечему. Через молот чувствуется, что кусок стал твёрже. Такое упрочнение ударами называют [[work hardening|наклёпом]]. Наклёпанная медь примерно вдвое твёрже мягкой. Топор из самородной меди с Великих озёр оставили таким, каким он получился после холодной ковки. Его твёрдость составляет 116 единиц по [[vickers scale|шкале Виккерса]], шкале для измерения твёрдости. У наконечника копья, который после ковки нагрели на огне, она равна 59.<a class=\"fn\" href=\"#s-hard\"></a> Когда складкам почти некуда двигаться, металл уже не может уступить удару, изменив форму. В самых забитых местах накапливается нагрузка, и там раскрываются трещины."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "There is a precise rule: strength grows as the square root of the density of folds, meaning how closely they are packed.<a class=\"fn\" href=\"#s-workhard\"></a> Put simply, to double the extra strength, you need four times as many folds.",
        "ru": "Здесь действует точное правило: прочность растёт как квадратный корень из плотности складок, то есть из того, насколько тесно они расположены.<a class=\"fn\" href=\"#s-workhard\"></a> Проще говоря, чтобы удвоить прибавку прочности, складок должно стать вчетверо больше."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "A piece of metal is made of grains",
        "ru": "Кусок металла состоит из зёрен"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A piece of metal is almost never one crystal. It consists of many small crystals joined tightly together. In each, the rows of atoms point in a different direction. Each small crystal is called a [[grain|grain]]. The place where two grains meet is a [[grain boundary|grain boundary]].<a class=\"fn\" href=\"#s-grains\"></a>",
        "ru": "Кусок металла почти никогда не бывает одним кристаллом. В нём множество маленьких кристаллов, плотно сросшихся друг с другом. В каждом ряды атомов направлены по-своему. Такой кристаллик называют [[grain|зерном]]. Место, где встречаются два зерна, называют [[grain boundary|границей зёрен]].<a class=\"fn\" href=\"#s-grains\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-grains",
      "title": {
        "en": "Diagram. Grains",
        "ru": "Схема. Зёрна"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-grains\"><div class=\"w-sub\"><span>not to scale</span></div><svg viewBox=\"0 0 600 220\" style=\"width:100%;height:auto;border-radius:10px;background:var(--well)\"><defs><pattern id=\"gr1\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(0)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr2\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(27)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr3\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-16)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr4\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(48)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr5\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(11)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr6\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-36)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern></defs><g style=\"stroke:var(--patina)\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><polygon points=\"0,0 210,0 150,95 0,110\" fill=\"url(#gr1)\"></polygon><polygon points=\"210,0 420,0 450,100 300,120 150,95\" fill=\"url(#gr2)\"></polygon><polygon points=\"420,0 600,0 600,120 450,100\" fill=\"url(#gr3)\"></polygon><polygon points=\"0,110 150,95 300,120 170,220 0,220\" fill=\"url(#gr4)\"></polygon><polygon points=\"300,120 450,100 380,220 170,220\" fill=\"url(#gr5)\"></polygon><polygon points=\"450,100 600,120 600,220 380,220\" fill=\"url(#gr6)\"></polygon></g><rect x=\"262\" y=\"26\" width=\"92\" height=\"46\" fill=\"none\" style=\"stroke:var(--fold-move)\" stroke-width=\"2\" stroke-dasharray=\"6 4\"></rect></svg><div class=\"legend\"><span style=\"--c:var(--atom)\">atoms; rows point a different way in each grain</span><span style=\"--c:var(--patina)\">grain boundaries</span><span style=\"--c:var(--fold-move)\">dashed outline: a patch like the one in the lens</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-grains\"><div class=\"w-sub\"><span>не в масштабе</span></div><svg viewBox=\"0 0 600 220\" style=\"width:100%;height:auto;border-radius:10px;background:var(--well)\"><defs><pattern id=\"gr1\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(0)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr2\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(27)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr3\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-16)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr4\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(48)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr5\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(11)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern><pattern id=\"gr6\" width=\"12\" height=\"12\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-36)\"><circle cx=\"6\" cy=\"6\" r=\"3.6\" fill=\"#c97b4a\"></circle></pattern></defs><g style=\"stroke:var(--patina)\" stroke-width=\"2.5\" stroke-linejoin=\"round\"><polygon points=\"0,0 210,0 150,95 0,110\" fill=\"url(#gr1)\"></polygon><polygon points=\"210,0 420,0 450,100 300,120 150,95\" fill=\"url(#gr2)\"></polygon><polygon points=\"420,0 600,0 600,120 450,100\" fill=\"url(#gr3)\"></polygon><polygon points=\"0,110 150,95 300,120 170,220 0,220\" fill=\"url(#gr4)\"></polygon><polygon points=\"300,120 450,100 380,220 170,220\" fill=\"url(#gr5)\"></polygon><polygon points=\"450,100 600,120 600,220 380,220\" fill=\"url(#gr6)\"></polygon></g><rect x=\"262\" y=\"26\" width=\"92\" height=\"46\" fill=\"none\" style=\"stroke:var(--fold-move)\" stroke-width=\"2\" stroke-dasharray=\"6 4\"></rect></svg><div class=\"legend\"><span style=\"--c:var(--atom)\">атомы; в каждом зерне ряды направлены по-своему</span><span style=\"--c:var(--patina)\">границы зёрен</span><span style=\"--c:var(--fold-move)\">пунктир: участок вроде того, что видно в линзе</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Metal really does contain grains whose rows point in different directions. The sizes are simplified. Copper grains range from hundredths of a millimetre to almost a millimetre. Measured ranges include 0.02–0.08 mm and 0.03–0.7 mm.<a class=\"fn\" href=\"#s-grains\"></a> So a real grain has tens of thousands to millions of atoms across it, not the few dozen shown here. The atoms at the boundaries are only a rough sketch.",
            "ru": "Металл действительно состоит из зёрен, в которых ряды направлены по-разному. Упрощены размеры. У меди зёрна бывают от сотых долей миллиметра до почти миллиметра. Среди измеренных диапазонов есть 0,02–0,08 мм и 0,03–0,7 мм.<a class=\"fn\" href=\"#s-grains\"></a> Поэтому поперёк настоящего зерна помещаются от десятков тысяч до миллионов атомов, а не несколько десятков, как здесь. Атомы на границах показаны лишь схематично."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Where folds come from, and why they travel both ways",
        "ru": "Откуда берутся складки и почему движутся в обе стороны"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A hammer does not push a fold as your hand pushes a fold in a carpet. A blow squeezes the whole piece. Throughout it, a force tries to slide the layers of atoms past each other. This effect is strongest on planes at an angle to the blow.<a class=\"fn\" href=\"#s-crss\"></a>",
        "ru": "Молот не толкает складку так, как твоя рука толкает складку ковра. Удар сжимает весь кусок. Во всей его толще возникает усилие, которое стремится сдвинуть слои атомов друг относительно друга. Сильнее всего этот эффект на плоскостях, расположенных под углом к удару.<a class=\"fn\" href=\"#s-crss\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Folds come in two kinds, called opposite <span class=\"dterm\">signs</span>. One has its extra half-row above it; the other has it below. The same force drives folds of opposite signs in opposite directions.<a class=\"fn\" href=\"#s-opposite\"></a> That is why folds in the lens move both left and right, although the hammer strikes from one side.",
        "ru": "У складок есть два вида, которые называют противоположными <span class=\"dterm\">знаками</span>. У одной лишний полуряд сверху, у другой снизу. Одна и та же сила гонит складки разных знаков в разные стороны.<a class=\"fn\" href=\"#s-opposite\"></a> Поэтому в линзе они идут и влево, и вправо, хотя молот бьёт с одной стороны."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "When the metal first starts to change shape, folds mostly begin at uneven places on grain boundaries. They also start at the surface of the piece. But this matters little in a metal made of many grains: most grains do not touch the surface.<a class=\"fn\" href=\"#s-disl\"></a> Inside a grain, there are sources that release a fold as a closed loop under load. The loop expands in every direction.<a class=\"fn\" href=\"#s-frank\"></a> Our picture is a flat slice. A loop crosses that slice in two places, so it looks like two folds of opposite signs moving apart.<a class=\"fn\" href=\"#s-loop\"></a> Between them, the layer has already shifted by one atom.",
        "ru": "Когда металл только начинает менять форму, складки возникают главным образом на неровностях границ зёрен. Они появляются и на поверхности куска. Но для металла из множества зёрен это мало что меняет: большинство зёрен не касается поверхности.<a class=\"fn\" href=\"#s-disl\"></a> Внутри зерна есть источники, которые под нагрузкой выпускают складку в виде замкнутой петли. Петля расширяется во все стороны.<a class=\"fn\" href=\"#s-frank\"></a> Наш рисунок показывает плоский срез. Петля пересекает его в двух местах, поэтому выглядит как две складки разных знаков, которые расходятся.<a class=\"fn\" href=\"#s-loop\"></a> Между ними слой уже сдвинут на один атом."
      }
    },
    {
      "type": "widget",
      "id": "w-pair",
      "title": {
        "en": "Example, step by step. Where two folds come from",
        "ru": "Пример по шагам. Откуда берутся две складки"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-pair\"><div class=\"w-sub\"><span id=\"p-count\"></span></div><canvas id=\"p-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">copper atom</span><span style=\"--c:var(--atom-hot)\">distorted lattice, shifted layer</span><span style=\"--c:var(--patina)\">marked column of atoms</span><span style=\"--c:var(--fold-move)\">fold, direction of force</span></div><div class=\"controls\"><button class=\"ghost\" id=\"p-back\">Back</button><button id=\"p-next\">Next</button></div><div class=\"caption\" id=\"p-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-pair\"><div class=\"w-sub\"><span id=\"p-count\"></span></div><canvas id=\"p-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">атом меди</span><span style=\"--c:var(--atom-hot)\">искажённая решётка, сдвинутый слой</span><span style=\"--c:var(--patina)\">помеченный столбик атомов</span><span style=\"--c:var(--fold-move)\">складка, направление силы</span></div><div class=\"controls\"><button class=\"ghost\" id=\"p-back\">Назад</button><button id=\"p-next\">Далее</button></div><div class=\"caption\" id=\"p-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The sliding force is strongest on planes at an angle to the blow.<a class=\"fn\" href=\"#s-crss\"></a> A source releases a fold as a closed loop that grows.<a class=\"fn\" href=\"#s-frank\"></a> A flat slice crosses the loop in two places, which look like two folds of opposite signs moving apart, and the layer between them has shifted by one atom.<a class=\"fn\" href=\"#s-loop\"></a><a class=\"fn\" href=\"#s-opposite\"></a> Simplified: the block is one crystal with one plane drawn at a fixed slant, the loop is drawn as a circle, and how the source makes the loop is not shown. Real loops are uneven, and a real piece has many grains and many planes. The speed of the folds is set by hand.",
            "ru": "Сдвигающая сила сильнее всего на плоскостях под углом к удару.<a class=\"fn\" href=\"#s-crss\"></a> Источник выпускает складку замкнутой петлёй, и петля растёт.<a class=\"fn\" href=\"#s-frank\"></a> Плоский срез пересекает петлю в двух местах. Они выглядят как две складки противоположных знаков, которые расходятся, а слой между ними уже сдвинут на один атом.<a class=\"fn\" href=\"#s-loop\"></a><a class=\"fn\" href=\"#s-opposite\"></a> Упрощено: кусок нарисован одним кристаллом с одной плоскостью под заданным наклоном, петля нарисована кругом, а как источник создаёт петлю, не показано. Настоящие петли неровные, а в настоящем куске много зёрен и много плоскостей. Скорость складок задана вручную."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "Moving folds are more than a helpful picture. <span class=\"history\">In 1956, the researchers Hirsch, Horne and Whelan recorded dislocations moving through thin aluminium foil with an electron microscope.<a class=\"fn\" href=\"#s-hirsch\"></a> They saw the motion directly.</span>",
        "ru": "Движущиеся складки не просто удобный образ. <span class=\"history\">В 1956 году исследователи Хирш, Хорн и Уилан сняли в электронный микроскоп движение дислокаций в тонкой алюминиевой фольге.<a class=\"fn\" href=\"#s-hirsch\"></a> Они увидели его напрямую.</span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The lens below shows a small patch inside one grain. Its meters show hardness and [[ductility|ductility]], the ability to change shape without cracking. Grain boundaries also block folds. In the next grain, the rows point a different way, so a fold cannot simply carry on. We will look more closely at grains in chapters 2 and 9.",
        "ru": "Линза ниже показывает маленький участок внутри одного зерна. Её шкалы показывают твёрдость и [[ductility|пластичность]], способность менять форму без трещин. Границы зёрен тоже преграждают путь складкам. В соседнем зерне ряды направлены иначе, поэтому складка не может просто идти дальше. Подробнее рассмотрим зёрна в главах 2 и 9."
      }
    },
    {
      "type": "widget",
      "id": "w-wall",
      "title": {
        "en": "Example, step by step. A fold at a grain boundary",
        "ru": "Пример по шагам. Складка у границы зерна"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-wall\"><div class=\"w-sub\"><span id=\"b-count\"></span></div><canvas id=\"b-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">copper atom</span><span style=\"--c:var(--atom-hot)\">distorted lattice</span><span style=\"--c:var(--fold-move)\">moving fold</span><span style=\"--c:var(--patina)\">stopped fold</span></div><div class=\"controls\"><button class=\"ghost\" id=\"b-back\">Back</button><button id=\"b-next\">Next</button></div><div class=\"caption\" id=\"b-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-wall\"><div class=\"w-sub\"><span id=\"b-count\"></span></div><canvas id=\"b-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">атом меди</span><span style=\"--c:var(--atom-hot)\">искажённая решётка</span><span style=\"--c:var(--fold-move)\">движущаяся складка</span><span style=\"--c:var(--patina)\">остановленная складка</span></div><div class=\"controls\"><button class=\"ghost\" id=\"b-back\">Назад</button><button id=\"b-next\">Далее</button></div><div class=\"caption\" id=\"b-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "A grain boundary is a barrier to folds. Folds on the same plane stop at it one behind another.<a class=\"fn\" href=\"#s-pileup\"></a> Simplified: the boundary is drawn as a straight gap, and the tilt of the second grain was chosen by hand. A real boundary is uneven and a few atoms wide. When enough folds have gathered, their push can start a new shift in the next grain. This is not shown. The speed of the folds is set by hand.",
            "ru": "Граница зерна служит преградой для складок. Складки на одной плоскости останавливаются у неё одна за другой.<a class=\"fn\" href=\"#s-pileup\"></a> Упрощено: граница нарисована прямым промежутком, а наклон второго зерна выбран вручную. Настоящая граница неровная и шириной в несколько атомов. Когда складок соберётся достаточно, их напор может начать новый сдвиг в соседнем зерне. Это не показано. Скорость складок задана вручную."
          }
        }
      ]
    },
    {
      "type": "widget",
      "id": "w4",
      "title": {
        "en": "Lens. Work hardening",
        "ru": "Линза. Наклёп"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w4\"><div class=\"w-sub\"><span>a view inside a piece of copper</span></div><canvas id=\"lens-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">copper atom</span><span style=\"--c:var(--atom-hot)\">distorted lattice</span><span style=\"--c:var(--fold-move)\">moving fold</span><span style=\"--c:var(--patina)\">trapped fold</span></div><div class=\"lens-side\"><svg viewBox=\"0 0 220 110\" id=\"nugget-svg\"><line x1=\"10\" y1=\"92\" x2=\"210\" y2=\"92\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><rect id=\"nugget\" x=\"70\" y=\"46\" width=\"80\" height=\"46\" rx=\"14\" fill=\"#c97b4a\"></rect><g id=\"nugget-cracks\" style=\"stroke:var(--well)\" stroke-width=\"2.5\" stroke-linecap=\"round\" visibility=\"hidden\"><path id=\"crack-l\" d=\"M0 0\" fill=\"none\"></path><path id=\"crack-r\" d=\"M0 0\" fill=\"none\"></path></g><text x=\"110\" y=\"20\" text-anchor=\"middle\" style=\"fill:var(--muted)\" font-family=\"-apple-system, sans-serif\" font-size=\"11\">the same piece from outside</text></svg><div><div class=\"meter\"><div class=\"meter-head\"><span>Hardness</span><b id=\"m-hard\">×1.0</b></div><div class=\"bar\"><i id=\"b-hard\"></i></div></div><div class=\"meter\"><div class=\"meter-head\"><span>Ductility left (how much more it can change shape)</span><b id=\"m-duct\">100%</b></div><div class=\"bar\"><i id=\"b-duct\" class=\"green\"></i></div></div><div class=\"meter-head\"><span>Blows: <b id=\"m-blows\">0</b></span><span>Trapped folds: <b id=\"m-stuck\">0</b></span></div></div></div><div class=\"controls\"><button id=\"lens-hit\">Strike with the hammer</button><button class=\"ghost\" id=\"lens-reset\">Reset</button><button disabled=\"\">Heat: coming in chapter 2</button></div><div class=\"caption\" id=\"lens-caption\">A fresh nugget. In this small window, the rows are regular and no folds are visible. Strike it. Watch how many folds pass through and how many get trapped.</div></div>",
        "ru": "<div class=\"widget mw\" id=\"w4\"><div class=\"w-sub\"><span>вид внутри куска меди</span></div><canvas id=\"lens-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">атом меди</span><span style=\"--c:var(--atom-hot)\">искажённая решётка</span><span style=\"--c:var(--fold-move)\">движущаяся складка</span><span style=\"--c:var(--patina)\">застрявшая складка</span></div><div class=\"lens-side\"><svg viewBox=\"0 0 220 110\" id=\"nugget-svg\"><line x1=\"10\" y1=\"92\" x2=\"210\" y2=\"92\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><rect id=\"nugget\" x=\"70\" y=\"46\" width=\"80\" height=\"46\" rx=\"14\" fill=\"#c97b4a\"></rect><g id=\"nugget-cracks\" style=\"stroke:var(--well)\" stroke-width=\"2.5\" stroke-linecap=\"round\" visibility=\"hidden\"><path id=\"crack-l\" d=\"M0 0\" fill=\"none\"></path><path id=\"crack-r\" d=\"M0 0\" fill=\"none\"></path></g><text x=\"110\" y=\"20\" text-anchor=\"middle\" style=\"fill:var(--muted)\" font-family=\"-apple-system, sans-serif\" font-size=\"11\">тот же кусок снаружи</text></svg><div><div class=\"meter\"><div class=\"meter-head\"><span>Твёрдость</span><b id=\"m-hard\">×1.0</b></div><div class=\"bar\"><i id=\"b-hard\"></i></div></div><div class=\"meter\"><div class=\"meter-head\"><span>Осталось пластичности (сколько ещё можно изменить форму)</span><b id=\"m-duct\">100%</b></div><div class=\"bar\"><i id=\"b-duct\" class=\"green\"></i></div></div><div class=\"meter-head\"><span>Ударов: <b id=\"m-blows\">0</b></span><span>Застрявших складок: <b id=\"m-stuck\">0</b></span></div></div></div><div class=\"controls\"><button id=\"lens-hit\">Ударить молотом</button><button class=\"ghost\" id=\"lens-reset\">Заново</button><button disabled=\"\">Нагреть: появится в главе 2</button></div><div class=\"caption\" id=\"lens-caption\">Свежий самородок. В этом маленьком окне ряды ровные, складок не видно. Ударь по нему. Следи, сколько складок проходит насквозь, а сколько застревает.</div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Blows create folds. Folds block each other and become trapped. More trapped folds mean harder metal with less room to change shape. The hardness meter follows the real rule: the square root of the number of trapped folds. Its upper limit is set to the measured “about twice as hard”. The empty starting window is a simplification. Soft copper already has folds, but they are sparse enough to miss this small patch. Indeed, copper is soft because it has folds that are free to move. A crystal with no folds at all is very hard to shift.<a class=\"fn\" href=\"#s-workhard\"></a> There are other simplifications. This is a flat slice with one direction of sliding. Copper has twelve such directions, and folds mainly get trapped where different directions cross. Each pair here is a slice through a loop from a source inside a grain. Its starting point is chosen at random. In real metal, early folds mostly start at grain boundaries, which this window does not show. The sliding layers are horizontal because the view is turned to line up with them. A real hammer strikes at an angle to them. The number of folds that triggers a crack is set by hand. In real work, failure depends on the shape of the object and how it is struck.",
            "ru": "Удары создают складки. Складки мешают друг другу и застревают. Чем больше застряло, тем твёрже металл и тем меньше он ещё может изменить форму. Шкала твёрдости следует настоящему закону: квадратному корню из числа застрявших складок. Верхний предел задан по измеренному «примерно вдвое твёрже». Пустое окно в начале упрощает картину. В мягкой меди уже есть складки, но они расположены так редко, что в этот маленький участок не попали. Медь мягкая именно потому, что в ней есть складки, способные свободно двигаться. Кристалл совсем без складок сдвинуть очень трудно.<a class=\"fn\" href=\"#s-workhard\"></a> Есть и другие упрощения. Это плоский срез с одним направлением сдвига. У меди таких направлений двенадцать, и складки в основном застревают там, где разные направления пересекаются. Каждая пара здесь показывает срез петли от источника внутри зерна. Место её появления выбрано случайно. В настоящем металле первые складки возникают главным образом на границах зёрен, которых в окне нет. Слои нарисованы горизонтально, потому что вид повёрнут вдоль них. Настоящий молот бьёт под углом к ним. Число складок, при котором появляется трещина, задано вручную. В работе разрушение зависит от формы вещи и от того, как по ней бьют."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "This window will stay with us throughout the book. Later chapters will add new controls: fire, atoms of other substances, and fast or slow cooling.",
        "ru": "Это окно останется с нами до конца книги. В следующих главах появятся новые ручки: огонь, атомы других веществ, быстрое и медленное охлаждение."
      }
    },
    {
      "type": "h",
      "id": "a-hard-awl-and-a",
      "text": {
        "en": "A hard awl and a cracked piece of copper",
        "ru": "Твёрдое шило и треснувший кусок меди"
      },
      "kicker": {
        "en": "Step 5 · What it made possible, and what stood in the way",
        "ru": "Шаг 5 · Что стало возможно и что мешало дальше"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Long before copper, people shaped stone, bone and wood by taking material away. They chipped, cut or ground it off. Cold forging gave them a strong material they could reshape with blows, losing nothing. They could flatten it into a sheet, draw it out into a rod or bend it into a hook. Work hardening made an object harder without adding anything. People deliberately hammered the working edge of an awl or blade.",
        "ru": "Задолго до меди люди придавали форму камню, кости и дереву, убирая лишнее. Материал скалывали, срезали или стачивали. Холодная ковка дала прочный материал, который можно переформовать ударами, ничего не потеряв. Его можно расплющить в лист, вытянуть в стержень или согнуть в крючок. Наклёп позволил делать вещь твёрже без добавок. Рабочий край шила или лезвия проковывали нарочно."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "But work hardening also set a limit. You could not forge a large object from a nugget: the copper would become hard and split before it reached the right shape. The craft needed a way to make hammered copper soft again.",
        "ru": "Но наклёп и ограничивал работу. Большую вещь из самородка не выковать: медь затвердеет и лопнет, не успев принять нужную форму. Ремеслу требовался способ вернуть прокованной меди мягкость."
      }
    },
    {
      "type": "h",
      "id": "how-to-forge-copper-cold",
      "text": {
        "en": "How to forge copper cold",
        "ru": "Как хорошо ковать медь без нагрева"
      },
      "kicker": {
        "en": "The craft",
        "ru": "Ремесло"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "These are today’s working rules for people who hammer copper and silver by hand, together with lessons from a modern experiment with native copper. <span class=\"history\">We do not know which of them the first coppersmiths followed.</span>",
        "ru": "Это сегодняшние рабочие правила людей, которые вручную куют медь и серебро, вместе с уроками современного опыта с самородной медью. <span class=\"history\">Мы не знаем, какие из них соблюдали первые мастера по меди.</span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Use many light blows, with each mark overlapping the last.</b><a class=\"fn\" href=\"#s-planish\"></a><a class=\"fn\" href=\"#s-planishdt\"></a> Work over the whole piece several times, evenly, instead of finishing one spot first.<a class=\"fn\" href=\"#s-even\"></a> A heavily hammered spot beside a barely hammered one leaves strong [[internal stresses|internal stresses]], forces within the metal that pull or push on neighbouring parts. These help cracks start.<a class=\"fn\" href=\"#s-even\"></a> A blow that is too heavy leaves a small hollow instead of a smooth surface.<a class=\"fn\" href=\"#s-planish\"></a></li> <li><b>Keep the tools and the copper smooth and clean.</b> This includes the face of the hammer that touches the metal and the surface beneath the piece. Hammer faces used for finishing are polished so they do not mark the work.<a class=\"fn\" href=\"#s-planish\"></a> Grit or dirt on the copper gets hammered into its surface.<a class=\"fn\" href=\"#s-planishdt\"></a> A dent is metal pushed aside, not metal removed.<a class=\"fn\" href=\"#s-even\"></a> So a mark on the tool is copied into the softer copper.<a class=\"fn\" href=\"#s-planishdt\"></a></li> <li><b>Watch where the metal spreads.</b> Hammering moves metal; it does not remove it.<a class=\"fn\" href=\"#s-volume\"></a> Where the hammer falls, the piece gets thinner and spreads.<a class=\"fn\" href=\"#s-volume\"></a> Layers of atoms slide over each other without losing atoms. The <span class=\"dterm\">volume</span>, the amount of space the metal takes up, stays the same.<a class=\"fn\" href=\"#s-volume\"></a> Stretch one place too far and it fails there.<a class=\"fn\" href=\"#s-sinking\"></a></li> <li><b>Stop when the copper becomes hard to shape.</b> This is the central rule. In a modern experiment, a piece of native copper started at 10 mm thick.<a class=\"fn\" href=\"#s-replica\"></a> After a few minutes of cold hammering, it was about 30% thinner and noticeably harder to shape.<a class=\"fn\" href=\"#s-replica\"></a> At about 50% thinner, it was extremely hard to work and cracks appeared at the edges.<a class=\"fn\" href=\"#s-replica\"></a> In this experiment, hammering alone could not turn the 10 mm piece into a 1 mm sheet.<a class=\"fn\" href=\"#s-replica\"></a> The reason is the trapped folds we met in this chapter: they block further movement. Heating allowed the work to continue; chapter two explains how.<a class=\"fn\" href=\"#s-replica\"></a></li> <li><b>Keep the edges smooth and rounded; remove small cuts before going on.</b> Even a tiny cut concentrates stress at its tip, making that a place where a crack can start.<a class=\"fn\" href=\"#s-even\"></a> A sharp corner does the same, though less strongly.<a class=\"fn\" href=\"#s-even\"></a> In the native copper experiment, the cracks appeared at the edges.<a class=\"fn\" href=\"#s-replica\"></a></li> <li><b>Finish with cold hammering if the object needs to be hard.</b> A tool hammered last and not softened afterwards keeps its hardness.<a class=\"fn\" href=\"#s-finalwork\"></a> Measurements on some later Copper Age axes show final cold hammering that reduced the thickness by roughly 20–40%.<a class=\"fn\" href=\"#s-finalwork\"></a> Beyond that range, more hammering added little hardness.<a class=\"fn\" href=\"#s-finalwork\"></a> These axes were made by pouring melted copper into a shape. Their copper contained a small amount of another substance from nature; it was not the native copper of this chapter.<a class=\"fn\" href=\"#s-finalwork\"></a></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Бей часто и легко, частично перекрывая каждый предыдущий след.</b><a class=\"fn\" href=\"#s-planish\"></a><a class=\"fn\" href=\"#s-planishdt\"></a> Несколько раз равномерно проходи весь кусок, вместо того чтобы сначала закончить один участок.<a class=\"fn\" href=\"#s-even\"></a> Сильно прокованный участок рядом с едва прокованным оставляет сильные [[internal stresses|внутренние напряжения]], силы внутри металла, которые тянут или толкают соседние части. Они помогают трещинам появиться.<a class=\"fn\" href=\"#s-even\"></a> Слишком сильный удар оставляет ямку вместо гладкой поверхности.<a class=\"fn\" href=\"#s-planish\"></a></li> <li><b>Следи, чтобы инструменты и медь были гладкими и чистыми.</b> Это касается и той стороны молотка, которая ударяет по металлу, и поверхности под куском. Рабочие поверхности молотков для окончательной обработки полируют, чтобы они не оставляли следов на изделии.<a class=\"fn\" href=\"#s-planish\"></a> Песчинки или грязь на меди вбиваются в её поверхность.<a class=\"fn\" href=\"#s-planishdt\"></a> Вмятина означает, что металл сдвинулся, а не исчез.<a class=\"fn\" href=\"#s-even\"></a> Поэтому неровность инструмента отпечатывается в более мягкой меди.<a class=\"fn\" href=\"#s-planishdt\"></a></li> <li><b>Следи, куда растекается металл.</b> Ковка перемещает металл, а не удаляет его.<a class=\"fn\" href=\"#s-volume\"></a> Под ударом молотка кусок становится тоньше и шире.<a class=\"fn\" href=\"#s-volume\"></a> Слои атомов скользят друг по другу, не теряя атомов. <span class=\"dterm\">Объём</span>, место, которое металл занимает в пространстве, остаётся прежним.<a class=\"fn\" href=\"#s-volume\"></a> Растяни один участок слишком сильно, и он разорвётся.<a class=\"fn\" href=\"#s-sinking\"></a></li> <li><b>Остановись, когда медь станет плохо поддаваться ударам.</b> Это главное правило. В современном опыте взяли кусок самородной меди толщиной 10 мм.<a class=\"fn\" href=\"#s-replica\"></a> Через несколько минут холодной ковки он стал примерно на 30% тоньше и заметно хуже поддавался ударам.<a class=\"fn\" href=\"#s-replica\"></a> При уменьшении толщины примерно на 50% работать стало крайне трудно, а по краям появились трещины.<a class=\"fn\" href=\"#s-replica\"></a> В этом опыте одной ковкой не удалось превратить кусок толщиной 10 мм в лист толщиной 1 мм.<a class=\"fn\" href=\"#s-replica\"></a> Причина в застрявших складках, с которыми мы познакомились в этой главе: они мешают дальнейшему движению. Нагрев позволил продолжить работу; во второй главе разберём как.<a class=\"fn\" href=\"#s-replica\"></a></li> <li><b>Делай края гладкими и скруглёнными; убирай надрезы перед продолжением работы.</b> Даже крошечный надрез сосредоточивает напряжение у своего кончика, и там может начаться трещина.<a class=\"fn\" href=\"#s-even\"></a> Острый угол делает то же самое, хотя и слабее.<a class=\"fn\" href=\"#s-even\"></a> В опыте с самородной медью трещины появились именно по краям.<a class=\"fn\" href=\"#s-replica\"></a></li> <li><b>Заканчивай холодной ковкой, если вещь должна быть твёрдой.</b> Инструмент, который в конце проковали и больше не размягчали, сохраняет твёрдость.<a class=\"fn\" href=\"#s-finalwork\"></a> Измерения некоторых более поздних топоров медного века показывают заключительную холодную ковку с уменьшением толщины примерно на 20–40%.<a class=\"fn\" href=\"#s-finalwork\"></a> Дальнейшая ковка добавляла мало твёрдости.<a class=\"fn\" href=\"#s-finalwork\"></a> Этим топорам придавали форму, разливая расплавленную медь. В ней от природы было немного другого вещества; это не самородная медь нашей главы.<a class=\"fn\" href=\"#s-finalwork\"></a></li> </ul>"
      }
    },
    {
      "type": "widget",
      "id": "w-notch",
      "title": {
        "en": "Picture. Why a small cut is dangerous",
        "ru": "Картинка. Чем опасен маленький надрез"
      },
      "caption": {
        "en": "Both strips are pulled at the ends. The lines show how the pull passes through the metal. In the smooth strip they are evenly spaced: every part carries the same share. A cut interrupts the lines near the edge. They have to go round its tip and crowd together there. Where the lines are crowded, the metal carries more, and that is where a crack can start.",
        "ru": "Обе полоски тянут за концы. Линии показывают, как натяжение проходит через металл. В гладкой полоске они идут равномерно: каждая часть несёт одинаковую долю. Надрез прерывает линии у края. Им приходится обходить его вершину, и там они сгущаются. Где линии идут густо, металл нагружен сильнее, и там может начаться трещина."
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-notch\"><div class=\"w-sub\"><span>a strip pulled at both ends</span></div><div class=\"steps-duo\"><div><h4>Smooth edge</h4><canvas id=\"x-smooth\"></canvas></div><div><h4>Edge with a small cut</h4><canvas id=\"x-cut\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper strip</span><span style=\"--c:var(--text)\">Lines of pull</span><span style=\"--c:var(--danger)\">Where a crack can start</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-notch\"><div class=\"w-sub\"><span>полоску тянут за оба конца</span></div><div class=\"steps-duo\"><div><h4>Гладкий край</h4><canvas id=\"x-smooth\"></canvas></div><div><h4>Край с маленьким надрезом</h4><canvas id=\"x-cut\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--atom)\">Медная полоска</span><span style=\"--c:var(--text)\">Линии натяжения</span><span style=\"--c:var(--danger)\">Где может начаться трещина</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Even a tiny cut concentrates stress at its tip and makes it a place where a crack can start.<a class=\"fn\" href=\"#s-even\"></a> Simplified: the lines are a way of drawing the pull, not something that can be seen in metal. Their number and how tightly they crowd were set by hand, not calculated. The cut is drawn much larger than a real small cut.",
            "ru": "Даже крошечный надрез собирает напряжение у своей вершины и делает её местом, где может начаться трещина.<a class=\"fn\" href=\"#s-even\"></a> Упрощено: линии это способ нарисовать натяжение, в металле их увидеть нельзя. Их число и то, насколько тесно они сгущаются, заданы вручную, а не рассчитаны. Надрез нарисован намного крупнее настоящего маленького надреза."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "<b>What good work looks like.</b> The piece has an even thickness. Its surface is smooth, with an even shine instead of deep hammer marks.<a class=\"fn\" href=\"#s-planishdt\"></a> Its edges have no cracks. Each sign tells the same story: the smith spread the work evenly and stopped in time.",
        "ru": "<b>Как выглядит хорошая работа.</b> У куска ровная толщина. Поверхность гладкая, с равномерным блеском вместо глубоких следов молотка.<a class=\"fn\" href=\"#s-planishdt\"></a> По краям нет трещин. Все признаки говорят об одном: мастер равномерно распределил работу и вовремя остановился."
      }
    },
    {
      "type": "recap",
      "title": {
        "en": "Remember",
        "ru": "Что запомнить"
      },
      "items": [
        {
          "en": "Metal is made of atoms in regular rows. A shared “glue” holds them together, rather than bonds to particular neighbours.",
          "ru": "Металл состоит из атомов, расположенных ровными рядами. Их держит общий «клей», а не связи с определёнными соседями."
        },
        {
          "en": "The rows can slide while the metal stays in one piece. Stone cannot do this, so it splits.",
          "ru": "Ряды могут сдвигаться, а металл при этом остаётся целым. Камень так не умеет, поэтому раскалывается."
        },
        {
          "en": "A row does not move all at once. A fold, or dislocation, travels through it. While folds can move freely, the metal is soft.",
          "ru": "Ряд движется не весь сразу. По нему проходит складка, или дислокация. Пока складки свободно движутся, металл мягкий."
        },
        {
          "en": "Hammering creates many folds. They lock together and become trapped. The metal becomes harder through work hardening, then cracks.",
          "ru": "Ковка создаёт много складок. Они сцепляются и застревают. Из-за наклёпа металл твердеет, а потом трескается."
        }
      ]
    },
    {
      "type": "words",
      "keys": [
        "atom",
        "crystal",
        "metallic bonding",
        "dislocation",
        "work hardening",
        "grain",
        "internal stresses",
        "cu"
      ]
    },
    {
      "type": "h",
      "id": "quiz",
      "text": {
        "en": "Check your understanding · 8 questions",
        "ru": "Проверь себя · 8 вопросов"
      }
    },
    {
      "type": "quiz",
      "id": "q1",
      "q": {
        "en": "Someone strikes native copper as they would strike flint. What happens?",
        "ru": "По самородной меди бьют так же, как по кремню. Что происходит?"
      },
      "options": [
        {
          "en": "A sharp flake breaks off",
          "ru": "Откалывается острая пластина"
        },
        {
          "en": "A dent forms, and nothing breaks off",
          "ru": "Появляется вмятина, ничего не откалывается"
        },
        {
          "en": "It turns to powder",
          "ru": "Кусок превращается в порошок"
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Copper changes shape while staying whole. Stone cannot do that. Section: “A dent instead of a chip”.",
        "ru": "Медь меняет форму и остаётся целой. Камень так не умеет. Раздел: «Вместо скола вмятина»."
      }
    },
    {
      "type": "quiz",
      "id": "q2",
      "q": {
        "en": "Why does copper dent while flint splits?",
        "ru": "Почему медь мнётся, а кремень колется?"
      },
      "options": [
        {
          "en": "Copper atoms are soft, while stone atoms are hard",
          "ru": "Атомы меди мягкие, а атомы камня твёрдые"
        },
        {
          "en": "Copper atoms are jumbled, while stone atoms form regular rows",
          "ru": "В меди атомы лежат как попало, а в камне ровными рядами"
        },
        {
          "en": "Copper has shared glue between atoms, without ties to particular neighbours. Stone has bonds to particular neighbours that do not join up again once broken.",
          "ru": "В меди между атомами общий клей без привязки к определённым соседям. В камне связи идут к определённым соседям и после разрыва не восстанавливаются."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "The difference is in the bonds. Atoms themselves are not soft or hard. Both materials have atoms in regular rows. Section: “Why stone splits and copper dents”.",
        "ru": "Разница в связях. Сами атомы не бывают мягкими или твёрдыми. В обоих материалах они расположены ровными рядами. Раздел: «Почему камень колется, а медь мнётся»."
      }
    },
    {
      "type": "quiz",
      "id": "q3",
      "q": {
        "en": "What is a dislocation, or fold?",
        "ru": "Что такое дислокация, или складка?"
      },
      "options": [
        {
          "en": "A place with an extra half-row of atoms that can travel through the crystal",
          "ru": "Место с лишним полурядом атомов, которое может двигаться по кристаллу"
        },
        {
          "en": "A crack between layers of atoms",
          "ru": "Трещина между слоями атомов"
        },
        {
          "en": "An atom of another substance trapped in the lattice",
          "ru": "Атом другого вещества, застрявший в решётке"
        }
      ],
      "answer": 0,
      "explain": {
        "en": "It is a change in the arrangement of rows, not a break or an impurity. The bonds around it are intact. Section: “The layer moves a little at a time”.",
        "ru": "Это изменение в расположении рядов, а не разрыв или примесь. Связи вокруг него целы. Раздел: «Слой сдвигается понемногу»."
      }
    },
    {
      "type": "quiz",
      "id": "q4",
      "q": {
        "en": "Moving a whole atomic layer at once would need about a thousand times the load that makes real, pure copper flow. Why is real copper so much softer?",
        "ru": "Для одновременного сдвига всего слоя нужна нагрузка примерно в тысячу раз больше той, при которой течёт настоящая чистая медь. Почему настоящая медь настолько мягче?"
      },
      "options": [
        {
          "en": "Real copper has many cracks",
          "ru": "В настоящей меди много трещин"
        },
        {
          "en": "A fold moves through the layer, so only one line of bonds breaks at a time",
          "ru": "По слою проходит складка, поэтому за один раз рвётся только одна линия связей"
        },
        {
          "en": "The calculation is wrong",
          "ru": "В расчёте ошибка"
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Think of the carpet. Pushing a fold is much easier than dragging the whole carpet. Section: “The layer moves a little at a time”.",
        "ru": "Вспомни ковёр. Толкать складку гораздо легче, чем тащить весь ковёр. Раздел: «Слой сдвигается понемногу»."
      }
    },
    {
      "type": "quiz",
      "id": "q5",
      "q": {
        "en": "A fold passes through the crystal and comes out. What has changed?",
        "ru": "Складка прошла через кристалл и вышла наружу. Что изменилось?"
      },
      "options": [
        {
          "en": "Nothing. The crystal is back to its starting state",
          "ru": "Ничего. Кристалл вернулся к исходному состоянию"
        },
        {
          "en": "A crack remains along the path of the fold",
          "ru": "На пути складки осталась трещина"
        },
        {
          "en": "The lattice is regular again, but one part has moved by one atom relative to the other. A step remains at the edge.",
          "ru": "Решётка снова правильная, но одна часть сдвинулась на один атом относительно другой. На краю осталась ступенька."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "This is how metal changes shape without breaking. Each fold that comes out leaves a shift of one atom. Section: “The layer moves a little at a time”.",
        "ru": "Так металл меняет форму без разрушения. Каждая вышедшая складка оставляет сдвиг на один атом. Раздел: «Слой сдвигается понемногу»."
      }
    },
    {
      "type": "quiz",
      "id": "q6",
      "q": {
        "en": "Why does hammering make copper harder?",
        "ru": "Почему ковка делает медь твёрже?"
      },
      "options": [
        {
          "en": "Many folds form, block each other and become trapped. Nothing is free to move.",
          "ru": "Появляется много складок. Они мешают друг другу и застревают. Свободно двигаться уже нечему."
        },
        {
          "en": "The blows squeeze the atoms and make them denser",
          "ru": "Удары сжимают атомы и делают их плотнее"
        },
        {
          "en": "The blows knock folds out of the metal, leaving a perfect lattice",
          "ru": "Удары выбивают складки из металла и оставляют идеальную решётку"
        }
      ],
      "answer": 0,
      "explain": {
        "en": "Blows create folds. They do not knock them out. Moving folds make metal soft; trapped folds take that softness away. Section: “Why hammering makes copper harder”.",
        "ru": "Удары создают складки, а не выбивают их. Движущиеся складки делают металл мягким, застрявшие отнимают эту мягкость. Раздел: «Почему ковка делает медь твёрже»."
      }
    },
    {
      "type": "quiz",
      "id": "q7",
      "q": {
        "en": "The metal now has four times as many folds. What happens to the extra strength from work hardening?",
        "ru": "Складок стало вчетверо больше. Что произойдёт с прибавкой прочности от наклёпа?"
      },
      "options": [
        {
          "en": "It becomes four times as large",
          "ru": "Она увеличится вчетверо"
        },
        {
          "en": "It doubles",
          "ru": "Она удвоится"
        },
        {
          "en": "It becomes sixteen times as large",
          "ru": "Она увеличится в шестнадцать раз"
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Strength grows as the square root of fold density. The square root of four is two. Section: “Why hammering makes copper harder”.",
        "ru": "Прочность растёт как квадратный корень из плотности складок. Квадратный корень из четырёх равен двум. Раздел: «Почему ковка делает медь твёрже»."
      }
    },
    {
      "type": "quiz",
      "id": "q8",
      "q": {
        "en": "Do the finds prove that cold forging came first and heating came later?",
        "ru": "Доказывают ли находки, что сначала была холодная ковка, а нагрев появился позже?"
      },
      "options": [
        {
          "en": "Yes. Thousands of years passed between them.",
          "ru": "Да. Между ними прошли тысячи лет."
        },
        {
          "en": "Heating came before forging.",
          "ru": "Нагрев появился раньше ковки."
        },
        {
          "en": "Even early objects from Çayönü show heating between rounds of hammering. No period of cold forging alone is clear in the finds.",
          "ru": "Даже ранние вещи из Чайоню хранят следы нагрева между проковками. Отдельного периода только холодной ковки в находках не видно."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "We study cold forging separately because it is a separate physical process, not because we know it came first. Section: “Cold forging”.",
        "ru": "Мы изучаем холодную ковку отдельно, потому что это отдельный физический процесс, а не потому, что знаем, что она была первой. Раздел: «Холодная ковка»."
      }
    },
    {
      "type": "h",
      "id": "sources",
      "text": {
        "en": "Sources",
        "ru": "Источники"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "“Abstract only” or “excerpt only” means that the full text was unavailable. The fact comes from the abstract or a quoted passage. All other sources were checked in full.",
        "ru": "Пометки «по аннотации» и «по выдержке» означают, что полный текст был недоступен. Факт взят из аннотации или процитированного отрывка. Остальные источники сверены целиком."
      },
      "cls": "src-intro"
    },
    {
      "type": "sources",
      "items": [
        {
          "id": "s-foll",
          "html": {
            "en": "Çayönü Tepesi: number of objects, dates of 8200–7500 BCE, and heating between rounds of hammering. Also Aşıklı Höyük: H. Föll, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/advanced/ta_1_2c.html\">Early Places With Metals</a>, Kiel University, citing Yalçin 2008 and Yalçin &amp; Pernicka 1999.",
            "ru": "Чайоню-Тепеси: число вещей, даты 8200–7500 до н. э., нагрев между проковками. Также Ашиклы-Хёюк: H. Föll, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/advanced/ta_1_2c.html\">Early Places With Metals</a>, Университет Киля, со ссылками на Yalçin 2008 и Yalçin &amp; Pernicka 1999."
          }
        },
        {
          "id": "s-copper",
          "html": {
            "en": "The pendant from northern Iraq dated to about 8700 BCE; native copper; Cu from cuprum; distance between atoms, with a lattice parameter of 361.5 pm and an atomic radius of 128 pm: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>.",
            "ru": "Подвеска из северного Ирака, датированная примерно 8700 годом до н. э.; самородная медь; Cu от cuprum; расстояние между атомами при параметре решётки 361,5 пм и радиусе атома 128 пм: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>."
          }
        },
        {
          "id": "s-lakes",
          "html": {
            "en": "Great Lakes finds dated to 8500–3580 years ago: Pompeani et al., <a href=\"https://doi.org/10.1017/RDC.2021.7\">On the Timing of the Old Copper Complex in North America</a>, Radiocarbon 63(2), 2021 (abstract only). Forging and annealing, and the debate over casting: <a href=\"https://en.wikipedia.org/wiki/Old_Copper_complex\">Wikipedia, Old Copper complex</a>.",
            "ru": "Находки у Великих озёр возрастом 8500–3580 лет: Pompeani et al., <a href=\"https://doi.org/10.1017/RDC.2021.7\">On the Timing of the Old Copper Complex in North America</a>, Radiocarbon 63(2), 2021 (по аннотации). Ковка, отжиг и спор о литье: <a href=\"https://en.wikipedia.org/wiki/Old_Copper_complex\">Wikipedia, Old Copper complex</a>."
          }
        },
        {
          "id": "s-tools",
          "html": {
            "en": "Stone tools from 3.3 and 2.6 million years ago: <a href=\"https://www.sciencenews.org/article/earliest-known-stone-tools-unearthed-kenya\">Science News</a> on Harmand et al., Nature, 2015; the paper itself in the <a href=\"https://doi.org/10.1038/nature14464\">author’s version</a>.",
            "ru": "Каменные орудия возрастом 3,3 и 2,6 млн лет: <a href=\"https://www.sciencenews.org/article/earliest-known-stone-tools-unearthed-kenya\">Science News</a> о работе Harmand et al., Nature, 2015; сама статья в <a href=\"https://doi.org/10.1038/nature14464\">авторской версии</a>."
          }
        },
        {
          "id": "s-uruk",
          "html": {
            "en": "The first Uruk tablets, 3350–3200 BCE: <a href=\"https://en.wikipedia.org/wiki/Proto-cuneiform\">Wikipedia, Proto-cuneiform</a>. The conventional date for the start of writing used to be 3200. Newer dating places it at 3350–3300.",
            "ru": "Первые таблички Урука, 3350–3200 до н. э.: <a href=\"https://en.wikipedia.org/wiki/Proto-cuneiform\">Wikipedia, Proto-cuneiform</a>. Условным началом письма раньше считали 3200 год. Более новые датировки относят его к 3350–3300."
          }
        },
        {
          "id": "s-flint",
          "html": {
            "en": "Flint as quartz with very small crystals, SiO<sub>2</sub>: <a href=\"https://en.wikipedia.org/wiki/Flint\">Wikipedia, Flint</a>.",
            "ru": "Кремень как кварц с очень мелкими кристаллами, SiO<sub>2</sub>: <a href=\"https://en.wikipedia.org/wiki/Flint\">Wikipedia, Flint</a>."
          }
        },
        {
          "id": "s-ore",
          "html": {
            "en": "Ore as rock with an unusually high amount of a valuable mineral, enough to justify extraction: <a href=\"https://en.wikipedia.org/wiki/Ore\">Wikipedia, Ore</a>.",
            "ru": "Руда как порода с необычно высоким содержанием ценного минерала, достаточным для оправданной добычи: <a href=\"https://en.wikipedia.org/wiki/Ore\">Wikipedia, Ore</a>."
          }
        },
        {
          "id": "s-amorph",
          "html": {
            "en": "Crystalline and amorphous solids; glass as a solid without long-range atomic order: <a href=\"https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter\">OpenStax, Chemistry 2e, §10.5</a>.",
            "ru": "Кристаллические и аморфные твёрдые вещества; стекло как вещество без дальнего порядка атомов: <a href=\"https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter\">OpenStax, Chemistry 2e, §10.5</a>."
          }
        },
        {
          "id": "s-workhard",
          "html": {
            "en": "Work hardening; strength growing as the square root of dislocation density; failure when no more change of shape is possible; high strength with no dislocations and low strength with a moderate number: <a href=\"https://en.wikipedia.org/wiki/Work_hardening\">Wikipedia, Work hardening</a>.",
            "ru": "Наклёп; рост прочности как квадратного корня из плотности дислокаций; разрушение, когда запас изменения формы исчерпан; высокая прочность без дислокаций и низкая при умеренном их числе: <a href=\"https://en.wikipedia.org/wiki/Work_hardening\">Wikipedia, Work hardening</a>."
          }
        },
        {
          "id": "s-frank",
          "html": {
            "en": "A source inside a crystal releases expanding loops, the Frank–Read source: <a href=\"https://en.wikipedia.org/wiki/Frank%E2%80%93Read_source\">Wikipedia, Frank–Read source</a>; <a href=\"https://www.tf.uni-kiel.de/matwis/amat/def_en/kap_5/backbone/r5_3_2.html\">H. Föll, Generation of Dislocations</a>, Kiel University; <a href=\"https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_II/7%3A_Mechanisms_of_Plasticity/7.2%3A_Dislocation_Generation\">DoITPoMS, Dislocation Generation</a> (copy on LibreTexts).",
            "ru": "Источник внутри кристалла выпускает расширяющиеся петли, источник Франка–Рида: <a href=\"https://en.wikipedia.org/wiki/Frank%E2%80%93Read_source\">Wikipedia, Frank–Read source</a>; <a href=\"https://www.tf.uni-kiel.de/matwis/amat/def_en/kap_5/backbone/r5_3_2.html\">H. Föll, Generation of Dislocations</a>, Университет Киля; <a href=\"https://eng.libretexts.org/Bookshelves/Materials_Science/TLP_Library_II/7%3A_Mechanisms_of_Plasticity/7.2%3A_Dislocation_Generation\">DoITPoMS, Dislocation Generation</a> (копия на LibreTexts)."
          }
        },
        {
          "id": "s-disl",
          "html": {
            "en": "A fold as the boundary between shifted and unshifted material; folds starting at uneven grain boundaries early in deformation; the small role of the outer surface in metal with many grains; the unlikely creation of two opposite folds by local sliding: <a href=\"https://en.wikipedia.org/wiki/Dislocation\">Wikipedia, Dislocation</a>.",
            "ru": "Складка как граница сдвинутой и несдвинутой частей; появление складок на неровностях границ зёрен в начале деформации; малая роль внешней поверхности в металле из многих зёрен; маловероятное рождение двух противоположных складок при местном сдвиге: <a href=\"https://en.wikipedia.org/wiki/Dislocation\">Wikipedia, Dislocation</a>."
          }
        },
        {
          "id": "s-opposite",
          "html": {
            "en": "Folds of opposite signs move in opposite directions under the same load: <a href=\"https://www.nature.com/articles/srep16892\">Probing the character of ultra-fast dislocations</a>, Scientific Reports, 2015.",
            "ru": "Складки разных знаков движутся в противоположные стороны под одной нагрузкой: <a href=\"https://www.nature.com/articles/srep16892\">Probing the character of ultra-fast dislocations</a>, Scientific Reports, 2015."
          }
        },
        {
          "id": "s-glide",
          "html": {
            "en": "Experiment 4: moving a whole layer and moving it by a fold, step by step: <a href=\"https://www.doitpoms.ac.uk/tlplib/dislocations/dislocation_glide.php\">DoITPoMS, Introduction to Dislocations, Dislocation glide</a>, Cambridge.",
            "ru": "Опыт 4: сдвиг всего слоя и сдвиг складкой по шагам: <a href=\"https://www.doitpoms.ac.uk/tlplib/dislocations/dislocation_glide.php\">DoITPoMS, Introduction to Dislocations, Dislocation glide</a>, Кембридж."
          }
        },
        {
          "id": "s-loop",
          "html": {
            "en": "“A loop in a flat slice looks like a pair of folds moving apart” is the textbook author’s inference from the descriptions of loops, slip boundaries and the motion of folds of opposite signs. No source gives that description directly.",
            "ru": "«Петля в плоском срезе выглядит как пара расходящихся складок» представляет собой вывод автора учебника из описаний петель, границы сдвига и движения складок разных знаков. Прямого описания в источниках нет."
          }
        },
        {
          "id": "s-hirsch",
          "html": {
            "en": "Direct observation of moving dislocations: Hirsch, Horne, Whelan, <a href=\"https://scilit.com/publications/8644e5d9c96369b06684ea80bce6a4ad\">Direct observations of the arrangement and motion of dislocations in aluminium</a>, Philosophical Magazine 1, 677–684, 1956 (abstract only).",
            "ru": "Непосредственное наблюдение движения дислокаций: Hirsch, Horne, Whelan, <a href=\"https://scilit.com/publications/8644e5d9c96369b06684ea80bce6a4ad\">Direct observations of the arrangement and motion of dislocations in aluminium</a>, Philosophical Magazine 1, 677–684, 1956 (по аннотации)."
          }
        },
        {
          "id": "s-crss",
          "html": {
            "en": "The force that causes sliding on angled planes under compression: <a href=\"https://en.wikipedia.org/wiki/Critical_resolved_shear_stress\">Wikipedia, Critical resolved shear stress</a>.",
            "ru": "Усилие, вызывающее сдвиг на наклонных плоскостях при сжатии: <a href=\"https://en.wikipedia.org/wiki/Critical_resolved_shear_stress\">Wikipedia, Critical resolved shear stress</a>."
          }
        },
        {
          "id": "s-pileup",
          "html": {
            "en": "A grain boundary as a barrier to folds, and folds gathering at it on one plane: <a href=\"https://www.doitpoms.ac.uk/tlplib/work_harden/HTML5/gbhardening.html\">DoITPoMS, Grain boundary hardening in a poly-crystal</a>.",
            "ru": "Граница зерна как преграда для складок и скопление складок у неё на одной плоскости: <a href=\"https://www.doitpoms.ac.uk/tlplib/work_harden/HTML5/gbhardening.html\">DoITPoMS, Grain boundary hardening in a poly-crystal</a>."
          }
        },
        {
          "id": "s-grains",
          "html": {
            "en": "Grains and grain boundaries: <a href=\"https://fiskalloy.com/?p=714\">Fisk Alloy, Grain Size</a>. Grain sizes of 0.03–0.7 mm: <a href=\"https://onemine.org/documents/part-ii-papers-effect-of-grain-size-and-annealing-treatment-on-steady-state-creep-of-copper\">study of copper creep</a>, 1968 (abstract only). Sizes of 20–80 μm: <a href=\"https://arxiv.org/abs/2403.03198\">arXiv:2403.03198</a>.",
            "ru": "Зёрна и их границы: <a href=\"https://fiskalloy.com/?p=714\">Fisk Alloy, Grain Size</a>. Размеры зёрен 0,03–0,7 мм: <a href=\"https://onemine.org/documents/part-ii-papers-effect-of-grain-size-and-annealing-treatment-on-steady-state-creep-of-copper\">исследование ползучести меди</a>, 1968 (по аннотации). Размеры 20–80 мкм: <a href=\"https://arxiv.org/abs/2403.03198\">arXiv:2403.03198</a>."
          }
        },
        {
          "id": "s-hard",
          "html": {
            "en": "Hardness of ancient native copper objects from the Great Lakes: a cold-forged axe, 116 Vickers units; a spearhead with fully renewed grains, 59: <a href=\"http://www.scielo.br/j/mr/a/JmSCx5Vc4Nd4JdcBWghvXRf/?lang=en\">History of the Recrystallisation of Metals</a>, Materials Research, 2020, caption to figure 1. These are two different objects, not one piece before and after heating. That is why the text says “about twice”. Another measurement, on modern pure copper, gives 47±3 units after heat treatment and 90–110 without it: <a href=\"https://arxiv.org/abs/2403.03198\">arXiv:2403.03198</a>.",
            "ru": "Твёрдость древних вещей из самородной меди с Великих озёр: топор после холодной ковки, 116 единиц Виккерса; наконечник копья с полностью обновлёнными зёрнами, 59: <a href=\"http://www.scielo.br/j/mr/a/JmSCx5Vc4Nd4JdcBWghvXRf/?lang=en\">History of the Recrystallisation of Metals</a>, Materials Research, 2020, подпись к рисунку 1. Это разные вещи, а не один кусок до и после нагрева. Поэтому в тексте сказано «примерно вдвое». Другое измерение, на современной чистой меди: 47±3 единиц после термообработки и 90–110 без неё: <a href=\"https://arxiv.org/abs/2403.03198\">arXiv:2403.03198</a>."
          }
        },
        {
          "id": "s-strength",
          "html": {
            "en": "Calculated shear strength of about G/2π, compared with real values of 0.5–10 MPa for metals: <a href=\"https://www.princeton.edu/~maelabs/mae324/07/07mae_19.htm\">Princeton MAE 324 course notes</a> (excerpt only). The copper shear modulus of 48 GPa comes from Wikipedia, Copper. Dividing gives the “several gigapascals” in the text.",
            "ru": "Расчётная прочность на сдвиг около G/2π в сравнении с реальными значениями 0,5–10 МПа для металлов: <a href=\"https://www.princeton.edu/~maelabs/mae324/07/07mae_19.htm\">конспект курса MAE 324, Принстон</a> (по выдержке). Модуль сдвига меди 48 ГПа взят из Wikipedia, Copper. Деление даёт упомянутые в тексте «несколько гигапаскалей»."
          }
        },
        {
          "id": "s-replica",
          "html": {
            "en": "Cold hammering of native copper: harder to shape at 30% thinning, extremely hard to work and edge cracks at 50%; reducing a 10 mm piece to 1 mm was not feasible by hammering alone in this experiment: Chastain, Deymier-Black, Kelly, Brown and Dunand, <a href=\"https://www.dunand.northwestern.edu/pdf/chastain2011.pdf\">Metallurgical analysis of copper artifacts from Cahokia</a>, Journal of Archaeological Science 38, 2011.",
            "ru": "Холодная ковка самородной меди: при уменьшении толщины на 30% металл хуже поддаётся ударам, при 50% работать крайне трудно и появляются трещины по краям; уменьшить толщину куска с 10 мм до 1 мм одной ковкой в этом опыте не удалось: Chastain, Deymier-Black, Kelly, Brown и Dunand, <a href=\"https://www.dunand.northwestern.edu/pdf/chastain2011.pdf\">Metallurgical analysis of copper artifacts from Cahokia</a>, Journal of Archaeological Science 38, 2011."
          }
        },
        {
          "id": "s-even",
          "html": {
            "en": "Even working in several passes, internal stresses between worked and unworked areas, cuts and corners as starting points for cracks, and dents as displaced metal: <a href=\"https://orchid.ganoksin.com/t/forging-fine-silver-got-a-crack/19263\">Ganoksin Orchid, Forging fine silver, got a crack</a>, 2003. A jewellers’ forum discussing silver; the explanation of stresses and cracks was given by a metallurgist.",
            "ru": "Равномерная работа в несколько проходов, внутренние напряжения между обработанными и необработанными участками, надрезы и углы как места зарождения трещин, вмятины как смещённый металл: <a href=\"https://orchid.ganoksin.com/t/forging-fine-silver-got-a-crack/19263\">Ganoksin Orchid, Forging fine silver, got a crack</a>, 2003. Ювелирный форум, обсуждение серебра; объяснение напряжений и трещин дал металловед."
          }
        },
        {
          "id": "s-planish",
          "html": {
            "en": "Light repeated blows, hollows from blows that are too heavy, and polished hammer faces: <a href=\"https://en.wikipedia.org/wiki/Planishing\">Wikipedia, Planishing</a>.",
            "ru": "Частые лёгкие удары, ямки от слишком сильных ударов и полированные рабочие поверхности молотков: <a href=\"https://en.wikipedia.org/wiki/Planishing\">Wikipedia, Planishing</a>."
          }
        },
        {
          "id": "s-planishdt",
          "html": {
            "en": "Cleaning metal before finishing, overlapping blows, and an even shine instead of deep hammer marks: <a href=\"https://wiki.dtonline.org/index.php/Planishing\">DT Online, Planishing</a>. A teaching wiki for school metalwork. The statement that a tool’s marks are copied into softer copper is the textbook author’s inference.",
            "ru": "Очистка металла перед окончательной обработкой, перекрывающиеся удары и равномерный блеск вместо глубоких следов молотка: <a href=\"https://wiki.dtonline.org/index.php/Planishing\">DT Online, Planishing</a>. Учебная вики по школьной работе с металлом. Утверждение, что неровности инструмента отпечатываются в более мягкой меди, является выводом автора учебника."
          }
        },
        {
          "id": "s-volume",
          "html": {
            "en": "Volume stays the same when crystal layers slide: <a href=\"https://www.doitpoms.ac.uk/tlplib/slip/slip_in_hcp3.php\">DoITPoMS, Slip in single crystals</a>, Cambridge.",
            "ru": "Объём сохраняется при скольжении слоёв кристалла: <a href=\"https://www.doitpoms.ac.uk/tlplib/slip/slip_in_hcp3.php\">DoITPoMS, Slip in single crystals</a>, Кембридж."
          }
        },
        {
          "id": "s-sinking",
          "html": {
            "en": "Stretching makes metal thinner, and taking it too far can make it fail: <a href=\"https://en.wikipedia.org/wiki/Sinking_(metalworking)\">Wikipedia, Sinking (metalworking)</a>.",
            "ru": "Растяжение делает металл тоньше, а чрезмерное растяжение может его разрушить: <a href=\"https://en.wikipedia.org/wiki/Sinking_(metalworking)\">Wikipedia, Sinking (metalworking)</a>."
          }
        },
        {
          "id": "s-finalwork",
          "html": {
            "en": "Final cold working of Copper Age axes, roughly 20–40% thinning, and the levelling-off of hardness beyond that range: T. Kienlin, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">Aspects of the Development of Casting and Forging Techniques from the Copper Age to the Early Bronze Age</a>, 2011. These were cast axes of copper containing arsenic, not native copper.",
            "ru": "Заключительная холодная обработка топоров медного века, уменьшение толщины примерно на 20–40% и замедление роста твёрдости за этим диапазоном: T. Kienlin, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">Aspects of the Development of Casting and Forging Techniques from the Copper Age to the Early Bronze Age</a>, 2011. Это литые топоры из меди с мышьяком, а не из самородной меди."
          }
        }
      ]
    }
  ]
});
}

;
/* 02-ch2.js */
{
Course.lesson({
  "id": "ch2",
  "num": 2,
  "label": "2",
  "part": {
    "en": "Chapters",
    "ru": "Главы"
  },
  "title": {
    "en": "Fire makes copper soft again",
    "ru": "Огонь возвращает меди мягкость"
  },
  "era": {
    "en": "about 8200–7500 BCE · <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: the larger, Asian part of Turkey.\">Anatolia</span>, the <span class=\"old-name\" tabindex=\"0\" data-now=\"The lands around the eastern Mediterranean, from Turkey and Egypt to Iraq. Also called the Middle East.\">Near East</span>",
    "ru": "около 8200–7500 до н. э. · <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: бо́льшая, азиатская часть Турции.\">Анатолия</span>, <span class=\"old-name\" tabindex=\"0\" data-now=\"Земли вокруг востока Средиземного моря, от Турции и Египта до Ирака. Другое название: Ближний Восток.\">Передний Восток</span>"
  },
  "summary": {
    "en": "Annealing makes metal soft again. See what heat does to folds in the rows of atoms, and what temperature tells us about their movement. Learn how to anneal well.",
    "ru": "Отжиг снова делает металл мягким. Посмотри, что тепло делает со складками в рядах атомов и что температура говорит об их движении. Узнай, как хорошо отжигать."
  },
  "minutes": 15,
  "strings": {
    "en": {
      "stepCount": "Step {n} of {total}",
      "grow": [
        "Copper just after recrystallisation, at a scale far larger than atoms. Each patch is one grain. The grains are small.",
        "The copper stays in the fire. Large grains take over their small neighbours. There are fewer grains, and each is larger.",
        "Still longer in the fire. Only a few large grains are left. Metal like this is weaker.",
        "The metal has been hammered cold and annealed again without overheating. Recrystallisation has replaced the large grains with new small ones."
      ],
      "cancel": [
        "A patch of hammered copper with two folds on the same rows. They are of opposite signs: one has its extra half-row below it, the other above it.",
        "Heat sets the folds moving. The two come towards each other.",
        "They have met. The extra half-row of one has filled the gap in the other. Both folds are gone, and the rows are regular again."
      ],
      "oxide": [
        "Hot copper in air. The copper atoms stand in rows. In the air, oxygen atoms go about in pairs. Each pair is one molecule, written O₂.",
        "One pair comes down to the surface and lands above two copper atoms.",
        "The pair comes apart. Each oxygen atom joins one copper atom. Two copper atoms and one pair of oxygen atoms have made two particles of copper oxide: 2Cu + O₂ → 2CuO.",
        "After many such meetings, the surface is covered. On top is black copper oxide, CuO, with one copper atom for every oxygen atom. Under it is a reddish layer, Cu₂O, with two copper atoms for every oxygen atom. Below that is the metal."
      ],
      "glow": [
        "barely visible red glow",
        "dark red",
        "dark cherry red",
        "cherry red",
        "light cherry red",
        "dark orange",
        "orange"
      ],
      "noGlow": "no glow",
      "heatRoom": "Room temperature and a little above. Atoms shake, but each stays about its own place. Work-hardened copper stays hard.",
      "heatAnneal": "Copper begins annealing at these temperatures. Atoms shake enough to rearrange little by little. There is no glow yet, so you cannot judge this temperature by eye.",
      "heatGlow": "The metal glows. This is more than hot enough for annealing copper. Given enough time, it softens at 200–300 °C.",
      "heatMelt": "Above 1085 °C, copper melts. The atoms shake so much that they leave their places. The regular rows disappear.",
      "annealStart": "Work-hardened copper from chapter one, with 20 trapped folds. Choose a temperature and put it in the fire.",
      "annealCold": "Too cold. The atoms shake, but the folds stay where they are. The metal does not change.",
      "recovery": "Recovery. The folds can move. Two nearby folds of opposite signs meet and cancel each other out. The grain stays as it was. Hardness falls a little.",
      "recoveryOver": "Recovery is finished. The remaining folds have no partner to meet. Removing them needs recrystallisation. Raise the temperature above 250 °C.",
      "recryst": "Recrystallisation. New grains with regular lattices appear in the most distorted places. They grow, taking over the old metal and its folds.",
      "annealStalled": "Recrystallisation has stopped. It is too cold. Grains that have already grown stay as they are.",
      "annealOut": "Out of the fire. The changes already made stay. Cooling does not undo them.",
      "annealDone": "Done. New grains without folds have replaced the whole old grain and its folds. The metal is soft again, ready for more forging.",
      "leftOf": "{n} of {total}",
      "fireIn": "Put in the fire",
      "fireOut": "Take out of the fire",
      "thickness": "{n} mm",
      "cycleCount": "Blows: {blows} · Anneals: {anneals}",
      "cycleStart": "A nugget 20 mm thick. Hammer it into a sheet thinner than 5 mm without cracking it.",
      "cycleHit": "The piece is thinner and harder.",
      "cycleLimit": "The metal is as hard as it can get. The next blow will split it. Time for the fire.",
      "cycleBroken": "It cracked. No ductility was left, and you struck again. Start with a new piece.",
      "cycleAnneal": "Annealed. The folds are gone. Ductility is fully restored. The thickness has not changed.",
      "cycleWasted": "The metal was already soft. This anneal did nothing but use up firewood.",
      "cycleDone": "The sheet is ready, less than 5 mm thick. Blows: {blows}. Anneals: {anneals}. You cannot reach this thickness without annealing."
    },
    "ru": {
      "stepCount": "Шаг {n} из {total}",
      "grow": [
        "Медь сразу после рекристаллизации, в масштабе намного крупнее атомов. Каждый участок это одно зерно. Зёрна мелкие.",
        "Медь остаётся в огне. Крупные зёрна поглощают мелких соседей. Зёрен становится меньше, и каждое крупнее.",
        "Ещё дольше в огне. Осталось лишь несколько крупных зёрен. Такой металл слабее.",
        "Металл проковали вхолодную и снова отожгли без перегрева. Рекристаллизация заменила крупные зёрна новыми мелкими."
      ],
      "cancel": [
        "Участок кованой меди с двумя складками на одних и тех же рядах. У них противоположные знаки: у одной лишний полуряд снизу, у другой сверху.",
        "Нагрев приводит складки в движение. Они идут навстречу друг другу.",
        "Они встретились. Лишний полуряд одной заполнил пропуск в другой. Обеих складок больше нет, и ряды снова ровные."
      ],
      "oxide": [
        "Горячая медь на воздухе. Атомы меди стоят рядами. В воздухе атомы кислорода ходят парами. Каждая пара это одна молекула, её записывают O₂.",
        "Одна пара опускается к поверхности и садится над двумя атомами меди.",
        "Пара распадается. Каждый атом кислорода соединяется с одним атомом меди. Два атома меди и одна пара атомов кислорода дали две частицы оксида меди: 2Cu + O₂ → 2CuO.",
        "После множества таких встреч поверхность покрыта целиком. Сверху чёрный оксид меди, CuO, где на каждый атом кислорода один атом меди. Под ним красноватый слой, Cu₂O, где на каждый атом кислорода два атома меди. Ещё ниже металл."
      ],
      "glow": [
        "едва заметное красное свечение",
        "тёмно-красный",
        "тёмно-вишнёвый",
        "вишнёвый",
        "светло-вишнёвый",
        "тёмно-оранжевый",
        "оранжевый"
      ],
      "noGlow": "нет свечения",
      "heatRoom": "Комнатная температура и чуть выше. Атомы дрожат, но каждый остаётся около своего места. Наклёпанная медь остаётся твёрдой.",
      "heatAnneal": "При этих температурах начинается отжиг меди. Атомы дрожат достаточно сильно, чтобы понемногу перестраиваться. Свечения ещё нет, поэтому на глаз температуру не определить.",
      "heatGlow": "Металл светится. Для отжига меди тепла более чем достаточно. Если времени хватает, она размягчается при 200–300 °C.",
      "heatMelt": "Выше 1085 °C медь плавится. Атомы дрожат так сильно, что покидают свои места. Ровные ряды исчезают.",
      "annealStart": "Наклёпанная медь из первой главы с 20 застрявшими складками. Выбери температуру и положи её в огонь.",
      "annealCold": "Слишком холодно. Атомы дрожат, но складки остаются там, где были. Металл не меняется.",
      "recovery": "Возврат. Складки могут двигаться. Две соседние складки разных знаков сходятся и уничтожают друг друга. Зерно остаётся прежним. Твёрдость немного падает.",
      "recoveryOver": "Возврат закончился. Оставшимся складкам не с кем встретиться. Для их удаления нужна рекристаллизация. Подними температуру выше 250 °C.",
      "recryst": "Рекристаллизация. В самых искажённых местах появляются новые зёрна с правильной решёткой. Они растут, поглощая старый металл вместе со складками.",
      "annealStalled": "Рекристаллизация остановилась. Слишком холодно. Уже выросшие зёрна остаются прежними.",
      "annealOut": "Вынули из огня. Произошедшие изменения сохраняются. Остывание их не отменяет.",
      "annealDone": "Готово. Новые зёрна без складок заменили всё старое зерно со складками. Металл снова мягкий и готов к дальнейшей ковке.",
      "leftOf": "{n} из {total}",
      "fireIn": "Положить в огонь",
      "fireOut": "Вынуть из огня",
      "thickness": "{n} мм",
      "cycleCount": "Ударов: {blows} · Отжигов: {anneals}",
      "cycleStart": "Самородок толщиной 20 мм. Раскуй его в лист тоньше 5 мм без трещин.",
      "cycleHit": "Кусок стал тоньше и твёрже.",
      "cycleLimit": "Металл достиг предельной твёрдости. Следующий удар расколет его. Пора в огонь.",
      "cycleBroken": "Трещина. Пластичности уже не осталось, а ты ударил ещё раз. Начни с нового куска.",
      "cycleAnneal": "Отожгли. Складки исчезли. Пластичность восстановилась полностью. Толщина не изменилась.",
      "cycleWasted": "Металл уже был мягким. Этот отжиг только потратил дрова.",
      "cycleDone": "Лист готов, его толщина меньше 5 мм. Ударов: {blows}. Отжигов: {anneals}. Без отжига такой толщины не достичь."
    }
  },
  "blocks": [
    {
      "type": "intro",
      "html": {
        "en": "Hammer copper for long enough, and it becomes hard and cracks. But give it time in a fire, and it becomes soft again, like a fresh nugget. You can go on shaping it.",
        "ru": "Если долго ковать медь, она затвердеет и треснет. Но подержи её в огне, и она снова станет мягкой, как свежий самородок. Можно продолжать придавать ей форму."
      }
    },
    {
      "type": "key",
      "label": {
        "en": "The chapter in a few words",
        "ru": "Глава в нескольких словах"
      },
      "html": {
        "en": "Heat copper hardened by hammering to a few hundred degrees. New grains grow inside it, free of folds, and the metal becomes soft again. Alternate hammering and heating, and you can turn a piece into almost any shape.",
        "ru": "Нагрей затвердевшую от ковки медь до нескольких сотен градусов. Внутри вырастут новые зёрна без складок, и металл снова станет мягким. Чередуй ковку с нагревом, и из куска можно будет сделать почти любую форму."
      }
    },
    {
      "type": "h",
      "id": "into-the-fire-and-soft",
      "text": {
        "en": "Into the fire, and soft again",
        "ru": "В огонь, и снова мягкая"
      },
      "kicker": {
        "en": "Step 1 · What people noticed",
        "ru": "Шаг 1 · Что заметили"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Chapter one ended at a limit. Hammer blows fill copper with trapped folds, or dislocations. It becomes harder and eventually cracks. People found a way past this very early. A hardened piece put in a fire is soft again after it cools.",
        "ru": "В первой главе мы дошли до предела. От ударов в меди накапливаются застрявшие складки, или дислокации. Она твердеет и в конце концов трескается. Люди очень рано нашли выход. Если положить затвердевший кусок в огонь, после остывания он снова будет мягким."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">We do not know how anyone first noticed this. But the objects from Çayönü Tepesi, dated to 8200–7500 BCE, already show heating between rounds of hammering. It was done rarely, without an understanding of the finer points.<a class=\"fn\" href=\"#s-foll\"></a> Later, heating became part of the usual routine. People hammered and heated native copper many times until it reached the shape they wanted.<a class=\"fn\" href=\"#s-hist\"></a></span>",
        "ru": "<span class=\"history\">Как это заметили впервые, мы не знаем. Но вещи из Чайоню-Тепеси, датированные 8200–7500 годами до н. э., уже хранят следы нагрева между проковками. Грели редко, не понимая тонкостей.<a class=\"fn\" href=\"#s-foll\"></a> Позже нагрев вошёл в обычную работу. Самородную медь много раз ковали и грели, пока не получали нужную форму.<a class=\"fn\" href=\"#s-hist\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Two things soon become clear when you try this.",
        "ru": "Стоит попробовать самому, и вскоре замечаешь две вещи."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>You can cool it either way.</b> Leave the copper to cool in the air, or drop it into water. It will be soft in both cases.<a class=\"fn\" href=\"#s-anneal\"></a> Remember this when we reach <span class=\"dterm\">steel</span>, iron with added carbon, in chapter six. There, almost everything depends on how fast it cools.<a class=\"fn\" href=\"#s-anneal\"></a>",
        "ru": "<b>Остужать можно обоими способами.</b> Оставь медь на воздухе или брось в воду. Она будет мягкой в обоих случаях.<a class=\"fn\" href=\"#s-anneal\"></a> Вспомни это, когда в шестой главе мы дойдём до <span class=\"dterm\">стали</span>, железа с добавкой углерода. Там от скорости остывания будет зависеть почти всё.<a class=\"fn\" href=\"#s-anneal\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Copper comes out of the fire black.</b> A dark coating forms on its surface. It flakes off under the hammer.",
        "ru": "<b>Медь выходит из огня чёрной.</b> На поверхности появляется тёмный налёт. Под молотом он осыпается."
      }
    },
    {
      "type": "callout",
      "kind": "aside",
      "title": {
        "en": "Our first chemical equation",
        "ru": "Первое химическое уравнение"
      },
      "html": {
        "en": "The black coating forms when heated copper joins with [[o2, oxygen|oxygen]], a gas in the air. The new substance is called [[cuo, copper oxide|copper oxide]]. Here is the <span class=\"dterm\">chemical equation</span>, a short way to write what changes: <b>2Cu + O<sub>2</sub> → 2CuO</b>. Read it like this: two copper atoms and one pair of oxygen atoms make two particles of copper oxide. In air, oxygen atoms are joined in pairs. That is why we write O<sub>2</sub>. A group of atoms joined together is called a [[molecule|molecule]]. This reaction happens when copper is heated in air at about 300 to 800 °C. The oxide is no longer a metal. It breaks easily and does not shine. Under the black coating is another copper oxide, a reddish layer of Cu<sub>2</sub>O. It has two copper atoms for every oxygen atom.<a class=\"fn\" href=\"#s-oxide\"></a> We will use the equation again in chapter three. There, we will take oxygen away from the oxide to get metal. Oxygen will not leave the copper on its own. Charcoal, or <span class=\"dterm\">carbon</span>, written C, will take it: <b>2CuO + C → 2Cu + CO<sub>2</sub></b>. Here CO<sub>2</sub> is <span class=\"dterm\">carbon dioxide</span>, a gas. Each molecule has one carbon atom and two oxygen atoms.<a class=\"fn\" href=\"#s-oxide\"></a>",
        "ru": "Чёрный налёт образуется, когда нагретая медь соединяется с [[o2, oxygen|кислородом]], газом из воздуха. Новое вещество называется [[cuo, copper oxide|оксидом меди]]. <span class=\"dterm\">Химическое уравнение</span> кратко записывает это превращение: <b>2Cu + O<sub>2</sub> → 2CuO</b>. Читай так: два атома меди и одна пара атомов кислорода дают две частицы оксида меди. В воздухе атомы кислорода соединены попарно. Поэтому мы пишем O<sub>2</sub>. Группу связанных атомов называют [[molecule|молекулой]]. Эта реакция идёт при нагреве меди на воздухе примерно от 300 до 800 °C. Оксид уже не металл. Он легко крошится и не блестит. Под чёрным налётом есть ещё один оксид меди: красноватый слой Cu<sub>2</sub>O. В нём на каждый атом кислорода приходится два атома меди.<a class=\"fn\" href=\"#s-oxide\"></a> В третьей главе уравнение снова пригодится. Там мы будем отнимать у оксида кислород, чтобы получить металл. Сам по себе кислород медь не покинет. Его заберёт уголь, или <span class=\"dterm\">углерод</span>, с обозначением C: <b>2CuO + C → 2Cu + CO<sub>2</sub></b>. Здесь CO<sub>2</sub> обозначает <span class=\"dterm\">углекислый газ</span>. В каждой его молекуле один атом углерода и два атома кислорода.<a class=\"fn\" href=\"#s-oxide\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-oxide",
      "title": {
        "en": "Example, step by step. Copper meets oxygen",
        "ru": "Пример по шагам. Медь встречает кислород"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-oxide\"><div class=\"w-sub\"><span id=\"o-count\"></span></div><canvas id=\"o-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--oxygen)\">Oxygen atom</span><span style=\"--c:var(--oxide)\">Black copper oxide, CuO</span><span style=\"--c:var(--cuprite)\">Reddish copper oxide, Cu<sub>2</sub>O</span></div><div class=\"controls\"><button class=\"ghost\" id=\"o-back\">Back</button><button id=\"o-next\">Next</button></div><div class=\"caption\" id=\"o-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-oxide\"><div class=\"w-sub\"><span id=\"o-count\"></span></div><canvas id=\"o-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--oxygen)\">Атом кислорода</span><span style=\"--c:var(--oxide)\">Чёрный оксид меди, CuO</span><span style=\"--c:var(--cuprite)\">Красноватый оксид меди, Cu<sub>2</sub>O</span></div><div class=\"controls\"><button class=\"ghost\" id=\"o-back\">Назад</button><button id=\"o-next\">Далее</button></div><div class=\"caption\" id=\"o-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Heated copper joins with oxygen from the air. Two copper atoms and one pair of oxygen atoms give two particles of black copper oxide. Under the black layer lies a reddish oxide with two copper atoms for every oxygen atom.<a class=\"fn\" href=\"#s-oxide\"></a> Simplified: in the solid oxide, copper and oxygen atoms stand in rows of their own, not as separate pairs. They are grouped here only so that they can be counted. The layers are drawn a few atoms thick. How atoms travel through the growing layer is not shown.",
            "ru": "Нагретая медь соединяется с кислородом воздуха. Два атома меди и одна пара атомов кислорода дают две частицы чёрного оксида меди. Под чёрным слоем лежит красноватый оксид, где на каждый атом кислорода приходится два атома меди.<a class=\"fn\" href=\"#s-oxide\"></a> Упрощено: в твёрдом оксиде атомы меди и кислорода стоят своими рядами, а не отдельными парами. Здесь они сгруппированы только для того, чтобы их можно было сосчитать. Слои нарисованы толщиной в несколько атомов. Как атомы проходят сквозь растущий слой, не показано."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "annealing-hammer-heat-repeat",
      "text": {
        "en": "Annealing: hammer, heat, repeat",
        "ru": "Отжиг: куй, грей, повторяй"
      },
      "kicker": {
        "en": "Step 2 · What people learned to do",
        "ru": "Шаг 2 · Чему научились"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Heating that makes metal soft again is called [[annealing|annealing]]. It turns forging into a cycle. Hammer until the metal is hard. Heat it. Hammer again. You can repeat this almost without limit, though each heating loses a little metal to the black coating.",
        "ru": "Нагрев, который снова делает металл мягким, называют [[annealing|отжигом]]. Он превращает ковку в цикл. Куй, пока металл не затвердеет. Нагрей. Куй снова. Повторять можно почти без ограничений, хотя каждый нагрев уносит немного металла в чёрный налёт."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The ability to change shape without cracking is called [[ductility|ductility]]. Hammering uses it up. Annealing restores it.",
        "ru": "Способность менять форму без трещин называют [[ductility|пластичностью]]. Ковка её расходует. Отжиг восстанавливает."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A campfire is more than hot enough. Given enough time, copper needs only 200–300 °C.<a class=\"fn\" href=\"#s-copperage\"></a> A campfire’s flames and embers reach 600 °C and above.<a class=\"fn\" href=\"#s-flame\"></a>",
        "ru": "Костёр даёт более чем достаточно тепла. Если времени много, меди хватает 200–300 °C.<a class=\"fn\" href=\"#s-copperage\"></a> Пламя и угли костра достигают 600 °C и выше.<a class=\"fn\" href=\"#s-flame\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-cycle",
      "title": {
        "en": "Experiment 1. Hammer a nugget into a sheet",
        "ru": "Опыт 1. Раскуй самородок в лист"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-cycle\"><div class=\"w-sub\"><span>numbers chosen for the model</span></div><svg viewBox=\"0 0 320 110\" style=\"width:100%;max-height:200px;background:var(--well);border-radius:10px\"><line x1=\"10\" y1=\"96\" x2=\"310\" y2=\"96\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><rect id=\"c-bar\" x=\"130\" y=\"48\" width=\"60\" height=\"48\" rx=\"8\" style=\"fill:var(--atom)\"></rect><g id=\"c-cracks\" style=\"stroke:var(--well)\" stroke-width=\"2.5\" stroke-linecap=\"round\" visibility=\"hidden\"><path id=\"c-crack-l\" d=\"M0 0\" fill=\"none\"></path><path id=\"c-crack-r\" d=\"M0 0\" fill=\"none\"></path></g></svg><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Ductility left</span><b id=\"c-reserve\">100%</b></div><div class=\"bar\"><i id=\"c-reserve-bar\" class=\"green\"></i></div></div><div class=\"meter-head\"><span>Thickness: <b id=\"c-thick\">20 mm</b></span><span id=\"c-count\"></span></div><div class=\"controls\"><button id=\"c-hit\">Strike</button><button id=\"c-anneal\">Anneal</button><button class=\"ghost\" id=\"c-reset\">Reset</button></div><div class=\"caption\" id=\"c-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-cycle\"><div class=\"w-sub\"><span>числа выбраны для модели</span></div><svg viewBox=\"0 0 320 110\" style=\"width:100%;max-height:200px;background:var(--well);border-radius:10px\"><line x1=\"10\" y1=\"96\" x2=\"310\" y2=\"96\" style=\"stroke:var(--line)\" stroke-width=\"2\"></line><rect id=\"c-bar\" x=\"130\" y=\"48\" width=\"60\" height=\"48\" rx=\"8\" style=\"fill:var(--atom)\"></rect><g id=\"c-cracks\" style=\"stroke:var(--well)\" stroke-width=\"2.5\" stroke-linecap=\"round\" visibility=\"hidden\"><path id=\"c-crack-l\" d=\"M0 0\" fill=\"none\"></path><path id=\"c-crack-r\" d=\"M0 0\" fill=\"none\"></path></g></svg><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Осталось пластичности</span><b id=\"c-reserve\">100%</b></div><div class=\"bar\"><i id=\"c-reserve-bar\" class=\"green\"></i></div></div><div class=\"meter-head\"><span>Толщина: <b id=\"c-thick\">20 мм</b></span><span id=\"c-count\"></span></div><div class=\"controls\"><button id=\"c-hit\">Ударить</button><button id=\"c-anneal\">Отжечь</button><button class=\"ghost\" id=\"c-reset\">Заново</button></div><div class=\"caption\" id=\"c-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Forging really does make the piece thinner and harder. Push it too far, and it cracks. Annealing restores ductility without changing the shape. All the numbers are simplified. How many blows copper can take between anneals depends on the force of each blow, the shape of the piece and the purity of the metal. Five blows and 12% per blow were chosen for the game.",
            "ru": "Ковка действительно делает кусок тоньше и твёрже. Если зайти слишком далеко, он треснет. Отжиг возвращает пластичность без изменения формы. Все числа упрощены. Число ударов, которое медь выдержит между отжигами, зависит от силы каждого удара, формы куска и чистоты металла. Пять ударов и 12% за удар выбраны для игры."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "ten-thousand-years-of-use",
      "text": {
        "en": "Ten thousand years of use without an explanation",
        "ru": "Десять тысяч лет работы без объяснения"
      },
      "kicker": {
        "en": "Step 3 · How people explained it",
        "ru": "Шаг 3 · Как это объясняли"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The first people to work copper left no written account. In a book from 1540, the Italian craftsman Vannoccio Biringuccio gave the earliest written rule found so far: anneal the object during every round of hammering, or whenever it needs it.<a class=\"fn\" href=\"#s-hist\"></a> The rule was right. It did not explain why.</span>",
        "ru": "<span class=\"history\">Первые мастера не оставили записей. В книге 1540 года итальянский мастер Ванноччо Бирингуччо оставил самое раннее письменное правило, которое удалось найти: отжигай вещь при каждой проковке или тогда, когда ей это нужно.<a class=\"fn\" href=\"#s-hist\"></a> Правило было верным. Причины оно не объясняло.</span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">People began looking for a reason in the nineteenth century. At first, they got it wrong. They thought hammering destroyed the crystal structure, leaving the metal without that order, like glass. Heating, they believed, made it form crystals again. The German researcher Kalischer used the word “crystallisation” for the change on heating in 1881. In 1882, he reported that <span class=\"dterm\">rolling</span>, squeezing metal between two rollers to make it thinner, destroyed crystal structure, and that annealing restored it. He worked with <span class=\"dterm\">cadmium</span>, a soft metal, as well as silver and gold.<a class=\"fn\" href=\"#s-hist\"></a> This gave the process its current name: [[recrystallisation|recrystallisation]], meaning “forming crystals again”.</span>",
        "ru": "<span class=\"history\">Причину стали искать в девятнадцатом веке. Поначалу ошиблись. Думали, что ковка разрушает кристаллическое строение и металл теряет порядок, как стекло. А нагрев, по этому представлению, заставляет его снова образовывать кристаллы. Немецкий исследователь Калишер в 1881 году назвал перемену при нагреве «кристаллизацией». В 1882 году он сообщил, что <span class=\"dterm\">прокатка</span>, сжатие металла между двумя валками, чтобы сделать его тоньше, разрушает кристаллическое строение, а отжиг его восстанавливает. Он работал с <span class=\"dterm\">кадмием</span>, мягким металлом, а также с серебром и золотом.<a class=\"fn\" href=\"#s-hist\"></a> Отсюда нынешнее название процесса: [[recrystallisation|рекристаллизация]], то есть «образование кристаллов заново».</span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The microscope corrected that idea. From 1864, the English researcher Henry Sorby studied steel that had been polished and <span class=\"dterm\">etched</span>, treated to reveal its structure. By 1887, he had shown that forging stretched the grains rather than destroying them. In 1899–1900, Ewing and Rosenhain watched metal as it was stretched. They reached two conclusions. Metal changes shape by sliding its crystal layers, while remaining a crystal. And the hotter the annealing, the faster recrystallisation happens.<a class=\"fn\" href=\"#s-hist\"></a></span>",
        "ru": "<span class=\"history\">Это представление исправил микроскоп. С 1864 года английский исследователь Генри Сорби изучал сталь после полировки и <span class=\"dterm\">травления</span>, обработки, которая выявляет её строение. К 1887 году он показал, что ковка вытягивает зёрна, а не уничтожает их. В 1899–1900 годах Юинг и Розенгайн наблюдали металл во время растяжения. Они сделали два вывода. Металл меняет форму сдвигом кристаллических слоёв и при этом остаётся кристаллом. А чем горячее отжиг, тем быстрее идёт рекристаллизация.<a class=\"fn\" href=\"#s-hist\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The last part of the explanation was the fold we met in chapter one. Dislocations were proposed in 1934 and seen in the 1950s.<a class=\"fn\" href=\"#s-hist\"></a></span>",
        "ru": "<span class=\"history\">Последней частью объяснения стала знакомая нам по первой главе складка. Дислокации предложили в 1934 году, а увидели в 1950-х.<a class=\"fn\" href=\"#s-hist\"></a></span>"
      }
    },
    {
      "type": "h",
      "id": "what-fire-does-to-the",
      "text": {
        "en": "What fire does to the folds",
        "ru": "Что огонь делает со складками"
      },
      "kicker": {
        "en": "Step 4 · A look inside",
        "ru": "Шаг 4 · Взгляд внутрь"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Meet temperature",
        "ru": "Знакомься: температура"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Atoms in a crystal never stand still. Each shakes about its own place. [[temperature|Temperature]] tells us how much they shake. The hotter the metal, the further each atom moves back and forth.",
        "ru": "Атомы в кристалле никогда не стоят совсем неподвижно. Каждый дрожит около своего места. [[temperature|Температура]] показывает, насколько сильно они дрожат. Чем горячее металл, тем дальше каждый атом отклоняется туда и обратно."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Keep heating, and the movement grows until neighbouring atoms get in each other’s way. The order breaks down: the metal melts. For copper, this happens at 1085 °C.<a class=\"fn\" href=\"#s-melt\"></a>",
        "ru": "Продолжай греть, и размах увеличится настолько, что соседние атомы начнут мешать друг другу. Порядок разрушится: металл расплавится. С медью это происходит при 1085 °C.<a class=\"fn\" href=\"#s-melt\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-vibration",
      "title": {
        "en": "Experiment 2. Heat a crystal",
        "ru": "Опыт 2. Нагрей кристалл"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-vibration\"><div class=\"w-sub\"><span>motion greatly slowed down</span></div><canvas id=\"v-canvas\"></canvas><div class=\"controls\"><span>Temperature</span><input type=\"range\" id=\"v-slider\" min=\"20\" max=\"1200\" value=\"20\" step=\"5\"></div><div class=\"meter-head\" style=\"margin-top:10px\"><span>Now: <b id=\"v-temp\"></b></span><span>Glow colour: <b id=\"v-glow\"></b></span></div><div class=\"caption\" id=\"v-caption\"></div><div class=\"legend\"><span style=\"--c:var(--muted)\">200–300 °C: copper begins annealing</span><span style=\"--c:var(--muted)\">525 °C: metal begins to glow</span><span style=\"--c:var(--muted)\">from 600 °C: campfire flames and embers</span><span style=\"--c:var(--muted)\">1085 °C: copper melts</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-vibration\"><div class=\"w-sub\"><span>движение сильно замедлено</span></div><canvas id=\"v-canvas\"></canvas><div class=\"controls\"><span>Температура</span><input type=\"range\" id=\"v-slider\" min=\"20\" max=\"1200\" value=\"20\" step=\"5\"></div><div class=\"meter-head\" style=\"margin-top:10px\"><span>Сейчас: <b id=\"v-temp\"></b></span><span>Цвет свечения: <b id=\"v-glow\"></b></span></div><div class=\"caption\" id=\"v-caption\"></div><div class=\"legend\"><span style=\"--c:var(--muted)\">200–300 °C: начинается отжиг меди</span><span style=\"--c:var(--muted)\">525 °C: металл начинает светиться</span><span style=\"--c:var(--muted)\">от 600 °C: пламя и угли костра</span><span style=\"--c:var(--muted)\">1085 °C: медь плавится</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Atoms really do shake further as temperature rises. Melting begins when that movement reaches a substantial share of the distance between atoms: from 15 to 30% for different substances.<a class=\"fn\" href=\"#s-melt\"></a> The temperatures marked on the scale are also real. The movement rule helps estimate a melting temperature. It is not a full explanation of melting. In the model, the distance atoms move grows as the square root of temperature. This is a common approximation, but it has not been checked for copper. Real atoms shake incomparably faster. The glow colours are those of hot metal in dim light.<a class=\"fn\" href=\"#s-glow\"></a> The screen shows them only approximately. The liquid is also a rough picture.",
            "ru": "При повышении температуры размах дрожания действительно растёт. Плавление начинается, когда он достигает заметной доли расстояния между атомами: от 15 до 30% для разных веществ.<a class=\"fn\" href=\"#s-melt\"></a> Температуры на шкале тоже настоящие. Правило о размахе помогает оценить температуру плавления. Полного объяснения плавления оно не даёт. В модели размах растёт как квадратный корень из температуры. Это обычное приближение, но для меди оно не проверено. Настоящие атомы дрожат несравнимо быстрее. Цвета свечения соответствуют горячему металлу в полутьме.<a class=\"fn\" href=\"#s-glow\"></a> Экран передаёт их лишь приблизительно. Жидкий металл тоже нарисован условно."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Two stages: recovery and recrystallisation",
        "ru": "Две стадии: возврат и рекристаллизация"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Work-hardened metal stores some of the work spent on hammering it. Between one and five percent remains in the distorted lattice around the folds.<a class=\"fn\" href=\"#s-recryst\"></a> This state is unstable, like a compressed spring. At room temperature, the spring cannot release: the atoms shake too little to rearrange themselves. Heat lets them move, and the metal loses its folds in two stages.",
        "ru": "Наклёпанный металл хранит часть работы, которую потратили на ковку. От одного до пяти процентов остаётся в искажённой решётке вокруг складок.<a class=\"fn\" href=\"#s-recryst\"></a> Такое состояние неустойчиво, как сжатая пружина. При комнатной температуре пружина не может распрямиться: атомы дрожат слишком слабо, чтобы перестроиться. Тепло даёт им подвижность, и металл избавляется от складок в две стадии."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>[[recovery|Recovery]].</b> This is the first stage. Folds start moving. Two nearby folds of opposite signs meet and cancel each other out. The extra half-row of one fills the gap in the other. The grains stay as they were. Hardness falls a little.<a class=\"fn\" href=\"#s-recov\"></a>",
        "ru": "<b>[[recovery|Возврат]].</b> Это первая стадия. Складки начинают двигаться. Две соседние складки разных знаков встречаются и уничтожают друг друга. Лишний полуряд одной заполняет нехватку у другой. Зёрна остаются прежними. Твёрдость немного падает.<a class=\"fn\" href=\"#s-recov\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-cancel",
      "title": {
        "en": "Example, step by step. Two folds cancel each other",
        "ru": "Пример по шагам. Две складки гасят друг друга"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-cancel\"><div class=\"w-sub\"><span id=\"r-count\"></span></div><canvas id=\"r-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--atom-hot)\">Distorted lattice</span><span style=\"--c:var(--fold-move)\">Fold</span></div><div class=\"controls\"><button class=\"ghost\" id=\"r-back\">Back</button><button id=\"r-next\">Next</button></div><div class=\"caption\" id=\"r-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-cancel\"><div class=\"w-sub\"><span id=\"r-count\"></span></div><canvas id=\"r-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--atom-hot)\">Искажённая решётка</span><span style=\"--c:var(--fold-move)\">Складка</span></div><div class=\"controls\"><button class=\"ghost\" id=\"r-back\">Назад</button><button id=\"r-next\">Далее</button></div><div class=\"caption\" id=\"r-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "During recovery, folds start to move, and two nearby folds of opposite signs meet and cancel each other out.<a class=\"fn\" href=\"#s-recov\"></a> Simplified: only two folds are drawn, both on the same rows, in a flat slice. Real folds also have to change rows to meet. The speed is set by hand.",
            "ru": "При возврате складки приходят в движение, и две соседние складки противоположных знаков встречаются и уничтожают друг друга.<a class=\"fn\" href=\"#s-recov\"></a> Упрощено: нарисованы только две складки, обе на одних и тех же рядах, в плоском срезе. Настоящим складкам, чтобы встретиться, приходится ещё и переходить с ряда на ряд. Скорость задана вручную."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Recrystallisation.</b> Small patches of regular lattice appear where the old lattice is most distorted. They grow in all directions, taking over the old metal and its folds. New grains without folds replace the old grains. Hardness falls to its original level. Ductility returns in full.<a class=\"fn\" href=\"#s-recryst\"></a> The objects from chapter one show the difference. The spearhead with fully renewed grains has a hardness of 59 units. The axe left after cold forging measures 116.<a class=\"fn\" href=\"#s-hist\"></a>",
        "ru": "<b>Рекристаллизация.</b> Там, где старая решётка искажена сильнее всего, появляются маленькие участки с правильной решёткой. Они растут во все стороны, поглощая старый металл вместе со складками. Новые зёрна без складок заменяют старые. Твёрдость возвращается к исходной. Пластичность восстанавливается полностью.<a class=\"fn\" href=\"#s-recryst\"></a> Разницу показывают вещи из первой главы. У наконечника копья с полностью обновлёнными зёрнами твёрдость равна 59 единицам. У топора, оставленного после холодной ковки, она равна 116.<a class=\"fn\" href=\"#s-hist\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "We can put numbers to this change. In heavily work-hardened metal, between a hundred million and ten billion folds cross each square millimetre of a cut surface. In annealed metal, the range is ten thousand to a million.<a class=\"fn\" href=\"#s-dens\"></a> The folds do not vanish completely. But their number falls by thousands or millions of times.",
        "ru": "Эту перемену можно выразить числами. В сильно наклёпанном металле каждый квадратный миллиметр среза пересекают от ста миллионов до десяти миллиардов складок. В отожжённом их от десяти тысяч до миллиона.<a class=\"fn\" href=\"#s-dens\"></a> Совсем складки не исчезают. Но их число уменьшается в тысячи или миллионы раз."
      }
    },
    {
      "type": "widget",
      "id": "w-anneal",
      "title": {
        "en": "Lens. Annealing",
        "ru": "Линза. Отжиг"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-anneal\"><div class=\"w-sub\"><span>a view inside work-hardened copper</span></div><canvas id=\"a-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">copper atom</span><span style=\"--c:var(--atom-hot)\">distorted lattice</span><span style=\"--c:var(--patina)\">trapped fold</span><span style=\"--c:var(--fold-move)\">moving fold</span><span style=\"--c:var(--muted)\">new grains have slightly different shades so you can see them</span></div><div class=\"controls\"><span>Fire temperature</span><input type=\"range\" id=\"a-slider\" min=\"20\" max=\"800\" value=\"400\" step=\"10\"><b id=\"a-temp\"></b></div><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Hardness</span><b id=\"a-hard\"></b></div><div class=\"bar\"><i id=\"a-hard-bar\"></i></div></div><div class=\"meter-head\"><span>Folds left: <b id=\"a-left\"></b></span><span>New grains: <b id=\"a-grains\"></b></span></div><div class=\"controls\"><button id=\"a-fire\">Put in the fire</button><button class=\"ghost\" id=\"a-reset\">Reset</button></div><div class=\"caption\" id=\"a-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-anneal\"><div class=\"w-sub\"><span>вид внутри наклёпанной меди</span></div><canvas id=\"a-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">атом меди</span><span style=\"--c:var(--atom-hot)\">искажённая решётка</span><span style=\"--c:var(--patina)\">застрявшая складка</span><span style=\"--c:var(--fold-move)\">движущаяся складка</span><span style=\"--c:var(--muted)\">новые зёрна немного различаются оттенками, чтобы их было видно</span></div><div class=\"controls\"><span>Температура огня</span><input type=\"range\" id=\"a-slider\" min=\"20\" max=\"800\" value=\"400\" step=\"10\"><b id=\"a-temp\"></b></div><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Твёрдость</span><b id=\"a-hard\"></b></div><div class=\"bar\"><i id=\"a-hard-bar\"></i></div></div><div class=\"meter-head\"><span>Складок осталось: <b id=\"a-left\"></b></span><span>Новых зёрен: <b id=\"a-grains\"></b></span></div><div class=\"controls\"><button id=\"a-fire\">Положить в огонь</button><button class=\"ghost\" id=\"a-reset\">Заново</button></div><div class=\"caption\" id=\"a-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The stages are in the right order. During recovery, folds of opposite signs meet and cancel each other out. The grain stays, and hardness falls only a little. During recrystallisation, new grains without folds appear where folds are most crowded. They replace the old grain, causing the main fall in hardness. Their rows point in new directions. More heat makes the process faster. Cooling does not undo it. The hardness meter uses the rule from chapter one. The boundaries between stages, 150 and 250 °C, are set by hand. Real boundaries are less sharp and depend on time. The speeds are chosen to take seconds rather than minutes or hours. Exactly two pairs of folds cancel out during recovery here. That number was chosen to show a small change. A real fold also has to move to its neighbour’s row to meet it; that movement is not shown. New grains grow here as neat circles from a point. In real metal, they grow from small, irregular patches already present. Remaining folds also form walls during recovery; these are not shown. Nor is the third stage, grain growth caused by overheating. At 800 °C, this window shows the same thing as at 400, only faster.",
            "ru": "Стадии идут в правильном порядке. При возврате складки разных знаков сходятся и уничтожают друг друга. Зерно остаётся, твёрдость падает лишь немного. При рекристаллизации новые зёрна без складок появляются там, где складкам теснее всего. Они заменяют старое зерно, и это даёт основное падение твёрдости. Ряды в них направлены иначе. Чем больше тепла, тем быстрее идёт процесс. Остывание не отменяет перемен. Шкала твёрдости использует закон из первой главы. Границы стадий, 150 и 250 °C, заданы вручную. Настоящие границы менее чёткие и зависят от времени. Скорости выбраны так, чтобы всё занимало секунды вместо минут или часов. При возврате здесь исчезают ровно две пары складок. Число выбрано, чтобы показать небольшую перемену. Настоящей складке для встречи нужно ещё перейти на ряд соседки; этого движения не видно. Новые зёрна здесь растут из точки правильными кругами. В настоящем металле они вырастают из уже имеющихся маленьких участков неправильной формы. При возврате оставшиеся складки ещё и выстраиваются в стенки; их здесь нет. Не показана и третья стадия, рост зёрен от перегрева. При 800 °C окно показывает то же, что при 400, только быстрее."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "How hot does it need to be?",
        "ru": "Насколько сильно нужно нагреть?"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Recrystallisation has no fixed temperature like melting. A rough rule for pure metals puts its start at about 0.3–0.4 of the melting temperature. But you must count from <span class=\"dterm\">absolute zero</span>, the lowest temperature in nature, −273 °C, rather than from zero Celsius. For copper, that gives 130 to 270 °C.<a class=\"fn\" href=\"#s-recryst\"></a> Measurements range from about 165 °C for very pure copper to 270–300 °C for ordinary copper.<a class=\"fn\" href=\"#s-temps\"></a> There are reasons for this range:",
        "ru": "У рекристаллизации нет постоянной температуры, как у плавления. По грубому правилу для чистых металлов, она начинается примерно при 0,3–0,4 температуры плавления. Но отсчитывать нужно от <span class=\"dterm\">абсолютного нуля</span>, самой низкой температуры в природе, −273 °C, а не от нуля Цельсия. Для меди получается от 130 до 270 °C.<a class=\"fn\" href=\"#s-recryst\"></a> Измерения дают от примерно 165 °C для очень чистой меди до 270–300 °C для обычной.<a class=\"fn\" href=\"#s-temps\"></a> У такого разброса есть причины:"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul> <li>More work hardening lowers the temperature needed. The metal has more stored energy.</li> <li>More time allows the process to finish at a lower temperature.</li> <li>Impurities raise the temperature, often greatly. Four thousandths of a percent of iron in copper raises it by about a hundred degrees.</li> </ul>",
        "ru": "<ul> <li>Чем сильнее наклёп, тем ниже нужная температура. В металле больше запасённой энергии.</li> <li>Если времени больше, процесс успеет закончиться при более низкой температуре.</li> <li>Примеси повышают температуру, часто сильно. Четыре тысячных процента железа в меди поднимают её примерно на сто градусов.</li> </ul>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Work-hardened copper can become soft again at a lower temperature if it stays hot for longer. In measurements, copper became soft at 200–300 °C after about an hour in a furnace.<a class=\"fn\" href=\"#s-temps\"></a> In a campfire, the copper is heated for only a minute or two. It must get hotter than 200–300 °C to become soft that quickly.",
        "ru": "Наклёпанная медь может снова стать мягкой при более низкой температуре, если греть её дольше. При измерениях медь становилась мягкой при 200–300 °C, когда её держали в печи около часа.<a class=\"fn\" href=\"#s-temps\"></a> В костре медь греют всего минуту или две. Чтобы она успела размягчиться за это время, её нужно нагреть сильнее, чем до 200–300 °C."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Copper only starts to glow at 525 °C.<a class=\"fn\" href=\"#s-glow\"></a> That is far above the 200–300 °C needed for recrystallisation with about an hour of waiting.<a class=\"fn\" href=\"#s-temps\"></a> The hotter the metal, the faster recrystallisation goes.<a class=\"fn\" href=\"#s-hist\"></a> That is why craftspeople use a faint glow as a visible sign that a short heating is enough.<a class=\"fn\" href=\"#s-guide\"></a> The glow is a practical guide, not a measurement of how much of the metal has recrystallised.",
        "ru": "Медь начинает светиться только при 525 °C.<a class=\"fn\" href=\"#s-glow\"></a> Это намного выше 200–300 °C, нужных для рекристаллизации при выдержке около часа.<a class=\"fn\" href=\"#s-temps\"></a> Чем горячее металл, тем быстрее идёт рекристаллизация.<a class=\"fn\" href=\"#s-hist\"></a> Поэтому мастера используют слабое свечение как видимый признак того, что короткого нагрева достаточно.<a class=\"fn\" href=\"#s-guide\"></a> Свечение служит практическим ориентиром, а не мерой того, какая доля металла уже прошла рекристаллизацию."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "What if you leave it too long?",
        "ru": "Что будет, если передержать?"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "If the metal stays in the fire after recrystallisation, a third stage begins: [[grain growth|grain growth]]. Large grains take over small ones. There are fewer grains, and each is larger. Metal with large grains is weaker.<a class=\"fn\" href=\"#s-growth\"></a> So overheating does harm even well below the melting temperature.",
        "ru": "Если после рекристаллизации металл остаётся в огне, начинается третья стадия: [[grain growth|рост зёрен]]. Крупные зёрна поглощают мелкие. Зёрен становится меньше, и каждое растёт. Металл с крупными зёрнами слабее.<a class=\"fn\" href=\"#s-growth\"></a> Поэтому перегрев вредит даже при температуре намного ниже плавления."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "You can make the grains smaller again by hammering and annealing. First hammer the cold metal again, carefully because it is now weaker. Then anneal it again without overheating or leaving it in the fire too long. During this anneal, recrystallisation replaces the old large grains with new ones. The more you hammer the metal before annealing, the smaller the new grains will be.<a class=\"fn\" href=\"#s-recryst\"></a> Too little hammering will not let new grains form at all.",
        "ru": "Ковка и отжиг помогут снова сделать зёрна мельче. Сначала снова прокуй холодный металл, осторожно, ведь теперь он слабее. Затем снова отожги его, не перегревая и не передерживая в огне. При этом отжиге рекристаллизация заменит старые крупные зёрна новыми. Чем больше ты проковал металл перед отжигом, тем мельче будут новые зёрна.<a class=\"fn\" href=\"#s-recryst\"></a> Если проковать слишком мало, новые зёрна вообще не появятся."
      }
    },
    {
      "type": "widget",
      "id": "w-grow",
      "title": {
        "en": "Example, step by step. Grains grow in the fire",
        "ru": "Пример по шагам. Зёрна растут в огне"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-grow\"><div class=\"w-sub\"><span id=\"n-count\"></span></div><canvas id=\"n-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Grain</span><span style=\"--c:var(--text)\">Grain boundary</span></div><div class=\"controls\"><button class=\"ghost\" id=\"n-back\">Back</button><button id=\"n-next\">Next</button></div><div class=\"caption\" id=\"n-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-grow\"><div class=\"w-sub\"><span id=\"n-count\"></span></div><canvas id=\"n-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Зерно</span><span style=\"--c:var(--text)\">Граница зёрен</span></div><div class=\"controls\"><button class=\"ghost\" id=\"n-back\">Назад</button><button id=\"n-next\">Далее</button></div><div class=\"caption\" id=\"n-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What is true, and what is simplified",
        "ru": "Что здесь верно, а что упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "If the metal stays hot after recrystallisation, large grains take over small ones, and the metal becomes weaker.<a class=\"fn\" href=\"#s-growth\"></a> Hammering and a new anneal replace the large grains with new small ones.<a class=\"fn\" href=\"#s-recryst\"></a> Simplified: the picture is a flat slice. The grain shapes are drawn by a simple rule: every point belongs to the nearest grain centre. The numbers of grains, 60, 22 and 7, and which grains survive were chosen by hand. The shades only tell one grain from another.",
            "ru": "Если после рекристаллизации металл остаётся горячим, крупные зёрна поглощают мелкие, и металл слабеет.<a class=\"fn\" href=\"#s-growth\"></a> Ковка и новый отжиг заменяют крупные зёрна новыми мелкими.<a class=\"fn\" href=\"#s-recryst\"></a> Упрощено: картинка это плоский срез. Форма зёрен нарисована по простому правилу: каждая точка принадлежит ближайшему центру зерна. Число зёрен, 60, 22 и 7, и то, какие зёрна уцелеют, выбраны вручную. Оттенки нужны только для того, чтобы отличать одно зерно от другого."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "how-to-anneal-well",
      "text": {
        "en": "How to anneal well",
        "ru": "Как хорошо отжигать"
      },
      "kicker": {
        "en": "The craft",
        "ru": "Ремесло"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "These are the working rules used today when annealing copper and silver with a torch and shaping them with a hammer. Each has a reason inside the metal.",
        "ru": "Этими правилами пользуются сегодня, когда отжигают медь и серебро горелкой и придают им форму молотком. У каждого есть причина внутри металла."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Stop at a barely visible dull red glow.</b> The glow starts at 525 °C.<a class=\"fn\" href=\"#s-glow\"></a> Copper can recrystallise at 200–300 °C with about an hour of waiting.<a class=\"fn\" href=\"#s-temps\"></a> Higher heat makes recrystallisation faster.<a class=\"fn\" href=\"#s-hist\"></a> At a faint glow, the metal is far hotter than it needs to be for a slow anneal. The craftsperson watches the copper in the fire. When it starts to glow faintly red, they take it out. For the craftsperson, this glow is a sign that such a short heating is enough. There is no need to heat it longer or make it hotter.<a class=\"fn\" href=\"#s-guide\"></a> A bright glow means overheating. Grains grow and the metal weakens. Bending it then brings out a rough surface called <span class=\"dterm\">orange peel</span>: the individual large grains show through.<a class=\"fn\" href=\"#s-guide\"></a><a class=\"fn\" href=\"#s-peel\"></a></li> <li><b>Heat the whole object evenly.</b> The glow should be the same all over. Keep the flame moving instead of holding it in one place. Uneven heating causes cracks and <span class=\"dterm\">warping</span>, an unwanted change of shape.<a class=\"fn\" href=\"#s-guide\"></a> A patch that has not become hot enough stays hard.</li> <li><b>Judge the colour in dim light.</b> You cannot see a faint glow in sunlight. In bright light, you notice the colour too late and overheat the metal. Jewellers still switch off the lamp above the bench or anneal in a dark room.<a class=\"fn\" href=\"#s-dark\"></a> <span class=\"history\">There is also this explanation: the “dull red” rule began when the forge stood in the darkest corner of the workshop.</span> Under modern lighting, any visible glow already means overheating.<a class=\"fn\" href=\"#s-darkwhy\"></a></li> <li><b>Anneal before cracks appear.</b> Annealing removes folds. It does not heal a crack: the broken bonds do not join up again.</li> <li><b>Cool it in water if you are in a hurry.</b> The cooling speed does not matter for copper. It became soft while it was in the fire.<a class=\"fn\" href=\"#s-anneal\"></a></li> <li><b>Remove the black coating.</b> Copper oxide breaks easily. Today, a weak acid removes it after each anneal.<a class=\"fn\" href=\"#s-pickle\"></a> <span class=\"history\">We do not know how the earliest craftspeople removed it.</span></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Остановись на едва заметном тусклом красном свечении.</b> Свечение начинается при 525 °C.<a class=\"fn\" href=\"#s-glow\"></a> Медь может пройти рекристаллизацию при 200–300 °C, если подождать около часа.<a class=\"fn\" href=\"#s-temps\"></a> При более сильном нагреве рекристаллизация идёт быстрее.<a class=\"fn\" href=\"#s-hist\"></a> При слабом свечении металл намного горячее, чем нужно для медленного отжига. Мастер следит за медью в огне. Как только она начинает слабо светиться красным, он вынимает её. Это свечение служит мастеру знаком, что такого короткого нагрева хватит. Держать её в огне дольше или нагревать сильнее не нужно.<a class=\"fn\" href=\"#s-guide\"></a> Яркое говорит о перегреве. Зёрна растут, металл слабеет. При сгибании на поверхности появляется шероховатость, которую называют <span class=\"dterm\">апельсиновой коркой</span>: проступают отдельные крупные зёрна.<a class=\"fn\" href=\"#s-guide\"></a><a class=\"fn\" href=\"#s-peel\"></a></li> <li><b>Прогревай всю вещь одинаково.</b> Свечение должно быть ровным по всей поверхности. Води пламенем, не задерживай его в одном месте. Неравномерный нагрев вызывает трещины и <span class=\"dterm\">коробление</span>, нежелательное изменение формы.<a class=\"fn\" href=\"#s-guide\"></a> Участок, который не успел прогреться, остаётся твёрдым.</li> <li><b>Оценивай цвет в полутьме.</b> На солнце слабого свечения не видно. При ярком свете ты замечаешь цвет слишком поздно и перегреваешь металл. Ювелиры до сих пор выключают лампу над верстаком или отжигают в тёмной комнате.<a class=\"fn\" href=\"#s-dark\"></a> <span class=\"history\">Есть и такое объяснение: правило «до тусклого красного» возникло, когда горн стоял в самом тёмном углу мастерской.</span> При нынешнем освещении любое видимое свечение уже означает перегрев.<a class=\"fn\" href=\"#s-darkwhy\"></a></li> <li><b>Отжигай раньше, чем появятся трещины.</b> Отжиг убирает складки. Трещину он не заживляет: разорванные связи не соединяются снова.</li> <li><b>Если спешишь, остужай в воде.</b> Для меди скорость охлаждения не важна. Она стала мягкой ещё в огне.<a class=\"fn\" href=\"#s-anneal\"></a></li> <li><b>Снимай чёрный налёт.</b> Оксид меди легко крошится. Сегодня его удаляют слабой кислотой после каждого отжига.<a class=\"fn\" href=\"#s-pickle\"></a> <span class=\"history\">Как с ним справлялись самые первые мастера, мы не знаем.</span></li> </ul>"
      }
    },
    {
      "type": "photo",
      "src": "glowing-iron.jpg",
      "width": 1280,
      "height": 924,
      "alt": {
        "en": "A hammer above an orange and yellow glowing bar on an anvil",
        "ru": "Молоток над бруском, светящимся оранжевым и жёлтым на наковальне"
      },
      "caption": {
        "en": "<p>A hammer hangs over a glowing iron bar on an anvil. This is iron, not copper: its orange to yellow glow is far brighter than the faint dull red at which copper annealing should stop. The colour of the glow shows how hot the metal is.</p> <p class=\"credit\">Photo: Sarah Stierch, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Blacksmithing_at_the_2015_Fort_Ross_Festival_-_Fort_Ross_State_Historic_Park_-_Jenner,_California_-_Sarah_Stierch.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Над раскалённым железным бруском на наковальне поднят молоток. Здесь железо, а не медь: его оранжево-жёлтое свечение гораздо ярче слабого тускло-красного, при котором отжиг меди пора прекращать. Цвет свечения показывает, насколько горяч металл.</p> <p class=\"credit\">Фото: Sarah Stierch, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Blacksmithing_at_the_2015_Fort_Ross_Festival_-_Fort_Ross_State_Historic_Park_-_Jenner,_California_-_Sarah_Stierch.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>What good work looks like.</b> The edges have no cracks. The wall is equally thick all over. The surface is smooth, with no orange peel. Each sign tells the same story: the person making it stopped in time and did not overheat it.",
        "ru": "<b>Как выглядит хорошая работа.</b> На краях нет трещин. Стенка везде одинаковой толщины. Поверхность гладкая, без апельсиновой корки. Все эти признаки говорят об одном: мастер вовремя останавливался и не перегревал вещь."
      }
    },
    {
      "type": "h",
      "id": "a-sheet-a-bowl-and",
      "text": {
        "en": "A sheet, a bowl, and another limit",
        "ru": "Лист, чаша и ещё один предел"
      },
      "kicker": {
        "en": "Step 5 · What it made possible, and what stood in the way",
        "ru": "Шаг 5 · Что стало возможно и что мешало дальше"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Alternating forging and annealing removed the main limit from chapter one. The shape no longer had to be finished before the metal became hard. A thin sheet, a long wire or a deep bowl became a matter of patience.",
        "ru": "Чередование ковки с отжигом сняло главное ограничение первой главы. Больше не нужно было успевать закончить форму до того, как металл затвердеет. Тонкий лист, длинная проволока или глубокая чаша стали делом терпения."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Another limit remained. An object could not be bigger than the nugget it came from, and native copper is rare. Two pieces could not be melted together: copper melts at 1085 °C. Individual embers can be hotter than that. But an open campfire cannot bring the whole piece to that temperature. Chapter three will explain why, and how people got past this limit.",
        "ru": "Но осталось другое ограничение. Вещь не могла быть больше самородка, из которого её делали, а самородная медь редка. Сплавить два куска не получалось: медь плавится при 1085 °C. Отдельные угли бывают горячее. Но открытый костёр не может прогреть до этой температуры весь кусок. В третьей главе разберём почему и как люди обошли этот предел."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">By now, people have been putting copper in fires every day for several thousand years.</span> In the ground beside the copper lie green and blue stones. In chapter three, one of those stones will go into a very hot furnace.",
        "ru": "<span class=\"history\">К этому времени люди уже несколько тысяч лет каждый день кладут медь в огонь.</span> В земле рядом с ней лежат зелёные и синие камни. В третьей главе один из них попадёт в очень горячую печь."
      }
    },
    {
      "type": "recap",
      "title": {
        "en": "Remember",
        "ru": "Что запомнить"
      },
      "items": [
        {
          "en": "Temperature tells us how much atoms shake. More heat means a wider movement. Copper melts at 1085 °C.",
          "ru": "Температура показывает, насколько сильно дрожат атомы. Чем больше тепла, тем шире размах. Медь плавится при 1085 °C."
        },
        {
          "en": "Heat lets atoms move, and work-hardened metal loses folds. First comes recovery: folds of opposite signs cancel each other out. Then comes recrystallisation: new grains grow without folds.",
          "ru": "Тепло даёт атомам подвижность, и наклёпанный металл теряет складки. Сначала идёт возврат: складки разных знаков уничтожают друг друга. Затем рекристаллизация: растут новые зёрна без складок."
        },
        {
          "en": "With about an hour of waiting, copper can recrystallise at 200–300 °C. It starts glowing at 525 °C, and recrystallisation goes faster at higher temperatures. Craftspeople use a faint glow as a sign that a short heating is enough, not as proof that recrystallisation has finished.",
          "ru": "При выдержке около часа медь может пройти рекристаллизацию при 200–300 °C. Свечение начинается при 525 °C, а при более высокой температуре рекристаллизация идёт быстрее. Мастера используют слабое свечение как признак того, что короткого нагрева достаточно, а не как доказательство завершения рекристаллизации."
        },
        {
          "en": "Copper stays soft however you cool it. But overheating makes the grains grow and the metal weaker.",
          "ru": "Медь остаётся мягкой при любом способе охлаждения. Но от перегрева зёрна растут, а металл слабеет."
        },
        {
          "en": "You can repeat forging and annealing many times. The object can have any shape, but cannot be bigger than the nugget.",
          "ru": "Ковку и отжиг можно повторять много раз. Вещь может иметь любую форму, но не может быть больше самородка."
        }
      ]
    },
    {
      "type": "words",
      "keys": [
        "temperature",
        "annealing",
        "ductility",
        "molecule",
        "recovery",
        "recrystallisation",
        "grain growth",
        "o2, oxygen",
        "cuo, copper oxide"
      ]
    },
    {
      "type": "h",
      "id": "quiz",
      "text": {
        "en": "Check your understanding · 8 questions",
        "ru": "Проверь себя · 8 вопросов"
      }
    },
    {
      "type": "quiz",
      "id": "q1",
      "q": {
        "en": "What does temperature tell us about the atoms?",
        "ru": "Что температура говорит об атомах?"
      },
      "options": [
        {
          "en": "How many atoms are in the piece",
          "ru": "Сколько атомов в куске"
        },
        {
          "en": "How much atoms shake about their places",
          "ru": "Насколько сильно атомы дрожат около своих мест"
        },
        {
          "en": "How fast atoms run from place to place",
          "ru": "Как быстро атомы перебегают с места на место"
        }
      ],
      "answer": 1,
      "explain": {
        "en": "In solid metal, atoms shake about their places. The hotter the metal, the further they move back and forth. Section: “Meet temperature”.",
        "ru": "В твёрдом металле атомы дрожат около своих мест. Чем горячее металл, тем дальше они отклоняются туда и обратно. Раздел: «Знакомься: температура»."
      }
    },
    {
      "type": "quiz",
      "id": "q2",
      "q": {
        "en": "What happens during recrystallisation?",
        "ru": "Что происходит при рекристаллизации?"
      },
      "options": [
        {
          "en": "New grains without folds grow and replace the old grains full of folds",
          "ru": "Новые зёрна без складок растут и заменяют старые, полные складок"
        },
        {
          "en": "The metal melts and becomes solid again",
          "ru": "Металл плавится и снова становится твёрдым"
        },
        {
          "en": "The folds line up more neatly, while the grains stay the same",
          "ru": "Складки выстраиваются ровнее, а зёрна остаются прежними"
        }
      ],
      "answer": 0,
      "explain": {
        "en": "Nothing melts. This happens in solid metal. The third option is closer to recovery, the first stage. Section: “Two stages: recovery and recrystallisation”.",
        "ru": "Ничего не плавится. Всё происходит в твёрдом металле. Третий вариант ближе к возврату, первой стадии. Раздел: «Две стадии: возврат и рекристаллизация»."
      }
    },
    {
      "type": "quiz",
      "id": "q3",
      "q": {
        "en": "What happens to folds during recovery?",
        "ru": "Что происходит со складками при возврате?"
      },
      "options": [
        {
          "en": "More folds form",
          "ru": "Появляются новые складки"
        },
        {
          "en": "They turn into cracks",
          "ru": "Они становятся трещинами"
        },
        {
          "en": "They become mobile. Folds of opposite signs meet and cancel each other out.",
          "ru": "Они получают подвижность. Складки разных знаков встречаются и уничтожают друг друга."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "The extra half-row of one fold fills the gap in the other. The grains do not change. Section: “Two stages: recovery and recrystallisation”.",
        "ru": "Лишний полуряд одной складки заполняет нехватку у другой. Зёрна не меняются. Раздел: «Две стадии: возврат и рекристаллизация»."
      }
    },
    {
      "type": "quiz",
      "id": "q4",
      "q": {
        "en": "The copper has a barely visible red glow. Is that hot enough for annealing?",
        "ru": "Медь едва заметно светится красным. Достаточно ли она нагрелась для отжига?"
      },
      "options": [
        {
          "en": "No. Copper must be heated until it is yellow.",
          "ru": "Нет. Медь надо нагревать до жёлтого цвета."
        },
        {
          "en": "Yes, more than enough. Glowing starts at 525 °C, while copper needs only 200–300 °C given enough time.",
          "ru": "Да, с запасом. Свечение начинается при 525 °C, а меди хватает 200–300 °C, если времени достаточно."
        },
        {
          "en": "No. Annealing only starts after melting.",
          "ru": "Нет. Отжиг начинается только после плавления."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "A bright glow would mean overheating and grain growth. Section: “How hot does it need to be?”.",
        "ru": "Яркое свечение означало бы перегрев и рост зёрен. Раздел: «Насколько сильно нужно нагреть?»."
      }
    },
    {
      "type": "quiz",
      "id": "q5",
      "q": {
        "en": "How should you cool copper after annealing?",
        "ru": "Как остужать медь после отжига?"
      },
      "options": [
        {
          "en": "Only slowly, in ash",
          "ru": "Только медленно, в золе"
        },
        {
          "en": "Only quickly, in water",
          "ru": "Только быстро, в воде"
        },
        {
          "en": "Either way. It will be soft.",
          "ru": "Обоими способами. Она будет мягкой."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "It became soft in the fire. Cooling speed does not matter for copper. Steel, iron with added carbon, is different. Section: “Into the fire, and soft again”.",
        "ru": "Она стала мягкой в огне. Для меди скорость остывания не важна. Со сталью, железом с добавкой углерода, всё иначе. Раздел: «В огонь, и снова мягкая»."
      }
    },
    {
      "type": "quiz",
      "id": "q6",
      "q": {
        "en": "Why is overheating harmful even well below the melting temperature?",
        "ru": "Почему перегрев вреден даже при температуре намного ниже плавления?"
      },
      "options": [
        {
          "en": "Grains grow larger, making the metal weaker",
          "ru": "Зёрна растут, и металл становится слабее"
        },
        {
          "en": "Folds come back",
          "ru": "Складки возвращаются"
        },
        {
          "en": "Copper turns into stone",
          "ru": "Медь превращается в камень"
        }
      ],
      "answer": 0,
      "explain": {
        "en": "This is the third stage: grain growth. Large grains make weak metal and a rough surface when it is bent. Section: “What if you leave it too long?”.",
        "ru": "Это третья стадия: рост зёрен. Крупные зёрна дают слабый металл и шероховатую поверхность при сгибании. Раздел: «Что будет, если передержать?»."
      }
    },
    {
      "type": "quiz",
      "id": "q7",
      "q": {
        "en": "Before microscope studies, how did people explain forging and annealing? Was their explanation right?",
        "ru": "Как объясняли ковку и отжиг до исследований с микроскопом? Было ли объяснение верным?"
      },
      "options": [
        {
          "en": "Forging slides crystal layers, and heating removes folds. This was confirmed.",
          "ru": "Ковка сдвигает слои кристалла, а нагрев убирает складки. Это подтвердилось."
        },
        {
          "en": "Forging removes crystal order, as in glass, and heating forms crystals again. This was wrong: the metal stays crystalline.",
          "ru": "Ковка уничтожает кристаллический порядок, как в стекле, а нагрев снова создаёт кристаллы. Это оказалось неверным: металл остаётся кристаллическим."
        },
        {
          "en": "Forging changes one metal into another. This was confirmed.",
          "ru": "Ковка превращает один металл в другой. Это подтвердилось."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "In 1899–1900, Ewing and Rosenhain showed that metal changes shape by sliding layers while remaining a crystal. Section: “Ten thousand years of use without an explanation”.",
        "ru": "В 1899–1900 годах Юинг и Розенгайн показали, что металл меняет форму сдвигом слоёв и остаётся кристаллом. Раздел: «Десять тысяч лет работы без объяснения»."
      }
    },
    {
      "type": "quiz",
      "id": "q8",
      "q": {
        "en": "What sets the temperature at which copper recrystallises?",
        "ru": "От чего зависит температура рекристаллизации меди?"
      },
      "options": [
        {
          "en": "Nothing changes it. It is fixed, like the melting temperature.",
          "ru": "Ни от чего. Она постоянна, как температура плавления."
        },
        {
          "en": "Only the size of the piece",
          "ru": "Только от размера куска"
        },
        {
          "en": "How much it has been work-hardened, how long it is heated, and how pure it is",
          "ru": "От силы наклёпа, длительности нагрева и чистоты металла"
        }
      ],
      "answer": 2,
      "explain": {
        "en": "More work hardening and longer heating lower the temperature needed. Impurities raise it. Section: “How hot does it need to be?”.",
        "ru": "Сильный наклёп и долгий нагрев снижают нужную температуру. Примеси её повышают. Раздел: «Насколько сильно нужно нагреть?»."
      }
    },
    {
      "type": "h",
      "id": "sources",
      "text": {
        "en": "Sources",
        "ru": "Источники"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "“Excerpt only” means that the full text was unavailable. The fact comes from a quoted passage. All other sources were checked in full.",
        "ru": "Пометка «по выдержке» означает, что полный текст был недоступен. Факт взят из процитированного отрывка. Остальные источники сверены целиком."
      },
      "cls": "src-intro"
    },
    {
      "type": "sources",
      "items": [
        {
          "id": "s-foll",
          "html": {
            "en": "Heating between rounds of hammering at Çayönü, done rarely and without understanding the finer points: H. Föll, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/advanced/ta_1_2c.html\">Early Places With Metals</a>, Kiel University.",
            "ru": "Нагрев между проковками в Чайоню, редкий и без понимания тонкостей: H. Föll, <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/advanced/ta_1_2c.html\">Early Places With Metals</a>, Университет Киля."
          }
        },
        {
          "id": "s-hist",
          "html": {
            "en": "Repeated forging and annealing of native copper as normal practice; Biringuccio’s rule (1540); the nineteenth-century idea of “amorphous” hammered metal and Kalischer (1881, 1882); Sorby (1864, 1887); Ewing and Rosenhain (1899–1900); dislocations (1934) and their first images (1950s): <a href=\"http://www.scielo.br/j/mr/a/JmSCx5Vc4Nd4JdcBWghvXRf/?lang=en\">History of the Recrystallisation of Metals: A Summary of Ideas and Findings until the 1950s</a>, Materials Research, 2020. Also the hardness of two ancient native copper objects, in the caption to figure 1. The Russian rendering of Biringuccio’s words is translated from English.",
            "ru": "Многократная ковка и отжиг самородной меди как обычная работа; правило Бирингуччо (1540); представление девятнадцатого века об «аморфном» кованом металле и Калишер (1881, 1882); Сорби (1864, 1887); Юинг и Розенгайн (1899–1900); дислокации (1934) и первые их изображения (1950-е): <a href=\"http://www.scielo.br/j/mr/a/JmSCx5Vc4Nd4JdcBWghvXRf/?lang=en\">History of the Recrystallisation of Metals: A Summary of Ideas and Findings until the 1950s</a>, Materials Research, 2020. Также твёрдость двух древних вещей из самородной меди в подписи к рисунку 1. Русская передача слов Бирингуччо дана в переводе с английского."
          }
        },
        {
          "id": "s-anneal",
          "html": {
            "en": "The three stages of annealing; fewer dislocations; cooling copper in air or water; the dependence of carbon steel’s properties on heating and cooling speeds: <a href=\"https://en.wikipedia.org/wiki/Annealing_(materials_science)\">Wikipedia, Annealing (materials science)</a>.",
            "ru": "Три стадии отжига; уменьшение числа дислокаций; охлаждение меди на воздухе или в воде; зависимость свойств углеродистой стали от скоростей нагрева и охлаждения: <a href=\"https://en.wikipedia.org/wiki/Annealing_(materials_science)\">Wikipedia, Annealing (materials science)</a>."
          }
        },
        {
          "id": "s-recov",
          "html": {
            "en": "Recovery: dislocations become mobile, and those of opposite signs cancel each other out: <a href=\"https://en.wikipedia.org/wiki/Recovery_(metallurgy)\">Wikipedia, Recovery (metallurgy)</a>. The article has few references to primary sources.",
            "ru": "Возврат: дислокации получают подвижность, а дислокации разных знаков уничтожают друг друга: <a href=\"https://en.wikipedia.org/wiki/Recovery_(metallurgy)\">Wikipedia, Recovery (metallurgy)</a>. Ссылок на первоисточники в статье мало."
          }
        },
        {
          "id": "s-recryst",
          "html": {
            "en": "Recrystallisation: new grains without defects; growth from existing patches; 1–5% of work stored in defects; falling hardness; the rule of 0.3–0.4 of the melting temperature; the effects of work hardening, time and 0.004% iron; smaller new grains after more work hardening:<a href=\"https://en.wikipedia.org/wiki/Recrystallization_(metallurgy)\">Wikipedia, Recrystallization (metallurgy)</a>. Its table also gives “326 °C for copper”. Every entry is 0.3 of the melting temperature in Celsius. These are not measurements, so that number is not used in the chapter. The range of 130–270 °C comes from applying the rule from absolute zero: 0.3–0.4 of 1358 K.",
            "ru": "Рекристаллизация: новые зёрна без дефектов; рост из существующих участков; 1–5% работы, запасённой в дефектах; падение твёрдости; правило 0,3–0,4 температуры плавления; влияние наклёпа, времени и 0,004% железа; более мелкие новые зёрна после более сильного наклёпа:<a href=\"https://en.wikipedia.org/wiki/Recrystallization_(metallurgy)\">Wikipedia, Recrystallization (metallurgy)</a>. В таблице также указано «326 °C для меди». Каждая строка равна 0,3 температуры плавления в градусах Цельсия. Это не измерения, поэтому в главе этого числа нет. Диапазон 130–270 °C получен по правилу с отсчётом от абсолютного нуля: 0,3–0,4 от 1358 К."
          }
        },
        {
          "id": "s-temps",
          "html": {
            "en": "Measured copper recrystallisation temperatures of about 165, 270 and 300 °C, with annealing for an hour: <a href=\"https://www.researchgate.net/publication/303515630_Heat-Treating_Copper_and_Nickel_Alloys\">Heat-Treating Copper and Nickel Alloys</a> (excerpt only).",
            "ru": "Измеренные температуры рекристаллизации меди: около 165, 270 и 300 °C, при отжиге в течение часа: <a href=\"https://www.researchgate.net/publication/303515630_Heat-Treating_Copper_and_Nickel_Alloys\">Heat-Treating Copper and Nickel Alloys</a> (по выдержке)."
          }
        },
        {
          "id": "s-copperage",
          "html": {
            "en": "“200–300 °C in an open fire is enough”; large objects cracking during cold forging: <a href=\"https://en.wikipedia.org/wiki/Metallurgy_during_the_Copper_Age_in_Europe\">Wikipedia, Metallurgy during the Copper Age in Europe</a>.",
            "ru": "«200–300 °C на открытом огне достаточно»; трещины в крупных вещах при холодной ковке: <a href=\"https://en.wikipedia.org/wiki/Metallurgy_during_the_Copper_Age_in_Europe\">Wikipedia, Metallurgy during the Copper Age in Europe</a>."
          }
        },
        {
          "id": "s-growth",
          "html": {
            "en": "Grain growth and loss of strength: <a href=\"https://en.wikipedia.org/wiki/Grain_growth\">Wikipedia, Grain growth</a>.",
            "ru": "Рост зёрен и снижение прочности: <a href=\"https://en.wikipedia.org/wiki/Grain_growth\">Wikipedia, Grain growth</a>."
          }
        },
        {
          "id": "s-glow",
          "html": {
            "en": "The start of glowing at 525 °C: <a href=\"https://en.wikipedia.org/wiki/Draper_point\">Wikipedia, Draper point</a>. Glow colours: <a href=\"https://en.wikipedia.org/wiki/Red_heat\">Wikipedia, Red heat</a>, Stirling’s table from 1905.",
            "ru": "Начало свечения при 525 °C: <a href=\"https://en.wikipedia.org/wiki/Draper_point\">Wikipedia, Draper point</a>. Цвета свечения: <a href=\"https://en.wikipedia.org/wiki/Red_heat\">Wikipedia, Red heat</a>, таблица Стирлинга 1905 года."
          }
        },
        {
          "id": "s-melt",
          "html": {
            "en": "Movement of atoms increasing with temperature; melting at 0.15–0.3 of the distance between atoms, the Lindemann criterion: <a href=\"https://en.wikipedia.org/wiki/Melting_point\">Wikipedia, Melting point</a>. Copper’s melting temperature of 1084.62 °C: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>.",
            "ru": "Увеличение размаха движения атомов с температурой; плавление при 0,15–0,3 расстояния между атомами, критерий Линдемана: <a href=\"https://en.wikipedia.org/wiki/Melting_point\">Wikipedia, Melting point</a>. Температура плавления меди 1084,62 °C: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>."
          }
        },
        {
          "id": "s-oxide",
          "html": {
            "en": "Black copper oxide, CuO, forming in air at 300–800 °C; carbon turning it back into copper, 2CuO + C → 2Cu + CO<sub>2</sub>: <a href=\"https://en.wikipedia.org/wiki/Copper(II)_oxide\">Wikipedia, Copper(II) oxide</a>. Reddish Cu<sub>2</sub>O beneath the black coating: <a href=\"https://scielo.br/j/mr/a/tQ4VGyhGSTbY8tCNPgFNJXh/?lang=en\">study of copper oxidation</a>, Materials Research (excerpt only).",
            "ru": "Образование чёрного оксида меди CuO на воздухе при 300–800 °C; превращение его обратно в медь с помощью углерода, 2CuO + C → 2Cu + CO<sub>2</sub>: <a href=\"https://en.wikipedia.org/wiki/Copper(II)_oxide\">Wikipedia, Copper(II) oxide</a>. Красноватый Cu<sub>2</sub>O под чёрным налётом: <a href=\"https://scielo.br/j/mr/a/tQ4VGyhGSTbY8tCNPgFNJXh/?lang=en\">исследование окисления меди</a>, Materials Research (по выдержке)."
          }
        },
        {
          "id": "s-flame",
          "html": {
            "en": "Flame and ember temperatures: <a href=\"https://en.wikipedia.org/wiki/Flame\">Wikipedia, Flame</a>. It gives 600–850 °C for red flames in a house fire, 1027 °C as the limit for wood flames, and 750–1200 °C for charcoal. The article itself marks the table section as insufficiently supported. This is why the chapter uses the cautious wording “600 °C and above”.",
            "ru": "Температуры пламени и углей: <a href=\"https://en.wikipedia.org/wiki/Flame\">Wikipedia, Flame</a>. Указаны 600–850 °C для красного пламени при пожаре в доме, 1027 °C как предел пламени дров и 750–1200 °C для древесного угля. Сама статья отмечает недостаточное подтверждение раздела с таблицей. Поэтому в главе выбрано осторожное «600 °C и выше»."
          }
        },
        {
          "id": "s-dens",
          "html": {
            "en": "Dislocation density: about 10<sup>10</sup> per m² in annealed metal and up to 10<sup>16</sup> per m² in work-hardened metal: <a href=\"https://www.doitpoms.ac.uk/ldplib/work-hardening-polycrystals/printall.php\">DoITPoMS, Work hardening in metallic polycrystals</a>, Cambridge.",
            "ru": "Плотность дислокаций: около 10<sup>10</sup> на м² в отожжённом металле и до 10<sup>16</sup> на м² в наклёпанном: <a href=\"https://www.doitpoms.ac.uk/ldplib/work-hardening-polycrystals/printall.php\">DoITPoMS, Work hardening in metallic polycrystals</a>, Кембридж."
          }
        },
        {
          "id": "s-guide",
          "html": {
            "en": "Copperworking rules: aiming for dull red, bright glow as overheating, even heating, and cooling in air or water: <a href=\"https://www.afiparts.com/anneal-copper.html\">How to Anneal Copper and Avoid Common Mistakes</a>.",
            "ru": "Правила работы с медью: цель в виде тусклого красного свечения, яркое свечение как перегрев, равномерный нагрев, охлаждение на воздухе или в воде: <a href=\"https://www.afiparts.com/anneal-copper.html\">How to Anneal Copper and Avoid Common Mistakes</a>."
          }
        },
        {
          "id": "s-dark",
          "html": {
            "en": "Annealing in darkness or with the lamp off: <a href=\"https://orchid.ganoksin.com/t/color-blindness-and-annealing/17396\">Ganoksin Orchid, Color blindness and annealing</a>, 2002. A jewellers’ forum, mostly discussing silver.",
            "ru": "Отжиг в темноте или при выключенной лампе: <a href=\"https://orchid.ganoksin.com/t/color-blindness-and-annealing/17396\">Ganoksin Orchid, Color blindness and annealing</a>, 2002. Форум ювелиров, обсуждается в основном серебро."
          }
        },
        {
          "id": "s-darkwhy",
          "html": {
            "en": "The “dull red” rule coming from a dark workshop; a visible glow under modern lighting meaning overheating: <a href=\"https://orchid.ganoksin.com/t/quenching-guidelines/36543\">Ganoksin Orchid, Quenching guidelines</a>, 2009. One forum contributor’s opinion.",
            "ru": "Происхождение правила «до тусклого красного» из тёмной мастерской; видимое свечение при современном освещении как признак перегрева: <a href=\"https://orchid.ganoksin.com/t/quenching-guidelines/36543\">Ganoksin Orchid, Quenching guidelines</a>, 2009. Мнение одного участника форума."
          }
        },
        {
          "id": "s-peel",
          "html": {
            "en": "Orange peel and the link between roughness and grain size: <a href=\"https://fiskalloy.com/?p=714\">Fisk Alloy, Grain Size</a>.",
            "ru": "Апельсиновая корка и зависимость шероховатости от размера зерна: <a href=\"https://fiskalloy.com/?p=714\">Fisk Alloy, Grain Size</a>."
          }
        },
        {
          "id": "s-pickle",
          "html": {
            "en": "Removing oxide with dilute sulphuric or citric acid after annealing: <a href=\"https://en.wikipedia.org/wiki/Pickling_(metal)\">Wikipedia, Pickling (metal)</a>.",
            "ru": "Удаление оксида разбавленной серной или лимонной кислотой после отжига: <a href=\"https://en.wikipedia.org/wiki/Pickling_(metal)\">Wikipedia, Pickling (metal)</a>."
          }
        }
      ]
    }
  ]
});
}

;
/* 03-ch3.js */
{
Course.lesson({
  "id": "ch3",
  "num": 3,
  "label": "3",
  "part": {
    "en": "Chapters",
    "ru": "Главы"
  },
  "title": {
    "en": "Metal from stone",
    "ru": "Металл из камня"
  },
  "era": {
    "en": "about 5000 BCE · south-eastern Europe, <span class=\"old-name\" tabindex=\"0\" data-now=\"Another name for Anatolia. Today: the larger, Asian part of Turkey.\">Asia Minor</span>",
    "ru": "около 5000 до н. э. · юго-восток Европы, <span class=\"old-name\" tabindex=\"0\" data-now=\"Другое название Анатолии. Сейчас: бо́льшая, азиатская часть Турции.\">Малая Азия</span>"
  },
  "summary": {
    "en": "Charcoal helps turn green stone into copper. See why heat alone is not enough, and how liquid metal becomes a solid full of grains. Learn to cast a shape without holes.",
    "ru": "Уголь помогает получить медь из зелёного камня. Узнай, почему одного жара мало и как при затвердевании жидкого металла вырастают зёрна. Разберись, как отлить вещь без пустот."
  },
  "minutes": 25,
  "strings": {
    "en": {
      "stepCount": "Step {n} of {total}",
      "gas": [
        "Liquid copper beside the wall of the mould. The copper atoms have no fixed places. Single gas atoms are spread among them: the gas is dissolved.",
        "The copper begins to freeze at the cool wall. In the solid, the atoms stand in rows, and there is almost no room left for gas atoms. They move into the liquid that remains.",
        "The solid part grows. The liquid that is left now holds almost all the gas, and the gas atoms are crowded.",
        "The liquid cannot hold so much gas. The gas atoms gather and form a bubble.",
        "The copper freezes around the bubble. The bubble stays as a hole in the casting."
      ],
      "fireCamp": "An ordinary campfire. The copper glows, but it is still far too cool to melt.",
      "fireWood": "Walls or blowing make the wood fire hotter. In this model, wood still cannot bring the copper to its melting temperature.",
      "fireNoAir": "Without blowing, the charcoal burns quietly. The air supply controls how much heat it gives.",
      "fireOpen": "Blowing makes the charcoal hotter. Without walls, heat escapes in every direction.",
      "fireCharcoalOne": "The copper is at about 1000 °C. It is close to melting, but in this model one blowpipe is not enough.",
      "fireDone": "Charcoal, clay walls and four blowpipes bring the copper above 1085 °C. It melts into a drop.",
      "smelt": [
        "Heat breaks down the green malachite. Each of the two portions gives off carbon dioxide, CO₂, and water, H₂O. Black copper oxide, CuO, stays behind. The small balls without letters are hydrogen atoms.",
        "Oxygen, O₂, reaches the charcoal beside the blowpipe. Each molecule picks up one carbon atom and leaves as carbon dioxide, CO₂. Burning gives off heat; the flash marks it.",
        "Deeper in the charcoal, no free oxygen remains. Each CO₂ molecule takes another carbon atom from the hot charcoal and becomes two CO molecules. The two CO₂ molecules shown give four CO molecules.",
        "Four CO molecules each take one oxygen atom from the copper oxide and leave as CO₂. Four copper atoms remain and move together. Taking away oxygen is reduction.",
        "The freed copper atoms join the rows of a small copper crystal. The copper is still solid. Above 1085 °C, the rows break up and the crystal melts into a bead."
      ],
      "freezeAxisTime": "Time",
      "freezeAxisTemp": "Temperature, °C",
      "freezeStart": "Solid copper at room temperature, 20 °C. All rows point the same way. Press “Heat to melt”.",
      "freezeHeating": "The copper heats up. Its atoms shake more and more.",
      "freezeMelting": "At 1085 °C, the rows break up. While the copper melts, its temperature stays at 1085 °C.",
      "freezeSuperheat": "All the copper is liquid now. Its temperature rises from 1085 °C to 1200 °C.",
      "freezeLiquid": "Liquid copper at 1200 °C. The atoms stay close together but have no fixed places. Choose slow or fast cooling.",
      "freezeCooling": "The liquid loses heat. Its temperature falls toward 1085 °C.",
      "freezeGrowing": "Crystals grow from separate starting points until they meet. Their rows point in different directions. The temperature holds at 1085 °C.",
      "freezeCooled": "All the copper is solid. Its temperature falls again, toward 600 °C.",
      "freezeDoneSlow": "Slow cooling leaves three large grains. The long flat stretch marks freezing at 1085 °C. The run ends at 600 °C. Melt the copper again to compare the two curves.",
      "freezeDoneFast": "Fast cooling leaves eight small grains. The flat stretch at 1085 °C is short. The run ends at 600 °C. Melt the copper again to compare the two curves.",
      "castStart": "Choose the mould and metal conditions, then press “Pour copper”.",
      "castPouring": "Liquid copper fills the mould and freezes from the walls inward.",
      "castMisrun": "The copper froze before reaching the thin edge, leaving the shape unfinished.",
      "castGasDamp": "Moisture in the mould made hydrogen, which left holes as the copper froze.",
      "castGasHot": "The overheated copper held more gas, which left holes as it froze.",
      "castPipe": "Without extra liquid to feed it, the shrinking copper left a hollow in the thick part of the axe.",
      "castPipeSafe": "The hollow formed in the reservoir, which is cut off and melted again.",
      "castGood": "The copper filled the whole shape, and the axe has no holes.",
      "castLabelMisrun": "Unfilled edge",
      "castLabelGas": "Trapped gas holes",
      "castLabelPipe": "Hollow from shrinking",
      "castLabelPipeSafe": "Reservoir hollow"
    },
    "ru": {
      "stepCount": "Шаг {n} из {total}",
      "gas": [
        "Жидкая медь у стенки формы. У атомов меди нет постоянных мест. Между ними по одному рассеяны атомы газа: газ растворён.",
        "Медь начинает твердеть у холодной стенки. В твёрдой части атомы стоят рядами, и места для атомов газа почти не остаётся. Они переходят в оставшуюся жидкость.",
        "Твёрдая часть растёт. В оставшейся жидкости теперь почти весь газ, и атомам газа тесно.",
        "Жидкость не может держать столько газа. Атомы газа собираются вместе и образуют пузырёк.",
        "Медь затвердевает вокруг пузырька. Пузырёк остаётся пустотой в отливке."
      ],
      "fireCamp": "Обычный костёр. Медь светится, но до плавления ещё далеко.",
      "fireWood": "Стенки или дутьё усиливают жар от дров. Но в этой модели дров всё ещё не хватает, чтобы нагреть медь до плавления.",
      "fireNoAir": "Без дутья уголь горит слабо. Подача воздуха определяет, сколько жара он даёт.",
      "fireOpen": "От дутья уголь разгорается сильнее. Без стенок тепло уходит во все стороны.",
      "fireCharcoalOne": "Медь нагрелась примерно до 1000 °C. До плавления близко, но в этой модели одной духовой трубки недостаточно.",
      "fireDone": "Уголь, глиняные стенки и четыре трубки нагревают медь выше 1085 °C. Она плавится и становится каплей.",
      "smelt": [
        "Нагрев разлагает зелёный малахит. Каждая из двух порций выделяет углекислый газ, CO₂, и воду, H₂O. Остаётся чёрный оксид меди, CuO. Малые шарики без букв обозначают атомы водорода.",
        "Кислород, O₂, приходит к углю возле трубки. Каждая молекула захватывает один атом углерода и уходит как углекислый газ, CO₂. Горение выделяет тепло; его обозначает вспышка.",
        "В глубине угля свободного кислорода уже нет. Каждая молекула CO₂ забирает из горячего угля ещё один атом углерода и превращается в две молекулы CO. Из двух показанных молекул CO₂ получаются четыре молекулы CO.",
        "Четыре молекулы CO забирают по одному атому кислорода у оксида меди и уходят как CO₂. Остаются четыре атома меди. Они сближаются. Такое удаление кислорода называется восстановлением.",
        "Освободившиеся атомы меди занимают места в рядах маленького кристалла. Медь пока твёрдая. Выше 1085 °C ряды распадаются, и кристалл плавится в каплю."
      ],
      "freezeAxisTime": "Время",
      "freezeAxisTemp": "Температура, °C",
      "freezeStart": "Твёрдая медь при комнатной температуре, 20 °C. Все ряды направлены одинаково. Нажми «Нагреть до плавления».",
      "freezeHeating": "Медь нагревается. Её атомы дрожат всё сильнее.",
      "freezeMelting": "При 1085 °C ряды распадаются. Пока медь плавится, температура остаётся равной 1085 °C.",
      "freezeSuperheat": "Вся медь уже жидкая. Теперь её температура растёт от 1085 °C до 1200 °C.",
      "freezeLiquid": "Жидкая медь при 1200 °C. Атомы остаются рядом, но постоянных мест у них нет. Выбери медленное или быстрое охлаждение.",
      "freezeCooling": "Жидкость теряет тепло. Её температура снижается к 1085 °C.",
      "freezeGrowing": "Кристаллы растут из отдельных начальных точек до встречи друг с другом. Их ряды направлены по-разному. Температура остаётся равной 1085 °C.",
      "freezeCooled": "Вся медь затвердела. Температура снова падает, приближаясь к 600 °C.",
      "freezeDoneSlow": "Медленное охлаждение даёт три крупных зерна. Длинный горизонтальный участок отмечает затвердевание при 1085 °C. Опыт заканчивается при 600 °C. Расплавь медь снова, чтобы сравнить две кривые.",
      "freezeDoneFast": "Быстрое охлаждение даёт восемь мелких зёрен. Горизонтальный участок при 1085 °C короткий. Опыт заканчивается при 600 °C. Расплавь медь снова, чтобы сравнить две кривые.",
      "castStart": "Выбери условия для формы и металла, затем нажми «Залить медь».",
      "castPouring": "Жидкая медь заполняет форму и твердеет от стенок внутрь.",
      "castMisrun": "Медь застыла, не дойдя до тонкого края, и форма осталась незаполненной.",
      "castGasDamp": "Из-за влаги в форме появился водород, который оставил пустоты при затвердевании меди.",
      "castGasHot": "Перегретая медь удерживала больше газа, который оставил пустоты при затвердевании.",
      "castPipe": "Без запаса жидкости сжимающаяся медь оставила пустоту в толстой части топора.",
      "castPipeSafe": "Пустота образовалась в прибыли, которую отрезают и снова плавят.",
      "castGood": "Медь заполнила всю форму, и в топоре нет пустот.",
      "castLabelMisrun": "Недолив",
      "castLabelGas": "Газовые пустоты",
      "castLabelPipe": "Пустота от сжатия",
      "castLabelPipeSafe": "Пустота в прибыли"
    }
  },
  "blocks": [
    {
      "type": "intro",
      "html": {
        "en": "A green stone goes into the fire. Small red beads of copper come out. Heat alone cannot do this. Something in the fire has to take the stone apart.",
        "ru": "В огонь кладут зелёный камень. Из огня достают маленькие красные капли меди. Одного нагрева для этого мало. Что-то в огне должно разобрать вещество камня."
      }
    },
    {
      "type": "key",
      "label": {
        "en": "The chapter in a few words",
        "ru": "Глава в нескольких словах"
      },
      "html": {
        "en": "A deep bed of burning charcoal gives both heat and a gas that takes oxygen away from copper. The freed copper can then melt. Pour it into a hollow of the right shape, and it becomes an object as it cools.",
        "ru": "Толстый слой горящего древесного угля даёт тепло и газ, который отнимает у меди кислород. Освободившаяся медь может расплавиться. Жидкий металл заливают в полость нужной формы, и при остывании он становится вещью."
      }
    },
    {
      "type": "h",
      "id": "copper-hidden-in-green-stone",
      "text": {
        "en": "Copper hidden in green stone",
        "ru": "Медь в зелёном камне"
      },
      "kicker": {
        "en": "Step 1 · What people noticed",
        "ru": "Шаг 1 · Что заметили"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Chapter two ended with a limit. An object could not be bigger than its nugget. Beside native copper in the ground lie coloured stones. The bright green one is called [[malachite|malachite]]. The blue one is [[azurite|azurite]]. Sometimes pieces of native copper are set in these stones.<a class=\"fn\" href=\"#s-foll-native\"></a>",
        "ru": "В конце второй главы осталось ограничение: вещь не могла быть больше самородка. Рядом с самородной медью в земле лежат цветные камни. Ярко-зелёный называется [[malachite|малахитом]], синий называется [[azurite|азуритом]]. Иногда в этих камнях видны кусочки самородной меди.<a class=\"fn\" href=\"#s-foll-native\"></a>"
      }
    },
    {
      "type": "photo",
      "src": "malachite.jpg",
      "width": 1280,
      "height": 743,
      "alt": {
        "en": "Two green stones, one with a rounded surface and one with polished bands",
        "ru": "Два зелёных камня: один с округлой поверхностью, другой с отполированными полосами"
      },
      "caption": {
        "en": "<p>Two pieces of malachite from Katanga in the Democratic Republic of the Congo. The left piece has a natural rounded surface, like stone a smelter would see. The right piece was cut and polished to reveal its green bands.</p> <p class=\"credit\">Photo: Didier Descouens, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Malachite_Kolwezi_Katanga_Congo.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Два куска малахита из Катанги в Демократической Республике Конго. Слева видна природная округлая поверхность, такой камень видел мастер выплавки. Справа камень разрезали и отполировали, чтобы показать зелёные полосы.</p> <p class=\"credit\">Фото: Didier Descouens, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Malachite_Kolwezi_Katanga_Congo.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Long before people learned to get copper from stone, they made beads from malachite and azurite. At Çatalhöyük in present-day Turkey, they did this in the 7000s BCE.<a class=\"fn\" href=\"#s-ore\"></a> Malachite has also served since antiquity as a green <span class=\"dterm\">pigment</span>, a material that gives paint its colour.<a class=\"fn\" href=\"#s-malachite\"></a></span>",
        "ru": "<span class=\"history\">Задолго до того, как научились получать медь из камня, люди делали бусы из малахита и азурита. В Чатал-Хююке на территории нынешней Турции их делали в 7000-х годах до н. э.<a class=\"fn\" href=\"#s-ore\"></a> С древности малахит служил и зелёным <span class=\"dterm\">пигментом</span>, веществом, которое придаёт краске цвет.<a class=\"fn\" href=\"#s-malachite\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Around 5000 BCE, people began to get copper out of such stones with fire. This happened somewhere in south-eastern Europe or <span class=\"old-name\" tabindex=\"0\" data-now=\"Another name for Anatolia. Today: the larger, Asian part of Turkey.\">Asia Minor</span>. The oldest securely dated evidence comes from Belovode in Serbia. This settlement belonged to a group of people known as the Vinča culture. The date is about 5000 BCE.<a class=\"fn\" href=\"#s-chalc\"></a><a class=\"fn\" href=\"#s-foll-first\"></a></span>",
        "ru": "<span class=\"history\">Около 5000 года до н. э. люди начали получать медь из таких камней с помощью огня. Это произошло где-то на юго-востоке Европы или в <span class=\"old-name\" tabindex=\"0\" data-now=\"Другое название Анатолии. Сейчас: бо́льшая, азиатская часть Турции.\">Малой Азии</span>. Самые ранние надёжно датированные следы найдены в Беловоде в Сербии. Поселение принадлежало людям культуры Винча. Его находки относятся примерно к 5000 году до н. э.<a class=\"fn\" href=\"#s-chalc\"></a><a class=\"fn\" href=\"#s-foll-first\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Copper objects from Yumuktepe, made by pouring liquid metal, date to about the same time. This is a mound in Mersin, in present-day Turkey. Their inner structure has been read as a sign that the copper came from stone. But no waste from getting copper out of stone has been found there, so this remains a claim, not secure evidence.<a class=\"fn\" href=\"#s-foll-first\"></a></span>",
        "ru": "<span class=\"history\">Примерно тем же временем датируют медные вещи из Юмуктепе, сделанные заливкой жидкого металла. Это холм в Мерсине, на территории нынешней Турции. Во внутреннем строении этих вещей видят признак того, что медь получили из камня. Но отходов такого получения меди там не нашли, поэтому это пока предположение, а не надёжное свидетельство.<a class=\"fn\" href=\"#s-foll-first\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">We do not know how people found the method. One common story starts with an accident in a potter’s <span class=\"dterm\">kiln</span>, an oven for firing clay pots.</span> But strong heat is not enough. The stone must also be in a part of the fire starved of air. <span class=\"history\">And who would search the ashes for small red beads? The accident may have happened, but the story is not a known event. What is known is the date: about seven thousand years ago.<a class=\"fn\" href=\"#s-foll-first\"></a></span>",
        "ru": "<span class=\"history\">Как нашли этот способ, мы не знаем. Часто рассказывают о случайности в <span class=\"dterm\">гончарной печи</span>, где обжигают глиняную посуду.</span> Но сильного жара мало. Камень должен ещё попасть туда, где огню не хватает воздуха. <span class=\"history\">И кто станет искать в золе маленькие красные капли? Случайность возможна, но эта история не установленный факт. Известно время: около семи тысяч лет назад.<a class=\"fn\" href=\"#s-foll-first\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A stone from which metal can be got is called [[ore|ore]]. Getting metal out of ore with heat and charcoal is called [[smelting|smelting]]. [[charcoal|Charcoal]] is the black fuel made by heating wood with very little air. We will look at it more closely below.<a class=\"fn\" href=\"#s-smelting\"></a><a class=\"fn\" href=\"#s-charcoal\"></a>",
        "ru": "Камень, из которого можно получить металл, называют [[ore|рудой]]. Получение металла из руды с помощью жара и древесного угля называется [[smelting|выплавкой]]. [[charcoal|Древесный уголь]] получают, нагревая дерево почти без воздуха. Ниже разберёмся с ним подробнее.<a class=\"fn\" href=\"#s-smelting\"></a><a class=\"fn\" href=\"#s-charcoal\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Smelting is not melting.</b> Melting only turns a solid into a liquid. Melted ore is still ore. Smelting takes the ore apart and leaves the metal.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-smelting\"></a>",
        "ru": "<b>Выплавить и расплавить не одно и то же.</b> При плавлении твёрдое вещество становится жидким. Расплавленная руда остаётся рудой. При выплавке вещество руды разбирается, и из него получается металл.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-smelting\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Melting copper and pouring it into a shape is called [[casting|casting]]. <span class=\"history\">It appears in the finds at about the same time as smelting.<a class=\"fn\" href=\"#s-foll-first\"></a></span>",
        "ru": "Расплавить медь и залить её в нужную форму значит заняться [[casting|литьём]]. <span class=\"history\">В находках литьё появляется примерно одновременно с выплавкой.<a class=\"fn\" href=\"#s-foll-first\"></a></span>"
      }
    },
    {
      "type": "h",
      "id": "a-hotter-fire-a-bowl",
      "text": {
        "en": "A hotter fire, a bowl, and a mould",
        "ru": "Жаркий огонь, чаша и форма"
      },
      "kicker": {
        "en": "Step 2 · What people learned to do",
        "ru": "Шаг 2 · Чему научились"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Why a campfire is not enough",
        "ru": "Почему костра мало"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A campfire is not hot enough to melt copper.<a class=\"fn\" href=\"#s-smelting\"></a> In chapter two, its flames and embers reached 600 °C and above.<a class=\"fn\" href=\"#s-flame\"></a> A single ember may be hotter. But the whole piece of copper must reach 1085 °C to melt.<a class=\"fn\" href=\"#s-melt\"></a>",
        "ru": "Костёр недостаточно горяч, чтобы расплавить медь.<a class=\"fn\" href=\"#s-smelting\"></a> Во второй главе пламя и угли костра достигали 600 °C и выше.<a class=\"fn\" href=\"#s-flame\"></a> Отдельный уголёк может быть горячее. Но для плавления весь кусок меди должен достичь 1085 °C.<a class=\"fn\" href=\"#s-melt\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Three things help: different fuel, moving air and walls around the fire.",
        "ru": "Помогают три вещи: другое топливо, поток воздуха и стенки вокруг огня."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Fuel.</b> Use [[charcoal|charcoal]] instead of wood. To make it, heat wood with very little air. Water and everything that can leave as gas leave the wood. A light black material remains. It is mostly carbon, C, which we met in chapter two.<a class=\"fn\" href=\"#s-charcoal\"></a>",
        "ru": "<b>Топливо.</b> Вместо дров берут [[charcoal|древесный уголь]]. Чтобы его получить, дерево нагревают почти без воздуха. Вода и всё, что может уйти в виде газа, покидают древесину. Остаётся лёгкое чёрное вещество. Это в основном углерод, C, знакомый по второй главе.<a class=\"fn\" href=\"#s-charcoal\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Air.</b> Charcoal has many small holes. Moving air makes it burn strongly. Control the air stream, and you control the heat. Charcoal can burn above 1100 °C.<a class=\"fn\" href=\"#s-charcoal\"></a>",
        "ru": "<b>Воздух.</b> В древесном угле много мелких отверстий. От потока воздуха он разгорается сильнее. Управляя этим потоком, можно управлять жаром. Древесный уголь может гореть при температуре выше 1100 °C.<a class=\"fn\" href=\"#s-charcoal\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Walls.</b> Keep the heat in. Without walls, too much heat escapes from the place where the copper sits.<a class=\"fn\" href=\"#s-foll-second\"></a> A bed of charcoal with air forced through it can reach 1200 to 1300 °C.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-rose\"></a>",
        "ru": "<b>Стенки.</b> Тепло нужно удержать. Без стенок оно слишком быстро уходит от места, где лежит медь.<a class=\"fn\" href=\"#s-foll-second\"></a> Слой древесного угля, через который нагнетают воздух, может достигать от 1200 до 1300 °C.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-rose\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A [[blowpipe|blowpipe]] is a tube a person blows through into the charcoal. A hollow reed with a clay tip is enough.<a class=\"fn\" href=\"#s-foll-second\"></a> <span class=\"history\">The first smelters are usually thought to have used blowpipes, but none survive from the earliest smelting.<a class=\"fn\" href=\"#s-rose\"></a></span> A person’s lungs supply little air. <span class=\"history\">An Egyptian picture from about 2400 BCE shows six people blowing to keep one small clay bowl of metal hot.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-mansour\"></a></span>",
        "ru": "Через [[blowpipe|духовую трубку]] человек ртом подаёт воздух в уголь. Для неё достаточно полого тростника с глиняным наконечником.<a class=\"fn\" href=\"#s-foll-second\"></a> <span class=\"history\">Обычно предполагают, что первые мастера пользовались трубками, но от самых ранних выплавок ни одной не сохранилось.<a class=\"fn\" href=\"#s-rose\"></a></span> Лёгкие человека дают мало воздуха. <span class=\"history\">На египетском изображении примерно 2400 года до н. э. шесть человек дуют, чтобы поддерживать жар у одной маленькой глиняной чаши с металлом.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-mansour\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "rekhmire-blowpipe.jpg",
      "width": 1280,
      "height": 1042,
      "alt": {
        "en": "A painted seated worker blowing through a tube into a fire and holding tongs",
        "ru": "Нарисованный сидящий работник дует через трубку в огонь и держит щипцы"
      },
      "caption": {
        "en": "<p>A modern painted copy of a scene from Rekhmire’s tomb in Egypt, about 1504–1425 BCE. The seated worker blows through a tube into a fire and holds a tool for gripping hot things. This is a different, much later scene than the picture of six people described above.</p> <p class=\"credit\">Source: The Metropolitan Museum of Art, copy by Nina de Garis Davies, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Metal_Working,_Tomb_of_Rekhmire_MET_31.6.22_EGDP017258.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Современная живописная копия сцены из гробницы Рехмира в Египте, около 1504–1425 годов до н. э. Сидящий работник дует через трубку в огонь и держит инструмент для захвата горячих вещей. Это другая, гораздо более поздняя сцена, чем упомянутое выше изображение шести человек.</p> <p class=\"credit\">Источник: The Metropolitan Museum of Art, копия: Nina de Garis Davies, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Metal_Working,_Tomb_of_Rekhmire_MET_31.6.22_EGDP017258.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "[[bellows|Bellows]] are a device that pushes air when squeezed. <span class=\"history\">They may have been used just as early as blowpipes.<a class=\"fn\" href=\"#s-rose\"></a></span> One person with bellows moves far more air than one person with a blowpipe.<a class=\"fn\" href=\"#s-foll-second\"></a>",
        "ru": "[[bellows|Мехи]] выталкивают воздух при сжатии. <span class=\"history\">Ими могли пользоваться уже тогда же, когда трубками.<a class=\"fn\" href=\"#s-rose\"></a></span> Один человек с мехами подаёт гораздо больше воздуха, чем один человек с трубкой.<a class=\"fn\" href=\"#s-foll-second\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A glow alone does not mean copper can melt. It begins to glow at 525 °C, well before it reaches its melting temperature.<a class=\"fn\" href=\"#s-glow\"></a>",
        "ru": "Одно свечение ещё не означает, что медь может расплавиться. Она начинает светиться при 525 °C, задолго до температуры плавления.<a class=\"fn\" href=\"#s-glow\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-fire",
      "title": {
        "en": "Experiment 1. Can copper melt here?",
        "ru": "Опыт 1. Расплавится ли здесь медь?"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-fire\"><div class=\"w-sub\"><span>a copper piece in the fire</span></div><canvas id=\"f-canvas\"></canvas><div class=\"options\"><span>What burns</span><div class=\"seg\" id=\"f-fuel\"><button data-value=\"wood\" class=\"on\">Burn wood</button><button data-value=\"charcoal\">Burn charcoal</button></div><span>Around the fire</span><div class=\"seg\" id=\"f-walls\"><button data-value=\"open\" class=\"on\">No walls</button><button data-value=\"pit\">Pit with clay walls</button></div><span>Air supply</span><div class=\"seg\" id=\"f-air\"><button data-value=\"0\" class=\"on\">Without blowing</button><button data-value=\"1\">One person blowing</button><button data-value=\"2\">Four people blowing</button></div></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Copper temperature: <b id=\"f-temp\"></b></span></div><div class=\"caption\" id=\"f-caption\"></div><div class=\"legend\"><span style=\"--c:var(--wood)\">Wood</span><span style=\"--c:var(--carbon)\">Charcoal</span><span style=\"--c:var(--atom)\">Copper piece</span><span style=\"--c:var(--clay)\">Clay</span><span style=\"--c:var(--air)\">Air</span><span style=\"--c:var(--muted)\">525 °C: first glow</span><span style=\"--c:var(--muted)\">600 °C: ordinary campfire</span><span style=\"--c:var(--atom)\">1085 °C: melting begins</span><span style=\"--c:var(--muted)\">1200 °C: enough heat for smelting</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-fire\"><div class=\"w-sub\"><span>кусок меди в огне</span></div><canvas id=\"f-canvas\"></canvas><div class=\"options\"><span>Что горит</span><div class=\"seg\" id=\"f-fuel\"><button data-value=\"wood\" class=\"on\">Дрова</button><button data-value=\"charcoal\">Древесный уголь</button></div><span>Вокруг огня</span><div class=\"seg\" id=\"f-walls\"><button data-value=\"open\" class=\"on\">Без стенок</button><button data-value=\"pit\">Яма с глиняными стенками</button></div><span>Подача воздуха</span><div class=\"seg\" id=\"f-air\"><button data-value=\"0\" class=\"on\">Без дутья</button><button data-value=\"1\">Дует один человек</button><button data-value=\"2\">Дуют четверо</button></div></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Температура меди: <b id=\"f-temp\"></b></span></div><div class=\"caption\" id=\"f-caption\"></div><div class=\"legend\"><span style=\"--c:var(--wood)\">Дрова</span><span style=\"--c:var(--carbon)\">Древесный уголь</span><span style=\"--c:var(--atom)\">Кусок меди</span><span style=\"--c:var(--clay)\">Глина</span><span style=\"--c:var(--air)\">Воздух</span><span style=\"--c:var(--muted)\">525 °C: начало свечения</span><span style=\"--c:var(--muted)\">600 °C: обычный костёр</span><span style=\"--c:var(--atom)\">1085 °C: начало плавления</span><span style=\"--c:var(--muted)\">1200 °C: жар для выплавки</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Charcoal, walls and blowing each raise the temperature. A campfire reaches about 600 °C and above, as in chapter two. Charcoal with air forced through it can reach 1200 to 1300 °C.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-rose\"></a> The glow colours follow chapter two. All temperatures between these examples were chosen by hand to show which changes make the fire hotter. The thermometer measures the copper piece. A real fire has hotter and cooler spots; single embers can be hotter than the piece as a whole. Four blowpipes were chosen for this picture. An Egyptian picture shows six people blowing to heat one small crucible.<a class=\"fn\" href=\"#s-foll-second\"></a> Sizes in the picture are not to scale. Flames, smoke and sparks only make the fire recognisable; their size and colour measure nothing. The copper piece’s colour and the thermometer show the temperature.",
            "ru": "Уголь, стенки и дутьё повышают температуру. Костёр даёт около 600 °C и выше, как во второй главе. Уголь с принудительной подачей воздуха может достигать от 1200 до 1300 °C.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-rose\"></a> Цвета свечения взяты из второй главы. Все температуры между этими примерами заданы вручную, чтобы показать, какие изменения усиливают жар. Термометр показывает температуру куска меди. В настоящем огне есть более горячие и более холодные места; отдельные угольки могут быть горячее куска в целом. Четыре трубки выбраны для рисунка. На египетском изображении шесть человек дуют, чтобы нагреть один маленький тигель.<a class=\"fn\" href=\"#s-foll-second\"></a> Соотношения размеров на рисунке не соблюдены. Пламя, дым и искры лишь помогают узнать огонь на рисунке; их размер и цвет ничего не измеряют. Температуру показывают цвет куска меди и термометр."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Smelting in a bowl",
        "ru": "Выплавка в чаше"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The simplest smelting needs a clay bowl about the size of a salad bowl. This heat-resistant container is called a [[crucible|crucible]]. Add crushed malachite, charcoal and a blowpipe.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-foll-second\"></a> <span class=\"history\">The earliest crucibles come from eastern Europe and Iran, in the sixth or fifth millennium BCE.</span> They are wide, shallow clay bowls. Their shape suits heating from above.<a class=\"fn\" href=\"#s-crucible\"></a>",
        "ru": "Для самой простой выплавки нужна глиняная чаша размером примерно с салатницу. Такой сосуд для сильного нагрева называется [[crucible|тиглем]]. Ещё нужны дроблёный малахит, древесный уголь и духовая трубка.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-foll-second\"></a> <span class=\"history\">Самые ранние тигли найдены в Восточной Европе и Иране. Они относятся к шестому или пятому тысячелетию до н. э.</span> Это широкие неглубокие глиняные чаши. Их форма подходит для нагрева сверху.<a class=\"fn\" href=\"#s-crucible\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The first crucibles used ordinary pottery clay, with no special resistance to heat.<a class=\"fn\" href=\"#s-crucible\"></a> Clay does not burn. Great heat softens it and turns part of it into glass. With still more heat, it flows.<a class=\"fn\" href=\"#s-vitrification\"></a> At smelting heat, this clay is close to its limit. At about 1200 °C, a clay air tip and a clay lid melted, as did the crucible’s surface facing the air blast.<a class=\"fn\" href=\"#s-rose\"></a> But clay carries heat poorly. Only a thin surface layer melts, so the wall beneath stays solid and holds the contents.<a class=\"fn\" href=\"#s-rose\"></a> Clay that withstands more than 1500 °C is called [[fire clay|fire clay]].<a class=\"fn\" href=\"#s-fireclay\"></a>",
        "ru": "Первые тигли делали из обычной гончарной глины, без особой стойкости к жару.<a class=\"fn\" href=\"#s-crucible\"></a> Глина не горит. Сильный жар размягчает её и превращает часть глины в стекло. При ещё большем нагреве она течёт.<a class=\"fn\" href=\"#s-vitrification\"></a> При выплавке такая глина уже близка к своему пределу. При температуре около 1200 °C расплавились глиняный наконечник для подачи воздуха и глиняная крышка, а также поверхность тигля со стороны воздушной струи.<a class=\"fn\" href=\"#s-rose\"></a> Но глина плохо проводит тепло. Плавится лишь тонкий поверхностный слой, поэтому стенка под ним остаётся твёрдой и удерживает содержимое.<a class=\"fn\" href=\"#s-rose\"></a> Глина, которая выдерживает больше 1500 °C, называется [[fire clay|огнеупорной глиной]].<a class=\"fn\" href=\"#s-fireclay\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Heap charcoal in the bowl. Light it and blow. Add ore. Keep blowing here and there. With luck, a spot stays hot enough for long enough to make a little copper. The result is some glassy waste and a few small metal beads. These beads are called [[prills|prills]].<a class=\"fn\" href=\"#s-foll-second\"></a>",
        "ru": "В чашу насыпают уголь. Зажигают и дуют. Добавляют руду. Продолжают дуть то в одно место, то в другое. Если повезёт, где-то жар продержится достаточно долго, чтобы получилась медь. В итоге остаются стекловидные отходы и несколько маленьких капель металла. Такие капли называют [[prills|корольками]].<a class=\"fn\" href=\"#s-foll-second\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The glassy waste is [[slag|slag]]. It comes from melted stone that was mixed with the ore, ash and bits of the bowl. <span class=\"history\">Very early smelting on this small scale may have left very little slag.<a class=\"fn\" href=\"#s-foll-first\"></a></span>",
        "ru": "Стекловидные отходы называются [[slag|шлаком]]. Это расплавившаяся пустая порода, которая была вместе с рудой, зола и частицы самой чаши. <span class=\"history\">При самых ранних небольших выплавках шлака могло оставаться совсем мало.<a class=\"fn\" href=\"#s-foll-first\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Much of the copper was lost. Early slag still holds a lot of it. In the copper district of Faynan in present-day Jordan, slag from Roman times holds much less copper than slag from the first smelters there. It took several thousand years to reach that result. People who repeat early smelting today do not always succeed.<a class=\"fn\" href=\"#s-foll-second\"></a></span>",
        "ru": "<span class=\"history\">Много меди пропадало. В раннем шлаке её до сих пор немало. В медном районе Файнан на территории нынешней Иордании шлак римского времени содержит гораздо меньше меди, чем шлак первых местных выплавок. На такой результат ушло несколько тысяч лет. Даже сегодня повторить раннюю выплавку удаётся не всегда.<a class=\"fn\" href=\"#s-foll-second\"></a></span>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Pouring copper into a shape",
        "ru": "Как придать жидкой меди форму"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Casting needs a smaller crucible. It must be small enough to lift while it is hotter than 1085 °C. You need a way to hold very hot things. You also need a <span class=\"dterm\">mould</span>, a hollow with the shape of the object. Melt the copper and pour it into that hollow. The object made this way is also called a casting.<a class=\"fn\" href=\"#s-foll-first\"></a>",
        "ru": "Для литья нужен тигель поменьше. Его придётся поднять, когда он горячее 1085 °C. Значит, нужно чем-то держать очень горячие вещи. Нужна и <span class=\"dterm\">литейная форма</span>, полость с очертаниями будущей вещи. Медь плавят и выливают в эту полость. Полученная вещь называется <span class=\"dterm\">отливкой</span>.<a class=\"fn\" href=\"#s-foll-first\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A modern experiment tried casting with the means of the [[copper age|Copper Age]], the time when people began to use copper from ore. The [[furnace|furnace]], a place built to hold a very hot fire, was a hole in the ground lined with clay. Charcoal covered the crucible. Leather bag bellows supplied air. <span class=\"history\">None survive from that time, so the air supply followed a find from a later period, the [[bronze age|Bronze Age]].</span> Melting took from two to three and a half hours.<a class=\"fn\" href=\"#s-axes\"></a>",
        "ru": "В современном опыте попробовали лить медь средствами [[copper age|медного века]], времени, когда люди начали пользоваться медью из руды. [[furnace|Горн]], устройство для получения сильного жара, сделали из ямы, обмазанной глиной. Тигель засыпали углём. Воздух подавали мехами из кожаных мешков. <span class=\"history\">От того времени мехов не сохранилось, поэтому подачу воздуха устроили по образцу находки более позднего времени, [[bronze age|бронзового века]].</span> На плавление ушло от двух до трёх с половиной часов.<a class=\"fn\" href=\"#s-axes\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A split branch served as <span class=\"dterm\">tongs</span>, a tool for gripping the hot crucible. A green willow shoot was pushed into the copper. By feel, it showed whether solid lumps were left. The moulds were made from clay and sand, two parts clay to one part sand.<a class=\"fn\" href=\"#s-axes\"></a>",
        "ru": "Расщеплённая ветка служила <span class=\"dterm\">щипцами</span>, которыми захватывают горячий тигель. В медь погружали свежий ивовый прут. Им на ощупь проверяли, остались ли твёрдые куски. Формы делали из глины с песком: две части глины на одну часть песка.<a class=\"fn\" href=\"#s-axes\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The wooden tongs touch the crucible only while lifting it and pouring. There is too little time for the wood to burn through.<a class=\"fn\" href=\"#s-axes\"></a> Freshly cut wood holds much water. Heat first turns this water into steam.<a class=\"fn\" href=\"#s-greenwood\"></a> Only then can the wood get hot enough to char and burn.<a class=\"fn\" href=\"#s-charring\"></a> The green willow shoot dipped into the liquid copper was freshly cut. Its water helps protect it in the same way.<a class=\"fn\" href=\"#s-axes\"></a>",
        "ru": "Деревянные щипцы касаются тигля лишь пока его поднимают и выливают медь. За это короткое время дерево не успевает прогореть насквозь.<a class=\"fn\" href=\"#s-axes\"></a> В свежесрезанном дереве много воды. Жар сначала превращает эту воду в пар.<a class=\"fn\" href=\"#s-greenwood\"></a> Только потом дерево может нагреться настолько, чтобы обуглиться и загореться.<a class=\"fn\" href=\"#s-charring\"></a> Зелёный ивовый прут, погружённый в жидкую медь, был свежесрезанным. Вода в нём помогает защитить его точно так же.<a class=\"fn\" href=\"#s-axes\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Not one mould for the early copper axes of south-eastern Europe has been found. One possible reason is that the moulds were made of sand. Sand falls apart and leaves nothing to find.<a class=\"fn\" href=\"#s-axes\"></a></span>",
        "ru": "<span class=\"history\">Ни одной формы для ранних медных топоров юго-востока Европы пока не нашли. Возможно, формы делали из песка. Он рассыпается, и находить уже нечего.<a class=\"fn\" href=\"#s-axes\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "There is another way to make a mould. Shape the object in wax. Cover it with clay. Heat it so that the wax runs out. Pour metal into the hollow left behind. This is [[lost-wax casting|lost-wax casting]]. <span class=\"history\">Among the oldest known examples are gold objects from the Varna cemetery in Bulgaria, dated to 4550–4450 BCE.<a class=\"fn\" href=\"#s-lostwax\"></a> Another is a copper <span class=\"dterm\">amulet</span>, a small object worn for protection, from Mehrgarh in present-day Pakistan. It comes from a layer dated 4500–3600 BCE.<a class=\"fn\" href=\"#s-thoury\"></a></span>",
        "ru": "Форму можно сделать и иначе. Вылепи вещь из воска. Покрой её глиной. Нагрей, чтобы воск вытек. В оставшуюся полость залей металл. Это [[lost-wax casting|литьё по выплавляемой модели]]. <span class=\"history\">Среди самых ранних известных примеров есть золотые вещи из могильника Варна в Болгарии, датированные 4550–4450 годами до н. э.<a class=\"fn\" href=\"#s-lostwax\"></a> К ним относится и медный <span class=\"dterm\">амулет</span>, маленькая вещь для защиты, которую носили на себе, из Мехргарха в нынешнем Пакистане. Его нашли в слое, датированном 4500–3600 годами до н. э.<a class=\"fn\" href=\"#s-thoury\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "varna-gold.jpg",
      "width": 1280,
      "height": 896,
      "alt": {
        "en": "Gold objects of different shapes arranged in a museum display",
        "ru": "Золотые предметы разной формы в музейной витрине"
      },
      "caption": {
        "en": "<p>Gold objects from the Varna cemetery, displayed in the Varna Archaeological Museum in Bulgaria. Most visible pieces are hammered sheets of gold. The photograph does not show which objects were cast.</p> <p class=\"credit\">Photo: Zde, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Gold_treasure,_4600-4200_BC,_AM_Varna,_Varm24.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Золотые вещи из могильника Варна в Археологическом музее Варны в Болгарии. Большинство видимых вещей сделаны из раскованных листов золота. По фотографии нельзя определить, какие вещи были отлиты.</p> <p class=\"credit\">Фото: Zde, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Gold_treasure,_4600-4200_BC,_AM_Varna,_Varm24.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "h",
      "id": "did-metals-grow-in-the",
      "text": {
        "en": "Did metals grow in the earth?",
        "ru": "Растут ли металлы в земле?"
      },
      "kicker": {
        "en": "Step 3 · How people explained it",
        "ru": "Шаг 3 · Как это объясняли"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The first smelters left no writing. Working metal began long before writing did. We do not know what those people thought about ores and metals.<a class=\"fn\" href=\"#s-ideas\"></a></span>",
        "ru": "<span class=\"history\">Первые мастера выплавки не оставили записей. Работа с металлом началась задолго до письменности. Что эти люди думали о рудах и металлах, неизвестно.<a class=\"fn\" href=\"#s-ideas\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Written ideas come much later. Until about 1700, educated Europeans counted four <span class=\"dterm\">elements</span>: earth, water, fire and air. By this word they meant the basic things from which everything was made. They thought metals were a mixture of earth and water.<a class=\"fn\" href=\"#s-ideas\"></a></span>",
        "ru": "<span class=\"history\">Письменные объяснения появились намного позже. Примерно до 1700 года образованные европейцы признавали четыре <span class=\"dterm\">стихии</span>: землю, воду, огонь и воздух. Так называли основы, из которых, по их мнению, состояло всё. Металлы считали смесью земли и воды.<a class=\"fn\" href=\"#s-ideas\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Aristotle taught that metals form inside the earth from a breath like vapour. He thought the sun’s heat raised these breaths from the earth.<a class=\"fn\" href=\"#s-aristotle\"></a> This teaching was still alive around 1500 and spread further through printed books.<a class=\"fn\" href=\"#s-ideas\"></a> <span class=\"dterm\">Alchemists</span>, people who tried to change substances and turn one metal into another, added another idea. Metals slowly “ripen” in the earth. An unripe metal could become a mature one. This led to the long, useless effort to turn lead into gold.<a class=\"fn\" href=\"#s-ideas\"></a></span>",
        "ru": "<span class=\"history\">Аристотель учил, что металлы возникают внутри земли из её дыхания, похожего на пар. По его мысли, солнечное тепло поднимает это дыхание из земли.<a class=\"fn\" href=\"#s-aristotle\"></a> Это учение сохранялось около 1500 года, а затем печатные книги разнесли его ещё шире.<a class=\"fn\" href=\"#s-ideas\"></a> <span class=\"dterm\">Алхимики</span>, люди, которые пытались менять вещества и превращать один металл в другой, добавили к нему свою мысль. Металлы постепенно «созревают» в земле. Незрелый металл может стать зрелым. Отсюда выросли долгие бесплодные попытки превратить свинец в золото.<a class=\"fn\" href=\"#s-ideas\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "None of this explains why a green stone needs charcoal. <span class=\"history\">The answer had to wait until people understood burning. The French scientist Antoine Lavoisier found the role of oxygen in burning. He was executed in 1794.<a class=\"fn\" href=\"#s-openstax\"></a></span> Chapter eight tells that story. Here we use what he found.",
        "ru": "Всё это не объясняет, зачем зелёному камню нужен уголь. <span class=\"history\">Ответ пришлось ждать до тех пор, пока люди не поняли горение. Французский учёный Антуан Лавуазье выяснил роль кислорода в горении. В 1794 году его казнили.<a class=\"fn\" href=\"#s-openstax\"></a></span> Эту историю расскажет восьмая глава. Здесь нам пригодится его открытие."
      }
    },
    {
      "type": "h",
      "id": "how-fire-turns-a-stone",
      "text": {
        "en": "How fire turns a stone into metal",
        "ru": "Как огонь превращает камень в металл"
      },
      "kicker": {
        "en": "Step 4 · A look inside",
        "ru": "Шаг 4 · Взгляд внутрь"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A piece of malachite contains copper atoms, but they belong to a compound. To obtain metal, those atoms must become part of metallic copper. Heating and chemical change have different jobs here. Let us follow what happens to the ore and, alongside it, what happens to the charcoal and gases.",
        "ru": "В куске малахита есть атомы меди, но они входят в состав химического соединения. Чтобы получить металл, нужно превратить это соединение в металлическую медь. У нагрева и химических превращений здесь разные задачи. Проследим отдельно за рудой и за тем, что происходит рядом с ней: с углём и газами."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "The ore: from green stone to black oxide",
        "ru": "Линия руды: от зелёного камня к чёрному оксиду"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Malachite has the formula Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub>. Along with copper, it contains carbon, oxygen and [[h, hydrogen|hydrogen]], H, one of the two kinds of atom in water, H<sub>2</sub>O. The formula counts atoms: for every two copper atoms there are one carbon, five oxygen and two hydrogen atoms.<a class=\"fn\" href=\"#s-malachite\"></a>",
        "ru": "Формула малахита: Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub>. Помимо меди, в нём есть углерод, кислород и [[h, hydrogen|водород]], H, один из двух видов атомов в воде, H<sub>2</sub>O. Формула считает атомы: на каждые два атома меди приходятся один атом углерода, пять атомов кислорода и два атома водорода.<a class=\"fn\" href=\"#s-malachite\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Heat breaks down malachite. Water vapour and carbon dioxide escape; black copper oxide remains. The colour change tells us that the substance has changed, but the copper is still bound to oxygen. In symbols: <b>Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub> → 2CuO + CO<sub>2</sub> + H<sub>2</sub>O</b>.<a class=\"fn\" href=\"#s-malachite\"></a>",
        "ru": "От нагрева малахит разлагается. Водяной пар и углекислый газ уходят, остаётся чёрный оксид меди. Изменение цвета показывает, что вещество изменилось, но медь всё ещё связана с кислородом. На языке формул: <b>Cu<sub>2</sub>CO<sub>3</sub>(OH)<sub>2</sub> → 2CuO + CO<sub>2</sub> + H<sub>2</sub>O</b>.<a class=\"fn\" href=\"#s-malachite\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "This is the same black oxide that formed on copper during annealing in chapter two. Then, copper gained oxygen. Now the task is to remove it. What can carry that oxygen away?",
        "ru": "Это тот самый чёрный оксид, который появлялся на меди при отжиге во второй главе. Тогда медь соединялась с кислородом. Теперь нужно убрать кислород. Что сможет его унести?"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "The charcoal: making heat and a gas that can remove oxygen",
        "ru": "Линия угля: получить жар и газ, который унесёт кислород"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Where air reaches the charcoal, carbon burns: <b>C + O<sub>2</sub> → CO<sub>2</sub></b>. This releases heat. Farther along the gas path, hot charcoal reacts with carbon dioxide: <b>CO<sub>2</sub> + C → 2CO</b>. That reaction consumes heat and makes [[co, carbon monoxide|carbon monoxide]], CO.<a class=\"fn\" href=\"#s-foll-first\"></a>",
        "ru": "Там, куда поступает воздух, углерод горит: <b>C + O<sub>2</sub> → CO<sub>2</sub></b>. При этом выделяется тепло. Дальше по пути газа горячий уголь реагирует с углекислым газом: <b>CO<sub>2</sub> + C → 2CO</b>. Эта реакция поглощает тепло и образует [[co, carbon monoxide|угарный газ]], CO.<a class=\"fn\" href=\"#s-foll-first\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "These reactions can run at the same time in different places. Fresh air supplies oxygen to the burning charcoal; deeper in the bed, that oxygen has already been used up. The charcoal thus provides both heat and a different gas environment around the ore.<a class=\"fn\" href=\"#s-foll-first\"></a>",
        "ru": "Эти реакции могут идти одновременно в разных местах. Свежий воздух приносит кислород к горящему углю; глубже в слое этот кислород уже израсходован. Так уголь обеспечивает и нагрев, и другой состав газов вокруг руды.<a class=\"fn\" href=\"#s-foll-first\"></a>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Where the two paths meet",
        "ru": "Где две линии встречаются"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Carbon monoxide reaches the copper oxide and reacts with it: <b>CuO + CO → Cu + CO<sub>2</sub></b>. Follow the oxygen atom: it leaves the oxide and becomes part of carbon dioxide. Copper remains as metal. Removing oxygen from the oxide in this way is called [[reduction|reduction]].<a class=\"fn\" href=\"#s-oxide\"></a>",
        "ru": "Угарный газ достигает оксида меди и реагирует с ним: <b>CuO + CO → Cu + CO<sub>2</sub></b>. Проследи за атомом кислорода: он покидает оксид и входит в состав углекислого газа. Медь остаётся в виде металла. Такое удаление кислорода из оксида называется [[reduction|восстановлением]].<a class=\"fn\" href=\"#s-oxide\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Chapter two compressed this into <b>2CuO + C → 2Cu + CO<sub>2</sub></b>. The gas reactions explain how charcoal can help remove oxygen from an ore surface without every part of that surface touching solid carbon.<a class=\"fn\" href=\"#s-oxide\"></a><a class=\"fn\" href=\"#s-foll-second\"></a>",
        "ru": "Во второй главе это было сжато до <b>2CuO + C → 2Cu + CO<sub>2</sub></b>. Реакции с газом объясняют, как уголь помогает удалить кислород с поверхности руды, хотя не каждый её участок соприкасается с твёрдым углеродом.<a class=\"fn\" href=\"#s-oxide\"></a><a class=\"fn\" href=\"#s-foll-second\"></a>"
      }
    },
    {
      "type": "callout",
      "kind": "aside",
      "title": {
        "en": "Two paths, one process",
        "ru": "Две линии одного процесса"
      },
      "html": {
        "en": "Ore: malachite → copper oxide → copper. Fuel and gases: burning charcoal → heat and carbon dioxide → carbon monoxide. The paths meet when carbon monoxide reacts with the oxide. The arrows show dependencies; they do not mean that the whole fire finishes one stage before starting the next.",
        "ru": "Руда: малахит → оксид меди → медь. Топливо и газы: горение угля → тепло и углекислый газ → угарный газ. Линии встречаются, когда угарный газ реагирует с оксидом. Стрелки показывают зависимости; они не означают, что весь огонь заканчивает один этап, прежде чем начать следующий."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "This explains the apparent contradiction: air is needed to sustain the fire, but fresh oxygen must be kept away from the ore being reduced. A sufficiently deep charcoal bed uses up oxygen along the way. Temperature alone does not describe the conditions the ore needs.<a class=\"fn\" href=\"#s-foll-first\"></a>",
        "ru": "Теперь понятно кажущееся противоречие: воздух нужен для поддержания огня, но свежий кислород не должен доходить до восстанавливаемой руды. Достаточно глубокий слой угля расходует кислород по пути. Поэтому одной температуры недостаточно, чтобы описать нужные руде условия.<a class=\"fn\" href=\"#s-foll-first\"></a>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Metal first, liquid later",
        "ru": "Сначала металл, затем жидкость"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Reduction can produce solid copper on the ore surface. Melting is a separate change: above 1085 °C, copper can become liquid.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-melt\"></a> A copper particle can therefore already exist even though no liquid droplet is visible. Obtaining copper and making it flow are two different achievements.",
        "ru": "При восстановлении на поверхности руды может образоваться твёрдая медь. Плавление представляет собой отдельное изменение: выше 1085 °C медь может стать жидкой.<a class=\"fn\" href=\"#s-foll-second\"></a><a class=\"fn\" href=\"#s-melt\"></a> Поэтому частица меди уже может существовать, хотя жидкой капли ещё не видно. Получить медь и заставить её течь значит решить две разные задачи."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>Carbon monoxide is deadly to people.</b><a class=\"fn\" href=\"#s-foll-second\"></a>",
        "ru": "<b>Угарный газ смертельно опасен для человека.</b><a class=\"fn\" href=\"#s-foll-second\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In the model below, follow where the oxygen goes and when metallic copper first appears. The buttons separate the reactions so they can be examined; in a working fire, processes in different places overlap. Most of the air is [[nitrogen|nitrogen]], a gas that does not take part in these reactions. Air contains 78 % nitrogen and 21 % oxygen; the model leaves nitrogen out.<a class=\"fn\" href=\"#s-foll-first\"></a>",
        "ru": "В модели ниже проследи, куда уходит кислород и в какой момент появляется металлическая медь. Кнопки разделяют реакции, чтобы их можно было рассмотреть; в работающем огне процессы в разных местах перекрываются во времени. Большая часть воздуха приходится на [[nitrogen|азот]], газ, который в этих реакциях не участвует. В воздухе 78 % азота и 21 % кислорода; модель азот не показывает.<a class=\"fn\" href=\"#s-foll-first\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-smelt",
      "title": {
        "en": "Experiment 2. How the fire frees copper",
        "ru": "Опыт 2. Как огонь освобождает медь"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-smelt\"><div class=\"w-sub\"><span id=\"s-count\"></span></div><canvas id=\"s-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Cu: copper</span><span style=\"--c:var(--oxygen)\">O: oxygen</span><span style=\"--c:var(--carbon)\">C: carbon</span><span style=\"--c:var(--hydrogen)\">small balls: hydrogen, H</span><span class=\"wide-only\" style=\"--c:var(--fold-move)\">ring: where this step happens</span></div><div class=\"equation\" id=\"s-eq\"></div><div class=\"controls\"><button class=\"ghost\" id=\"s-back\">Previous step</button><button id=\"s-next\">Next step</button><button class=\"ghost\" id=\"s-again\">Replay step</button></div><div class=\"caption\" id=\"s-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-smelt\"><div class=\"w-sub\"><span id=\"s-count\"></span></div><canvas id=\"s-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Cu: медь</span><span style=\"--c:var(--oxygen)\">O: кислород</span><span style=\"--c:var(--carbon)\">C: углерод</span><span style=\"--c:var(--hydrogen)\">малые шарики: водород, H</span><span class=\"wide-only\" style=\"--c:var(--fold-move)\">кольцо: место этого шага</span></div><div class=\"equation\" id=\"s-eq\"></div><div class=\"controls\"><button class=\"ghost\" id=\"s-back\">Предыдущий шаг</button><button id=\"s-next\">Следующий шаг</button><button class=\"ghost\" id=\"s-again\">Повторить шаг</button></div><div class=\"caption\" id=\"s-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The steps follow the real order, and each keeps the correct number of atoms of every kind. Copper forms as a solid and melts only above 1085 °C. The ball sizes and colours were chosen for the drawing. Their positions do not show the real arrangement inside malachite, copper oxide or charcoal. Even the neat carbon rows are just a way to draw it. Nitrogen, 78 % of the air, is left out. Real molecules move much faster and in all directions. Only a handful of atoms is shown. A real smelt takes far longer than these few seconds. The bowl is not drawn to scale.",
            "ru": "Порядок шагов верен. На каждом шаге сохраняется правильное число атомов каждого вида. Медь возникает твёрдой и плавится только выше 1085 °C. Размеры и цвета шариков выбраны для рисунка. Их места не показывают настоящее расположение атомов в малахите, оксиде меди или угле. Ровные ряды углерода тоже лишь способ его изобразить. Азот, составляющий 78 % воздуха, не показан. Настоящие молекулы движутся гораздо быстрее и во все стороны. Здесь показана лишь горстка атомов. Настоящая выплавка длится гораздо дольше этих нескольких секунд. Соотношения размеров чаши и её содержимого не соблюдены."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Where the grains come from",
        "ru": "Откуда берутся зёрна"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "At 1085 °C, the atoms in copper shake so much that the regular rows break up. That was melting in chapter two. In the liquid, atoms stay close together but have no fixed places.<a class=\"fn\" href=\"#s-melt\"></a> What happens when the liquid cools?",
        "ru": "При 1085 °C атомы меди дрожат так сильно, что правильные ряды распадаются. Так во второй главе происходило плавление. В жидкости атомы остаются рядом, но постоянных мест у них уже нет.<a class=\"fn\" href=\"#s-melt\"></a> Что будет при остывании?"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"dterm\">Freezing</span> means turning from liquid to solid. It happens in two steps. First, small groups of atoms line up in regular rows at many places in the liquid. Each small starting group is a [[nucleus|nucleus]]. In a mould, the first nuclei form mostly on the cold mould wall. Then each grows. Atoms from the liquid take places on its surface. Growth continues until no liquid is left.<a class=\"fn\" href=\"#s-casting\"></a><a class=\"fn\" href=\"#s-freezing\"></a>",
        "ru": "<span class=\"dterm\">Затвердевание</span> означает переход из жидкого состояния в твёрдое. Оно идёт в два шага. Сначала во многих местах жидкости небольшие группы атомов выстраиваются в правильные ряды. Такая начальная группа называется [[nucleus|зародышем]]. В форме первые зародыши появляются главным образом на её холодной стенке. Затем каждый зародыш растёт. Атомы из жидкости занимают места на его поверхности. Рост идёт, пока жидкости не останется.<a class=\"fn\" href=\"#s-casting\"></a><a class=\"fn\" href=\"#s-freezing\"></a>"
      }
    },
    {
      "type": "photo",
      "src": "copper-dendrites.jpg",
      "width": 1280,
      "height": 963,
      "alt": {
        "en": "Branching shapes in copper under a microscope, with a scale bar in the corner",
        "ru": "Ветвящиеся узоры в меди под микроскопом, в углу масштабная полоска"
      },
      "caption": {
        "en": "<p>Copper that froze from liquid, seen through a microscope. The growing crystals branched like trees; the model below draws them as simple circles. The scale bar in the corner is labelled in Russian and marks 25 micrometres, or 25 thousandths of a millimetre.</p> <p class=\"credit\">Photo: Andrew Egorov, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B8%D0%BA%D1%80%D0%BE%D1%81%D1%82%D1%80%D1%83%D0%BA%D1%82%D1%83%D1%80%D0%B0_%D0%BC%D0%B5%D0%B4%D0%B8_2_(microstructure_of_copper).jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Медь, затвердевшая из жидкости, под микроскопом. Растущие кристаллы ветвились, как деревья; в модели ниже они показаны простыми кругами. Масштабная полоска в углу подписана по-русски и обозначает 25 микрометров, то есть 25 тысячных долей миллиметра.</p> <p class=\"credit\">Фото: Andrew Egorov, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B8%D0%BA%D1%80%D0%BE%D1%81%D1%82%D1%80%D1%83%D0%BA%D1%82%D1%83%D1%80%D0%B0_%D0%BC%D0%B5%D0%B4%D0%B8_2_(microstructure_of_copper).jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Each starting group has its rows pointing in its own direction. When two growing crystals meet, their rows do not match. Each crystal is a grain. The place where they meet is a [[grain boundary|grain boundary]]. This is where the grains of chapter one come from.<a class=\"fn\" href=\"#s-casting\"></a>",
        "ru": "У каждой начальной группы ряды направлены по-своему. Когда два растущих кристалла встречаются, их ряды не совпадают. Каждый кристалл и есть зерно. Место встречи называется [[grain boundary|границей зёрен]]. Вот откуда берутся зёрна, знакомые по первой главе.<a class=\"fn\" href=\"#s-casting\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Copper that cools quickly ends up with many small grains. Slow cooling gives fewer, larger grains.<a class=\"fn\" href=\"#s-casting\"></a>",
        "ru": "У быстро остывшей меди много мелких зёрен. При медленном охлаждении зёрен меньше, и они крупнее.<a class=\"fn\" href=\"#s-casting\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Something strange happens to the temperature while the metal freezes. Liquid and solid are both present, and heat keeps leaving. Yet the temperature stays at 1085 °C for copper. The freezing itself gives off heat as atoms settle into rows. Only after the last liquid is gone does the temperature fall again.<a class=\"fn\" href=\"#s-freezing\"></a><a class=\"fn\" href=\"#s-openstax\"></a>",
        "ru": "Во время затвердевания с температурой происходит неожиданное. Жидкость и твёрдый металл существуют вместе. Тепло продолжает уходить. Но температура меди остаётся равной 1085 °C. Само затвердевание выделяет тепло, когда атомы занимают места в рядах. Температура снова падает лишь после того, как исчезнет последняя жидкость.<a class=\"fn\" href=\"#s-freezing\"></a><a class=\"fn\" href=\"#s-openstax\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-freeze",
      "title": {
        "en": "Lens. How grains grow",
        "ru": "Лупа. Как растут зёрна"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-freeze\"><div class=\"w-sub\"><span>atoms and temperature as copper cools</span></div><div class=\"freeze-grid\"><canvas id=\"z-canvas\"></canvas><canvas id=\"z-graph\"></canvas></div><div class=\"legend\"><span style=\"--c:var(--atom)\">atom in solid copper</span><span style=\"--c:var(--liquid)\">liquid atom / fast cooling curve</span><span style=\"--c:var(--air)\">slow cooling curve</span><span style=\"--c:var(--muted)\">shades help tell grains apart</span></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Copper temperature: <b id=\"z-temp\"></b></span><span>Grain count: <b id=\"z-grains\"></b></span></div><div class=\"controls\"><button id=\"z-melt\">Heat to melt</button><button id=\"z-slow\">Slow cooling</button><button id=\"z-fast\">Fast cooling</button><button class=\"ghost\" id=\"z-reset\">Start over</button></div><div class=\"caption\" id=\"z-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-freeze\"><div class=\"w-sub\"><span>атомы и температура при остывании меди</span></div><div class=\"freeze-grid\"><canvas id=\"z-canvas\"></canvas><canvas id=\"z-graph\"></canvas></div><div class=\"legend\"><span style=\"--c:var(--atom)\">атом в твёрдой меди</span><span style=\"--c:var(--liquid)\">атом в жидкости / кривая быстрого охлаждения</span><span style=\"--c:var(--air)\">кривая медленного охлаждения</span><span style=\"--c:var(--muted)\">оттенки помогают различать зёрна</span></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Температура меди: <b id=\"z-temp\"></b></span><span>Число зёрен: <b id=\"z-grains\"></b></span></div><div class=\"controls\"><button id=\"z-melt\">Нагреть до плавления</button><button id=\"z-slow\">Медленное охлаждение</button><button id=\"z-fast\">Быстрое охлаждение</button><button class=\"ghost\" id=\"z-reset\">Начать заново</button></div><div class=\"caption\" id=\"z-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The picture shows a view deep inside the metal. In a real casting, most crystals start at the mould wall. Melting breaks up the rows. As copper freezes, crystals start at separate points and grow. Each has its own row direction and becomes a grain. Quick cooling gives more, smaller grains.<a class=\"fn\" href=\"#s-casting\"></a> While liquid and solid are both present, the temperature stays at 1085 °C.<a class=\"fn\" href=\"#s-freezing\"></a> The model uses 3 starting points for slow cooling and 8 for quick cooling. These numbers were chosen by hand. The starting points were placed by hand at random. All appear at once and grow as circles at one speed. Real metal first cools a little below its freezing temperature, then warms back up as crystals start. That dip is missing from the graph.<a class=\"fn\" href=\"#s-casting\"></a> Shrinking is not shown: the liquid takes up as little space as the solid. The starting piece is a single crystal; a real piece has many grains. Folds in the rows are left out. The speeds were chosen to fit the process into seconds. The time axis has no units.",
            "ru": "На рисунке показана глубина металла. В настоящей отливке большинство кристаллов начинает расти у стенки формы. При плавлении ряды распадаются. При затвердевании кристаллы возникают в отдельных местах и растут. У каждого своё направление рядов; каждый становится зерном. Быстрое охлаждение даёт больше зёрен меньшего размера.<a class=\"fn\" href=\"#s-casting\"></a> Пока есть и жидкость, и твёрдая медь, температура остаётся равной 1085 °C.<a class=\"fn\" href=\"#s-freezing\"></a> В модели при медленном охлаждении 3 начальные точки роста, при быстром 8. Эти числа заданы вручную. Начальные точки расставлены вручную в случайных местах. Все кристаллы появляются одновременно и растут кругами с одной скоростью. Настоящий металл сначала остывает чуть ниже температуры затвердевания, а с появлением кристаллов нагревается обратно. Этот спад на графике пропущен.<a class=\"fn\" href=\"#s-casting\"></a> Сжатие не показано: жидкость занимает столько же места, сколько твёрдый металл. Начальный кусок состоит из одного кристалла; в настоящем куске много зёрен. Складки в рядах не показаны. Скорости выбраны так, чтобы всё заняло секунды. У оси времени нет единиц."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "Most metals take up less space as a solid than as a liquid. So they shrink as they freeze.<a class=\"fn\" href=\"#s-casting\"></a> There is another problem. Liquid metal can hold much gas <span class=\"dterm\">dissolved</span> in it, spread through the liquid rather than gathered in bubbles. Solid metal cannot hold as much. As it freezes, the gas comes out as bubbles. They remain as holes in the casting.<a class=\"fn\" href=\"#s-defects\"></a> Oxygen taken up from the air adds to the problem. In liquid copper it meets hydrogen and forms steam, which also leaves holes.<a class=\"fn\" href=\"#s-ueno\"></a>",
        "ru": "Большинство металлов в твёрдом состоянии занимает меньше места, чем в жидком. Поэтому при затвердевании металл сжимается.<a class=\"fn\" href=\"#s-casting\"></a> Есть и другая трудность. В жидком металле может быть много <span class=\"dterm\">растворённого газа</span>: он распределён по жидкости, а не собран в пузырьки. Твёрдый металл столько газа не удерживает. При затвердевании газ собирается в пузырьки. От них в отливке остаются отверстия.<a class=\"fn\" href=\"#s-defects\"></a> Кислород из воздуха усиливает эту трудность. В жидкой меди он соединяется с водородом и образует пар, который тоже оставляет пустоты.<a class=\"fn\" href=\"#s-ueno\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-gas",
      "title": {
        "en": "Example, step by step. How gas leaves a hole in a casting",
        "ru": "Пример по шагам. Как газ оставляет пустоту в отливке"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-gas\"><div class=\"w-sub\"><span id=\"g-count\"></span></div><canvas id=\"g-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--liquid)\">Liquid copper</span><span style=\"--c:var(--atom)\">Solid copper</span><span style=\"--c:var(--hydrogen)\">Gas atom</span><span style=\"--c:var(--clay)\">Mould wall</span></div><div class=\"controls\"><button class=\"ghost\" id=\"g-back\">Back</button><button id=\"g-next\">Next</button></div><div class=\"caption\" id=\"g-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-gas\"><div class=\"w-sub\"><span id=\"g-count\"></span></div><canvas id=\"g-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--liquid)\">Жидкая медь</span><span style=\"--c:var(--atom)\">Твёрдая медь</span><span style=\"--c:var(--hydrogen)\">Атом газа</span><span style=\"--c:var(--clay)\">Стенка формы</span></div><div class=\"controls\"><button class=\"ghost\" id=\"g-back\">Назад</button><button id=\"g-next\">Далее</button></div><div class=\"caption\" id=\"g-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Liquid metal can hold much more dissolved gas than solid metal. As the metal freezes, the gas comes out as bubbles, and they remain as holes.<a class=\"fn\" href=\"#s-defects\"></a> Simplified: the number and size of the atoms, and the flat edge of the solid moving from one wall. The picture moves the gas atoms that the solid cannot hold into the liquid beside it. This is the simplest way to draw the solid holding less gas, not a measured path. A real bubble is far larger than a few atoms. The shrinking of the metal is not shown.",
            "ru": "Жидкий металл может держать в себе гораздо больше растворённого газа, чем твёрдый. Когда металл твердеет, газ выходит пузырьками, и они остаются пустотами.<a class=\"fn\" href=\"#s-defects\"></a> Упрощено: число и размер атомов, ровный край твёрдой части, который идёт от одной стенки. Картинка переносит атомы газа, которым нет места в твёрдой части, в жидкость рядом с ней. Это самый простой способ нарисовать, что твёрдый металл держит меньше газа, а не измеренный путь. Настоящий пузырёк намного больше нескольких атомов. Усадка металла не показана."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "how-to-smelt-and-cast",
      "text": {
        "en": "How to smelt and cast well",
        "ru": "Как хорошо выплавить и отлить"
      },
      "kicker": {
        "en": "The craft",
        "ru": "Ремесло"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The rules now have reasons. Some keep the ore in the right gas. Others help liquid copper fill a mould and become solid without holes.",
        "ru": "Теперь у правил есть объяснение. Одни удерживают руду в нужном газе. Другие помогают жидкой меди заполнить форму и затвердеть без пустот."
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Getting copper from ore",
        "ru": "Как получить медь из руды"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Crush the ore small.</b> Keep pieces small, but do not grind them to dust. Dust blocks gas from passing through the ore and charcoal. The gas reaches only the surface of each piece. Smaller pieces expose more of the ore to it.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Keep the ore buried in deep charcoal.</b> Blow into the charcoal, not onto the ore. The ore needs carbon monoxide around it, without fresh oxygen.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-foll-second\"></a> When only melting copper, air can be blown from above onto the charcoal covering it.<a class=\"fn\" href=\"#s-foll-second\"></a> Keep the copper under charcoal: liquid copper takes up oxygen from air.<a class=\"fn\" href=\"#s-ueno\"></a></li> <li><b>Choose charcoal pieces of about the same size.</b> Small pieces have more surface to burn. But dust blocks the air. Very large pieces let air pass without using up its oxygen.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Blow steadily.</b> In the casting experiment, the first hour went on learning to keep the air even.<a class=\"fn\" href=\"#s-axes\"></a> While the smelting fire runs, the air supply is the smelter’s only control.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Keep earth out of the charcoal.</b> Earth melts into glass. This cools the fire and leaves patches where nothing burns.<a class=\"fn\" href=\"#s-axes\"></a></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Мелко раздроби руду.</b> Кусочки должны быть мелкими, но не превращай их в пыль. Пыль мешает газу проходить через руду и уголь. Газ действует только на поверхности каждого куска. У мелких кусочков больше руды доступно газу.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Держи руду в глубине толстого слоя угля.</b> Дуй в уголь, а не на руду. Её должен окружать угарный газ без свежего кислорода.<a class=\"fn\" href=\"#s-foll-first\"></a><a class=\"fn\" href=\"#s-foll-second\"></a> При простом плавлении меди можно дуть сверху на уголь, который её покрывает.<a class=\"fn\" href=\"#s-foll-second\"></a> Медь должна оставаться под углём: жидкая медь поглощает кислород из воздуха.<a class=\"fn\" href=\"#s-ueno\"></a></li> <li><b>Бери уголь кусками примерно одного размера.</b> У мелких кусков больше поверхности для горения. Но пыль мешает воздуху проходить. Между слишком крупными кусками воздух проходит, не израсходовав кислород.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Дуй ровно.</b> В опыте с литьём первый час ушёл на то, чтобы научиться подавать воздух равномерно.<a class=\"fn\" href=\"#s-axes\"></a> Пока идёт выплавка, подача воздуха остаётся единственным способом управлять огнём.<a class=\"fn\" href=\"#s-foll-second\"></a></li> <li><b>Не допускай земли в уголь.</b> Земля плавится в стекло. От этого огонь остывает, а в нём остаются места, где ничего не горит.<a class=\"fn\" href=\"#s-axes\"></a></li> </ul>"
      }
    },
    {
      "type": "widget",
      "id": "w-beds",
      "title": {
        "en": "Picture. Charcoal dust, even pieces and large lumps",
        "ru": "Картинка. Угольная пыль, ровные куски и крупные комья"
      },
      "caption": {
        "en": "In dust there are no gaps, and the air cannot get in. Between pieces of about one size, the air finds its way. It passes a lot of charcoal surface, and its oxygen is used up on the way. Between very large pieces the gaps are wide, and the air goes through with its oxygen still in it.",
        "ru": "В пыли нет промежутков, и воздух не может в неё войти. Между кусками примерно одного размера воздух находит дорогу. Он проходит мимо большой поверхности угля, и кислород по пути расходуется. Между очень крупными кусками промежутки широкие, и воздух проходит насквозь, сохранив кислород."
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-beds\"><div class=\"w-sub\"><span>air is blown in from below</span></div><div class=\"trio\"><div><h4>Dust</h4><canvas id=\"q-dust\"></canvas></div><div><h4>Pieces of about one size</h4><canvas id=\"q-even\"></canvas></div><div><h4>Very large pieces</h4><canvas id=\"q-big\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--carbon)\">Charcoal</span><span style=\"--c:var(--oxygen)\">Air with its oxygen</span><span style=\"--c:var(--muted)\">Gas after the oxygen is used up</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-beds\"><div class=\"w-sub\"><span>воздух вдувают снизу</span></div><div class=\"trio\"><div><h4>Пыль</h4><canvas id=\"q-dust\"></canvas></div><div><h4>Куски примерно одного размера</h4><canvas id=\"q-even\"></canvas></div><div><h4>Очень крупные куски</h4><canvas id=\"q-big\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--carbon)\">Древесный уголь</span><span style=\"--c:var(--oxygen)\">Воздух с кислородом</span><span style=\"--c:var(--muted)\">Газ, в котором кислород израсходован</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Small pieces have more surface to burn, dust blocks the air, and very large pieces let air pass without using up its oxygen.<a class=\"fn\" href=\"#s-foll-second\"></a> Simplified: the picture is flat, and the size and number of the pieces were chosen by hand. The air is drawn coming from below. The place where the oxygen runs out was set by hand.",
            "ru": "У мелких кусков больше поверхности для горения, пыль не пропускает воздух, а очень крупные куски пропускают воздух, не израсходовав его кислород.<a class=\"fn\" href=\"#s-foll-second\"></a> Упрощено: картинка плоская, размер и число кусков выбраны вручную. Воздух нарисован идущим снизу. Место, где кончается кислород, задано вручную."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Making a sound casting",
        "ru": "Как получить плотную отливку"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Dry the mould.</b> Moisture reacts with hot metal and makes hydrogen. It dissolves in the liquid and leaves holes when the metal freezes.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Do not heat the liquid more than needed.</b> Hotter metal holds more gas. But it also flows further before it freezes. The caster has to find a middle point.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Warm the mould.</b> In a cold mould, metal can freeze before it fills the shape. This fault is called a [[misrun|misrun]].<a class=\"fn\" href=\"#s-defects\"></a> In the experiment, the mould was warmed beside the furnace for the second pour.<a class=\"fn\" href=\"#s-axes\"></a></li> <li><b>Pour in one smooth stream.</b> Splashing mixes air into the metal.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Hold back charcoal and dirt.</b> In the experiment, a second stick kept charcoal away from the crucible’s lip. When a heavy crucible needed both hands, charcoal blocked the pour.<a class=\"fn\" href=\"#s-axes\"></a> Slag or dirt caught in the metal makes weak spots.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Leave a pocket of extra liquid metal above the object.</b> This pocket is a [[reservoir|reservoir]]. Pure metal freezes from the mould walls inward. Shrinking leaves a hollow where the last liquid was. The reservoir must freeze last. It feeds liquid into the shrinking object, so the hollow ends up in the reservoir. Cut that part off afterwards and melt it again.<a class=\"fn\" href=\"#s-casting\"></a></li> <li><b>Match the crucible to the fire.</b> The fire must heat all the copper. In the experiment, a crucible that was too wide still had a ring of solid copper around its wall after three hours.<a class=\"fn\" href=\"#s-axes\"></a></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Высуши форму.</b> Влага реагирует с горячим металлом, и появляется водород. Он растворяется в жидкости, а при затвердевании оставляет пустоты.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Не нагревай жидкий металл сильнее, чем нужно.</b> Чем он горячее, тем больше газа удерживает. Зато до затвердевания он успевает протечь дальше. Мастеру приходится искать середину.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Прогрей форму.</b> В холодной форме металл может застыть, не успев её заполнить. Такой изъян называется [[misrun|недоливом]].<a class=\"fn\" href=\"#s-defects\"></a> В опыте для второй заливки форму прогрели рядом с горном.<a class=\"fn\" href=\"#s-axes\"></a></li> <li><b>Лей одной ровной струёй.</b> Брызги затягивают воздух в металл.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Не пускай уголь и грязь в форму.</b> В опыте второй палкой отодвигали уголь от края тигля. Когда тяжёлый тигель приходилось держать двумя руками, уголь мешал лить.<a class=\"fn\" href=\"#s-axes\"></a> Шлак или грязь, застрявшие в металле, становятся слабыми местами.<a class=\"fn\" href=\"#s-defects\"></a></li> <li><b>Оставь над вещью запас жидкого металла.</b> Такая дополнительная полость называется [[reservoir|прибылью]]. Чистый металл твердеет от стенок формы внутрь. Из-за сжатия там, где была последняя жидкость, остаётся пустота. Прибыль должна затвердеть последней. Она подаёт жидкость в сжимающуюся отливку, и пустота оказывается в прибыли. Потом эту часть отрезают и снова плавят.<a class=\"fn\" href=\"#s-casting\"></a></li> <li><b>Подбери тигель под размер огня.</b> Огонь должен прогреть всю медь. В опыте слишком широкий тигель даже через три часа сохранял у стенки кольцо нерасплавленной меди.<a class=\"fn\" href=\"#s-axes\"></a></li> </ul>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<b>What good work looks like.</b> Metal fills every corner of the shape. The surface is dense, not full of holes like a sponge. In the experiment, the first castings were spongy. The last was the most solid.<a class=\"fn\" href=\"#s-axes\"></a> The object itself has no hollow left by shrinking.<a class=\"fn\" href=\"#s-casting\"></a>",
        "ru": "<b>Как выглядит хорошая работа.</b> Металл дошёл до каждого угла формы. Поверхность плотная, а не дырчатая, как губка. В опыте первые отливки были губчатыми. Последняя получилась самой плотной.<a class=\"fn\" href=\"#s-axes\"></a> В самой вещи нет пустоты от сжатия.<a class=\"fn\" href=\"#s-casting\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-cast",
      "title": {
        "en": "Experiment 3. Cast without holes",
        "ru": "Опыт 3. Отливка без пустот"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-cast\"><div class=\"w-sub\"><span>inside an axe mould</span></div><canvas id=\"k-canvas\"></canvas><div class=\"options\"><span>Is the mould dry?</span><div class=\"seg\" id=\"k-damp\"><button data-value=\"yes\" class=\"on\">Still damp</button><button data-value=\"no\">Fully dry</button></div><span>Is the mould warm?</span><div class=\"seg\" id=\"k-warm\"><button data-value=\"no\" class=\"on\">Not warmed</button><button data-value=\"yes\">Warmed first</button></div><span>How hot is the copper?</span><div class=\"seg\" id=\"k-hot\"><button data-value=\"no\" class=\"on\">Only just liquid</button><button data-value=\"yes\">Heated much further</button></div><span>Extra metal above</span><div class=\"seg\" id=\"k-riser\"><button data-value=\"no\" class=\"on\">Without reservoir</button><button data-value=\"yes\">With reservoir</button></div></div><div class=\"controls\"><button id=\"k-pour\">Pour copper</button></div><div class=\"caption\" id=\"k-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-cast\"><div class=\"w-sub\"><span>разрез формы для топора</span></div><canvas id=\"k-canvas\"></canvas><div class=\"options\"><span>Высохла ли форма?</span><div class=\"seg\" id=\"k-damp\"><button data-value=\"yes\" class=\"on\">Ещё сырая</button><button data-value=\"no\">Полностью сухая</button></div><span>Прогрета ли форма?</span><div class=\"seg\" id=\"k-warm\"><button data-value=\"no\" class=\"on\">Без прогрева</button><button data-value=\"yes\">С прогревом</button></div><span>Как нагрета медь?</span><div class=\"seg\" id=\"k-hot\"><button data-value=\"no\" class=\"on\">Только расплавилась</button><button data-value=\"yes\">Сильно перегрета</button></div><span>Запас металла сверху</span><div class=\"seg\" id=\"k-riser\"><button data-value=\"no\" class=\"on\">Без прибыли</button><button data-value=\"yes\">С прибылью</button></div></div><div class=\"controls\"><button id=\"k-pour\">Залить медь</button></div><div class=\"caption\" id=\"k-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The causes of the faults are real: a cold mould can stop the flow too soon, moisture and excess heat can leave gas holes, and shrinking metal needs extra liquid from a reservoir.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-casting\"></a> Metal freezes from the mould walls inward. The hollow forms where the last liquid was. A reservoir works only if it freezes last. Here each switch offers just two choices; real conditions vary by degree. The number, size and position of holes and the shape of the hollow were chosen by hand. Hotter metal always fills a cold mould in this model; that is not a rule for every casting. The mould is shown as one block cut through. Freezing is shortened to seconds.",
            "ru": "Причины изъянов настоящие: холодная форма может слишком рано остановить поток, влага и лишний нагрев могут оставлять газовые пустоты, а сжимающемуся металлу нужна добавочная жидкость из прибыли.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-casting\"></a> Металл твердеет от стенок формы внутрь. Пустота возникает там, где была последняя жидкость. Прибыль помогает лишь тогда, когда твердеет последней. Здесь у каждого переключателя всего два положения; в настоящем литье каждое условие меняется постепенно. Число, размер и места отверстий, а также очертания пустоты заданы вручную. Более горячий металл в этой модели всегда заполняет холодную форму; это не правило для любого литья. Форма показана одним блоком в разрезе. Затвердевание сокращено до секунд."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "more-copper-but-still-soft",
      "text": {
        "en": "More copper, but still soft",
        "ru": "Меди больше, но она всё ещё мягкая"
      },
      "kicker": {
        "en": "Step 5 · What it made possible, and what stood in the way",
        "ru": "Шаг 5 · Что это дало и что мешало"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The limit of chapter two is gone. Metal can come from stone. There is far more green stone than native copper. Copper is mainly found joined with other kinds of atoms in stones. Only occasionally is it found as native metal.<a class=\"fn\" href=\"#s-smelting\"></a>",
        "ru": "Ограничение второй главы снято. Металл можно получить из камня. Зелёного камня гораздо больше, чем самородной меди. В основном медь встречается в камнях, соединённая с атомами других видов. Самородный металл попадается лишь изредка.<a class=\"fn\" href=\"#s-smelting\"></a>"
      }
    },
    {
      "type": "photo",
      "src": "copper-flat-axe.jpg",
      "width": 1280,
      "height": 1095,
      "alt": {
        "en": "Two views of a flat axe with centimetre scales along the edges",
        "ru": "Две стороны плоского топора с сантиметровыми шкалами по краям"
      },
      "caption": {
        "en": "<p>Both faces of a flat axe found in England, probably copper, dated to about 2400–2100 BCE. It was probably cast in a one-piece open mould and has the same simple shape as the much earlier cast copper axes of south-eastern Europe. The scales along the edges are in centimetres.</p> <p class=\"credit\">Photo: The Portable Antiquities Scheme, photo by Stuart Noon, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Probably_a_copper_axe_dating_to_the_Chalcolithic_(Copper_Age)_also_known_as_the_early_Bronze_Age_2,400_to_2,100_BC._(FindID_476288).jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Обе стороны плоского топора, найденного в Англии, вероятно медного, около 2400–2100 годов до н. э. Его, вероятно, отлили в цельной открытой форме; по простой форме он похож на гораздо более ранние литые медные топоры юго-востока Европы. Шкалы по краям даны в сантиметрах.</p> <p class=\"credit\">Фото: The Portable Antiquities Scheme, фото: Stuart Noon, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Probably_a_copper_axe_dating_to_the_Chalcolithic_(Copper_Age)_also_known_as_the_early_Bronze_Age_2,400_to_2,100_BC._(FindID_476288).jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Small pieces can be melted together into a large one. A broken object need not be lost. Chapter two’s annealing cannot heal a crack. Melting and casting again give the copper another use, just as scraps cut off a casting can be melted again.<a class=\"fn\" href=\"#s-casting\"></a> A shape can be made in a mould and repeated.",
        "ru": "Мелкие кусочки можно сплавить в один большой. Сломанную вещь не обязательно терять. Отжиг из второй главы не залечит трещину. Зато медь можно расплавить и отлить заново, как переплавляют обрезки отливки.<a class=\"fn\" href=\"#s-casting\"></a> Заданную в форме вещь можно повторить."
      }
    },
    {
      "type": "text",
      "html": {
        "en": "New skills join the smith’s work. Someone must find ore, make charcoal, and make crucibles and moulds. Working metal now depends on several other crafts.<a class=\"fn\" href=\"#s-axes\"></a>",
        "ru": "К работе кузнеца добавляются новые умения. Нужно найти руду, приготовить уголь, сделать тигли и формы. Работа с металлом теперь зависит от нескольких других ремёсел.<a class=\"fn\" href=\"#s-axes\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Yet for a long time, little changed. Stone tools stayed in the majority through the Copper Age.<a class=\"fn\" href=\"#s-chalc\"></a> Early copper tools were probably no better than good tools made of <span class=\"dterm\">flint</span>, a stone used for tools.<a class=\"fn\" href=\"#s-foll-first\"></a> Large-scale smelting came much later, in the fourth to third millennium BCE. It used [[shaft furnace|shaft furnaces]], tall hollow furnaces filled with ore and charcoal.<a class=\"fn\" href=\"#s-foll-second\"></a></span>",
        "ru": "<span class=\"history\">И всё же долгое время менялось немногое. На протяжении медного века большинство орудий оставались каменными.<a class=\"fn\" href=\"#s-chalc\"></a> Первые медные орудия, вероятно, были не лучше хороших орудий из <span class=\"dterm\">кремня</span>, камня для изготовления инструментов.<a class=\"fn\" href=\"#s-foll-first\"></a> Выплавка в большом количестве началась гораздо позже, в четвёртом–третьем тысячелетиях до н. э. Для неё служили [[shaft furnace|шахтные печи]], высокие полые печи, заполненные рудой и углём.<a class=\"fn\" href=\"#s-foll-second\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Clean cast copper is about as soft as annealed copper. Copper that took up oxygen while liquid becomes somewhat harder and more brittle.<a class=\"fn\" href=\"#s-kienlin\"></a> To harden it, people still need the hammer from chapter one. And gas holes make pure copper hard to cast cleanly.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-axes\"></a> In chapter four, people mix copper with a second metal. The mixture turns out harder than either metal alone.",
        "ru": "Чистая литая медь примерно такая же мягкая, как отожжённая. Если жидкая медь поглотила кислород, после затвердевания она немного твёрже и более хрупкая.<a class=\"fn\" href=\"#s-kienlin\"></a> Чтобы её упрочнить, по-прежнему нужен молот из первой главы. А газовые пустоты мешают получить плотную отливку из чистой меди.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-axes\"></a> В четвёртой главе люди смешают медь со вторым металлом. Смесь окажется твёрже каждого из них по отдельности."
      }
    },
    {
      "type": "recap",
      "title": {
        "en": "Remember",
        "ru": "Что запомнить"
      },
      "items": [
        {
          "en": "Smelting gets metal out of ore. Melting only turns a solid into a liquid. Melted ore is still ore.",
          "ru": "Выплавка даёт металл из руды. Плавление только превращает твёрдое вещество в жидкость. Расплавленная руда остаётся рудой."
        },
        {
          "en": "Charcoal, moving air and walls make a fire hotter. The ore must stay deep in charcoal, away from fresh oxygen.",
          "ru": "Уголь, поток воздуха и стенки усиливают жар. Руда должна оставаться в глубине угля, без свежего кислорода."
        },
        {
          "en": "Heat turns malachite into black copper oxide. Carbon monoxide takes oxygen from the oxide. Solid copper particles form first. They can then melt above 1085 °C.",
          "ru": "От нагрева малахит становится чёрным оксидом меди. Угарный газ отнимает у оксида кислород. Сначала возникают твёрдые частицы меди. Выше 1085 °C они могут расплавиться."
        },
        {
          "en": "As liquid copper freezes, crystals grow and meet to form grains. Fast cooling gives small grains. The temperature stays at 1085 °C while freezing gives off heat.",
          "ru": "При затвердевании жидкой меди кристаллы растут и встречаются, образуя зёрна. Быстрое охлаждение даёт мелкие зёрна. Пока затвердевание выделяет тепло, температура остаётся равной 1085 °C."
        },
        {
          "en": "A dry, warm mould helps avoid holes and an unfinished shape. Extra liquid in a reservoir fills the space left by shrinking metal.",
          "ru": "Сухая прогретая форма помогает избежать пустот и недолива. Запас жидкости в прибыли заполняет место, которое освобождается при сжатии металла."
        },
        {
          "en": "Metal from ore removes the limit set by the size of a nugget. Small pieces and broken objects can be melted again. But cast copper is still soft.",
          "ru": "Медь из руды снимает ограничение размером самородка. Мелкие куски и сломанные вещи можно переплавить. Но литая медь всё ещё мягкая."
        }
      ]
    },
    {
      "type": "words",
      "keys": [
        "ore",
        "smelting",
        "charcoal",
        "crucible",
        "fire clay",
        "slag",
        "mould",
        "casting",
        "reduction",
        "co, carbon monoxide",
        "h, hydrogen",
        "malachite",
        "azurite",
        "blowpipe",
        "bellows",
        "prills",
        "copper age",
        "furnace",
        "lost-wax casting",
        "nitrogen",
        "nucleus",
        "grain boundary",
        "dissolved gas",
        "misrun",
        "reservoir",
        "shaft furnace"
      ]
    },
    {
      "type": "h",
      "id": "quiz",
      "text": {
        "en": "Check your understanding · 8 questions",
        "ru": "Проверь себя · 8 вопросов"
      }
    },
    {
      "type": "quiz",
      "id": "q1",
      "q": {
        "en": "Why does simply melting ore not give copper metal?",
        "ru": "Почему простое плавление руды не даёт металлическую медь?"
      },
      "options": [
        {
          "en": "Copper atoms are still held by atoms of other kinds.",
          "ru": "Атомы меди по-прежнему связаны с атомами других видов."
        },
        {
          "en": "Liquid stone has no atoms.",
          "ru": "У жидкого камня нет атомов."
        },
        {
          "en": "Copper can only exist as a solid.",
          "ru": "Медь бывает только твёрдой."
        }
      ],
      "answer": 0,
      "explain": {
        "en": "Melting changes solid to liquid. Smelting frees the copper from the other kinds of atoms. Section: “Copper hidden in green stone”.",
        "ru": "Плавление превращает твёрдое в жидкое. Выплавка освобождает медь от атомов других видов. Раздел: «Медь в зелёном камне»."
      }
    },
    {
      "type": "quiz",
      "id": "q2",
      "q": {
        "en": "Ore sits on top of an open charcoal fire. Why might blowing harder still fail to make copper?",
        "ru": "Руда лежит сверху на открытом огне из древесного угля. Почему усиленное дутьё может не дать меди?"
      },
      "options": [
        {
          "en": "Moving air always cools charcoal.",
          "ru": "Поток воздуха всегда охлаждает уголь."
        },
        {
          "en": "The ore needs fresh oxygen all around it.",
          "ru": "Руде нужен свежий кислород со всех сторон."
        },
        {
          "en": "Heat alone is not enough. The ore needs carbon monoxide away from fresh oxygen.",
          "ru": "Одного жара мало. Руде нужен угарный газ без свежего кислорода."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "A deep bed uses up oxygen near the air supply. Inside it, carbon monoxide forms and takes oxygen from the ore. Section: “What charcoal does”.",
        "ru": "Толстый слой угля расходует кислород возле места подачи воздуха. Внутри получается угарный газ, который отнимает кислород у руды. Раздел: «Что делает уголь»."
      }
    },
    {
      "type": "quiz",
      "id": "q3",
      "q": {
        "en": "Copper has begun to form on the ore below 1085 °C. What is it like?",
        "ru": "При температуре ниже 1085 °C на руде начала появляться медь. Какая она?"
      },
      "options": [
        {
          "en": "Liquid drops, because all new metal is liquid.",
          "ru": "Жидкие капли, ведь новый металл всегда жидкий."
        },
        {
          "en": "Small solid particles that can melt if heated further.",
          "ru": "Маленькие твёрдые частицы, которые могут расплавиться при дальнейшем нагреве."
        },
        {
          "en": "It must still be green stone.",
          "ru": "Это пока обязательно зелёный камень."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Reduction can free copper before the temperature is high enough to melt it. Section: “What charcoal does”.",
        "ru": "Восстановление может освободить медь до того, как станет достаточно жарко для её плавления. Раздел: «Что делает уголь»."
      }
    },
    {
      "type": "quiz",
      "id": "q4",
      "q": {
        "en": "A casting keeps losing heat, but its temperature stays at 1085 °C. Why?",
        "ru": "Отливка теряет тепло, а температура остаётся равной 1085 °C. Почему?"
      },
      "options": [
        {
          "en": "It has stopped losing heat.",
          "ru": "Тепло перестало уходить."
        },
        {
          "en": "All the copper is already solid.",
          "ru": "Вся медь уже твёрдая."
        },
        {
          "en": "Copper is freezing, and atoms settling into rows give off heat.",
          "ru": "Медь твердеет, и атомы, занимая места в рядах, выделяют тепло."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "Liquid and solid are both present. The temperature falls again after the last liquid has frozen. Section: “Where the grains come from”.",
        "ru": "Жидкость и твёрдая медь существуют вместе. Температура снова упадёт, когда затвердеет последняя жидкость. Раздел: «Откуда берутся зёрна»."
      }
    },
    {
      "type": "quiz",
      "id": "q5",
      "q": {
        "en": "Quick cooling gives many growing crystals. Why are the final grains small?",
        "ru": "При быстром охлаждении растёт много кристаллов. Почему зёрна получаются мелкими?"
      },
      "options": [
        {
          "en": "The metal is shared among many crystals, each ending where it meets its neighbours.",
          "ru": "Металл делится между многими кристаллами. Каждый заканчивается там, где встретился с соседями."
        },
        {
          "en": "Cooling removes copper atoms from the casting.",
          "ru": "При охлаждении отливка теряет атомы меди."
        },
        {
          "en": "The atoms themselves become smaller.",
          "ru": "Сами атомы становятся мельче."
        }
      ],
      "answer": 0,
      "explain": {
        "en": "Each growing crystal becomes a grain. Many crystals meeting divide the copper into many small grains. Section: “Where the grains come from”.",
        "ru": "Каждый растущий кристалл становится зерном. Множество встретившихся кристаллов делит медь на множество мелких зёрен. Раздел: «Откуда берутся зёрна»."
      }
    },
    {
      "type": "quiz",
      "id": "q6",
      "q": {
        "en": "Why can a damp mould leave holes even when metal fills the whole shape?",
        "ru": "Почему сырая форма может оставить пустоты, даже если металл заполнил её целиком?"
      },
      "options": [
        {
          "en": "Water turns the copper back into malachite.",
          "ru": "Вода превращает медь обратно в малахит."
        },
        {
          "en": "Moisture can make hydrogen, which enters the liquid and comes out as bubbles during freezing.",
          "ru": "Из-за влаги может появиться водород. Он попадает в жидкость, а при затвердевании выходит пузырьками."
        },
        {
          "en": "Damp clay prevents crystals from forming.",
          "ru": "Сырая глина мешает образованию кристаллов."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "The solid cannot hold as much gas as the liquid. Bubbles leave holes in the casting. Section: “Making a sound casting”.",
        "ru": "Твёрдый металл удерживает меньше газа, чем жидкий. От пузырьков в отливке остаются пустоты. Раздел: «Как получить плотную отливку»."
      }
    },
    {
      "type": "quiz",
      "id": "q7",
      "q": {
        "en": "A reservoir feeds liquid into a shrinking casting and freezes last. Where does the hollow end up?",
        "ru": "Прибыль подаёт жидкость в сжимающуюся отливку и твердеет последней. Где останется пустота?"
      },
      "options": [
        {
          "en": "In the middle of the object.",
          "ru": "В середине самой вещи."
        },
        {
          "en": "In the reservoir, which is cut off afterwards.",
          "ru": "В прибыли, которую потом отрежут."
        },
        {
          "en": "Nowhere, because the metal no longer shrinks.",
          "ru": "Нигде, потому что металл больше не сжимается."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "The extra liquid fills the space in the object. The last liquid, and then the hollow, is in the reservoir. Section: “Making a sound casting”.",
        "ru": "Запас жидкости заполняет место в самой вещи. Последняя жидкость, а затем и пустота остаются в прибыли. Раздел: «Как получить плотную отливку»."
      }
    },
    {
      "type": "quiz",
      "id": "q8",
      "q": {
        "en": "Why not make the liquid copper much hotter to help it fill every corner?",
        "ru": "Почему бы не нагреть жидкую медь намного сильнее, чтобы она дошла до каждого угла?"
      },
      "options": [
        {
          "en": "Hotter copper will not flow.",
          "ru": "Горячая медь не течёт."
        },
        {
          "en": "Hotter copper cannot freeze.",
          "ru": "Горячая медь не может затвердеть."
        },
        {
          "en": "It flows further, but it can also hold more gas and leave more holes.",
          "ru": "Она протечёт дальше, но сможет удержать больше газа и оставить больше пустот."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "The caster needs enough heat to fill the mould without taking in more gas than necessary. Warming the mould also helps prevent early freezing. Section: “Making a sound casting”.",
        "ru": "Жара должно хватить для заполнения формы, но лишний газ не нужен. Прогрев формы тоже помогает металлу не застыть раньше времени. Раздел: «Как получить плотную отливку»."
      }
    },
    {
      "type": "h",
      "id": "sources",
      "text": {
        "en": "Sources",
        "ru": "Источники"
      }
    },
    {
      "type": "sources",
      "items": [
        {
          "id": "s-foll-first",
          "html": {
            "en": "First smelting and casting; Belovode; the disputed smelting claim at Yumuktepe; uncertain discovery; crucibles, gases and solid copper; early slag; comparison with flint tools: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_3.html\">H. Föll, Iron, Steel and Swords, Smelting Copper – The First</a>.",
            "ru": "Первые выплавка и литьё; Беловоде; спорное предположение о выплавке в Юмуктепе; неизвестный путь открытия; тигли, газы и твёрдая медь; ранний шлак; сравнение с кремнёвыми орудиями: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_3.html\">H. Föll, Iron, Steel and Swords, Smelting Copper – The First</a>."
          }
        },
        {
          "id": "s-foll-second",
          "html": {
            "en": "Heat, charcoal and air supply; blowpipes, bellows and the Egyptian picture; bowl smelting and surface reduction; copper crystals; copper in Faynan slag and modern smelting failures; shaft furnaces: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_4.html\">H. Föll, Iron, Steel and Swords, Smelting Copper – The Second</a>. The advice to crush the ore small is the textbook author's inference from the surface reaction.",
            "ru": "Жар, уголь и воздух; трубки, мехи и египетское изображение; выплавка в чаше и восстановление на поверхности; кристаллы меди; медь в шлаке Файнана и современные неудачи выплавки; шахтные печи: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_4.html\">H. Föll, Iron, Steel and Swords, Smelting Copper – The Second</a>. Совет мелко дробить руду является выводом автора учебника из реакции на поверхности."
          }
        },
        {
          "id": "s-foll-native",
          "html": {
            "en": "Native copper found together with and inside malachite and azurite: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_2.html\">H. Föll, Iron, Steel and Swords</a>.",
            "ru": "Самородная медь рядом с малахитом и азуритом и внутри них: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/backbone/ra_1_2.html\">H. Föll, Iron, Steel and Swords</a>."
          }
        },
        {
          "id": "s-ideas",
          "html": {
            "en": "No writing from the first smelters; the four elements; Aristotle and metals “ripening” in the earth; attempts to turn lead into gold: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/illustr/sa_1_1.html\">H. Föll, Iron, Steel and Swords, The Seven Metals of Antiquity</a>.",
            "ru": "Отсутствие записей первых мастеров; четыре стихии; Аристотель и «созревание» металлов в земле; попытки превратить свинец в золото: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/illustr/sa_1_1.html\">H. Föll, Iron, Steel and Swords, The Seven Metals of Antiquity</a>."
          }
        },
        {
          "id": "s-axes",
          "html": {
            "en": "Casting copper axes with Copper Age means: the clay-lined pit, bag bellows, melting times, wooden tongs and willow shoot, clay and sand moulds, missing ancient moulds, practical failures and improvements, and the many crafts involved: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/copper_axes_cast_experiment.pdf\">Report on actualistic casting pre-experiments, Historical Metallurgy Society</a>. The report describes gripping the crucible with wooden tongs and pouring. The explanation that water in fresh wood protects the tongs and the shoot is the textbook author’s inference.",
            "ru": "Литьё медных топоров средствами медного века: яма с глиной, мешочные мехи, время плавления, деревянные щипцы и ивовый прут, формы из глины и песка, отсутствие древних форм, неудачи и улучшения в работе, связь разных ремёсел: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/copper_axes_cast_experiment.pdf\">Report on actualistic casting pre-experiments, Historical Metallurgy Society</a>. В отчёте описано, как тигель захватывают деревянными щипцами и выливают медь. Объяснение, что вода в свежем дереве защищает щипцы и прут, является выводом автора учебника."
          }
        },
        {
          "id": "s-smelting",
          "html": {
            "en": "Smelting and melting; the heat a campfire lacks; copper mainly occurring in minerals rather than as native metal: <a href=\"https://en.wikipedia.org/wiki/Smelting\">Wikipedia, Smelting</a>.",
            "ru": "Выплавка и плавление; нехватка жара в костре; медь преимущественно в составе минералов, а не в самородном виде: <a href=\"https://en.wikipedia.org/wiki/Smelting\">Wikipedia, Smelting</a>."
          }
        },
        {
          "id": "s-malachite",
          "html": {
            "en": "Malachite as a green pigment since antiquity; its formula and heating to black copper oxide: <a href=\"https://en.wikipedia.org/wiki/Malachite\">Wikipedia, Malachite</a>.",
            "ru": "Малахит как зелёный пигмент с древности; его формула и превращение при нагреве в чёрный оксид меди: <a href=\"https://en.wikipedia.org/wiki/Malachite\">Wikipedia, Malachite</a>."
          }
        },
        {
          "id": "s-chalc",
          "html": {
            "en": "The oldest securely dated evidence of copper smelting at Belovode, about 5000 BCE: <a href=\"https://en.wikipedia.org/wiki/Chalcolithic\">Wikipedia, Chalcolithic</a>.",
            "ru": "Самые ранние надёжно датированные следы выплавки меди в Беловоде, около 5000 года до н. э.: <a href=\"https://en.wikipedia.org/wiki/Chalcolithic\">Wikipedia, Chalcolithic</a>."
          }
        },
        {
          "id": "s-charcoal",
          "html": {
            "en": "Making charcoal with little air; its carbon content, pores, response to air flow and burning above 1100 °C: <a href=\"https://en.wikipedia.org/wiki/Charcoal\">Wikipedia, Charcoal</a>.",
            "ru": "Получение угля почти без воздуха; углерод, поры, влияние потока воздуха и горение выше 1100 °C: <a href=\"https://en.wikipedia.org/wiki/Charcoal\">Wikipedia, Charcoal</a>."
          }
        },
        {
          "id": "s-crucible",
          "html": {
            "en": "Early wide, shallow clay crucibles in eastern Europe and Iran; heating from above with blowpipes; ordinary pottery clay without special heat resistance: <a href=\"https://en.wikipedia.org/wiki/Crucible\">Wikipedia, Crucible</a>.",
            "ru": "Ранние широкие неглубокие глиняные тигли Восточной Европы и Ирана; нагрев сверху с помощью трубок; обычная гончарная глина без особой стойкости к жару: <a href=\"https://en.wikipedia.org/wiki/Crucible\">Wikipedia, Crucible</a>."
          }
        },
        {
          "id": "s-lostwax",
          "html": {
            "en": "Lost-wax casting; gold objects from Varna among the oldest examples, 4550–4450 BCE: <a href=\"https://en.wikipedia.org/wiki/Lost-wax_casting\">Wikipedia, Lost-wax casting</a>.",
            "ru": "Литьё по выплавляемой модели; золотые вещи из Варны среди самых ранних примеров, 4550–4450 годы до н. э.: <a href=\"https://en.wikipedia.org/wiki/Lost-wax_casting\">Wikipedia, Lost-wax casting</a>."
          }
        },
        {
          "id": "s-casting",
          "html": {
            "en": "Crystal starts and growth; cooling speed and grain size; shrinkage, reservoirs and remelting scraps: <a href=\"https://en.wikipedia.org/wiki/Casting_(metalworking)\">Wikipedia, Casting (metalworking)</a>. Linking each growing crystal to the grains of chapter one is the textbook author’s inference. The use of remelting to recover a cracked object, unlike annealing in chapter two, is also the textbook author’s inference from the reuse of casting scraps.",
            "ru": "Зарождение и рост кристаллов; скорость охлаждения и размер зёрен; сжатие, прибыли и переплавка обрезков: <a href=\"https://en.wikipedia.org/wiki/Casting_(metalworking)\">Wikipedia, Casting (metalworking)</a>. Связь каждого растущего кристалла с зёрнами из первой главы является выводом автора учебника. Возможность переплавить треснувшую вещь, которую не исправить отжигом из второй главы, также является выводом автора учебника из повторного использования обрезков литья."
          }
        },
        {
          "id": "s-defects",
          "html": {
            "en": "Gas dissolved in liquid metal and holes after freezing; moisture and hydrogen; metal and mould temperatures; incomplete filling; splashing and trapped dirt: <a href=\"https://en.wikipedia.org/wiki/Casting_defect\">Wikipedia, Casting defect</a>.",
            "ru": "Растворённый в жидкости газ и пустоты после затвердевания; влага и водород; температура металла и формы; недолив; брызги и включения грязи: <a href=\"https://en.wikipedia.org/wiki/Casting_defect\">Wikipedia, Casting defect</a>."
          }
        },
        {
          "id": "s-freezing",
          "html": {
            "en": "Freezing in two steps; heat released and a steady temperature while liquid and solid coexist: <a href=\"https://en.wikipedia.org/wiki/Freezing\">Wikipedia, Freezing</a>.",
            "ru": "Два шага затвердевания; выделение тепла и постоянная температура, пока жидкость и твёрдое вещество существуют вместе: <a href=\"https://en.wikipedia.org/wiki/Freezing\">Wikipedia, Freezing</a>."
          }
        },
        {
          "id": "s-oxide",
          "html": {
            "en": "Reduction of copper oxide by carbon and carbon monoxide; the equations: <a href=\"https://en.wikipedia.org/wiki/Copper(II)_oxide\">Wikipedia, Copper(II) oxide</a>.",
            "ru": "Восстановление оксида меди углеродом и угарным газом; уравнения: <a href=\"https://en.wikipedia.org/wiki/Copper(II)_oxide\">Wikipedia, Copper(II) oxide</a>."
          }
        },
        {
          "id": "s-openstax",
          "html": {
            "en": "Lavoisier’s work on oxygen and burning, and his execution in 1794; heat and temperature during freezing: <a href=\"https://openstax.org/details/books/chemistry-2e\">OpenStax, Chemistry 2e</a>.",
            "ru": "Работа Лавуазье о кислороде и горении, его казнь в 1794 году; тепло и температура при затвердевании: <a href=\"https://openstax.org/details/books/chemistry-2e\">OpenStax, Chemistry 2e</a>."
          }
        },
        {
          "id": "s-melt",
          "html": {
            "en": "Movement of atoms increasing with temperature; melting at 0.15–0.3 of the distance between atoms, the Lindemann criterion: <a href=\"https://en.wikipedia.org/wiki/Melting_point\">Wikipedia, Melting point</a>. Copper’s melting temperature of 1084.62 °C: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>.",
            "ru": "Увеличение размаха движения атомов с температурой; плавление при 0,15–0,3 расстояния между атомами, критерий Линдемана: <a href=\"https://en.wikipedia.org/wiki/Melting_point\">Wikipedia, Melting point</a>. Температура плавления меди 1084,62 °C: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>."
          }
        },
        {
          "id": "s-flame",
          "html": {
            "en": "Flame and ember temperatures: <a href=\"https://en.wikipedia.org/wiki/Flame\">Wikipedia, Flame</a>. It gives 600–850 °C for red flames in a house fire, 1027 °C as the limit for wood flames, and 750–1200 °C for charcoal.",
            "ru": "Температуры пламени и углей: <a href=\"https://en.wikipedia.org/wiki/Flame\">Wikipedia, Flame</a>. Указаны 600–850 °C для красного пламени при пожаре в доме, 1027 °C как предел пламени дров и 750–1200 °C для древесного угля."
          }
        },
        {
          "id": "s-glow",
          "html": {
            "en": "The start of glowing at 525 °C: <a href=\"https://en.wikipedia.org/wiki/Draper_point\">Wikipedia, Draper point</a>. Glow colours: <a href=\"https://en.wikipedia.org/wiki/Red_heat\">Wikipedia, Red heat</a>, Stirling’s table from 1905.",
            "ru": "Начало свечения при 525 °C: <a href=\"https://en.wikipedia.org/wiki/Draper_point\">Wikipedia, Draper point</a>. Цвета свечения: <a href=\"https://en.wikipedia.org/wiki/Red_heat\">Wikipedia, Red heat</a>, таблица Стирлинга 1905 года."
          }
        },
        {
          "id": "s-ore",
          "html": {
            "en": "Malachite and azurite used at Çatalhöyük more than 7000 years ago: <a href=\"https://en.wikipedia.org/wiki/Ore\">Wikipedia, Ore</a>.",
            "ru": "Применение малахита и азурита в Чатал-Хююке более 7000 лет назад: <a href=\"https://en.wikipedia.org/wiki/Ore\">Wikipedia, Ore</a>."
          }
        },
        {
          "id": "s-rose",
          "html": {
            "en": "Reconstructed Copper Age furnace heated with bag bellows to about 1200 °C; blowpipes assumed but not found; bellows just as likely; melting of the clay air tip, lid and crucible surface facing the air blast; poor heat conduction leaves the wall solid beneath a thin melted layer: <a href=\"https://exarc.net/ark:/88735/10601\">Rose and others, EXARC Journal, 2021</a>.",
            "ru": "Нагрев воссозданной печи медного века мешочными мехами примерно до 1200 °C; трубки предполагаются, но не найдены; мехи столь же вероятны; плавление глиняного наконечника, крышки и поверхности тигля со стороны воздушной струи; слабая передача тепла сохраняет стенку твёрдой под тонким расплавленным слоем: <a href=\"https://exarc.net/ark:/88735/10601\">Rose and others, EXARC Journal, 2021</a>."
          }
        },
        {
          "id": "s-mansour",
          "html": {
            "en": "Six melters with blowpipes around a crucible in the tomb of Mereruka: <a href=\"https://riviste.unimi.it/index.php/enkiandptah/article/view/23499\">A. Mansour, Decoding Ancient Egyptian Metalworking, 2025</a>.",
            "ru": "Шесть плавильщиков с трубками вокруг тигля в гробнице Мереруки: <a href=\"https://riviste.unimi.it/index.php/enkiandptah/article/view/23499\">A. Mansour, Decoding Ancient Egyptian Metalworking, 2025</a>."
          }
        },
        {
          "id": "s-thoury",
          "html": {
            "en": "The Mehrgarh amulet, its lost-wax casting and the date of its layer: <a href=\"https://doi.org/10.1038/ncomms13356\">Thoury and others, Nature Communications, 2016</a>.",
            "ru": "Амулет из Мехргарха, литьё по выплавляемой модели и дата слоя: <a href=\"https://doi.org/10.1038/ncomms13356\">Thoury and others, Nature Communications, 2016</a>."
          }
        },
        {
          "id": "s-aristotle",
          "html": {
            "en": "Metals forming from a vaporous breath inside the earth: <a href=\"https://classics.mit.edu/Aristotle/meteorology.3.iii.html\">Aristotle, Meteorology, book III</a>.",
            "ru": "Образование металлов из парообразного дыхания внутри земли: <a href=\"https://classics.mit.edu/Aristotle/meteorology.3.iii.html\">Aristotle, Meteorology, book III</a>."
          }
        },
        {
          "id": "s-ueno",
          "html": {
            "en": "Oxygen taken up by liquid copper; steam from hydrogen and oxygen as the main cause of holes in pure copper castings: <a href=\"https://www.jstage.jst.go.jp/article/imono/46/1/46_57/_article/-char/en\">Ueno and Ukai, 1974; from the abstract</a>.",
            "ru": "Поглощение кислорода жидкой медью; пар из водорода и кислорода как основная причина пустот в отливках из чистой меди: <a href=\"https://www.jstage.jst.go.jp/article/imono/46/1/46_57/_article/-char/en\">Ueno and Ukai, 1974; аннотация</a>."
          }
        },
        {
          "id": "s-kienlin",
          "html": {
            "en": "Hardness of pure cast copper and the hardening effect of copper oxide in it: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">T. Kienlin, 2011</a>.",
            "ru": "Твёрдость чистой литой меди и её повышение из-за оксида меди: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">T. Kienlin, 2011</a>."
          }
        },
        {
          "id": "s-fireclay",
          "html": {
            "en": "Fire clay and the temperatures it withstands: <a href=\"https://en.wikipedia.org/wiki/Fire_clay\">Wikipedia, Fire clay</a>.",
            "ru": "Огнеупорная глина и температуры, которые она выдерживает: <a href=\"https://en.wikipedia.org/wiki/Fire_clay\">Wikipedia, Fire clay</a>."
          }
        },
        {
          "id": "s-charring",
          "html": {
            "en": "Wood giving off water vapour and charring under heat: <a href=\"https://en.wikipedia.org/wiki/Charring\">Wikipedia, Charring</a>.",
            "ru": "Выделение водяного пара и обугливание дерева при нагреве: <a href=\"https://en.wikipedia.org/wiki/Charring\">Wikipedia, Charring</a>."
          }
        },
        {
          "id": "s-greenwood",
          "html": {
            "en": "Freshly cut wood, its water, and the heat used up in evaporating it: <a href=\"https://en.wikipedia.org/wiki/Green_wood\">Wikipedia, Green wood</a>.",
            "ru": "Свежесрезанное дерево, вода в нём и тепло, которое уходит на её испарение: <a href=\"https://en.wikipedia.org/wiki/Green_wood\">Wikipedia, Green wood</a>."
          }
        },
        {
          "id": "s-vitrification",
          "html": {
            "en": "Clay partly turning into glass when fired: <a href=\"https://en.wikipedia.org/wiki/Vitrification\">Wikipedia, Vitrification</a>.",
            "ru": "Частичное превращение глины в стекло при обжиге: <a href=\"https://en.wikipedia.org/wiki/Vitrification\">Wikipedia, Vitrification</a>."
          }
        }
      ]
    }
  ]
});
}

;
/* 04-ch4.js */
{
Course.lesson({
  "id": "ch4",
  "num": 4,
  "label": "4",
  "part": {
    "en": "Chapters",
    "ru": "Главы"
  },
  "title": {
    "en": "Bronze",
    "ru": "Бронза"
  },
  "era": {
    "en": "3300–1200 BCE · <span class=\"old-name\" tabindex=\"0\" data-now=\"The lands around the eastern Mediterranean, from Turkey and Egypt to Iraq. Also called the Middle East.\">Near East</span>, Europe, China",
    "ru": "3300–1200 до н. э. · <span class=\"old-name\" tabindex=\"0\" data-now=\"Земли вокруг востока Средиземного моря, от Турции и Египта до Ирака. Другое название: Передний Восток.\">Ближний Восток</span>, Европа, Китай"
  },
  "summary": {
    "en": "Bronze is a mixture of metals. Why can mixing two soft metals give something harder than either one?",
    "ru": "Бронза состоит из смеси металлов. Почему смесь двух мягких металлов может быть твёрже каждого из них?"
  },
  "minutes": 25,
  "strings": {
    "en": {
      "mixParts": "{n} parts in 100",
      "mixNoData": "no figures",
      "mixHard": "{soft} annealed, {hard} hammered",
      "mix0": "Pure copper is red. It freezes at one temperature and stays soft unless hammered.",
      "mixLow": "A little tin makes the copper pale pink and a little harder. All the tin can fit in the copper rows.",
      "mixTool": "From about 8 parts tin, the colour turns yellow-gold. This bronze can be hammered cold and annealed. Most Bronze Age blades contained 7 to 15 parts tin; there was no single mixture for every blade.",
      "mixLimit": "The copper rows are nearing the most tin they can hold. More of the brittle compound rich in tin remains between crystals. Careful hammering is still possible.",
      "mixDead": "The brittle compound coats the boundaries between grains. Under the hammer, this bronze breaks up whether hot or cold.",
      "mixBell": "Hard, brittle bronze. It can be worked hot. Ancient bells and mirrors were cast from mixtures in this range.",
      "mixWhite": "The bronze grows paler, towards silver-white. It is hard and brittle.",
      "tinStartPure": "Pure copper, as in chapter one. Strike it and watch the folds leave the window.",
      "tinStart": "Tin atoms now sit among the copper atoms. Try a light blow, then a hard one.",
      "tinBlow": "Folds that left: {passed}; stopped inside: {inside}.",
      "tinPure": "Only other folds can hold a fold here. The copper changes shape easily.",
      "tinLight": "Tin atoms hold the folds. A blow that sent folds through copper moves them only a short way here.",
      "tinHard": "The harder blow carries folds past several tin atoms before another holds them.",
      "tinHardFreed": "The harder blow also pulled held folds loose, so they moved on. Shaping this metal takes more force.",
      "tinFull": "The metal is fully work-hardened. In this model, another blow would crack it, as in chapter one. Start over, or recall how annealing helped in chapter two.",
      "stepCount": "Step {n} of {total}",
      "hold": [
        "Rows of copper atoms. All the atoms are the same size, so the rows are even.",
        "A tin atom has taken the place of one copper atom. It is a little bigger and pushes its neighbours apart. The rows around it are squeezed.",
        "Now copper alone, with one fold in it. The rows above the fold hold one atom more than the rows below, so they are squeezed. The rows below are stretched: there is more room in them.",
        "Copper with one tin atom, and a fold to the left of it. A light blow will push the fold along the rows towards the tin atom.",
        "The fold has reached the tin atom. The large atom is now on the stretched side, where there is more room, and it squeezes its neighbours much less. The atom and the fold fit together comfortably.",
        "Another light blow. The fold shifts a little and comes back. To go on, it would have to leave this comfortable place, and a light blow is not enough for that.",
        "A harder blow pulls the fold away and it moves on. The tin atom squeezes its neighbours again. Every tin atom on the way asks for extra force like this, so bronze is harder than copper.",
        "A foreign atom smaller than copper works the other way round. It fits best on the squeezed side of a fold, where it leaves the crowded rows more room. It holds the fold too."
      ],
      "coredHeat": "500–800 °C",
      "cored": [
        "At 1100 °C, the bronze is all liquid. Copper and tin atoms are evenly mixed.",
        "At 1000 °C, the first crystals appear. They contain less tin than the liquid around them. Pure copper would have started freezing at 1085 °C.",
        "At 920 °C, branching crystals grow; each new layer holds more tin than the layer inside it. The remaining liquid grows richer in tin. The temperature keeps falling, so the curve bends without the flat stretch seen for copper.",
        "At 840 °C, the last liquid lies in thin channels between the branches. It is rich in tin.",
        "At 700 °C, all the bronze is solid. The crystals have copper-rich centres and tin-rich rims. A hard, brittle filling rich in tin lies between the branches.",
        "The bronze has been reheated to between 500 and 800 °C and held there to anneal. Tin has spread evenly through the crystals. The brittle filling is gone."
      ],
      "edgeCount": "Hammer rounds: {blows} · Anneals: {anneals}",
      "edgeStart": "The blade is fresh from the mould and equally hard everywhere. Hammer the edge thinner and harder without cracking it.",
      "edgeHit": "The edge is thinner and harder. The body has not changed.",
      "edgeLimit": "The edge has reached its hardness limit. Another round will crack it. Anneal before hammering again.",
      "edgeCrack": "The edge cracked because it could no longer change shape under the hammer. Annealing cannot close the crack. This piece can only be remelted; start over.",
      "edgeAnneal": "Annealing has softened the edge so it can be hammered further. It keeps the shape already made.",
      "edgeWasted": "Nothing had been hammered since the last anneal. This anneal changed nothing.",
      "edgeDone": "Finished in {blows} rounds and {anneals} anneals. The thin edge is harder than the body, which remains as it was cast. Leave it as it is: another anneal would soften the edge."
    },
    "ru": {
      "mixParts": "{n} из 100 по массе",
      "mixNoData": "нет данных",
      "mixHard": "{soft} после отжига, {hard} после ковки",
      "mix0": "Чистая медь красная. Она твердеет при одной температуре и остаётся мягкой, если её не ковать.",
      "mixLow": "Немного олова делает медь бледно-розовой и чуть более твёрдой. Всё олово может поместиться в рядах меди.",
      "mixTool": "Примерно с 8 частей олова цвет становится золотисто-жёлтым. Эту бронзу можно ковать вхолодную и отжигать. В большинстве клинков бронзового века было от 7 до 15 частей олова; единого состава для всех клинков не было.",
      "mixLimit": "Ряды меди близки к пределу того, сколько олова могут вместить. Между кристаллами остаётся больше хрупкого соединения с избытком олова. Осторожная ковка ещё возможна.",
      "mixDead": "Хрупкое соединение покрывает границы зёрен. Под молотом эта бронза разрушается и горячей, и холодной.",
      "mixBell": "Твёрдая, хрупкая бронза. Её можно обрабатывать горячей. Из смесей с таким количеством олова отливали древние колокола и зеркала.",
      "mixWhite": "Бронза становится бледнее, ближе к серебристо-белой. Она твёрдая и хрупкая.",
      "tinStartPure": "Чистая медь, как в первой главе. Ударь и проследи, как складки выходят за край окна.",
      "tinStart": "Среди атомов меди теперь есть атомы олова. Попробуй сначала слабый удар, затем сильный.",
      "tinBlow": "Складок вышло: {passed}; остановилось внутри: {inside}.",
      "tinPure": "Здесь складки могут удерживать только друг друга. Медь легко меняет форму.",
      "tinLight": "Атомы олова удерживают складки. Удар, который проводил складки через медь, здесь сдвигает их лишь ненамного.",
      "tinHard": "Сильный удар проводит складки мимо нескольких атомов олова, прежде чем следующий их удержит.",
      "tinHardFreed": "Сильный удар также освободил удерживаемые складки, и они двинулись дальше. Чтобы придать этому металлу форму, нужно больше силы.",
      "tinFull": "Наклёп достиг предела. В этой модели следующий удар вызвал бы трещину, как в первой главе. Начни заново или вспомни, как помогал отжиг во второй главе.",
      "stepCount": "Шаг {n} из {total}",
      "hold": [
        "Ряды атомов меди. Все атомы одного размера, поэтому ряды ровные.",
        "Атом олова занял место одного атома меди. Он немного крупнее и расталкивает соседей. Ряды вокруг него сжаты.",
        "Теперь одна медь, и в ней одна складка. В рядах над складкой на один атом больше, чем в рядах под ней, поэтому они сжаты. Ряды под складкой растянуты: в них больше места.",
        "Медь с одним атомом олова, слева от него складка. Слабый удар подтолкнёт складку вдоль рядов к атому олова.",
        "Складка дошла до атома олова. Крупный атом оказался на растянутой стороне, где больше места, и теснит соседей гораздо слабее. Атому и складке вместе удобно.",
        "Ещё один слабый удар. Складка немного сдвигается и возвращается. Чтобы идти дальше, ей надо уйти из удобного места, а слабого удара для этого мало.",
        "Более сильный удар отрывает складку, и она идёт дальше. Атом олова снова теснит соседей. Каждый атом олова на пути требует такой добавочной силы, поэтому бронза твёрже меди.",
        "Чужой атом мельче меди ведёт себя наоборот. Ему удобнее всего на сжатой стороне складки, где он оставляет тесным рядам больше места. Складку он тоже удерживает."
      ],
      "coredHeat": "500–800 °C",
      "cored": [
        "При 1100 °C вся бронза жидкая. Атомы меди и олова перемешаны равномерно.",
        "При 1000 °C появляются первые кристаллы. В них меньше олова, чем в жидкости вокруг. Чистая медь начала бы твердеть при 1085 °C.",
        "При 920 °C растут ветвящиеся кристаллы; в каждом новом слое больше олова, чем в слое под ним. Оставшаяся жидкость становится богаче оловом. Температура продолжает падать, и на кривой виден изгиб вместо горизонтального участка, который был у меди.",
        "При 840 °C последняя жидкость остаётся в тонких каналах между ветвями. В ней много олова.",
        "При 700 °C вся бронза твёрдая. Середины кристаллов богаты медью, края богаты оловом. Между ветвями лежит твёрдая хрупкая прослойка с избытком олова.",
        "Бронзу снова нагрели до температуры между 500 и 800 °C и выдержали для отжига. Олово равномерно распределилось по кристаллам. Хрупкая прослойка исчезла."
      ],
      "edgeCount": "Подходов к ковке: {blows} · Отжигов: {anneals}",
      "edgeStart": "Клинок только что вынут из формы и везде одинаково твёрдый. Сделай кромку тоньше и твёрже ковкой, не доводя до трещины.",
      "edgeHit": "Кромка стала тоньше и твёрже. Тело клинка не изменилось.",
      "edgeLimit": "Твёрдость кромки достигла предела. Ещё один подход вызовет трещину. Перед дальнейшей ковкой нужен отжиг.",
      "edgeCrack": "Кромка треснула: она уже не могла менять форму под молотом. Отжиг не закроет трещину. Эту вещь можно только переплавить; начни заново.",
      "edgeAnneal": "Отжиг снова сделал кромку мягкой, и её можно ковать дальше. Приданная ей форма сохранилась.",
      "edgeWasted": "После прошлого отжига ковки не было. Этот отжиг ничего не изменил.",
      "edgeDone": "Готово: подходов к ковке {blows}, отжигов {anneals}. Тонкая кромка твёрже тела клинка, которое осталось таким, каким было после литья. Оставь как есть: новый отжиг размягчил бы кромку."
    }
  },
  "blocks": [
    {
      "type": "intro",
      "html": {
        "en": "Copper is soft. [[tin|Tin]] is another metal, softer still. Yet melt them together, and the mixture can be harder than either one.<a class=\"fn\" href=\"#s-scott\"></a> How can the softer metal help?",
        "ru": "Медь мягкая. [[tin|Олово]], другой металл, ещё мягче. Но если расплавить их вместе, смесь может оказаться твёрже каждого из них.<a class=\"fn\" href=\"#s-scott\"></a> Чем здесь помогает более мягкий металл?"
      }
    },
    {
      "type": "key",
      "label": {
        "en": "The chapter in a few words",
        "ru": "Глава в нескольких словах"
      },
      "html": {
        "en": "An <span class=\"term\">alloy</span> is a metal made by mixing a metal with another substance, usually another metal. Here, <span class=\"term\">bronze</span> means an alloy of copper and tin.<a class=\"fn\" href=\"#s-bronze\"></a> Tin atoms take places in copper's rows. They make the folds harder to move. The metal becomes harder, and hammering can harden it further. Too much tin makes it brittle.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "<span class=\"term\">Сплав</span> получают, смешивая металл с другим веществом, чаще всего тоже металлом. Здесь <span class=\"term\">бронзой</span> называется сплав меди с оловом.<a class=\"fn\" href=\"#s-bronze\"></a> Атомы олова занимают места в рядах меди. Из-за них складкам труднее двигаться. Металл становится твёрже, а ковка может упрочнить его ещё сильнее. Слишком много олова делает бронзу хрупкой.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "h",
      "id": "two-soft-metals-one-harder",
      "text": {
        "en": "Two soft metals, one harder mixture",
        "ru": "Два мягких металла дают более твёрдую смесь"
      },
      "kicker": {
        "en": "Step 1 · What people noticed",
        "ru": "Шаг 1 · Что заметили"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Chapter three left a problem. Copper could be cast into a shape, but the casting was soft. Gas holes made a clean casting hard to get.<a class=\"fn\" href=\"#s-scott\"></a> <span class=\"history\">Some copper came out harder and paler.</span> <span class=\"history\">Its ore held [[arsenic|arsenic]], a substance that can enter copper and change its properties.</span> Copper with this addition is called [[arsenical copper|arsenical copper]].<a class=\"fn\" href=\"#s-arsenical\"></a>",
        "ru": "В конце третьей главы осталась трудность. Медь можно было отлить в нужную форму, но отливка получалась мягкой. Газовые пустоты мешали сделать её плотной.<a class=\"fn\" href=\"#s-scott\"></a> <span class=\"history\">Иногда медь выходила более твёрдой и бледной.</span> <span class=\"history\">В её руде был [[arsenic|мышьяк]], вещество, которое может входить в медь и менять её свойства.</span> Медь с такой добавкой называется [[arsenical copper|мышьяковой медью]].<a class=\"fn\" href=\"#s-arsenical\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Arsenical copper was in use in Iran, eastern <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: the larger, Asian part of Turkey.\">Anatolia</span> and <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: roughly Iraq, the land along the rivers Tigris and Euphrates.\">Mesopotamia</span> in the fifth to fourth millennium BCE.</span> <span class=\"history\">It became widespread in the second half of the fourth millennium.</span> <span class=\"history\">At first, the arsenic most likely came with the ore.</span> <span class=\"history\">Later, it was sometimes added separately.</span> <span class=\"history\">At Norşuntepe in eastern Anatolia, slag without arsenic points to such adding.</span> <span class=\"history\">How often this was deliberate remains uncertain.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-arsenical\"></a></span>",
        "ru": "<span class=\"history\">Мышьяковой медью пользовались в Иране, восточной <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: бо́льшая, азиатская часть Турции.\">Анатолии</span> и <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: примерно Ирак, земли вдоль рек Тигр и Евфрат.\">Месопотамии</span> в пятом–четвёртом тысячелетиях до н. э.</span> <span class=\"history\">Во второй половине четвёртого тысячелетия она стала широко распространённой.</span> <span class=\"history\">Сначала мышьяк, скорее всего, попадал в медь вместе с рудой.</span> <span class=\"history\">Позднее его иногда добавляли отдельно.</span> <span class=\"history\">На это указывает шлак без мышьяка из Норшунтепе в восточной Анатолии.</span> <span class=\"history\">Как часто мастера делали это намеренно, пока неясно.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-arsenical\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A little arsenic helps copper harden, especially under the hammer. Enough arsenic gives it a silvery sheen.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-arsenical\"></a> Before or during casting, some arsenic leaves the liquid metal as vapour of its [[oxide|oxide]], a compound with oxygen. Fumes of this kind from mining and ore processing have long been known to harm the nervous system, eyes, lungs and skin. <span class=\"history\">Smiths did not have arsenic as a separate metal to measure out.</span> Getting the same mixture each time was difficult.<a class=\"fn\" href=\"#s-arsenical\"></a><a class=\"fn\" href=\"#s-anatolia\"></a>",
        "ru": "Небольшая добавка мышьяка помогает меди твердеть, особенно под молотом. При достаточном количестве мышьяка появляется серебристый блеск.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-arsenical\"></a> До или во время литья часть мышьяка уходит из жидкого металла в виде пара его [[oxide|оксида]], соединения с кислородом. Давно известно, что такие испарения при добыче и переработке руды повреждают нервную систему, глаза, лёгкие и кожу. <span class=\"history\">У мастеров не было мышьяка в виде отдельного металла, чтобы отмерить его перед добавлением.</span> Раз за разом получать одинаковую смесь было трудно.<a class=\"fn\" href=\"#s-arsenical\"></a><a class=\"fn\" href=\"#s-anatolia\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Tin bronze has a very early, separate beginning.</span> <span class=\"history\">A thin piece from Pločnik in Serbia is at least as old as about 4650 BCE.</span> <span class=\"history\">It contains about 11.7 parts tin in a hundred parts of metal.</span> In this chapter, parts and percentages of tin are by weight: ten parts tin in a hundred parts of metal by weight. <span class=\"history\">The Pločnik metal came from ore that held both copper and tin.</span> <span class=\"history\">Its gold-like colour may have been the attraction.</span> <span class=\"history\">Such bronze then disappears from the finds for about 1500 years.<a class=\"fn\" href=\"#s-plocnik\"></a></span>",
        "ru": "<span class=\"history\">У оловянной бронзы было своё очень раннее начало.</span> <span class=\"history\">Тонкий кусочек из Плочника в Сербии изготовлен не позднее примерно 4650 года до н. э.</span> <span class=\"history\">В нём около 11,7 части олова на сто частей металла.</span> В этой главе доли и проценты олова даны по массе: десять частей олова на сто частей всего металла по массе. <span class=\"history\">Металл из Плочника получили из руды, которая содержала и медь, и олово.</span> <span class=\"history\">Возможно, людей привлекал его цвет, похожий на золото.</span> <span class=\"history\">Затем такая бронза исчезает из находок примерно на 1500 лет.<a class=\"fn\" href=\"#s-plocnik\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Regular tin bronze appears in Mesopotamia, Anatolia and western Iran in the late fourth to early third millennium BCE.</span> <span class=\"history\">Wide use begins in Mesopotamia around the middle of the third millennium; in Iran it comes later.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-plocnik\"></a></span> The metal is harder than copper, often gold-coloured, and easier to cast. Tin itself melts at just 232 °C. The useful new metal comes from mixing two soft ones.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-tin\"></a><a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "<span class=\"history\">Регулярное изготовление оловянной бронзы начинается в Месопотамии, Анатолии и западном Иране в конце четвёртого–начале третьего тысячелетия до н. э.</span> <span class=\"history\">В Месопотамии широкое распространение начинается примерно в середине третьего тысячелетия, а в Иране позже.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-plocnik\"></a></span> Этот металл твёрже меди, часто имеет золотистый цвет и лучше поддаётся литью. Само олово плавится уже при 232 °C. Полезный новый металл получается из двух мягких.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-tin\"></a><a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The [[bronze age|Bronze Age]], the period of a culture that made bronze or traded for it, began at different times in different places.</span> <span class=\"history\">For the <span class=\"old-name\" tabindex=\"0\" data-now=\"The lands around the eastern Mediterranean, from Turkey and Egypt to Iraq. Also called the Middle East.\">Near East</span>, about 3300–1200 BCE is a useful outline.</span> <span class=\"history\">In central Europe, it begins around 2300 BCE.<a class=\"fn\" href=\"#s-bronze-age\"></a></span>",
        "ru": "<span class=\"history\">[[bronze age|Бронзовый век]], период культуры, которая производила бронзу или получала её через торговлю, в разных местах начался по-разному.</span> <span class=\"history\">Для <span class=\"old-name\" tabindex=\"0\" data-now=\"Земли вокруг востока Средиземного моря, от Турции и Египта до Ирака. Другое название: Передний Восток.\">Ближнего Востока</span> его общие границы примерно 3300–1200 годы до н. э.</span> <span class=\"history\">В Центральной Европе он начинается около 2300 года до н. э.<a class=\"fn\" href=\"#s-bronze-age\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Erlitou has the earliest known large-scale metal production in the Central Plains of China.</span> <span class=\"history\">There is no agreed boundary for China's Bronze Age.<a class=\"fn\" href=\"#s-bronze-age\"></a></span> <span class=\"history\">Anyang was the capital of Shang China, about 1250–1046 BCE.<a class=\"fn\" href=\"#s-pollard\"></a></span>",
        "ru": "<span class=\"history\">В Эрлитоу известно самое раннее крупномасштабное производство металла на Центральной равнине Китая.</span> <span class=\"history\">Единой принятой границы бронзового века для Китая нет.<a class=\"fn\" href=\"#s-bronze-age\"></a></span> <span class=\"history\">Столицей государства Шан был Аньян, примерно в 1250–1046 годах до н. э.<a class=\"fn\" href=\"#s-pollard\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Tin bronze and arsenical copper remained in use together for a long time.</span> <span class=\"history\">In Anatolia, tin had replaced arsenic by the end of the Middle Bronze Age.<a class=\"fn\" href=\"#s-anatolia\"></a></span> Tin could be measured out, and its castings could be strong without hammering. <span class=\"history\">These were likely reasons for the change.</span> <span class=\"history\">Whether poisoning also drove the change is disputed.<a class=\"fn\" href=\"#s-arsenical\"></a><a class=\"fn\" href=\"#s-anatolia\"></a></span>",
        "ru": "<span class=\"history\">Оловянную бронзу и мышьяковую медь долго использовали одновременно.</span> <span class=\"history\">В Анатолии олово вытеснило мышьяк к концу среднего бронзового века.<a class=\"fn\" href=\"#s-anatolia\"></a></span> Олово можно было отмерять, а отливки с ним могли быть прочными и без ковки. <span class=\"history\">Вероятно, это и помогло переходу.</span> <span class=\"history\">Сыграли ли свою роль отравления, остаётся спорным.<a class=\"fn\" href=\"#s-arsenical\"></a><a class=\"fn\" href=\"#s-anatolia\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">One person's tools make this uneven change easy to picture.</span> <span class=\"history\">Ötzi, the man whose body survived in Alpine ice, lived between 3359 and 3105 BCE.</span> <span class=\"history\">His axe was cast from almost pure copper and was not hardened by hammering.</span> <span class=\"history\">His knife had a stone blade.</span> <span class=\"history\">Among his listed belongings, the copper axe was the only metal object.<a class=\"fn\" href=\"#s-otzi\"></a></span>",
        "ru": "<span class=\"history\">Неравномерность перехода легко представить по орудиям одного человека.</span> <span class=\"history\">Эци, чьё тело сохранилось во льду Альп, жил между 3359 и 3105 годами до н. э.</span> <span class=\"history\">Его топор отлили из почти чистой меди и не упрочняли ковкой.</span> <span class=\"history\">У его ножа было каменное лезвие.</span> <span class=\"history\">Среди перечисленных его вещей единственным металлическим предметом был медный топор.<a class=\"fn\" href=\"#s-otzi\"></a></span>"
      }
    },
    {
      "type": "h",
      "id": "bring-the-tin-to-the",
      "text": {
        "en": "Bring the tin to the copper",
        "ru": "Доставить олово к меди"
      },
      "kicker": {
        "en": "Step 2 · The technique",
        "ru": "Шаг 2 · Приём"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "A dark stone and a long road",
        "ru": "Тёмный камень и долгая дорога"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The main tin ore is [[cassiterite|cassiterite]], a dark, heavy stone. It can gather in stream beds. <span class=\"history\">It may first have caught people's attention while they washed gravel for gold.</span> This is a suggestion, not a known discovery.<a class=\"fn\" href=\"#s-tin-trade\"></a><a class=\"fn\" href=\"#s-anatolia\"></a>",
        "ru": "Главная руда олова называется [[cassiterite|касситеритом]]. Это тёмный тяжёлый камень. Он может скапливаться в руслах ручьёв. <span class=\"history\">Возможно, люди впервые заметили его, когда промывали гравий в поисках золота.</span> Это предположение, а не известная история открытия.<a class=\"fn\" href=\"#s-tin-trade\"></a><a class=\"fn\" href=\"#s-anatolia\"></a>"
      }
    },
    {
      "type": "photo",
      "src": "cassiterite.jpg",
      "width": 1280,
      "height": 848,
      "alt": {
        "en": "Brown-black crystals with pale patches against a black background",
        "ru": "Буро-чёрные кристаллы со светлыми участками на чёрном фоне"
      },
      "caption": {
        "en": "<p>Dark cassiterite crystals with pale stone between them. This sample belongs to the University of North Dakota's geology collection. Its place of origin is unknown.</p> <p class=\"credit\">Photo: Shannon Heinle (GeoDIL), <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Cassiterite_(GeoDIL_number_-_37).jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Тёмные кристаллы касситерита со светлым камнем между ними. Образец из геологической коллекции Университета Северной Дакоты. Место его происхождения неизвестно.</p> <p class=\"credit\">Фото: Shannon Heinle (GeoDIL), <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Cassiterite_(GeoDIL_number_-_37).jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Tin is rare. The Earth's outer rock contains about 2 parts tin per million, against about 70 parts copper. <span class=\"history\">Most tin deposits lay far from the cities that needed bronze.<a class=\"fn\" href=\"#s-tin-trade\"></a><a class=\"fn\" href=\"#s-powell\"></a></span>",
        "ru": "Олово редко встречается. В наружной каменной оболочке Земли его около 2 частей на миллион, а меди около 70. <span class=\"history\">Большинство месторождений олова находилось далеко от городов, которым нужна была бронза.<a class=\"fn\" href=\"#s-tin-trade\"></a><a class=\"fn\" href=\"#s-powell\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "European tin districts include Cornwall and Devon, Brittany, <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: Spain and Portugal.\">Iberia</span> and the <span class=\"old-name\" tabindex=\"0\" data-now=\"The Ore Mountains, on the border of Germany and the Czech Republic.\">Erzgebirge</span> mountains.<a class=\"fn\" href=\"#s-tin-trade\"></a> <span class=\"history\">Tin was mined at Kestel in <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: the larger, Asian part of Turkey.\">Anatolia</span> during the third millennium BCE, though its exact dates are disputed.</span> <span class=\"history\">Central Asia also had ancient tin mines.</span> <span class=\"history\">Where the earliest Near Eastern tin came from is still unknown.<a class=\"fn\" href=\"#s-anatolia\"></a><a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-tin-trade\"></a></span>",
        "ru": "В Европе олово есть в Корнуолле и Девоне, Бретани, на Пиренейском полуострове и в Рудных горах.<a class=\"fn\" href=\"#s-tin-trade\"></a> <span class=\"history\">В Кестеле в <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: бо́льшая, азиатская часть Турции.\">Анатолии</span> олово добывали в третьем тысячелетии до н. э., хотя точные даты спорны.</span> <span class=\"history\">Древние оловянные рудники были и в Центральной Азии.</span> <span class=\"history\">Откуда поступало самое раннее олово Ближнего Востока, до сих пор неизвестно.<a class=\"fn\" href=\"#s-anatolia\"></a><a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-tin-trade\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Around 1900 BCE, merchants carried tin from <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: ruins on the river Tigris in Iraq.\">Assur</span> to <span class=\"old-name\" tabindex=\"0\" data-now=\"Today: the archaeological site of Kültepe in central Turkey.\">Kanesh</span> in Anatolia on donkeys.</span> <span class=\"history\">Over 23000 clay tablets preserve this trading world.<a class=\"fn\" href=\"#s-dercksen\"></a><a class=\"fn\" href=\"#s-kultepe\"></a></span> <span class=\"history\">Estimates of the trade vary widely; one is about 110 tons of tin in thirty years.</span> <span class=\"history\">The records of one merchant, Šalim-ahum, describe 41 donkey-loads with 1 ton of tin and 425 textiles.<a class=\"fn\" href=\"#s-dercksen\"></a></span>",
        "ru": "<span class=\"history\">Около 1900 года до н. э. торговцы возили олово на ослах из <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: руины на реке Тигр в Ираке.\">Ашшура</span> в <span class=\"old-name\" tabindex=\"0\" data-now=\"Сейчас: место раскопок Кюльтепе в центральной Турции.\">Канеш</span> в Анатолии.</span> <span class=\"history\">Более 23000 глиняных табличек сохранили сведения об этой торговле.<a class=\"fn\" href=\"#s-dercksen\"></a><a class=\"fn\" href=\"#s-kultepe\"></a></span> <span class=\"history\">Оценки её объёма сильно различаются; одна из них даёт около 110 тонн олова за тридцать лет.</span> <span class=\"history\">В записях одного купца, Шалим-ахума, описан 41 ослиный вьюк с 1 тонной олова и 425 тканями.<a class=\"fn\" href=\"#s-dercksen\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The ship wrecked at Uluburun, off today's Turkish coast, carried about 1 ton of tin around 1320 BCE, as much as that caravan, along with about 10 tons of copper.</span> The metal travelled as <span class=\"dterm\">ingots</span>, cast blocks for storage and transport. <span class=\"history\">This was enough for roughly 11 tons of bronze, close to the usual mixture of 9 parts copper to 1 part tin.<a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-uluburun\"></a></span>",
        "ru": "<span class=\"history\">Корабль, затонувший у Улубуруна возле нынешнего турецкого берега, около 1320 года до н. э. вёз примерно 1 тонну олова, столько же, сколько тот караван, а также около 10 тонн меди.</span> Металл перевозили в виде <span class=\"dterm\">слитков</span>, отлитых кусков для хранения и перевозки. <span class=\"history\">Этого хватало примерно на 11 тонн бронзы, близкой к обычной смеси из 9 частей меди и 1 части олова.<a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-uluburun\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "oxhide-ingot.jpg",
      "width": 1280,
      "height": 729,
      "alt": {
        "en": "A broad copper ingot with four projecting corners, standing upright",
        "ru": "Широкий медный слиток с четырьмя выступающими углами на вертикальной подставке"
      },
      "caption": {
        "en": "<p><span class=\"history\">A copper ingot from the Uluburun wreck, now in the Bodrum Museum of Underwater Archaeology.</span> Its four corners give it the outline of a stretched animal hide. A scratched mark is visible on the surface.</p> <p class=\"credit\">Photo: Zunkir, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Uluburun_copper_ingot_oxhide_shaped.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p><span class=\"history\">Медный слиток с затонувшего у Улубуруна корабля, теперь в Музее подводной археологии Бодрума.</span> Четыре выступа напоминают углы растянутой шкуры. На поверхности виден процарапанный знак.</p> <p class=\"credit\">Фото: Zunkir, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Uluburun_copper_ingot_oxhide_shaped.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The origin of the ship's tin is disputed.</span> <span class=\"history\">Anatolia, Central Asia and Britain are among the proposed sources.</span> <span class=\"history\">No single route is settled.<a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-berger\"></a></span>",
        "ru": "<span class=\"history\">О происхождении олова с этого корабля спорят.</span> <span class=\"history\">Среди возможных источников называют Анатолию, Центральную Азию и Британию.</span> <span class=\"history\">Общепринятого маршрута пока нет.<a class=\"fn\" href=\"#s-powell\"></a><a class=\"fn\" href=\"#s-berger\"></a></span>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Four ways to reach the mixture",
        "ru": "Четыре пути к одной смеси"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Bronze can start with one ore that holds both metals. Or copper ore and cassiterite can be smelted together. A third route adds cassiterite to liquid copper under charcoal, which helps free the tin from its ore. The fourth starts with two metals: melt copper and tin together.<a class=\"fn\" href=\"#s-oudbashi\"></a>",
        "ru": "Можно начать с руды, которая содержит оба металла. Можно вместе выплавить медную руду и касситерит. Третий путь: добавить касситерит в жидкую медь под слоем угля, который помогает освободить олово из руды. Четвёртый начинается с двух металлов: медь и олово плавят вместе.<a class=\"fn\" href=\"#s-oudbashi\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The Pločnik foil shows the first route.<a class=\"fn\" href=\"#s-plocnik\"></a></span> <span class=\"history\">Finds from western Iran have been interpreted as evidence for smelting mixed ores.</span> <span class=\"history\">Adding tin ore to copper is also a proposed route for early bronze.</span> <span class=\"history\">By the Middle to Late Bronze Age, copper metal and tin metal were used together on a large scale.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-plocnik\"></a></span> Separate metals let the smith control the amount of tin.<a class=\"fn\" href=\"#s-anatolia\"></a>",
        "ru": "<span class=\"history\">Кусочек из Плочника показывает первый путь.<a class=\"fn\" href=\"#s-plocnik\"></a></span> <span class=\"history\">Находки из западного Ирана истолкованы как следы совместной выплавки разных руд.</span> <span class=\"history\">Добавление оловянной руды к меди тоже считают одним из возможных способов получения ранней бронзы.</span> <span class=\"history\">К среднему и позднему бронзовому веку медь и олово в виде металлов смешивали уже в больших масштабах.<a class=\"fn\" href=\"#s-oudbashi\"></a><a class=\"fn\" href=\"#s-plocnik\"></a></span> Отдельные металлы позволяют мастеру задавать количество олова.<a class=\"fn\" href=\"#s-anatolia\"></a>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Melting the two metals",
        "ru": "Как расплавить два металла"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A charcoal fire, bellows and a crucible do the work. Copper can be melted first, with tin added shortly before the pour. Both metals can also be melted together. A cover of charcoal keeps air away from the liquid.<a class=\"fn\" href=\"#s-zimmerman\"></a><a class=\"fn\" href=\"#s-fregni\"></a><a class=\"fn\" href=\"#s-oudbashi\"></a>",
        "ru": "Нужны огонь на древесном угле, мехи и тигель. Можно сначала расплавить медь, а незадолго до заливки добавить олово. Можно плавить оба металла сразу. Слой угля над жидкостью не даёт воздуху добраться до неё.<a class=\"fn\" href=\"#s-zimmerman\"></a><a class=\"fn\" href=\"#s-fregni\"></a><a class=\"fn\" href=\"#s-oudbashi\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Most British Bronze Age swords analysed so far contain 7 to 14 parts tin.</span> <span class=\"history\">At one Late Bronze Age site in Austria, axes and chisels contain 7.5 to 10 parts, and knives 9 to 15.</span> <span class=\"history\">This was not one exact recipe followed by every smith.</span><a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> Bronze with about 10 parts tin is liquid at about 1000 °C, while copper needs 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a> Tin also takes oxygen out of the liquid and helps it flow into the mould.<a class=\"fn\" href=\"#s-cda\"></a><a class=\"fn\" href=\"#s-oudbashi\"></a>",
        "ru": "<span class=\"history\">В большинстве исследованных британских мечей бронзового века содержится от 7 до 14 частей олова.</span> <span class=\"history\">На одном поселении позднего бронзового века в Австрии топоры и долота содержат от 7,5 до 10 частей, а ножи от 9 до 15.</span> <span class=\"history\">Единого точного рецепта для всех мастеров не было.</span><a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> Бронза примерно с 10 частями олова уже жидкая при температуре около 1000 °C, а меди нужны 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a> Олово также забирает из жидкости кислород и помогает ей затекать в форму.<a class=\"fn\" href=\"#s-cda\"></a><a class=\"fn\" href=\"#s-oudbashi\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The picture below shows copper with more and more tin. Look at how the colour changes, where freezing starts and ends, and which mixtures were used for what.",
        "ru": "На картинке ниже показана медь, в которой всё больше олова. Посмотри, как меняется цвет, где затвердевание начинается и заканчивается и для чего брали разные смеси."
      }
    },
    {
      "type": "widget",
      "id": "w-mix",
      "title": {
        "en": "Picture. Copper with different amounts of tin",
        "ru": "Картинка. Медь с разным содержанием олова"
      },
      "caption": {
        "en": "The strip runs from pure copper on the left to 30 parts tin in a hundred on the right. The numbers above it are temperatures in °C: where freezing starts and where the last liquid is gone. Pure copper has one number because it freezes at one temperature. With more tin the metal gets paler, and freezing starts lower.",
        "ru": "Полоса идёт от чистой меди слева до 30 частей олова из ста справа. Числа над ней обозначают температуры в °C: где затвердевание начинается и где исчезает последняя жидкость. У чистой меди число одно: она твердеет при одной температуре. Чем больше олова, тем бледнее металл и тем ниже начало затвердевания."
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-mix\"><div class=\"w-sub\"><span>colour, freezing and use</span></div><canvas id=\"x-chart\"></canvas><div class=\"legend\"><span style=\"--c:var(--patina)\">7–15: most Bronze Age blades and tools</span><span style=\"--c:var(--danger)\">17–19: cannot be hammered hot or cold</span><span style=\"--c:var(--delta)\">20–25: ancient bells and mirrors, cast</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-mix\"><div class=\"w-sub\"><span>цвет, затвердевание и применение</span></div><canvas id=\"x-chart\"></canvas><div class=\"legend\"><span style=\"--c:var(--patina)\">7–15: большинство клинков и орудий бронзового века</span><span style=\"--c:var(--danger)\">17–19: нельзя ковать ни горячей, ни холодной</span><span style=\"--c:var(--delta)\">20–25: древние колокола и зеркала, литые</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The colours come from measurements of polished cast copper and tin mixtures. Between measured samples, the colour changes evenly. A screen gives only a rough match.<a class=\"fn\" href=\"#s-colour\"></a> The freezing temperatures come from data sheets for modern standard bronzes with about 5, 10, 16 and 19 parts tin. These also contain a little [[phosphorus|phosphorus]], another substance added to the metal, so the figures are not exactly those of a pure copper and tin mixture. Pure copper uses the book’s value of 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a><a class=\"fn\" href=\"#s-cda\"></a> The three coloured bars mark ranges of tin. Most British Bronze Age swords analysed so far, and the tools from one Austrian site, hold 7 to 15 parts.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> Bronze with 17 to 19 parts can be worked neither hot nor cold. Ancient bells and mirrors often held 20 to 25 parts and were cast.<a class=\"fn\" href=\"#s-scott\"></a> The picture does not show hardness. Those numbers are in the text below.",
            "ru": "Цвета взяты из измерений полированных литых образцов меди с оловом. Между измеренными образцами цвет меняется равномерно. Экран передаёт его лишь приблизительно.<a class=\"fn\" href=\"#s-colour\"></a> Температуры затвердевания взяты из технических данных для современных стандартных бронз примерно с 5, 10, 16 и 19 частями олова. В них есть и немного [[phosphorus|фосфора]], ещё одного вещества, добавляемого в металл, поэтому числа не вполне соответствуют смеси только меди и олова. Для чистой меди взято принятое в книге значение 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a><a class=\"fn\" href=\"#s-cda\"></a> Три цветные полоски отмечают доли олова. В большинстве изученных британских мечей бронзового века и в орудиях с одного австрийского поселения от 7 до 15 частей олова.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> Бронзу с 17–19 частями нельзя обрабатывать ни горячей, ни холодной. В древних колоколах и зеркалах часто было 20–25 частей олова, и их отливали.<a class=\"fn\" href=\"#s-scott\"></a> Твёрдость на картинке не показана. Эти числа есть в тексте ниже."
          }
        }
      ]
    },
    {
      "type": "h",
      "id": "tin-makes-the-folds-harder",
      "text": {
        "en": "Tin makes the folds harder to move",
        "ru": "Олово мешает складкам двигаться"
      },
      "kicker": {
        "en": "Step 3 · A look inside",
        "ru": "Шаг 3 · Взгляд внутрь"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "A few different atoms in the rows",
        "ru": "Несколько чужих атомов в рядах"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In low-tin bronze, tin atoms take the places of some copper atoms. They share the same crystal rows. This is a [[solid solution|solid solution]]: atoms of a second kind are scattered among those of the first. Think of sugar spread through tea, but with the mixture now solid and its atoms sitting in rows.<a class=\"fn\" href=\"#s-strengthening\"></a><a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "В бронзе с небольшим количеством олова его атомы занимают места некоторых атомов меди. Они входят в те же кристаллические ряды. Это [[solid solution|твёрдый раствор]]: атомы второго вида рассеяны среди атомов первого. Представь сахар, распределённый в чае, только теперь смесь твёрдая, а её атомы стоят рядами.<a class=\"fn\" href=\"#s-strengthening\"></a><a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Ten parts tin by weight does not mean one tin atom in ten. A tin atom is heavier than a copper atom. With 10 parts tin by weight, about 1 atom in 18 is tin; with 5 parts, about 1 in 36.<a class=\"fn\" href=\"#s-inference\"></a> Each tin atom is a little bigger than a copper atom. One common measure gives sizes of 145 against 135 on the same scale, about seven hundredths larger. This measure is accurate only to about 5 units, so the difference of 10 is rough. Other ways of measuring give different sizes.<a class=\"fn\" href=\"#s-radii\"></a>",
        "ru": "Десять частей олова по массе не означают один атом олова на десять атомов. Атом олова тяжелее атома меди. При 10 частях олова по массе ему принадлежит примерно 1 атом из 18; при 5 частях, примерно 1 из 36.<a class=\"fn\" href=\"#s-inference\"></a> Атом олова немного крупнее атома меди. Один из распространённых способов измерения даёт размеры 145 и 135 в одной шкале, то есть разницу примерно в семь сотых. Точность этого измерения составляет лишь около 5 единиц, поэтому разница в 10 приблизительна. Другие способы измерения дают другие размеры.<a class=\"fn\" href=\"#s-radii\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-atoms",
      "title": {
        "en": "Picture. A tin atom is heavier and bigger",
        "ru": "Картинка. Атом олова тяжелее и крупнее"
      },
      "caption": {
        "en": "On the scales, 8 tin atoms balance 15 copper atoms: a tin atom is almost twice as heavy as a copper atom. This is why 10 parts tin by weight is only about 1 atom in 18. Next to the scales, one atom of each kind is drawn to the same scale. The rim around each atom shows how precisely its size is known.",
        "ru": "На весах 8 атомов олова уравновешивают 15 атомов меди: атом олова почти вдвое тяжелее атома меди. Поэтому 10 частей олова по массе дают лишь примерно 1 атом из 18. Рядом с весами по одному атому каждого вида нарисовано в одном масштабе. Кайма вокруг атома показывает, с какой точностью известен его размер."
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-atoms\"><div class=\"w-sub\"><span>by weight and by size</span></div><canvas id=\"a-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--tin)\">Tin atom</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-atoms\"><div class=\"w-sub\"><span>по массе и по размеру</span></div><canvas id=\"a-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--tin)\">Атом олова</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "The balance of 8 tin atoms against 15 copper atoms is calculated from the weights of copper and tin atoms.<a class=\"fn\" href=\"#s-inference\"></a> The scales are drawn level, although 8 tin atoms are lighter than 15 copper atoms by a little less than 1 part in 200. The sizes 135 and 145 come from one set of measurements, accurate to about 5. Other ways of measuring give other numbers.<a class=\"fn\" href=\"#s-radii\"></a> The atoms on the scales are drawn smaller than the two atoms next to them. A real atom is not a ball with a sharp edge.",
            "ru": "Равновесие 8 атомов олова и 15 атомов меди рассчитано по массам атомов меди и олова.<a class=\"fn\" href=\"#s-inference\"></a> Весы нарисованы ровными, хотя 8 атомов олова легче 15 атомов меди чуть меньше чем на 1 часть из 200. Размеры 135 и 145 взяты из одного набора измерений, их точность около 5. Другие способы измерения дают другие числа.<a class=\"fn\" href=\"#s-radii\"></a> Атомы на весах нарисованы мельче, чем два атома рядом с ними. Настоящий атом не шарик с резким краем."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "The larger atom squeezes the rows around it, pressing them closer together.<a class=\"fn\" href=\"#s-solute\"></a> There is a limit to how well different atoms fit: a size difference greater than about 15 in a hundred usually makes it hard for many of them to share the same rows.<a class=\"fn\" href=\"#s-hume\"></a>",
        "ru": "Более крупный атом сжимает ряды вокруг себя, прижимая их теснее друг к другу.<a class=\"fn\" href=\"#s-solute\"></a> Разные атомы могут уживаться в рядах лишь до определённого предела: если размеры различаются больше чем примерно на 15 частей из ста, большому числу чужих атомов обычно трудно разместиться в общих рядах.<a class=\"fn\" href=\"#s-hume\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Recall the folds from chapter one. A fold has squeezed rows on one side and stretched rows on the other. On the stretched side there is more room, so a larger atom fits with less squeezing. The atom and fold sit comfortably together. A fold that reaches such a place tends to stay there. Pulling it away needs more force than moving it through plain copper.<a class=\"fn\" href=\"#s-solute\"></a>",
        "ru": "Вспомни складки из первой главы. С одной стороны складки ряды сжаты, с другой растянуты. С растянутой стороны больше места, поэтому крупный атом помещается там с меньшим сжатием. Атому и складке удобно рядом. Складка, которая попадает в такое место, стремится там остаться. Чтобы сдвинуть её дальше, нужно больше силы, чем для движения по чистой меди.<a class=\"fn\" href=\"#s-solute\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The tin atom attracts the fold to a comfortable position. It is not a wall across its path. Smaller atoms can hold folds too, on the squeezed side.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-strengthening\"></a> The foreign atom also differs from copper in [[stiffness|stiffness]], how strongly a material resists being deformed. This adds to the effect. More added atoms mean more hardening, up to the limit of what the rows can hold.<a class=\"fn\" href=\"#s-strengthening\"></a>",
        "ru": "Атом олова притягивает складку в удобное положение. Он не стоит стеной на её пути. Более мелкие атомы тоже могут удерживать складки, только со сжатой стороны.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-strengthening\"></a> Чужой атом отличается от меди и [[stiffness|жёсткостью]], то есть тем, насколько сильно материал сопротивляется изменению формы. Это усиливает действие добавки. Чем больше добавленных атомов, тем сильнее упрочнение, пока ряды ещё могут их вместить.<a class=\"fn\" href=\"#s-strengthening\"></a>"
      }
    },
    {
      "type": "widget",
      "id": "w-hold",
      "title": {
        "en": "Example, step by step. A tin atom and a fold",
        "ru": "Пример по шагам. Атом олова и складка"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-hold\"><div class=\"w-sub\"><span id=\"h-count\"></span></div><canvas id=\"h-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--tin)\">Tin atom</span><span style=\"--c:var(--tin-rich)\">Smaller foreign atom</span><span style=\"--c:var(--squeeze)\">Squeezed rows</span><span style=\"--c:var(--stretch)\">Stretched rows</span><span style=\"--c:var(--fold-move)\">Free fold</span><span style=\"--c:var(--patina)\">Held fold</span></div><div class=\"controls\"><button class=\"ghost\" id=\"h-back\">Back</button><button id=\"h-next\">Next</button></div><div class=\"caption\" id=\"h-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-hold\"><div class=\"w-sub\"><span id=\"h-count\"></span></div><canvas id=\"h-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--tin)\">Атом олова</span><span style=\"--c:var(--tin-rich)\">Чужой атом мельче меди</span><span style=\"--c:var(--squeeze)\">Сжатые ряды</span><span style=\"--c:var(--stretch)\">Растянутые ряды</span><span style=\"--c:var(--fold-move)\">Свободная складка</span><span style=\"--c:var(--patina)\">Удержанная складка</span></div><div class=\"controls\"><button class=\"ghost\" id=\"h-back\">Назад</button><button id=\"h-next\">Далее</button></div><div class=\"caption\" id=\"h-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "A larger atom squeezes the rows around it. A fold has a squeezed side and a stretched side. The larger atom fits better on the stretched side, and pulling the fold away from it takes extra force.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-strengthening\"></a> The sizes of the two atoms are drawn in their measured proportion, 145 to 135.<a class=\"fn\" href=\"#s-radii\"></a> Set by hand: how far the neighbours are pushed, which is drawn larger than in a real crystal so that it can be seen, how strong the colours are, and how hard each blow is. The size of the smaller atom in the last step was chosen by hand. It stands for no particular substance. One tin atom holds a fold only weakly. Bronze is harder because a fold meets a great many of them. A real crystal has depth, and a fold is a line running through it, not a point.",
            "ru": "Более крупный атом сжимает ряды вокруг себя. У складки есть сжатая сторона и растянутая. Крупному атому удобнее на растянутой стороне, и чтобы оторвать от него складку, нужна дополнительная сила.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-strengthening\"></a> Размеры двух атомов нарисованы в измеренном соотношении, 145 к 135.<a class=\"fn\" href=\"#s-radii\"></a> Задано вручную: насколько сдвинуты соседи (сдвиг нарисован больше, чем в настоящем кристалле, иначе его не видно), яркость цветов и сила каждого удара. Размер мелкого атома на последнем шаге выбран вручную. Он не изображает какое-то определённое вещество. Один атом олова держит складку слабо. Бронза твёрже потому, что складка встречает очень много таких атомов. У настоящего кристалла есть глубина, и складка в нём это линия, а не точка."
          }
        }
      ]
    },
    {
      "type": "text",
      "html": {
        "en": "Below, try a light blow on pure copper, then on copper with tin atoms. Watch which folds pass through and which stay held; then try a harder blow.",
        "ru": "Ниже попробуй слабо ударить по чистой меди, затем по меди с атомами олова. Посмотри, какие складки прошли, а какие задержались; потом ударь сильнее."
      }
    },
    {
      "type": "widget",
      "id": "w-tin",
      "title": {
        "en": "Lens. Tin atoms in copper’s rows",
        "ru": "Лупа. Атомы олова в рядах меди"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-tin\"><div class=\"w-sub\"><span>what holds a fold in place</span></div><canvas id=\"t-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--tin)\">Tin atom</span><span style=\"--c:var(--atom-hot)\">Distorted rows</span><span style=\"--c:var(--fold-move)\">Moving fold</span><span style=\"--c:var(--patina)\">Stopped fold</span></div><div class=\"options\"><span>Tin atoms</span><div class=\"seg\" id=\"t-amount\"><button data-value=\"0\" class=\"on\">None</button><button data-value=\"36\">1 in 36</button><button data-value=\"18\">1 in 18</button></div></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Blows: <b id=\"t-blows\"></b></span><span>Folds that left: <b id=\"t-left\"></b></span><span>Folds stopped inside: <b id=\"t-inside\"></b></span></div><div class=\"controls\"><button id=\"t-light\">Light blow</button><button id=\"t-hard\">Hard blow</button><button class=\"ghost\" id=\"t-reset\">Start over</button></div><div class=\"caption\" id=\"t-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-tin\"><div class=\"w-sub\"><span>что удерживает складку на месте</span></div><canvas id=\"t-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--tin)\">Атом олова</span><span style=\"--c:var(--atom-hot)\">Искажённые ряды</span><span style=\"--c:var(--fold-move)\">Движущаяся складка</span><span style=\"--c:var(--patina)\">Остановившаяся складка</span></div><div class=\"options\"><span>Атомы олова</span><div class=\"seg\" id=\"t-amount\"><button data-value=\"0\" class=\"on\">Нет</button><button data-value=\"36\">1 из 36</button><button data-value=\"18\">1 из 18</button></div></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Удары: <b id=\"t-blows\"></b></span><span>Складок вышло: <b id=\"t-left\"></b></span><span>Складок остановилось внутри: <b id=\"t-inside\"></b></span></div><div class=\"controls\"><button id=\"t-light\">Слабый удар</button><button id=\"t-hard\">Сильный удар</button><button class=\"ghost\" id=\"t-reset\">Начать заново</button></div><div class=\"caption\" id=\"t-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Tin atoms really do take places in copper’s rows. They are a little larger than copper atoms. Here they are drawn seven hundredths wider, using one common measure of atom size.<a class=\"fn\" href=\"#s-radii\"></a> A fold can settle into a comfortable position near a foreign atom. Moving it on takes more force.<a class=\"fn\" href=\"#s-solute\"></a> The choices of 1 tin atom in 36 and 1 in 18 correspond to about 5 and 10 parts tin by weight. These counts follow from the weights of the atoms.<a class=\"fn\" href=\"#s-inference\"></a> The tin positions are chosen at random. The blow rules are set by hand: a light blow never frees a held fold; a hard blow frees it and carries it past exactly three tin atoms before the fourth holds it. The speeds, three pairs of folds per blow and limit of 24 stopped folds are also set by hand. The picture does not show tin atoms squeezing the rows around them. A real fold is a long line that bends between many tin atoms at once. Here it is a point in a flat view. Tin atoms a few rows away also slow real folds; that effect and heat are left out.",
            "ru": "Атомы олова действительно занимают места в рядах меди. Они немного крупнее атомов меди. Здесь они нарисованы на семь сотых шире, по одному из распространённых способов измерения размера атома.<a class=\"fn\" href=\"#s-radii\"></a> Складка может занять удобное положение возле чужого атома. Чтобы сдвинуть её дальше, нужно больше силы.<a class=\"fn\" href=\"#s-solute\"></a> Варианты с 1 атомом олова из 36 и 1 из 18 соответствуют примерно 5 и 10 частям олова по массе. Эти количества получены из масс атомов.<a class=\"fn\" href=\"#s-inference\"></a> Места для олова выбраны случайно. Правила ударов заданы вручную: слабый удар никогда не освобождает удерживаемую складку; сильный освобождает её и проводит ровно мимо трёх атомов олова, а четвёртый её удерживает. Скорости, три пары складок на удар и предел в 24 остановившиеся складки тоже заданы вручную. На рисунке не показано, как атомы олова сжимают ряды вокруг себя. Настоящая складка представляет собой длинную линию, которая изгибается между многими атомами олова сразу. Здесь это точка на плоском рисунке. Атомы олова в нескольких рядах от складки тоже замедляют её; это влияние и нагрев не показаны."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Hard before the first hammer blow",
        "ru": "Твёрже ещё до первого удара"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Bronze already has extra hardness before any hammering. Tin in the rows already makes moving folds harder. Hammering then adds work hardening: more folds form and hinder each other, as in chapter one.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "Бронза уже обладает дополнительной твёрдостью до всякой ковки. Олово в рядах уже мешает складкам двигаться. Затем ковка добавляет наклёп: новых складок становится больше, и они мешают друг другу, как в первой главе.<a class=\"fn\" href=\"#s-solute\"></a><a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The [[brinell scale|Brinell scale]] is a way to measure hardness; larger numbers mean harder metal. After annealing, bronze with 1 part tin measures 50, and bronze with 8 parts measures 82. After working each to half its thickness, the values are 110 and 195. Tin raises both the starting hardness and the hardness reached by working.<a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "[[brinell scale|Шкала Бринелля]] служит для измерения твёрдости: чем больше число, тем твёрже металл. После отжига бронза с 1 частью олова даёт 50, а с 8 частями 82. Если уменьшить толщину каждой вдвое холодной обработкой, получатся 110 и 195. Олово повышает и начальную твёрдость, и твёрдость после обработки.<a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The [[vickers scale|Vickers scale]] is another hardness scale. Its numbers are roughly similar to Brinell numbers, but not exactly the same. On this scale, cast copper measures 40–50, and cold-worked copper 100–120. Fully worked bronze with 12 parts tin reaches 220. Tin itself measures only 6–10. Comparing results across the two scales is difficult.<a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "[[vickers scale|Шкала Виккерса]] тоже измеряет твёрдость. Её числа примерно похожи на числа Бринелля, но не совпадают с ними точно. В этой шкале литая медь даёт 40–50, а обработанная вхолодную 100–120. Сильно обработанная бронза с 12 частями олова достигает 220. Само олово даёт всего 6–10. Сравнивать результаты, полученные по двум разным шкалам, трудно.<a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Arsenic also helps hammered copper become harder. But above about 3 parts arsenic, adding more makes little difference to this hardening. More tin keeps adding hardness over the measured range.<a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "Мышьяк тоже помогает меди твердеть при ковке. Но после примерно 3 частей мышьяка дальнейшая добавка мало влияет на такое упрочнение. Олово в измеренном диапазоне продолжает повышать твёрдость.<a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "When the rows cannot hold it all",
        "ru": "Когда ряды не вмещают всё олово"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Copper can hold only a limited amount of tin in its rows. The theoretical limit is about 17 parts tin, but the practical limit is nearer 14. Castings rarely hold even that much evenly. Extra tin can join copper in a different crystal: the [[delta phase|delta phase]], a hard, brittle compound with about a third tin by weight.<a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "Ряды меди могут вместить лишь ограниченное количество олова. Теоретический предел около 17 частей, но на практике он ближе к 14. В отливках редко удаётся равномерно разместить даже столько. Лишнее олово может соединиться с медью в другой кристалл. Это [[delta phase|дельта-фаза]], твёрдое хрупкое соединение, в котором около трети массы приходится на олово.<a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Much of this compound makes bronze break under the hammer. Between 17 and 19 parts tin, bronze can be worked neither hot nor cold. Above 19 parts, hot working becomes possible again. <span class=\"history\">Ancient bells and mirrors often used 20–25 parts tin, with 2 to 10 parts lead and the rest copper.</span> <span class=\"history\">These objects were almost always cast.<a class=\"fn\" href=\"#s-scott\"></a></span>",
        "ru": "Если такого соединения много, бронза ломается под молотом. При содержании олова от 17 до 19 частей её нельзя ковать ни горячей, ни холодной. Выше 19 частей горячая обработка снова возможна. <span class=\"history\">В древних колоколах и зеркалах часто было 20–25 частей олова, от 2 до 10 частей свинца, а остальное составляла медь.</span> <span class=\"history\">Такие вещи почти всегда отливали.<a class=\"fn\" href=\"#s-scott\"></a></span>"
      }
    },
    {
      "type": "widget",
      "id": "w-delta",
      "title": {
        "en": "Picture. What fits in copper’s rows, and what does not",
        "ru": "Картинка. Что помещается в ряды меди, а что нет"
      },
      "caption": {
        "en": "In the first picture, all the tin atoms sit in copper’s own rows. The whole piece has one pattern, and folds can move through it, so it bends under the hammer. In the second, the rows are full. The extra tin has joined copper in a strip with a different pattern, much richer in tin. This strip is hard and brittle. Under the hammer it does not bend, and the crack runs along it. In the third, lead has been added. Lead atoms do not enter copper’s rows at all. They gather in a soft drop of their own between the grains, and the blade is weaker there.",
        "ru": "На первой картинке все атомы олова стоят в рядах самой меди. У всего куска один рисунок, складки могут по нему двигаться, и под молотом он гнётся. На второй ряды заполнены. Лишнее олово соединилось с медью в полосу с другим рисунком, где олова гораздо больше. Эта полоса твёрдая и хрупкая. Под молотом она не гнётся, и трещина идёт по ней. На третьей добавлен свинец. Атомы свинца совсем не входят в ряды меди. Они собираются между зёрнами в отдельную мягкую каплю, и клинок в этом месте слабее."
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-delta\"><div class=\"w-sub\"><span>tin, extra tin and lead</span></div><div class=\"trio\"><div><h4>About 10 parts tin</h4><canvas id=\"d-low\"></canvas></div><div><h4>More tin than the rows can hold</h4><canvas id=\"d-high\"></canvas></div><div><h4>Bronze with lead</h4><canvas id=\"d-lead\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--atom)\">Copper atom</span><span style=\"--c:var(--tin)\">Tin atom</span><span style=\"--c:var(--delta)\">Brittle crystal with another pattern</span><span style=\"--c:var(--danger)\">Crack</span><span style=\"--c:var(--lead)\">Lead atom</span></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-delta\"><div class=\"w-sub\"><span>олово, лишнее олово и свинец</span></div><div class=\"trio\"><div><h4>Около 10 частей олова</h4><canvas id=\"d-low\"></canvas></div><div><h4>Олова больше, чем вмещают ряды</h4><canvas id=\"d-high\"></canvas></div><div><h4>Бронза со свинцом</h4><canvas id=\"d-lead\"></canvas></div></div><div class=\"legend\"><span style=\"--c:var(--atom)\">Атом меди</span><span style=\"--c:var(--tin)\">Атом олова</span><span style=\"--c:var(--delta)\">Хрупкий кристалл с другим рисунком</span><span style=\"--c:var(--danger)\">Трещина</span><span style=\"--c:var(--lead)\">Атом свинца</span></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Copper’s rows hold only a limited amount of tin. Extra tin joins copper in a different crystal, a hard and brittle compound with about a third tin by weight, and much of it makes bronze break under the hammer.<a class=\"fn\" href=\"#s-scott\"></a> In the strip, 1 atom in 5 is tin, which gives about a third by weight.<a class=\"fn\" href=\"#s-inference\"></a> Simplified: the real pattern of this crystal is much more complicated than the square grid drawn here. The width and place of the strip, the places of the tin atoms and the path of the crack were chosen by hand. Lead does not dissolve in copper’s rows and tends to gather between the grains.<a class=\"fn\" href=\"#s-scott\"></a> The size and shape of the lead drop were chosen by hand. A real crystal has depth.",
            "ru": "Ряды меди вмещают лишь ограниченное количество олова. Лишнее олово соединяется с медью в другой кристалл, твёрдое и хрупкое соединение, где на олово приходится около трети массы. Если его много, бронза ломается под молотом.<a class=\"fn\" href=\"#s-scott\"></a> В полосе оловянный 1 атом из 5, это даёт около трети по массе.<a class=\"fn\" href=\"#s-inference\"></a> Упрощено: настоящий рисунок этого кристалла намного сложнее квадратной сетки, нарисованной здесь. Ширина и место полосы, места атомов олова и путь трещины выбраны вручную. Свинец не растворяется в рядах меди и обычно собирается между зёрнами.<a class=\"fn\" href=\"#s-scott\"></a> Размер и форма капли свинца выбраны вручную. У настоящего кристалла есть глубина."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "A casting does not freeze all at once",
        "ru": "Отливка твердеет не сразу"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Pure copper freezes at 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a> Bronze freezes over a range of temperatures.<a class=\"fn\" href=\"#s-scott\"></a> With about 10 parts tin, the first crystals appear near 1000 °C. Modern alloys of this kind lose their last liquid around 831–843 °C, roughly one hundred and sixty degrees below the start.<a class=\"fn\" href=\"#s-cda\"></a>",
        "ru": "Чистая медь твердеет при 1085 °C.<a class=\"fn\" href=\"#s-copper\"></a> Бронза твердеет в некотором промежутке температур.<a class=\"fn\" href=\"#s-scott\"></a> При содержании олова около 10 частей первые кристаллы появляются примерно при 1000 °C. В современных сплавах такого состава последняя жидкость исчезает около 831–843 °C, примерно на сто шестьдесят градусов ниже начала.<a class=\"fn\" href=\"#s-cda\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The first crystals contain less tin than the liquid around them. As their branches grow, each new layer holds more tin. The liquid left between the branches becomes richer still. This unevenness is called [[coring|coring]]: a crystal has a copper-rich centre and a tin-richer outside. Cooling is too quick for the tin to spread evenly through the solid.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-solidification\"></a>",
        "ru": "В первых кристаллах меньше олова, чем в окружающей жидкости. Их ветви растут, и каждый новый слой содержит больше олова. В оставшейся между ветвями жидкости его ещё больше. Такая неравномерность называется [[coring|дендритной ликвацией]]: середина кристалла богата медью, а наружная часть богаче оловом. Охлаждение идёт слишком быстро, чтобы олово успело равномерно распределиться в твёрдом металле.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-solidification\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "The last liquid fills the gaps between branches. As the casting cools further, this tin-rich filling becomes a mixture containing the hard, brittle compound. It commonly remains even in bronze with only 10 parts tin. Proper annealing of bronze with up to about 14 parts tin lets the tin spread through the grains and removes this brittle filling.<a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "Последняя жидкость заполняет промежутки между ветвями. При дальнейшем охлаждении эта богатая оловом прослойка превращается в смесь, содержащую твёрдое хрупкое соединение. Оно часто остаётся даже в бронзе всего с 10 частями олова. Правильный отжиг бронзы с содержанием олова до примерно 14 частей позволяет ему распределиться по зёрнам и убирает хрупкую прослойку.<a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Follow the casting below as it cools. Compare its falling temperature with copper's flat stretch, then anneal it and watch the tin spread out.",
        "ru": "Проследи за остыванием отливки в модели ниже. Сравни её падающую температуру с горизонтальным участком у меди, затем включи отжиг и посмотри, как распределяется олово."
      }
    },
    {
      "type": "widget",
      "id": "w-cored",
      "title": {
        "en": "Experiment 1. How bronze freezes",
        "ru": "Опыт 1. Как твердеет бронза"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-cored\"><div class=\"w-sub\"><span id=\"c-count\"></span></div><div class=\"freeze-grid\"><canvas id=\"c-canvas\"></canvas><canvas id=\"c-graph\"></canvas></div><div class=\"legend\"><span style=\"--c:var(--liquid)\">Liquid</span><span style=\"--c:var(--atom)\">Solid with little tin</span><span style=\"--c:var(--tin-rich)\">Solid with more tin</span><span style=\"--c:var(--delta)\">Brittle filling rich in tin</span></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Temperature: <b id=\"c-temp\"></b></span></div><div class=\"controls\"><button class=\"ghost\" id=\"c-back\">Back</button><button id=\"c-next\">Next</button></div><div class=\"caption\" id=\"c-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-cored\"><div class=\"w-sub\"><span id=\"c-count\"></span></div><div class=\"freeze-grid\"><canvas id=\"c-canvas\"></canvas><canvas id=\"c-graph\"></canvas></div><div class=\"legend\"><span style=\"--c:var(--liquid)\">Жидкость</span><span style=\"--c:var(--atom)\">Твёрдый металл с малым количеством олова</span><span style=\"--c:var(--tin-rich)\">Твёрдый металл с большим количеством олова</span><span style=\"--c:var(--delta)\">Хрупкая прослойка с избытком олова</span></div><div class=\"meter-head\" style=\"margin-top:14px\"><span>Температура: <b id=\"c-temp\"></b></span></div><div class=\"controls\"><button class=\"ghost\" id=\"c-back\">Назад</button><button id=\"c-next\">Далее</button></div><div class=\"caption\" id=\"c-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "This bronze has 10 parts tin. It freezes over a range of temperatures. The first solid holds less tin than the liquid, and the last liquid holds more. Real bronze castings have branching crystals with copper-rich centres and tin-rich edges. A brittle filling rich in tin remains between them. Proper annealing can even out bronze with up to about 14 parts tin.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-solidification\"></a> The temperatures 1000 and 840 °C are rounded from data-sheet values for modern bronzes with about 10 parts tin.<a class=\"fn\" href=\"#s-cda\"></a> The number, positions and shapes of the crystals are set by hand. Real crystals branch like trees, as in the photograph below. Five shades stand for a smooth change in tin content. The amount of filling and the shapes of both curves between the marked temperatures are also set by hand. The time axis has no units. As real bronze cools, the tin-rich remainder changes its crystal form twice more. Only the final brittle filling is drawn here. Grains, folds, shrinking and gas holes are left out. The colours show differences in the mixture, not the metal’s real colour.",
            "ru": "В этой бронзе 10 частей олова. Она твердеет в промежутке температур. В первом твёрдом металле олова меньше, чем в жидкости, а в последней жидкости его больше. В настоящих бронзовых отливках растут ветвящиеся кристаллы с богатой медью серединой и богатыми оловом краями. Между ними остаётся хрупкая прослойка с избытком олова. Правильный отжиг может выровнять состав бронзы с содержанием олова до примерно 14 частей.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-solidification\"></a> Температуры 1000 и 840 °C округлены по техническим данным современных бронз примерно с 10 частями олова.<a class=\"fn\" href=\"#s-cda\"></a> Число, места и очертания кристаллов заданы вручную. Настоящие кристаллы ветвятся, как деревья, что видно на фотографии ниже. Пять оттенков заменяют плавное изменение количества олова. Количество прослойки и очертания обеих кривых между отмеченными температурами тоже заданы вручную. У оси времени нет единиц. При остывании настоящей бронзы богатый оловом остаток ещё дважды меняет кристаллическое строение. Здесь показана только конечная хрупкая прослойка. Зёрна, складки, сжатие и газовые пустоты не показаны. Цвета обозначают различия состава, а не настоящий цвет металла."
          }
        }
      ]
    },
    {
      "type": "photo",
      "src": "bronze-dendrites.jpg",
      "width": 1024,
      "height": 819,
      "alt": {
        "en": "Branching crystals in red, olive and blue-grey, with a pale material between them",
        "ru": "Ветвящиеся кристаллы красного, оливкового и серо-синего цвета со светлыми промежутками"
      },
      "caption": {
        "en": "<p>A cut and polished piece of bell bronze under a microscope. The large crystals branch like trees. Chemical treatment makes the structure visible and produces these colours; they are not the metal's own colour. The stated magnification is 200:1.</p> <p class=\"credit\">Photo: Eisenbeisser, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Glockenbronze.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Разрезанный и отполированный кусок колокольной бронзы под микроскопом. Крупные кристаллы ветвятся, как деревья. Химическая обработка делает строение видимым и придаёт эти цвета; это не собственный цвет металла. Указанное увеличение 200:1.</p> <p class=\"credit\">Фото: Eisenbeisser, <a href=\"https://creativecommons.org/licenses/by-sa/3.0/\">CC BY-SA 3.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Glockenbronze.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Polished bronze has a different colour story. Copper is red. Around 5 parts tin it becomes pale pink; from about 8 to 20 parts, yellow dominates. More tin makes it paler, with a silvery appearance near 30 parts. Colour changes with the mixture, just as hardness and workability do.<a class=\"fn\" href=\"#s-colour\"></a><a class=\"fn\" href=\"#s-scott\"></a>",
        "ru": "У полированной бронзы своя смена цветов. Медь красная. Около 5 частей олова делают её бледно-розовой; примерно от 8 до 20 частей преобладает жёлтый. С дальнейшим добавлением олова металл бледнеет и около 30 частей выглядит серебристым. Вместе с составом меняются цвет, твёрдость и способность поддаваться обработке.<a class=\"fn\" href=\"#s-colour\"></a><a class=\"fn\" href=\"#s-scott\"></a>"
      }
    },
    {
      "type": "h",
      "id": "how-to-make-and-work",
      "text": {
        "en": "How to make and work bronze well",
        "ru": "Как хорошо изготовить и обработать бронзу"
      },
      "kicker": {
        "en": "The craft",
        "ru": "Ремесло"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "A useful blade needs more than a hard mixture. It must fill its mould, survive hammering and keep a hard cutting edge.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-kienlin\"></a>",
        "ru": "Для хорошего клинка мало твёрдого сплава. Металл должен заполнить форму, выдержать ковку и сохранить твёрдую режущую кромку.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-kienlin\"></a>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Six bronze recipes",
        "ru": "Шесть рецептов бронзы"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The earliest known written Chinese set of bronze recipes appears in a Chinese text on crafts called <i>Kaogong ji</i>. The recipes were written down around 300 BCE, several centuries after the Shang.</span> <span class=\"history\">The terms [[jin|jin]] and [[xi|xi]] name two ingredients mixed for casting.<a class=\"fn\" href=\"#s-pollard-recipes\"></a></span> <span class=\"history\">Six recipes set out mixtures for different objects:<a class=\"fn\" href=\"#s-kaogong\"></a></span>",
        "ru": "<span class=\"history\">Самые ранние известные письменные китайские рецепты бронзы приведены в китайском тексте о ремёслах под названием <i>Каогун цзи</i>. Эти рецепты записали около 300 года до н. э., через несколько веков после Шан.</span> <span class=\"history\">[[jin|Цзинь]] и [[xi|си]] называют два вещества, которые смешивают для литья.<a class=\"fn\" href=\"#s-pollard-recipes\"></a></span> <span class=\"history\">Для разных изделий предусмотрены шесть рецептов:<a class=\"fn\" href=\"#s-kaogong\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul> <li><span class=\"history\">Bells and cauldrons: divide the jin into six parts; xi occupies one.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Axes for cutting and shaping wood: divide the jin into five parts; xi occupies one.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Blades on long shafts: divide the jin into four parts; xi occupies one.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Large blades: divide the jin into three parts; xi occupies one.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Knives and arrowheads: divide the jin into five parts; xi occupies two.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Mirrors: jin and xi, half.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> </ul>",
        "ru": "<ul> <li><span class=\"history\">Колокола и котлы: разделить цзинь на шесть частей; одну занимает си.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Топоры для рубки и обработки дерева: разделить цзинь на пять частей; одну занимает си.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Лезвия на длинных древках: разделить цзинь на четыре части; одну занимает си.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Большие клинки: разделить цзинь на три части; одну занимает си.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Ножи и наконечники стрел: разделить цзинь на пять частей; две занимает си.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> <li><span class=\"history\">Зеркала: цзинь и си, половина.<a class=\"fn\" href=\"#s-kaogong\"></a></span></li> </ul>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The names were long taken to mean pure copper and pure tin.</span> <span class=\"history\">That reading is now disputed: both ingredients may have been prepared alloys.</span> <span class=\"history\">Analyses suggest that Shang casters at Anyang mixed three fairly pure metals: copper, tin and [[lead|lead]], a very soft metal. These six recipes use two ingredients, possibly prepared alloys. When the practice changed remains an open question.<a class=\"fn\" href=\"#s-pollard-recipes\"></a><a class=\"fn\" href=\"#s-pollard\"></a></span>",
        "ru": "<span class=\"history\">Долгое время эти названия понимали как чистую медь и чистое олово.</span> <span class=\"history\">Теперь такое прочтение оспаривают: оба вещества могли быть заранее приготовленными сплавами.</span> <span class=\"history\">Анализы позволяют предположить, что литейщики эпохи Шан в Аньяне смешивали три довольно чистых металла: медь, олово и [[lead|свинец]], очень мягкий металл. В этих шести рецептах используются два вещества, возможно, заранее приготовленные сплавы. Когда способ изменился, остаётся открытым вопросом.<a class=\"fn\" href=\"#s-pollard-recipes\"></a><a class=\"fn\" href=\"#s-pollard\"></a></span>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Choose and protect the mixture",
        "ru": "Выбрать и сохранить состав"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Match the mixture to the job.</b> <span class=\"history\">Most analysed British Bronze Age swords contain 7 to 14 parts tin; knives from one Late Bronze Age site in Austria contain 9 to 15.</span><a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> More tin adds hardness, but too much makes brittle material that can crack. A mixture suitable for a cast bell may be useless for a cold-hammered blade.<a class=\"fn\" href=\"#s-scott\"></a></li> <li><b>Weigh the separate metals.</b> Tin metal lets the smith set the mixture instead of depending on what the ore happens to contain. <span class=\"history\">This control was a likely advantage over arsenical copper.<a class=\"fn\" href=\"#s-anatolia\"></a></span></li> <li><b>Keep lead out of a blade.</b> Lead is a very soft metal. It does not dissolve in copper's rows and tends to gather between the grains, weakening the blade. It can help liquid metal fill a mould, which makes it useful in other castings.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-hermann\"></a></li> <li><b>Keep the liquid under charcoal.</b> The cover keeps air away.<a class=\"fn\" href=\"#s-oudbashi\"></a> In a separate experiment, eight remelts in a charcoal furnace lost no measurable tin, even with the crucible on top of the charcoal and the bellows blowing at it. The burning charcoal itself left too little free oxygen around the crucible. In an electric furnace with air available, tin was lost as it reacted with oxygen. Reusing bronze does not have to mean losing its tin.<a class=\"fn\" href=\"#s-fregni\"></a></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Подбери смесь под задачу.</b> <span class=\"history\">Большинство исследованных британских мечей бронзового века содержит от 7 до 14 частей олова; ножи с одного поселения позднего бронзового века в Австрии содержат от 9 до 15.</span><a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> Добавление олова повышает твёрдость, но его избыток создаёт хрупкий материал, который может треснуть. Смесь для литого колокола может не годиться для клинка, который куют вхолодную.<a class=\"fn\" href=\"#s-scott\"></a></li> <li><b>Взвесь отдельные металлы.</b> Металлическое олово позволяет задать состав, а не зависеть от случайных примесей в руде. <span class=\"history\">Вероятно, такая управляемость была преимуществом перед мышьяковой медью.<a class=\"fn\" href=\"#s-anatolia\"></a></span></li> <li><b>Не добавляй свинец в клинок.</b> Свинец очень мягкий. Он не растворяется в рядах меди и обычно собирается между зёрнами, ослабляя клинок. Зато он может помогать жидкому металлу заполнять форму, поэтому бывает полезен в других отливках.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-hermann\"></a></li> <li><b>Держи жидкость под углём.</b> Слой угля не пускает воздух.<a class=\"fn\" href=\"#s-oudbashi\"></a> В отдельном опыте восемь переплавок в угольном горне не дали измеримой потери олова, даже когда тигель стоял поверх угля и мехи дули прямо на него. Сам горящий уголь оставлял вокруг тигля слишком мало свободного кислорода. В электрической печи с доступом воздуха олово терялось, соединяясь с кислородом. Повторное использование бронзы не обязательно ведёт к потере олова.<a class=\"fn\" href=\"#s-fregni\"></a></li> </ul>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Help the metal fill the mould",
        "ru": "Помочь металлу заполнить форму"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Another casting rule was to watch the colour of the fumes. Dark fumes give way to yellow-white, then blue-white, then blue or green. The word in the last two colour names can mean either blue or green. The metal is then ready to pour.<a class=\"fn\" href=\"#s-kaogong\"></a></span>",
        "ru": "<span class=\"history\">Другое правило для литейщика: следить за цветом испарений. Тёмные сменяются жёлто-белыми, затем сине-белыми, затем синими или зелёными. Слово в двух последних названиях цветов может означать и синий, и зелёный. После этого металл можно лить.<a class=\"fn\" href=\"#s-kaogong\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Pour hot enough, but not too hot.</b> About 1100 °C was used for a mixture with 10 parts tin in casting experiments. Too little heat lets the metal freeze before filling the shape. Too much heat can leave gas holes.<a class=\"fn\" href=\"#s-zimmerman\"></a><a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Choose a mould that takes the heat.</b> <span class=\"history\">Moulds were made from stone, clay and bronze.</span> Fine-grained stone that resists sudden heating is useful. The two halves must fit closely. In one experiment, most of the bronze escaped through a small gap between them.<a class=\"fn\" href=\"#s-barbieri\"></a><a class=\"fn\" href=\"#s-runner\"></a><a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Dry and warm the mould.</b> Moisture can make gas holes.<a class=\"fn\" href=\"#s-defects\"></a> Warming helps keep metal from freezing in narrow parts, but experimenters do not agree that it always helps: one group later got better castings in unheated moulds.<a class=\"fn\" href=\"#s-bareham\"></a> Soot on a stone mould helped the casting come away.<a class=\"fn\" href=\"#s-bareham\"></a> On a bronze mould, a coating of ground charcoal, animal fat and ash kept the poured metal from welding to the mould.<a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Hold a hollow's centre in place.</b> A [[core|core]] is a piece placed inside a mould to keep metal out of a space. A clay core can make a [[socket|socket]], the hollow where a wooden handle fits. It must stay in place while metal flows around it. It must also let gas escape, or holes can form around it.<a class=\"fn\" href=\"#s-runner\"></a><a class=\"fn\" href=\"#s-zimmerman\"></a></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Нагрей достаточно, но не чрезмерно.</b> В опытах смесь с 10 частями олова заливали примерно при 1100 °C. При недостаточном нагреве металл застывает раньше, чем заполнит форму. Лишний нагрев может оставить газовые пустоты.<a class=\"fn\" href=\"#s-zimmerman\"></a><a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Выбери форму, которая выдержит жар.</b> <span class=\"history\">Формы делали из камня, глины и бронзы.</span> Подходит мелкозернистый камень, устойчивый к резкому нагреву. Две половины должны плотно сходиться. В одном опыте большая часть бронзы вытекла через маленькую щель между ними.<a class=\"fn\" href=\"#s-barbieri\"></a><a class=\"fn\" href=\"#s-runner\"></a><a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Высуши и прогрей форму.</b> Влага может дать газовые пустоты.<a class=\"fn\" href=\"#s-defects\"></a> Прогрев помогает металлу не застыть в узких участках, но экспериментаторы не согласны, что он полезен всегда: одна группа позднее получила лучшие отливки в непрогретых формах.<a class=\"fn\" href=\"#s-bareham\"></a> Сажа на каменной форме помогала вынуть отливку.<a class=\"fn\" href=\"#s-bareham\"></a> На бронзовой форме покрытие из молотого древесного угля, животного жира и золы не давало залитому металлу привариться к форме.<a class=\"fn\" href=\"#s-kowalski\"></a></li> <li><b>Закрепи то, что оставит полость.</b> [[core|Стержень]] помещают внутрь формы, чтобы металл не заполнил часть пространства. Глиняный стержень позволяет получить [[socket|втулку]], полость для деревянной рукояти. Он должен оставаться на месте, пока вокруг течёт металл. Он также должен пропускать газ, иначе вокруг могут возникнуть пустоты.<a class=\"fn\" href=\"#s-runner\"></a><a class=\"fn\" href=\"#s-zimmerman\"></a></li> </ul>"
      }
    },
    {
      "type": "photo",
      "src": "palstave-moulds.jpg",
      "width": 1278,
      "height": 1280,
      "alt": {
        "en": "Inside, outside and edge views of two pairs of bronze axe mould halves",
        "ru": "Внутренние, наружные и боковые виды двух пар половин бронзовых форм для топоров"
      },
      "caption": {
        "en": "<p><span class=\"history\">Two bronze moulds for axes with loops, found in Norfolk, England, and dated to 1400–1100 BCE.</span> Each mould has two halves. The photographs show the axe-shaped hollows, the outer faces and the halves fitted together.</p> <p class=\"credit\">Photo: Suffolk County Council / Faye Minter, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_age_hoard_(FindID_523621).jpg\">Wikimedia Commons</a></p>",
        "ru": "<p><span class=\"history\">Две бронзовые формы для топоров с петлями, найденные в Норфолке в Англии и датированные 1400–1100 годами до н. э.</span> Каждая состоит из двух половин. На снимках видны полости в форме топора, наружные стороны и соединённые половины.</p> <p class=\"credit\">Фото: Suffolk County Council / Faye Minter, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_age_hoard_(FindID_523621).jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Having the right shape is not enough. In one experiment, all twelve clay moulds for socketed axes gave castings full of gas holes. The metal looked like cheese full of holes. The experimenter suspected too little venting, clay walls that were too thick and not porous enough for gas to escape, and inexperience.<a class=\"fn\" href=\"#s-runner\"></a>",
        "ru": "Одних правильных очертаний мало. В одном опыте все двенадцать глиняных форм для втульчатых топоров дали отливки с множеством газовых пустот. Металл напоминал дырчатый сыр. Экспериментатор предположил, что причин было несколько: слишком мало выходов для газа, слишком толстые и недостаточно пористые глиняные стенки, а также недостаток опыта.<a class=\"fn\" href=\"#s-runner\"></a>"
      }
    },
    {
      "type": "photo",
      "src": "bronze-pour.jpg",
      "width": 1280,
      "height": 853,
      "alt": {
        "en": "Glowing liquid bronze pouring from a tilted ladle into a row of prepared moulds",
        "ru": "Светящаяся жидкая бронза льётся из наклонённого ковша в ряд подготовленных форм"
      },
      "caption": {
        "en": "<p>Bronze being poured into prepared moulds at a modern art foundry in Munich. The bright stream enters the opening above a mould. The furnace glows behind it.</p> <p class=\"credit\">Photo: Kritzolina, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_casting_in_Kunstgie%C3%9Ferei_M%C3%BCnchen_44.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p>Бронзу заливают в подготовленные формы в современной мастерской художественного литья в Мюнхене. Яркая струя входит в отверстие над формой. Позади светится печь.</p> <p class=\"credit\">Фото: Kritzolina, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_casting_in_Kunstgie%C3%9Ferei_M%C3%BCnchen_44.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "sub",
      "text": {
        "en": "Leave the edge hard",
        "ru": "Оставить кромку твёрдой"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<ul class=\"craft\"> <li><b>Hammer, anneal, then hammer again.</b> Cold hammering hardens the cutting edge. Annealing makes further shaping possible. Finish with cold hammering where hardness is wanted. The edge ends up harder than the rest of the blade.<a class=\"fn\" href=\"#s-kienlin\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></li> <li><b>Give annealing enough heat and time.</b> Copper alloys are commonly annealed at 500–800 °C. Below about 520 °C, the brittle filling can survive. A short heating at a higher temperature may also leave some of it.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> <span class=\"history\">The structure of early Balkan tin bronzes led researchers to conclude that their makers annealed them hotter than copper.</span> <span class=\"history\">They had learned that the new metal needed different treatment.<a class=\"fn\" href=\"#s-plocnik\"></a></span></li> <li><b>Stop before cracks appear.</b> Too much hammering cracks the metal. Annealing can grow new grains, but it cannot close these cracks. <span class=\"history\">Ancient smiths seem to have stopped when an edge was hard enough, rather than seeking the highest possible hardness.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></span></li> <li><b>Remove the casting seams and finish the surface.</b> <span class=\"history\">The ridges left where mould halves meet and the stubs where metal entered were removed by hammering and polishing.<a class=\"fn\" href=\"#s-kienlin\"></a> The edge was sharpened.<a class=\"fn\" href=\"#s-hermann\"></a></span></li> </ul>",
        "ru": "<ul class=\"craft\"> <li><b>Куй, отжигай, затем куй снова.</b> Холодная ковка упрочняет режущую кромку. Отжиг позволяет продолжить изменение формы. Там, где нужна твёрдость, закончи холодной ковкой. В итоге кромка становится твёрже остального клинка.<a class=\"fn\" href=\"#s-kienlin\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></li> <li><b>Дай отжигу достаточно жара и времени.</b> Медные сплавы обычно отжигают при 500–800 °C. Ниже примерно 520 °C хрупкая прослойка может сохраниться. Короткий нагрев до более высокой температуры тоже может убрать её не полностью.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-modlinger\"></a> <span class=\"history\">По структуре ранних оловянных бронз Балкан исследователи заключили, что их создатели отжигали бронзу при большем нагреве, чем медь.</span> <span class=\"history\">Они знали: новый металл требует другого обращения.<a class=\"fn\" href=\"#s-plocnik\"></a></span></li> <li><b>Остановись до появления трещин.</b> Чрезмерная ковка растрескивает металл. При отжиге могут вырасти новые зёрна, но трещины от этого не закроются. <span class=\"history\">По-видимому, древние мастера прекращали ковку, когда кромка становилась достаточно твёрдой, а не стремились к предельной твёрдости.<a class=\"fn\" href=\"#s-scott\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></span></li> <li><b>Убери швы отливки и отделай поверхность.</b> <span class=\"history\">Выступы на стыке половин формы и остатки металла у входа в форму удаляли ковкой и полировкой.<a class=\"fn\" href=\"#s-kienlin\"></a> Кромку затачивали.<a class=\"fn\" href=\"#s-hermann\"></a></span></li> </ul>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">In one study of Late Bronze Age tools from eastern Austria, dated to about 1080–800 BCE, the edges of axes, chisels and a pickaxe measured 215–300 on the Vickers scale.</span> <span class=\"history\">A knife annealed as its last treatment measured 145 or less.</span> <span class=\"history\">Belt clips, which needed to bend, were left annealed.<a class=\"fn\" href=\"#s-modlinger\"></a></span> For a modern sheet of bronze with 12 parts tin, the values were 139 as cast, 137 after annealing and 164 after cold working. The mixture alone does not set the final hardness.<a class=\"fn\" href=\"#s-hermann\"></a>",
        "ru": "<span class=\"history\">В одном исследовании орудий позднего бронзового века из восточной Австрии, датированных примерно 1080–800 годами до н. э., твёрдость кромок топоров, долот и кирки составила 215–300 по Виккерсу.</span> <span class=\"history\">У ножа, обработку которого закончили отжигом, она составила 145 или меньше.</span> <span class=\"history\">Поясные зажимы, которым требовалась гибкость, оставляли отожжёнными.<a class=\"fn\" href=\"#s-modlinger\"></a></span> У современного листа бронзы с 12 частями олова значения были 139 после литья, 137 после отжига и 164 после холодной обработки. Одного состава недостаточно, чтобы узнать конечную твёрдость.<a class=\"fn\" href=\"#s-hermann\"></a>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "In the model below, hammer the axe's edge and watch where it hardens. Try annealing between rounds of hammering, then choose which treatment should come last.",
        "ru": "В модели ниже прокуй кромку топора и посмотри, где растёт твёрдость. Попробуй отжиг между подходами к ковке, затем выбери, чем закончить работу."
      }
    },
    {
      "type": "widget",
      "id": "w-edge",
      "title": {
        "en": "Experiment 2. Finish the blade",
        "ru": "Опыт 2. Довести клинок до готовности"
      },
      "html": {
        "en": "<div class=\"widget mw\" id=\"w-edge\"><div class=\"w-sub\"><span id=\"e-count\"></span></div><canvas id=\"e-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--bronze)\">Bronze as cast or annealed</span><span style=\"--c:var(--atom-hot)\">Hardened by hammering</span><span style=\"--c:var(--danger)\">Crack</span></div><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Edge hardness</span><b id=\"e-edge\"></b></div><div class=\"bar\"><i id=\"e-edge-bar\"></i></div></div><div class=\"meter\"><div class=\"meter-head\"><span>Body hardness</span><b id=\"e-body\"></b></div><div class=\"bar\"><i id=\"e-body-bar\" class=\"green\"></i></div></div><div class=\"controls\"><button id=\"e-hit\">Hammer the edge</button><button id=\"e-anneal\">Anneal</button><button class=\"ghost\" id=\"e-reset\">Start over</button></div><div class=\"caption\" id=\"e-caption\"></div></div>",
        "ru": "<div class=\"widget mw\" id=\"w-edge\"><div class=\"w-sub\"><span id=\"e-count\"></span></div><canvas id=\"e-canvas\"></canvas><div class=\"legend\"><span style=\"--c:var(--bronze)\">Бронза после литья или отжига</span><span style=\"--c:var(--atom-hot)\">Упрочнено ковкой</span><span style=\"--c:var(--danger)\">Трещина</span></div><div class=\"meter\" style=\"margin-top:14px\"><div class=\"meter-head\"><span>Твёрдость кромки</span><b id=\"e-edge\"></b></div><div class=\"bar\"><i id=\"e-edge-bar\"></i></div></div><div class=\"meter\"><div class=\"meter-head\"><span>Твёрдость тела клинка</span><b id=\"e-body\"></b></div><div class=\"bar\"><i id=\"e-body-bar\" class=\"green\"></i></div></div><div class=\"controls\"><button id=\"e-hit\">Проковать кромку</button><button id=\"e-anneal\">Отжечь</button><button class=\"ghost\" id=\"e-reset\">Начать заново</button></div><div class=\"caption\" id=\"e-caption\"></div></div>"
      },
      setup(el, api) { Metal.mount(this, el, api); }
    },
    {
      "type": "details",
      "kind": "model",
      "title": {
        "en": "What the model shows and leaves out",
        "ru": "Что показывает модель и что в ней упрощено"
      },
      "blocks": [
        {
          "type": "text",
          "html": {
            "en": "Bronze Age smiths hammered cutting edges cold, annealed them and hammered again. In one study of Late Bronze Age tools from eastern Austria, dated to about 1080–800 BCE, the edges of axes, chisels and a pickaxe measured 215 to 300 on the Vickers hardness scale. A knife whose last treatment was annealing measured 145 or less.<a class=\"fn\" href=\"#s-modlinger\"></a> A bronze sheet with 12 parts tin measured 139 as cast, 137 after annealing and 164 after cold working.<a class=\"fn\" href=\"#s-hermann\"></a> Too much working causes cracks that annealing cannot close.<a class=\"fn\" href=\"#s-scott\"></a> Here hardness is shown as a multiple of the starting value. Each round adds 0.25 to that multiple. This increase, the limit of three rounds before annealing and the five rounds needed to finish are set by hand. So are the size of the hardened area and the shape of the axe. Real smiths chose when the edge was good enough; the model makes that choice for them. Polishing and sharpening are left out. So is the brittle filling in a casting, which the first anneal would also reduce.",
            "ru": "Мастера бронзового века ковали режущие кромки вхолодную, отжигали и ковали снова. В одном исследовании орудий позднего бронзового века из восточной Австрии, датированных примерно 1080–800 годами до н. э., твёрдость кромок топоров, долот и кирки составила от 215 до 300 по шкале Виккерса. У ножа, обработку которого закончили отжигом, получилось 145 или меньше.<a class=\"fn\" href=\"#s-modlinger\"></a> Лист бронзы с 12 частями олова дал 139 после литья, 137 после отжига и 164 после холодной обработки.<a class=\"fn\" href=\"#s-hermann\"></a> Чрезмерная обработка оставляет трещины, которые отжиг не закрывает.<a class=\"fn\" href=\"#s-scott\"></a> Здесь твёрдость показана как множитель начального значения. Каждый подход к ковке добавляет к множителю 0,25. Эта прибавка, предел в три подхода до отжига и пять подходов до готовности заданы вручную. Так же выбраны размер упрочнённого участка и очертания топора. Настоящие мастера сами решали, когда кромка достаточно хороша; здесь за них решает модель. Полировка и заточка не показаны. Не показана и хрупкая прослойка отливки, которую первый отжиг тоже уменьшил бы."
          }
        }
      ]
    },
    {
      "type": "sub",
      "text": {
        "en": "Heat and fumes still bring danger",
        "ru": "Жар и испарения по-прежнему опасны"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Before or during casting, arsenic leaves liquid metal as vapour of its oxide. Such fumes from mining and ore processing are known to harm the nervous system, eyes, lungs and skin.<a class=\"fn\" href=\"#s-arsenical\"></a> Water meeting liquid metal can turn suddenly to steam and throw the hot liquid metal about.<a class=\"fn\" href=\"#s-steam\"></a> The charcoal fire also brings the carbon monoxide danger from chapter three.<a class=\"fn\" href=\"#s-inference\"></a> Better metal does not remove the dangers of the fire.",
        "ru": "До или во время литья мышьяк уходит из жидкого металла в виде пара его оксида. Известно, что такие испарения при добыче и переработке руды повреждают нервную систему, глаза, лёгкие и кожу.<a class=\"fn\" href=\"#s-arsenical\"></a> Вода при встрече с жидким металлом может резко превратиться в пар и разбросать горячий жидкий металл.<a class=\"fn\" href=\"#s-steam\"></a> Угольный огонь по-прежнему опасен угарным газом, знакомым из третьей главы.<a class=\"fn\" href=\"#s-inference\"></a> Более хороший металл не избавляет от опасностей огня."
      }
    },
    {
      "type": "h",
      "id": "a-better-blade-a-longer",
      "text": {
        "en": "A better blade, a longer supply line",
        "ru": "Клинок лучше, путь к сырью длиннее"
      },
      "kicker": {
        "en": "Step 4 · What it made possible, and what stood in the way",
        "ru": "Шаг 4 · Что это дало и что мешало"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "Bronze gives a more fluid melt, allowing more complex shapes to be cast in closed moulds.<a class=\"fn\" href=\"#s-tin-trade\"></a> <span class=\"history\">It gave masters the chance to start mass production.<a class=\"fn\" href=\"#s-anatolia\"></a></span> <span class=\"history\">Stone moulds made in two halves are known from the Middle and Late Bronze Age.<a class=\"fn\" href=\"#s-barbieri\"></a></span> <span class=\"history\">Axes gained holes and sockets for handles.</span> <span class=\"history\">Daggers were joined by long swords.<a class=\"fn\" href=\"#s-anatolia\"></a><a class=\"fn\" href=\"#s-sword\"></a><a class=\"fn\" href=\"#s-runner\"></a></span>",
        "ru": "Бронза даёт более текучий расплав, позволяя отливать сложные предметы в закрытых формах.<a class=\"fn\" href=\"#s-tin-trade\"></a> <span class=\"history\">Она дала мастерам возможность начать массовое производство.<a class=\"fn\" href=\"#s-anatolia\"></a></span> <span class=\"history\">Каменные формы из двух половин известны со среднего и позднего бронзового века.<a class=\"fn\" href=\"#s-barbieri\"></a></span> <span class=\"history\">У топоров появились отверстия и втулки для рукоятей.</span> <span class=\"history\">К кинжалам добавились длинные мечи.<a class=\"fn\" href=\"#s-anatolia\"></a><a class=\"fn\" href=\"#s-sword\"></a><a class=\"fn\" href=\"#s-runner\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The first blades clearly classed as swords come from Minoan Crete around 1700 BCE.</span> <span class=\"history\">Some were more than 100 cm long.</span> <span class=\"history\">Earlier sword-like blades from Arslantepe were made of arsenical copper, not tin bronze.<a class=\"fn\" href=\"#s-sword\"></a></span>",
        "ru": "<span class=\"history\">Первые клинки, которые можно уверенно назвать мечами, происходят с минойского Крита примерно 1700 года до н. э.</span> <span class=\"history\">Некоторые были длиннее 100 см.</span> <span class=\"history\">Более ранние похожие на мечи клинки из Арслантепе сделаны из мышьяковой меди, а не оловянной бронзы.<a class=\"fn\" href=\"#s-sword\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "bronze-swords.jpg",
      "width": 1280,
      "height": 576,
      "alt": {
        "en": "A straight bronze sword and a curved bronze sword, both shown whole",
        "ru": "Прямой и изогнутый бронзовые мечи, оба показаны целиком"
      },
      "caption": {
        "en": "<p><span class=\"history\">Two Bronze Age swords from Denmark.</span> One is straight; the other curves strongly. <span class=\"history\">The curved sword was cast in one piece; the find is described as an offering or deposit of the older Bronze Age.</span></p> <p class=\"credit\">Photo: John Lee, Nationalmuseet (Denmark), <a href=\"https://creativecommons.org/licenses/by-sa/2.5/\">CC BY-SA 2.5</a>, <a href=\"https://commons.wikimedia.org/wiki/File:DO-6663-To_bronzesv%C3%A6rd.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p><span class=\"history\">Два меча бронзового века из Дании.</span> Один прямой, другой сильно изогнут. <span class=\"history\">Изогнутый меч отлили целиком; находку описывают как подношение или захоронение раннего бронзового века.</span></p> <p class=\"credit\">Фото: John Lee, Nationalmuseet (Denmark), <a href=\"https://creativecommons.org/licenses/by-sa/2.5/\">CC BY-SA 2.5</a>, <a href=\"https://commons.wikimedia.org/wiki/File:DO-6663-To_bronzesv%C3%A6rd.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Casting also made much larger objects possible.</span> <span class=\"history\">The Houmuwu [[ding|ding]], a ceremonial vessel from Anyang, weighs 832.84 kg.</span> <span class=\"history\">It is described as the heaviest surviving piece of ancient bronzeware.<a class=\"fn\" href=\"#s-houmuwu\"></a></span>",
        "ru": "<span class=\"history\">Литьё позволило делать и гораздо более крупные вещи.</span> <span class=\"history\">Хоумуву [[ding|дин]], церемониальный сосуд из Аньяна, весит 832,84 кг.</span> <span class=\"history\">Его описывают как самое тяжёлое сохранившееся древнее бронзовое изделие.<a class=\"fn\" href=\"#s-houmuwu\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "nao-bells.jpg",
      "width": 1280,
      "height": 853,
      "alt": {
        "en": "Decorated bronze bells standing with their open mouths upward",
        "ru": "Украшенные бронзовые колокола стоят открытой стороной вверх"
      },
      "caption": {
        "en": "<p><span class=\"history\">Bronze bells from the late Shang period, the thirteenth to eleventh centuries BCE.</span> They stand mouth upward. Raised faces decorate their sides. They are displayed in the Palace Museum in Taipei.</p> <p class=\"credit\">Photo: Gary Todd, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_Nao_Bells,_Late_Shang,_13th-11th_C._BC.jpg\">Wikimedia Commons</a></p>",
        "ru": "<p><span class=\"history\">Бронзовые колокола поздней эпохи Шан, тринадцатого–одиннадцатого веков до н. э.</span> Они стоят открытой стороной вверх. Бока украшены выпуклыми лицами. Колокола выставлены в Дворцовом музее в Тайбэе.</p> <p class=\"credit\">Фото: Gary Todd, <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_Nao_Bells,_Late_Shang,_13th-11th_C._BC.jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">A smaller object, the Nebra sky disc, is about 30 cm across and weighs 2.2 kg.</span> <span class=\"history\">It is tin bronze, with copper from the Mitterberg in Austria.</span> <span class=\"history\">Its burial is dated to about 1600 BCE.</span> <span class=\"history\">That dating has been challenged and defended.<a class=\"fn\" href=\"#s-nebra-wiki\"></a><a class=\"fn\" href=\"#s-nebra\"></a></span>",
        "ru": "<span class=\"history\">Небесный диск из Небры меньше: около 30 см в поперечнике при массе 2,2 кг.</span> <span class=\"history\">Он сделан из оловянной бронзы, медь для которой поступила из Миттерберга в Австрии.</span> <span class=\"history\">Его захоронение датируют примерно 1600 годом до н. э.</span> <span class=\"history\">Эту датировку оспаривали и защищали.<a class=\"fn\" href=\"#s-nebra-wiki\"></a><a class=\"fn\" href=\"#s-nebra\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Bronze could also store wealth.</span> <span class=\"history\">Buried groups of unused axes suggest that metal was kept for its value.</span> Such a buried group is a <span class=\"dterm\">hoard</span>. <span class=\"history\">Other hoards contain broken objects and casting waste.<a class=\"fn\" href=\"#s-bronze\"></a><a class=\"fn\" href=\"#s-hoard\"></a></span> <span class=\"history\">The composition of bronze objects also shows that old metal was remelted and mixed.<a class=\"fn\" href=\"#s-nebra\"></a></span>",
        "ru": "<span class=\"history\">В бронзе можно было хранить богатство.</span> <span class=\"history\">Закопанные группы неиспользованных топоров позволяют предположить, что металл берегли как ценность.</span> Такую группу спрятанных вещей называют <span class=\"dterm\">кладом</span>. <span class=\"history\">В других кладах лежат сломанные предметы и отходы литья.<a class=\"fn\" href=\"#s-bronze\"></a><a class=\"fn\" href=\"#s-hoard\"></a></span> <span class=\"history\">Состав бронзовых вещей тоже показывает, что старый металл переплавляли и смешивали.<a class=\"fn\" href=\"#s-nebra\"></a></span>"
      }
    },
    {
      "type": "photo",
      "src": "scrap-hoard.jpg",
      "width": 1280,
      "height": 482,
      "alt": {
        "en": "Four broken bronze pieces, each shown from two sides beside a scale",
        "ru": "Четыре бронзовых обломка, каждый показан с двух сторон рядом со шкалой"
      },
      "caption": {
        "en": "<p><span class=\"history\">Four fragments from a hoard of 58 bronze pieces found in Suffolk, England.</span> <span class=\"history\">They date to 1150–800 BCE, after the chapter's main end date of 1200 BCE.</span> Each fragment is shown from two sides.</p> <p class=\"credit\">Photo: Suffolk County Council Archaeology Service / Faye Minter, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_Age_hoard_(FindID_136080).jpg\">Wikimedia Commons</a></p>",
        "ru": "<p><span class=\"history\">Четыре обломка из клада с 58 бронзовыми предметами, найденного в Суффолке в Англии.</span> <span class=\"history\">Они относятся к 1150–800 годам до н. э., то есть позже основной границы этой главы, 1200 года до н. э.</span> Каждый обломок показан с двух сторон.</p> <p class=\"credit\">Фото: Suffolk County Council Archaeology Service / Faye Minter, <a href=\"https://creativecommons.org/licenses/by-sa/4.0/\">CC BY-SA 4.0</a>, <a href=\"https://commons.wikimedia.org/wiki/File:Bronze_Age_hoard_(FindID_136080).jpg\">Wikimedia Commons</a></p>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">The limit was now the supply of tin.</span> <span class=\"history\">For many cities, tools and weapons depended on a rare metal carried over thousands of kilometres.</span> <span class=\"history\">The workshop depended on roads, merchants and distant mines.<a class=\"fn\" href=\"#s-powell\"></a></span>",
        "ru": "<span class=\"history\">Теперь ограничением стало снабжение оловом.</span> <span class=\"history\">Во многих городах орудия и оружие зависели от редкого металла, который везли за тысячи километров.</span> <span class=\"history\">Мастерская зависела от дорог, купцов и далёких рудников.<a class=\"fn\" href=\"#s-powell\"></a></span>"
      }
    },
    {
      "type": "text",
      "html": {
        "en": "<span class=\"history\">Around 1200 BCE, many societies of the eastern Mediterranean broke down.</span> <span class=\"history\">Proposed causes include drought, war, migration and failures within states; no single explanation is agreed.</span> <span class=\"history\">A break in the tin trade is one old explanation, but later analyses dispute it.<a class=\"fn\" href=\"#s-collapse\"></a></span> Bronze did not simply become a worse metal. Bronze, with Vickers hardness values of 60–258, is generally harder than [[wrought iron|wrought iron]], iron shaped by hammering rather than cast, at 30–80.<a class=\"fn\" href=\"#s-bronze\"></a> The next chapter follows a different way to get a useful blade.",
        "ru": "<span class=\"history\">Около 1200 года до н. э. многие общества восточного Средиземноморья пережили крушение.</span> <span class=\"history\">Среди возможных причин называют засуху, войны, переселения и внутренние неполадки государств; единого объяснения нет.</span> <span class=\"history\">Одно из старых объяснений связывает это с обрывом торговли оловом, но более поздние исследования его оспаривают.<a class=\"fn\" href=\"#s-collapse\"></a></span> Бронза не стала просто худшим металлом. Бронза с твёрдостью 60–258 по Виккерсу обычно твёрже [[wrought iron|кованого железа]], которому придают форму ковкой, а не литьём: у него 30–80.<a class=\"fn\" href=\"#s-bronze\"></a> В следующей главе появится другой путь к полезному клинку."
      }
    },
    {
      "type": "recap",
      "title": {
        "en": "Remember",
        "ru": "Что запомнить"
      },
      "items": [
        {
          "en": "Bronze here means copper mixed with tin. Both metals are soft; their mixture can be harder than either.<a class=\"fn\" href=\"#s-scott\"></a>",
          "ru": "Бронза здесь означает медь с оловом. Оба металла мягкие, но смесь может быть твёрже каждого из них.<a class=\"fn\" href=\"#s-scott\"></a>"
        },
        {
          "en": "Tin metal lets the smith control the mixture.<a class=\"fn\" href=\"#s-anatolia\"></a> <span class=\"history\">Most Bronze Age blades contain 7 to 15 parts tin.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></span>",
          "ru": "Металлическое олово позволяет задавать состав.<a class=\"fn\" href=\"#s-anatolia\"></a> <span class=\"history\">Большинство клинков бронзового века содержит от 7 до 15 частей олова.<a class=\"fn\" href=\"#s-hermann\"></a><a class=\"fn\" href=\"#s-modlinger\"></a></span>"
        },
        {
          "en": "Tin atoms replace some copper atoms. Their different size helps hold folds in the rows, so moving a fold needs more force.<a class=\"fn\" href=\"#s-solute\"></a>",
          "ru": "Атомы олова заменяют часть атомов меди. Разница в размерах помогает удерживать складки в рядах, поэтому для их движения нужно больше силы.<a class=\"fn\" href=\"#s-solute\"></a>"
        },
        {
          "en": "Bronze starts harder and still work-hardens. Too much tin leaves a hard, brittle compound that makes hammering difficult.<a class=\"fn\" href=\"#s-scott\"></a>",
          "ru": "Бронза твёрже с самого начала и ещё упрочняется при ковке. Избыток олова даёт твёрдое хрупкое соединение, которое мешает ковке.<a class=\"fn\" href=\"#s-scott\"></a>"
        },
        {
          "en": "Bronze freezes over a range of temperatures. Its first crystals are poorer in tin; its last liquid is richer. Proper annealing can even out the mixture in bronze with up to about 14 parts tin.<a class=\"fn\" href=\"#s-scott\"></a>",
          "ru": "Бронза твердеет в промежутке температур. В первых кристаллах олова меньше, в последней жидкости больше. Правильный отжиг может выровнять состав бронзы с содержанием олова до примерно 14 частей.<a class=\"fn\" href=\"#s-scott\"></a>"
        },
        {
          "en": "A sound casting needs care with air, heat and the mould. A cutting edge needs final cold hammering; annealing last makes it softer again.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-kienlin\"></a>",
          "ru": "Для плотной отливки нужно следить за воздухом, нагревом и формой. Режущую кромку заканчивают холодной ковкой; отжиг в конце снова сделает её мягче.<a class=\"fn\" href=\"#s-defects\"></a><a class=\"fn\" href=\"#s-kienlin\"></a>"
        },
        {
          "en": "Bronze could be cast again and again. Making more of it still depended on getting rare tin from far away.<a class=\"fn\" href=\"#s-fregni\"></a><a class=\"fn\" href=\"#s-powell\"></a>",
          "ru": "Бронзу можно было переплавлять много раз. Чтобы делать её больше, всё равно требовалось доставлять редкое олово издалека.<a class=\"fn\" href=\"#s-fregni\"></a><a class=\"fn\" href=\"#s-powell\"></a>"
        }
      ]
    },
    {
      "type": "words",
      "keys": [
        "tin",
        "alloy",
        "bronze",
        "arsenic",
        "arsenical copper",
        "oxide",
        "bronze age",
        "cassiterite",
        "phosphorus",
        "jin",
        "xi",
        "solid solution",
        "stiffness",
        "brinell scale",
        "vickers scale",
        "delta phase",
        "coring",
        "lead",
        "core",
        "socket",
        "ding",
        "wrought iron"
      ]
    },
    {
      "type": "h",
      "id": "quiz",
      "text": {
        "en": "Check your understanding · 8 questions",
        "ru": "Проверь себя · 8 вопросов"
      }
    },
    {
      "type": "quiz",
      "id": "q1",
      "q": {
        "en": "Tin is softer than copper. Why can adding it make copper harder?",
        "ru": "Олово мягче меди. Почему его добавка может сделать медь твёрже?"
      },
      "options": [
        {
          "en": "It turns every copper atom into tin.",
          "ru": "Оно превращает каждый атом меди в олово."
        },
        {
          "en": "Its atoms help hold folds in the rows, so moving them needs more force.",
          "ru": "Его атомы удерживают складки в рядах, и для их движения нужно больше силы."
        },
        {
          "en": "It stops the metal from having grains.",
          "ru": "Оно не даёт металлу иметь зёрна."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Hardness depends on how easily folds move. It is not an average of the hardness of the two separate metals. Section: “A few different atoms in the rows”.",
        "ru": "Твёрдость зависит от лёгкости движения складок. Она не равна среднему между твёрдостью двух отдельных металлов. Раздел: «Несколько чужих атомов в рядах»."
      }
    },
    {
      "type": "quiz",
      "id": "q2",
      "q": {
        "en": "What advantage does separate tin metal give the smith?",
        "ru": "Какое преимущество даёт мастеру отдельное металлическое олово?"
      },
      "options": [
        {
          "en": "The amount added can be controlled.",
          "ru": "Можно задавать количество добавки."
        },
        {
          "en": "It removes the need for a mould.",
          "ru": "Больше не нужна литейная форма."
        },
        {
          "en": "It makes any amount of tin safe for a blade.",
          "ru": "Любое количество олова становится подходящим для клинка."
        }
      ],
      "answer": 0,
      "explain": {
        "en": "The smith can set the mixture instead of relying on the substances already present in the ore. Section: “Choose and protect the mixture”.",
        "ru": "Мастер может задать состав, а не зависеть от веществ, которые уже были в руде. Раздел: «Выбрать и сохранить состав»."
      }
    },
    {
      "type": "quiz",
      "id": "q3",
      "q": {
        "en": "What did jin and xi certainly mean in the old Chinese recipes?",
        "ru": "Что достоверно известно о значении цзинь и си в старых китайских рецептах?"
      },
      "options": [
        {
          "en": "Pure copper and pure tin, with no doubt.",
          "ru": "Это безусловно чистая медь и чистое олово."
        },
        {
          "en": "Two kinds of charcoal.",
          "ru": "Это два вида древесного угля."
        },
        {
          "en": "Two casting ingredients; whether they were pure metals is disputed.",
          "ru": "Это два вещества для литья; были ли они чистыми металлами, спорно."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "They may have been prepared alloys. The old ratios cannot simply be treated as modern copper-tin recipes. Section: “Six bronze recipes”.",
        "ru": "Они могли быть заранее приготовленными сплавами. Старые соотношения нельзя просто принимать за современные рецепты меди с оловом. Раздел: «Шесть рецептов бронзы»."
      }
    },
    {
      "type": "quiz",
      "id": "q4",
      "q": {
        "en": "Why can adding too much tin make bronze hard to hammer?",
        "ru": "Почему слишком большая добавка олова может мешать ковке бронзы?"
      },
      "options": [
        {
          "en": "All the tin leaves as water.",
          "ru": "Всё олово уходит в виде воды."
        },
        {
          "en": "A hard, brittle compound can form and help the metal crack.",
          "ru": "Может появиться твёрдое хрупкое соединение, из-за которого металл трескается."
        },
        {
          "en": "Tin removes all the folds.",
          "ru": "Олово убирает все складки."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "Copper's rows can hold only a limited amount of tin. Extra tin can form a different crystal compound. Section: “When the rows cannot hold it all”.",
        "ru": "Ряды меди вмещают лишь ограниченное количество олова. Излишек может образовать другое кристаллическое соединение. Раздел: «Когда ряды не вмещают всё олово»."
      }
    },
    {
      "type": "quiz",
      "id": "q5",
      "q": {
        "en": "Where is tin most concentrated as a bronze casting freezes?",
        "ru": "Где олова больше всего при затвердевании бронзовой отливки?"
      },
      "options": [
        {
          "en": "In the remaining liquid and the later parts of the crystals.",
          "ru": "В оставшейся жидкости и поздних слоях кристаллов."
        },
        {
          "en": "Only in the first crystal centres.",
          "ru": "Только в первых сердцевинах кристаллов."
        },
        {
          "en": "Everywhere equally at every moment.",
          "ru": "Везде поровну в каждый момент."
        }
      ],
      "answer": 0,
      "explain": {
        "en": "The first crystals take less tin. Their later layers and the liquid between the branches become richer in tin. Section: “A casting does not freeze all at once”.",
        "ru": "Первые кристаллы забирают меньше олова. Их поздние слои и жидкость между ветвями становятся богаче оловом. Раздел: «Отливка твердеет не сразу»."
      }
    },
    {
      "type": "quiz",
      "id": "q6",
      "q": {
        "en": "Which final treatment leaves a harder cutting edge?",
        "ru": "Какая последняя операция оставит режущую кромку более твёрдой?"
      },
      "options": [
        {
          "en": "Anneal it after all hammering.",
          "ru": "Отжиг после всей ковки."
        },
        {
          "en": "Leave it damp.",
          "ru": "Сохранение влаги."
        },
        {
          "en": "Finish with cold hammering of the edge.",
          "ru": "Холодная ковка кромки в конце работы."
        }
      ],
      "answer": 2,
      "explain": {
        "en": "Cold hammering work-hardens the edge. Annealing afterwards would soften it again. Section: “Leave the edge hard”.",
        "ru": "Холодная ковка упрочняет кромку наклёпом. Последующий отжиг снова размягчил бы её. Раздел: «Оставить кромку твёрдой»."
      }
    },
    {
      "type": "quiz",
      "id": "q7",
      "q": {
        "en": "Must remelting bronze always remove much of its tin?",
        "ru": "Всегда ли переплавка бронзы должна уносить много олова?"
      },
      "options": [
        {
          "en": "Yes, tin cannot survive a second melt.",
          "ru": "Да, олово не выдерживает второй плавки."
        },
        {
          "en": "No. Eight remelts in a charcoal furnace lost no measurable tin.",
          "ru": "Нет. Восемь переплавок в угольном горне не дали измеримой потери олова."
        },
        {
          "en": "No, because tin never reacts with oxygen.",
          "ru": "Нет, потому что олово никогда не реагирует с кислородом."
        }
      ],
      "answer": 1,
      "explain": {
        "en": "The gases around the melt matter. Tin loss in an electric furnace does not describe every charcoal fire. Section: “Choose and protect the mixture”.",
        "ru": "Важен состав газов вокруг расплава. Потери олова в электрической печи не описывают любой угольный огонь. Раздел: «Выбрать и сохранить состав»."
      }
    },
    {
      "type": "quiz",
      "id": "q8",
      "q": {
        "en": "What major limit remained even after smiths could make good bronze blades?",
        "ru": "Какое серьёзное ограничение осталось, когда мастера научились делать хорошие бронзовые клинки?"
      },
      "options": [
        {
          "en": "Tin was rare and often had to travel a long way.",
          "ru": "Олово было редким, и его часто приходилось везти издалека."
        },
        {
          "en": "Bronze could not be remelted.",
          "ru": "Бронзу нельзя было переплавить."
        },
        {
          "en": "Every bronze blade was softer than wrought iron.",
          "ru": "Любой бронзовый клинок был мягче кованого железа."
        }
      ],
      "answer": 0,
      "explain": {
        "en": "The workshop depended on a supply of tin from distant mines and on the trade that carried it. Section: “A better blade, a longer supply line”.",
        "ru": "Мастерская зависела от поставок олова из далёких рудников и торговли, которая его доставляла. Раздел: «Клинок лучше, путь к сырью длиннее»."
      }
    },
    {
      "type": "h",
      "id": "sources",
      "text": {
        "en": "Sources",
        "ru": "Источники"
      }
    },
    {
      "type": "sources",
      "items": [
        {
          "id": "s-scott",
          "html": {
            "en": "Hardness tables; gas holes in castings, hardening of copper by arsenic, solid solutions, tin limits, brittle compounds, freezing, annealing, cracks and the effects of lead: <a href=\"https://www.getty.edu/publications/resources/virtuallibrary/0892361956.pdf\">David A. Scott, Metallography and Microstructure of Ancient and Historic Metals, 1991</a>.",
            "ru": "Таблицы твёрдости; газовые пустоты в отливках, упрочнение меди мышьяком, твёрдые растворы, предел содержания олова, хрупкие соединения, затвердевание, отжиг, трещины и влияние свинца: <a href=\"https://www.getty.edu/publications/resources/virtuallibrary/0892361956.pdf\">David A. Scott, Metallography and Microstructure of Ancient and Historic Metals, 1991</a>."
          }
        },
        {
          "id": "s-bronze",
          "html": {
            "en": "Bronze; unused axes as stored value; comparison with wrought iron: <a href=\"https://en.wikipedia.org/wiki/Bronze\">Wikipedia, Bronze</a>.",
            "ru": "Бронза; неиспользованные топоры как запас ценности; сравнение с кованым железом: <a href=\"https://en.wikipedia.org/wiki/Bronze\">Wikipedia, Bronze</a>."
          }
        },
        {
          "id": "s-solute",
          "html": {
            "en": "Larger and smaller atoms holding folds in crystal rows: <a href=\"https://www.doitpoms.ac.uk/tlplib/work_harden/interactions.php\">University of Cambridge, DoITPoMS, Dislocation–solute interactions</a>.",
            "ru": "Удержание складок в кристаллических рядах более крупными и более мелкими атомами: <a href=\"https://www.doitpoms.ac.uk/tlplib/work_harden/interactions.php\">University of Cambridge, DoITPoMS, Dislocation–solute interactions</a>."
          }
        },
        {
          "id": "s-arsenical",
          "html": {
            "en": "Arsenical copper, uncertain deliberate additions, Norşuntepe, fumes and disputed reasons for replacement by tin: <a href=\"https://en.wikipedia.org/wiki/Arsenical_bronze\">Wikipedia, Arsenical bronze</a>.",
            "ru": "Мышьяковая медь, неопределённость намеренных добавок, Норшунтепе, испарения и спорные причины перехода к олову: <a href=\"https://en.wikipedia.org/wiki/Arsenical_bronze\">Wikipedia, Arsenical bronze</a>."
          }
        },
        {
          "id": "s-oudbashi",
          "html": {
            "en": "Early alloys in Iran and the Near East; four routes to bronze; charcoal cover, oxygen removal and casting: <a href=\"https://doi.org/10.5772/32687\">Oudbashi, Emami and Davami, Bronze in Archaeology, 2012</a>.",
            "ru": "Ранние сплавы Ирана и Ближнего Востока; четыре пути получения бронзы; слой угля, удаление кислорода и литьё: <a href=\"https://doi.org/10.5772/32687\">Oudbashi, Emami and Davami, Bronze in Archaeology, 2012</a>."
          }
        },
        {
          "id": "s-anatolia",
          "html": {
            "en": "Control of tin content, the change from arsenic, Kestel, proposed discovery of cassiterite and the opportunity for mass production: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/anatolian_metallurgy_review_yalcin_oezbal.pdf\">Yalçın and Özbal, History of Mining and Metallurgy in Anatolia</a>. Weighing the separate metals is the textbook author's craft inference from control of composition.",
            "ru": "Управление содержанием олова, переход от мышьяка, Кестель, предполагаемое открытие касситерита и возможность массового производства: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/anatolian_metallurgy_review_yalcin_oezbal.pdf\">Yalçın and Özbal, History of Mining and Metallurgy in Anatolia</a>. Совет взвешивать отдельные металлы является ремесленным выводом автора учебника из возможности управлять составом."
          }
        },
        {
          "id": "s-plocnik",
          "html": {
            "en": "Pločnik foil, its date and composition, natural mixed ores, later bronze and early annealing: <a href=\"https://doi.org/10.1017/S0003598X0004984X\">Radivojević and others, Tainted ores and the rise of tin bronzes in Eurasia, 2013</a>.",
            "ru": "Фольга из Плочника, её дата и состав, природные смешанные руды, позднейшая бронза и ранний отжиг: <a href=\"https://doi.org/10.1017/S0003598X0004984X\">Radivojević and others, Tainted ores and the rise of tin bronzes in Eurasia, 2013</a>."
          }
        },
        {
          "id": "s-tin",
          "html": {
            "en": "Tin melting at 232 °C: <a href=\"https://en.wikipedia.org/wiki/Tin\">Wikipedia, Tin</a>.",
            "ru": "Плавление олова при 232 °C: <a href=\"https://en.wikipedia.org/wiki/Tin\">Wikipedia, Tin</a>."
          }
        },
        {
          "id": "s-bronze-age",
          "html": {
            "en": "Regional Bronze Age dates and large-scale production at Erlitou: <a href=\"https://en.wikipedia.org/wiki/Bronze_Age\">Wikipedia, Bronze Age</a>.",
            "ru": "Даты бронзового века по регионам и крупное производство в Эрлитоу: <a href=\"https://en.wikipedia.org/wiki/Bronze_Age\">Wikipedia, Bronze Age</a>."
          }
        },
        {
          "id": "s-pollard",
          "html": {
            "en": "Anyang dates, three fairly pure metals in Shang casting and the open question of when prepared ingredients replaced them: <a href=\"https://doi.org/10.1007/s12520-023-01853-x\">Pollard, Zhang and Liu, Bronze alloying recipes at Anyang during the Shang Dynasty, 2023</a>.",
            "ru": "Даты Аньяна, три довольно чистых металла в литье эпохи Шан и открытый вопрос о времени перехода к заранее приготовленным веществам: <a href=\"https://doi.org/10.1007/s12520-023-01853-x\">Pollard, Zhang and Liu, Bronze alloying recipes at Anyang during the Shang Dynasty, 2023</a>."
          }
        },
        {
          "id": "s-otzi",
          "html": {
            "en": "Ötzi's dates, cast copper axe without mechanical hardening, and stone knife: <a href=\"https://en.wikipedia.org/wiki/%C3%96tzi\">Wikipedia, Ötzi</a>.",
            "ru": "Даты жизни Эци, литой медный топор без упрочнения ковкой и каменный нож: <a href=\"https://en.wikipedia.org/wiki/%C3%96tzi\">Wikipedia, Ötzi</a>."
          }
        },
        {
          "id": "s-tin-trade",
          "html": {
            "en": "Cassiterite, relative rarity, tin districts, unknown early sources and more complex moulds: <a href=\"https://en.wikipedia.org/wiki/Tin_sources_and_trade_during_antiquity\">Wikipedia, Tin sources and trade during antiquity</a>.",
            "ru": "Касситерит, сравнительная редкость, оловянные районы, неизвестные ранние источники и усложнение форм: <a href=\"https://en.wikipedia.org/wiki/Tin_sources_and_trade_during_antiquity\">Wikipedia, Tin sources and trade during antiquity</a>."
          }
        },
        {
          "id": "s-powell",
          "html": {
            "en": "Tin deposits, long-distance trade, Uluburun’s cargo and date, the common Late Bronze Age copper-to-tin ratio and proposed tin origins: <a href=\"https://doi.org/10.1126/sciadv.abq3766\">Powell and others, Tin from Uluburun shipwreck, 2022</a>. Cargo weights and the resulting bronze quantity are approximate.",
            "ru": "Месторождения олова, дальняя торговля, груз и дата Улубуруна, обычное соотношение меди и олова в позднем бронзовом веке и предполагаемые источники олова: <a href=\"https://doi.org/10.1126/sciadv.abq3766\">Powell and others, Tin from Uluburun shipwreck, 2022</a>. Масса груза и количество возможной бронзы приблизительны."
          }
        },
        {
          "id": "s-dercksen",
          "html": {
            "en": "Assur–Kanesh trade, varying estimates and Šalim-ahum's donkey-loads: <a href=\"https://hdl.handle.net/1887/3721453\">J. G. Dercksen, The golden interval of Old Assyrian trade, 2022</a>.",
            "ru": "Торговля между Ашшуром и Канешем, разные оценки объёма и ослиные вьюки Шалим-ахума: <a href=\"https://hdl.handle.net/1887/3721453\">J. G. Dercksen, The golden interval of Old Assyrian trade, 2022</a>."
          }
        },
        {
          "id": "s-kultepe",
          "html": {
            "en": "Over 23000 surviving clay tablets: <a href=\"https://en.wikipedia.org/wiki/K%C3%BCltepe\">Wikipedia, Kültepe</a>.",
            "ru": "Более 23000 сохранившихся глиняных табличек: <a href=\"https://en.wikipedia.org/wiki/K%C3%BCltepe\">Wikipedia, Kültepe</a>."
          }
        },
        {
          "id": "s-uluburun",
          "html": {
            "en": "Uluburun's location and cargo of copper and tin ingots: <a href=\"https://en.wikipedia.org/wiki/Uluburun_shipwreck\">Wikipedia, Uluburun shipwreck</a>.",
            "ru": "Место крушения у Улубуруна и груз медных и оловянных слитков: <a href=\"https://en.wikipedia.org/wiki/Uluburun_shipwreck\">Wikipedia, Uluburun shipwreck</a>."
          }
        },
        {
          "id": "s-berger",
          "html": {
            "en": "Disputed Uluburun tin origins and Britain as a proposed source: <a href=\"https://doi.org/10.3389/feart.2023.1211478\">Berger and others, Why Central Asia's Mushiston is not a source for the Late Bronze Age tin ingots from the Uluburun shipwreck, 2023</a>.",
            "ru": "Спор о происхождении олова Улубуруна и Британия как возможный источник: <a href=\"https://doi.org/10.3389/feart.2023.1211478\">Berger and others, Why Central Asia's Mushiston is not a source for the Late Bronze Age tin ingots from the Uluburun shipwreck, 2023</a>."
          }
        },
        {
          "id": "s-zimmerman",
          "html": {
            "en": "Copper melted before tin; crucible, charcoal, bellows, pouring temperature and core placement: <a href=\"https://exarc.net/ark:/88735/10076\">Jochum Zimmerman, Künzler Wagner and Osimitz, From the Object to the Mould, 2012</a>.",
            "ru": "Плавление меди перед добавлением олова; тигель, уголь, мехи, температура заливки и положение стержня: <a href=\"https://exarc.net/ark:/88735/10076\">Jochum Zimmerman, Künzler Wagner and Osimitz, From the Object to the Mould, 2012</a>."
          }
        },
        {
          "id": "s-fregni",
          "html": {
            "en": "Melting copper and tin together; eight charcoal-furnace remelts without measurable tin loss, contrasted with electric furnaces: <a href=\"https://exarc.net/ark:/88735/10311\">E. G. Fregni, Now we're Cooking with Gas!, 2017</a>.",
            "ru": "Совместное плавление меди и олова; восемь переплавок в угольном горне без измеримой потери олова в сравнении с электрическими печами: <a href=\"https://exarc.net/ark:/88735/10311\">E. G. Fregni, Now we're Cooking with Gas!, 2017</a>."
          }
        },
        {
          "id": "s-hermann",
          "html": {
            "en": "Sword compositions, effects of lead, replica manufacture and measured sheet hardness: <a href=\"https://doi.org/10.1007/s10816-020-09451-0\">Hermann and others, Bronze Age Swordsmanship, 2020</a>.",
            "ru": "Состав мечей, влияние свинца, изготовление копий и измеренная твёрдость листа: <a href=\"https://doi.org/10.1007/s10816-020-09451-0\">Hermann and others, Bronze Age Swordsmanship, 2020</a>."
          }
        },
        {
          "id": "s-modlinger",
          "html": {
            "en": "Ancient tool compositions, edge hardness, annealing last, belt clips, surviving brittle filling and stopping short of maximum hardness: <a href=\"https://doi.org/10.1007/s12520-021-01378-1\">Mödlinger and Trebsche, Work on the cutting edge, 2021</a>.",
            "ru": "Состав древних орудий, твёрдость кромок, отжиг в конце работы, поясные зажимы, сохранение хрупкой прослойки и остановка до предельной твёрдости: <a href=\"https://doi.org/10.1007/s12520-021-01378-1\">Mödlinger and Trebsche, Work on the cutting edge, 2021</a>."
          }
        },
        {
          "id": "s-copper",
          "html": {
            "en": "Copper’s melting point of 1084.62 °C, rounded to 1085 °C in the chapter: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>.",
            "ru": "Температура плавления меди 1084,62 °C, округлённая в главе до 1085 °C: <a href=\"https://en.wikipedia.org/wiki/Copper\">Wikipedia, Copper</a>."
          }
        },
        {
          "id": "s-cda",
          "html": {
            "en": "Approximate freezing temperatures of modern tin bronzes that also contain a little phosphorus, so the figures are not exactly those of a pure copper and tin mixture: <a href=\"https://alloys.copper.org/alloy/C90700\">Copper Development Association, C90700</a>, <a href=\"https://alloys.copper.org/alloy/C52400\">C52400</a>, <a href=\"https://alloys.copper.org/alloy/C51000\">C51000</a>, <a href=\"https://alloys.copper.org/alloy/C91100\">C91100</a>, <a href=\"https://alloys.copper.org/alloy/C91300\">C91300</a>.",
            "ru": "Приблизительные температуры затвердевания современных оловянных бронз, содержащих также немного фосфора, поэтому числа не вполне соответствуют смеси только меди и олова: <a href=\"https://alloys.copper.org/alloy/C90700\">Copper Development Association, C90700</a>, <a href=\"https://alloys.copper.org/alloy/C52400\">C52400</a>, <a href=\"https://alloys.copper.org/alloy/C51000\">C51000</a>, <a href=\"https://alloys.copper.org/alloy/C91100\">C91100</a>, <a href=\"https://alloys.copper.org/alloy/C91300\">C91300</a>."
          }
        },
        {
          "id": "s-inference",
          "html": {
            "en": "The counts of about 1 tin atom in 18 and 1 in 36, the balance of 8 tin atoms against 15 copper atoms, and 1 in 5 for the brittle compound, are the textbook author's calculations from copper and tin atomic weights. The reminders about charcoal fumes and the limits of the fire carry forward chapter three; applying them to the bronze workshop and the transition to iron is the textbook author's inference.",
            "ru": "Доли примерно 1 атом олова из 18 и 1 из 36, равновесие 8 атомов олова и 15 атомов меди, а также 1 из 5 для хрупкого соединения рассчитаны автором учебника по атомным массам меди и олова. Напоминания об угарном газе и пределах нагрева продолжают третью главу; их применение к бронзовой мастерской и переходу к железу является выводом автора учебника."
          }
        },
        {
          "id": "s-pollard-recipes",
          "html": {
            "en": "Date of the Kaogong ji and the possible meaning of jin and xi as prepared alloys: <a href=\"https://doi.org/10.1007/s12520-023-01747-y\">Pollard and Liu, Predicting bronze casting recipes in ancient China, 2023</a>.",
            "ru": "Дата Каогун цзи и возможное значение цзинь и си как готовых сплавов: <a href=\"https://doi.org/10.1007/s12520-023-01747-y\">Pollard and Liu, Predicting bronze casting recipes in ancient China, 2023</a>."
          }
        },
        {
          "id": "s-kaogong",
          "html": {
            "en": "Six recipes and the sequence of fume colours: <a href=\"https://zh.wikisource.org/wiki/周禮/冬官考工記\">Kaogong ji, Chinese text</a>. The rendering of the ratios is the textbook author's reading of the Chinese text.",
            "ru": "Шесть рецептов и последовательность цветов испарений: <a href=\"https://zh.wikisource.org/wiki/周禮/冬官考工記\">Kaogong ji, Chinese text</a>. Передача соотношений является прочтением китайского текста автором учебника."
          }
        },
        {
          "id": "s-strengthening",
          "html": {
            "en": "Solid solutions, stiffness effects and how hardening grows with added atoms: <a href=\"https://en.wikipedia.org/wiki/Solid_solution_strengthening\">Wikipedia, Solid solution strengthening</a>.",
            "ru": "Твёрдые растворы, влияние жёсткости и рост упрочнения с количеством добавленных атомов: <a href=\"https://en.wikipedia.org/wiki/Solid_solution_strengthening\">Wikipedia, Solid solution strengthening</a>."
          }
        },
        {
          "id": "s-radii",
          "html": {
            "en": "The empirical size pair for copper and tin, and differing measures of atom size: <a href=\"https://en.wikipedia.org/wiki/Atomic_radii_of_the_elements_(data_page)\">Wikipedia, Atomic radii of the elements</a>.",
            "ru": "Пара эмпирических размеров меди и олова и разные способы измерения размеров атома: <a href=\"https://en.wikipedia.org/wiki/Atomic_radii_of_the_elements_(data_page)\">Wikipedia, Atomic radii of the elements</a>."
          }
        },
        {
          "id": "s-hume",
          "html": {
            "en": "The approximate atom-size rule for sharing crystal rows: <a href=\"https://www.phase-trans.msm.cam.ac.uk/2004/titanium/hume.rothery.html\">H. K. D. H. Bhadeshia, Solid Solutions: The Hume-Rothery Rules</a>.",
            "ru": "Приблизительное правило размеров атомов для размещения в общих рядах: <a href=\"https://www.phase-trans.msm.cam.ac.uk/2004/titanium/hume.rothery.html\">H. K. D. H. Bhadeshia, Solid Solutions: The Hume-Rothery Rules</a>."
          }
        },
        {
          "id": "s-solidification",
          "html": {
            "en": "Coring during freezing and slow spreading of atoms in the solid: <a href=\"https://www.doitpoms.ac.uk/tlplib/solidification_alloys/printall.php\">University of Cambridge, DoITPoMS, Solidification of Alloys</a>.",
            "ru": "Дендритная ликвация при затвердевании и медленное перемещение атомов в твёрдом металле: <a href=\"https://www.doitpoms.ac.uk/tlplib/solidification_alloys/printall.php\">University of Cambridge, DoITPoMS, Solidification of Alloys</a>."
          }
        },
        {
          "id": "s-colour",
          "html": {
            "en": "Measured colours of polished copper-tin samples: <a href=\"https://discovery.ucl.ac.uk/id/eprint/10042747/\">Radivojević and others, Experimental design of the Cu-As-Sn ternary colour diagram, 2017</a>.",
            "ru": "Измеренные цвета полированных образцов меди с оловом: <a href=\"https://discovery.ucl.ac.uk/id/eprint/10042747/\">Radivojević and others, Experimental design of the Cu-As-Sn ternary colour diagram, 2017</a>."
          }
        },
        {
          "id": "s-kienlin",
          "html": {
            "en": "Casting, cold working, annealing and final cold hammering; seams and surface finishing: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">T. L. Kienlin, Aspects of the Development of Casting and Forging Techniques, 2011</a>.",
            "ru": "Литьё, холодная обработка, отжиг и завершающая холодная ковка; швы и отделка поверхности: <a href=\"https://www.tf.uni-kiel.de/matwis/amat/iss/kap_a/articles/kienlin_2011_casting_details.pdf\">T. L. Kienlin, Aspects of the Development of Casting and Forging Techniques, 2011</a>."
          }
        },
        {
          "id": "s-defects",
          "html": {
            "en": "Moisture, gas holes, pouring temperature and incomplete filling: <a href=\"https://en.wikipedia.org/wiki/Casting_defect\">Wikipedia, Casting defect</a>.",
            "ru": "Влага, газовые пустоты, температура заливки и неполное заполнение: <a href=\"https://en.wikipedia.org/wiki/Casting_defect\">Wikipedia, Casting defect</a>."
          }
        },
        {
          "id": "s-kowalski",
          "html": {
            "en": "Bronze moulds, release coatings and defects after overheating: <a href=\"https://doi.org/10.35686/ar.2019.3\">Kowalski and others, Towards direct casting, 2019</a>.",
            "ru": "Бронзовые формы, разделительные покрытия и дефекты после перегрева: <a href=\"https://doi.org/10.35686/ar.2019.3\">Kowalski and others, Towards direct casting, 2019</a>."
          }
        },
        {
          "id": "s-barbieri",
          "html": {
            "en": "Two-part stone moulds of the Middle and Late Bronze Age, stone choice and a failed pour through a gap between mould halves: <a href=\"https://exarc.net/ark:/88735/10145\">Barbieri and Cavazzuti, Stone Moulds from Terramare, 2014</a>.",
            "ru": "Каменные формы из двух половин среднего и позднего бронзового века, выбор камня и неудачная заливка с утечкой через щель между половинами формы: <a href=\"https://exarc.net/ark:/88735/10145\">Barbieri and Cavazzuti, Stone Moulds from Terramare, 2014</a>."
          }
        },
        {
          "id": "s-runner",
          "html": {
            "en": "Clay cores, sockets, gas escape, fine ash to keep clay from sticking to the model, and twelve failed castings with their suspected causes: <a href=\"https://exarc.net/ark:/88735/10490\">T. Runner, Socketed Axes of the Irish Late Bronze Age, 2020</a>.",
            "ru": "Глиняные стержни, втулки, выход газа, мелкая зола против прилипания глины к модели и двенадцать неудачных отливок с предполагаемыми причинами: <a href=\"https://exarc.net/ark:/88735/10490\">T. Runner, Socketed Axes of the Irish Late Bronze Age, 2020</a>."
          }
        },
        {
          "id": "s-bareham",
          "html": {
            "en": "Warming moulds to keep metal from freezing in narrow parts, later better results without warming, and soot on stone moulds to help castings come away: <a href=\"https://hmsjournal.org/index.php/home/article/download/464/445\">T. Bareham, Bronze casting experiments, 1994</a>.",
            "ru": "Прогрев форм против застывания металла в узких участках, позднейшие лучшие результаты без прогрева и сажа на каменных формах для извлечения отливок: <a href=\"https://hmsjournal.org/index.php/home/article/download/464/445\">T. Bareham, Bronze casting experiments, 1994</a>."
          }
        },
        {
          "id": "s-steam",
          "html": {
            "en": "Water meeting liquid metal and throwing it as steam forms: <a href=\"https://en.wikipedia.org/wiki/Steam_explosion\">Wikipedia, Steam explosion</a>.",
            "ru": "Встреча воды с жидким металлом и его выброс при образовании пара: <a href=\"https://en.wikipedia.org/wiki/Steam_explosion\">Wikipedia, Steam explosion</a>."
          }
        },
        {
          "id": "s-sword",
          "html": {
            "en": "Early swords on Crete and earlier arsenical-copper blades at Arslantepe: <a href=\"https://en.wikipedia.org/wiki/Bronze_Age_sword\">Wikipedia, Bronze Age sword</a>.",
            "ru": "Ранние мечи Крита и более ранние клинки из мышьяковой меди в Арслантепе: <a href=\"https://en.wikipedia.org/wiki/Bronze_Age_sword\">Wikipedia, Bronze Age sword</a>."
          }
        },
        {
          "id": "s-houmuwu",
          "html": {
            "en": "The Houmuwu ding, its weight and its place among surviving ancient bronzes: <a href=\"https://en.wikipedia.org/wiki/Houmuwu_ding\">Wikipedia, Houmuwu ding</a>.",
            "ru": "Хоумуву дин, его масса и место среди сохранившихся древних бронзовых вещей: <a href=\"https://en.wikipedia.org/wiki/Houmuwu_ding\">Wikipedia, Houmuwu ding</a>."
          }
        },
        {
          "id": "s-nebra-wiki",
          "html": {
            "en": "Nebra disc dimensions and weight: <a href=\"https://en.wikipedia.org/wiki/Nebra_sky_disc\">Wikipedia, Nebra sky disc</a>.",
            "ru": "Размеры и масса диска из Небры: <a href=\"https://en.wikipedia.org/wiki/Nebra_sky_disc\">Wikipedia, Nebra sky disc</a>."
          }
        },
        {
          "id": "s-nebra",
          "html": {
            "en": "Nebra dating dispute, tin bronze, Mitterberg copper and evidence for remelting mixed metal: <a href=\"https://doi.org/10.1553/archaeologia104s89\">Pernicka and others, Why the Nebra Sky Disc Dates to the Early Bronze Age, 2020</a>.",
            "ru": "Спор о датировке Небры, оловянная бронза, медь Миттерберга и признаки переплавки смешанного металла: <a href=\"https://doi.org/10.1553/archaeologia104s89\">Pernicka and others, Why the Nebra Sky Disc Dates to the Early Bronze Age, 2020</a>."
          }
        },
        {
          "id": "s-hoard",
          "html": {
            "en": "Buried groups of objects and hoards of scrap: <a href=\"https://en.wikipedia.org/wiki/Hoard\">Wikipedia, Hoard</a>.",
            "ru": "Группы вещей в земле и клады лома: <a href=\"https://en.wikipedia.org/wiki/Hoard\">Wikipedia, Hoard</a>."
          }
        },
        {
          "id": "s-collapse",
          "html": {
            "en": "Eastern Mediterranean collapse, disputed causes and the challenge to the tin-shortage explanation: <a href=\"https://en.wikipedia.org/wiki/Late_Bronze_Age_collapse\">Wikipedia, Late Bronze Age collapse</a>.",
            "ru": "Крушение обществ восточного Средиземноморья, спорные причины и возражения против объяснения нехваткой олова: <a href=\"https://en.wikipedia.org/wiki/Late_Bronze_Age_collapse\">Wikipedia, Late Bronze Age collapse</a>."
          }
        }
      ]
    }
  ]
});
}
