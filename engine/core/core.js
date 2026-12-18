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
const saveHooks = [];
const save = () => { try { localStorage.setItem(cfg.storageKey, JSON.stringify(store)); } catch (e) {} saveHooks.forEach(fn => fn(store)); };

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
const initHooks = [], topHooks = [], renderedHooks = [], sidebarHooks = [], homeHooks = [];
let disposers = [];
const onDispose = fn => disposers.push(fn);

const Course = window.Course = {
  /** Sets the book's options (storageKey, langs, mark, pdf, paths, glossaryJump, sidebarToc, figureNumbers, touchHover, autotermBlocks, ui); injected by the build from book.config.mjs. */
  config(c) { const { ui, ...rest } = c || {}; Object.assign(cfg, rest); addUI(ui); },
  /** Registers a plug-in: `Course.plugin(E => ({ name, ui, blocks, rich, protect, progress, widget, popover, init, saved, lessonTop, rendered, sidebar, home, course }))`; `E` is the engine toolbox. */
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
    if (p.init) initHooks.push(p.init);
    if (p.saved) saveHooks.push(p.saved);
    if (p.lessonTop) topHooks.push(p.lessonTop);
    if (p.rendered) renderedHooks.push(p.rendered);
    if (p.sidebar) sidebarHooks.push(p.sidebar);
    if (p.home) homeHooks.push(p.home);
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
    if (o.hover !== false) {
      c.addEventListener('pointermove', e => { if (!cfg.touchHover && e.pointerType !== 'mouse') return; const [x, y] = pos(e); f.ptr = { x, y, in: true }; f.redraw(); });
      c.addEventListener('pointerleave', () => { f.ptr = { x: -1, y: -1, in: false }; f.redraw(); });
      c.addEventListener('pointerdown', e => { const [x, y] = pos(e); f.tap = { x, y, in: true }; if (o.onTap) o.onTap(x, y); f.redraw(); });
    }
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
      select({ label, options, value, onChange }) {
        const l = h('label', 'ctl-c ctl-sel', `<span>${wr(label)}</span>`);
        const s = h('select');
        options.forEach(o => { const op = h('option', '', esc(L(Array.isArray(o) ? o[1] : o))); op.value = Array.isArray(o) ? o[0] : o; s.append(op); });
        if (value !== undefined) s.value = value;
        s.addEventListener('change', () => onChange && onChange(s.value));
        l.append(s); row.append(l);
        return { input: s, get value() { return s.value; }, set(v) { s.value = v; } };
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
  if (!l) return t('homeTitle') || t('book');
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
  sidebarHooks.forEach(fn => fn(sideEl));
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
  homeHooks.forEach(fn => fn(mainEl));
}
/** What plug-ins add under a chapter's header (`lessonTop`), appended to `s`. */
function lessonTop(l, s) {
  topHooks.forEach(fn => { const x = fn(l); if (x) s.append(...[].concat(x)); });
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
  lessonTop(l, s);
  renderBlocks(l, s, newCtx(l));
  renderedHooks.forEach(fn => fn(s, l));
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
    lessonTop(l, s);
    const ctx = newCtx(l);
    renderBlocks(l, s, ctx);
    renderedHooks.forEach(fn => fn(s, l));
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
  const waits = initHooks.map(fn => fn()).filter(x => x && x.then);
  if (waits.length) return Promise.all(waits).catch(e => console.error(e)).then(start);
  start();
}
function start() {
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
