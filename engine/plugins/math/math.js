Course.plugin(E => {
'use strict';
const { h, esc, t, L, rich, revealer, markDone, save, PRINT } = E;
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

const mathCache = new Map();
const MATH_RE = /\\begin\{(align\*|alignat\*|aligned|equation\*|gather\*)\}[\s\S]*?\\end\{\1\}|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^$]+\$/g;
const MATH_PUNCT_RE = new RegExp(`(${MATH_RE.source.replace('\\1', '\\2')})([.,;:!?)]?)`, 'g');
/** Colours x, dx, y, dy in a TeX string the way figures draw them (classes c-x, c-dx, c-y, c-dy). */
const paintTex = s => s.replace(/(?<![\\a-zA-Z])(d?)([xy])(?![a-zA-Z])/g, (m, d, v) => `{\\htmlClass{c-${d}${v}}{${d}${v}}}`);
const KATEX_TRUST = ctx => ctx.command === '\\htmlClass' && /^c-d?[xy]$/.test(ctx.class);
/** Renders one TeX formula with KaTeX (cached); `paint` colours x, dx, y, dy. */
function tex(src, display, paint) {
  const key = (display ? 'D' : 'I') + (paint ? 'P' : '') + src;
  let out = mathCache.get(key);
  if (out === undefined) {
    src = src.replace(/(\d),(?=\d{3}(?!\d))/g, '$1{,}').replace(/°/g, '^{\\circ}');
    if (paint) src = paintTex(src);
    try { out = window.katex.renderToString(src, { displayMode: display, throwOnError: false, strict: 'ignore', output: 'html', trust: KATEX_TRUST }); }
    catch (e) { out = `<code>${esc(src)}</code>`; }
    mathCache.set(key, out);
  }
  return out;
}
const UNIT_RE = /(\d\$?) +(?=(?:inch|inches|feet|foot|ft|yards?|miles?|seconds?|minutes?|hours?|days?|years?|lbs?|pounds?|shillings?|pence|degrees?|per cent|sq\.|cubic|cm|mm|metres?|grammes?|дюйм\p{L}*|фут\p{L}*|ярд\p{L}*|мил\p{L}*|секунд\p{L}*|минут\p{L}*|час\p{L}*|дн\p{L}*|день|лет|год\p{L}*|фунт\p{L}*|шиллинг\p{L}*|пенс\p{L}*|пенни|градус\p{L}*|процент\p{L}*|см|мм|метр\p{L}*|грамм\p{L}*)(?!\p{L}))/gu;
/** Renders every formula in an HTML string ($…$, \(…\), \[…\], align* and friends) and keeps a number together with its unit. */
function math(html, paint) {
  if (!html) return html;
  html = html.replace(UNIT_RE, (m, a) => a + ' ');
  if (html.indexOf('$') < 0 && html.indexOf('\\') < 0) return html;
  return html.replace(MATH_PUNCT_RE, (all, m, env, p) => {
    const nwrap = s => p && m.length < 40 ? `<span class="nw">${s}${p}</span>` : s + p;
    if (m[0] === '$') return nwrap(tex(unesc(m.slice(1, -1)), false, paint));
    if (m.startsWith('\\(')) return nwrap(tex(unesc(m.slice(2, -2)), false, paint));
    if (m.startsWith('\\[')) return tex(unesc(m.slice(2, -2)), true, paint) + p;
    if (env === 'align*') return splitAlign(m, paint) + p;
    return tex(unesc(m), true, paint) + p;
  });
}
/** Renders an align* whose rows that are only \text{…} become plain text lines between the formula blocks. */
function splitAlign(src, paint) {
  const rows = src.slice('\\begin{align*}'.length, -'\\end{align*}'.length).split(/\\\\/);
  const out = [];
  let group = [];
  const flush = () => { if (group.length) out.push(tex(unesc(`\\begin{align*}${group.join('\\\\')}\\end{align*}`), true, paint)); group = []; };
  for (const r of rows) {
    const tx = r.match(/^\s*\\text\{([\s\S]*)\}\s*(?:\\[;,!]|\\quad|\s)*$/);
    if (tx && !/&amp;|&(?!\w+;)/.test(r)) { flush(); out.push(`<span class="d-text">${math(tx[1].trim(), paint)}</span>`); }
    else if (r.trim()) group.push(r);
  }
  flush();
  return out.join('');
}

const EXPR_MSG_RU = [
  [/^I can't read the number near “(.*)”$/, 'Не могу прочитать число около «$1»'],
  [/^I don't know the symbol “(.*)”$/, 'Не знаю символа «$1»'],
  [/^Type an expression first$/, 'Сначала введите выражение'],
  [/^The expression ends too early$/, 'Выражение обрывается слишком рано'],
  [/^A bracket is not closed$/, 'Скобка не закрыта'],
  [/^(\w+) takes one value$/, '$1 принимает одно значение'],
  [/^There is a closing bracket without an opening one$/, 'Есть закрывающая скобка без открывающей'],
  [/^Something is missing before “(.*)”$/, 'Чего-то не хватает перед «$1»'],
  [/^I could not read the end of the expression$/, 'Не могу прочитать конец выражения'],
  [/^Your answer uses (\w+), but the answer only needs (.*)$/, 'В вашем ответе есть $1, а ответу нужно только $2'],
  [/^Your answer uses (\w+), but the answer is a plain number$/, 'В вашем ответе есть $1, а ответ — просто число'],
  [/^I could not compute your expression$/, 'Не получается вычислить ваше выражение'],
  [/^Close: the sign is wrong$/, 'Почти: не тот знак'],
  [/^Not equal to the answer$/, 'Не равно ответу'],
  [/^I could not test this answer$/, 'Не получается проверить этот ответ'],
];
const exprMsg = m => { if (E.lang !== 'ru') return m; for (const [re, s] of EXPR_MSG_RU) if (re.test(m)) return m.replace(re, s); return m; };
let activeAnswer = null;
const BASE_KEYS = ['sqrt', 'sq', 'pow', 'frac', '(', ')', '+', '-', '*', 'left', 'right', 'back'];
/** An answer field: the maths editor, its buttons (shown while it is the active field), the live value and the check. `opt`: key, lesson, answer, check, explain, keys, placeholder, onRight. */
function answerRow(opt) {
  const store = E.store;
  const row = h('div', 'ans' + (store.done[opt.key] ? ' ok' : ''));
  const mkey = opt.key + '#me';
  let saved = null;
  try { saved = JSON.parse(store.typed[mkey] || 'null'); } catch (e) {}
  const val = h('div', 'bd-val'), msg = h('div', 'ans-msg');
  const paintVal = () => {
    const s = ed.serialize(), v = exprValue(s);
    if (v === null) { val.innerHTML = ''; return; }
    const dec = `<b>${String(+v.toPrecision(6)).replace('-', '−')}</b>`, fr = exprFraction(s);
    const exact = fr && fr[1] !== 1n && fr[1] < 10n ** 9n ? `<b>${rich(`$${fr[0] < 0n ? '-' : ''}\\dfrac{${fr[0] < 0n ? -fr[0] : fr[0]}}{${fr[1]}}$`)}</b> = ` : '';
    val.innerHTML = `= ${exact}${dec}`;
  };
  const ed = mathEditor(() => { store.typed[mkey] = JSON.stringify(ed.data); save(); row.classList.remove('miss'); msg.innerHTML = ''; paintVal(); }, saved, L(opt.placeholder));
  const activate = () => { if (activeAnswer && activeAnswer !== row) activeAnswer.classList.remove('active'); activeAnswer = row; row.classList.add('active'); };
  ed.field.addEventListener('focusin', activate);
  let pressing = false;
  ed.field.addEventListener('focusout', () => setTimeout(() => { if (!pressing && !row.contains(document.activeElement)) row.classList.remove('active'); }, 150));
  let letters = [];
  try { if (typeof opt.answer === 'string') letters = [...window.Expr.vars(window.Expr.parse(opt.answer))].filter(v => v.length === 1).sort(); } catch (e) {}
  const touch = matchMedia('(pointer: coarse)').matches;
  const extra = [...letters, ...(opt.keys || []).filter(k => !BASE_KEYS.includes(k) && !letters.includes(k))];
  const layout = touch
    ? ['7', '8', '9', 'sqrt', 'left', '4', '5', '6', 'sq', 'right', '1', '2', '3', 'pow', 'back', '0', '.', '(', ')', 'frac', '+', '-', '*', ...extra, 'kbd']
    : [...extra, ...BASE_KEYS];
  if (touch) ed.keyboard('none');
  const keys = h('div', 'me-keys' + (touch ? ' pad' : ''));
  layout.forEach(k => {
    const btn = h('button', 'me-key' + (['left', 'right', 'back', 'kbd'].includes(k) ? ' nav' : '') + (k === 'left' || k === 'right' || k === 'back' ? ' arrow' : '') + (k === 'left' ? ' first' : '') + (/^[a-z]$/i.test(k) ? ' letter' : ''), ME_KEYS[k] || (/^[a-z]$/i.test(k) ? `<i>${esc(k)}</i>` : esc(k)));
    btn.type = 'button'; btn.dataset.k = k;
    const name = (t('keyNames')[k]) || '';
    if (name) { btn.title = name; btn.setAttribute('aria-label', name); }
    btn.addEventListener('mousedown', e => e.preventDefault());
    btn.addEventListener('pointerdown', () => { pressing = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => btn.addEventListener(ev, () => { setTimeout(() => { pressing = false; }, 0); }));
    btn.onclick = k === 'kbd' ? () => { const sys = ed.keyboardMode === 'none'; activate(); ed.keyboard(sys ? 'text' : 'none', true); btn.classList.toggle('on', sys); } : () => { activate(); ed.key(k); };
    if (/^[0-9.]$/.test(k)) btn.classList.add('digit');
    keys.append(btn);
  });
  const go = h('button', 'btn pri', t('check'));
  const run = () => {
    const s = ed.serialize();
    if (!s) return;
    const r = window.Expr.check(s, opt.answer, opt.check || {});
    if (r.ok) {
      row.classList.add('ok'); row.classList.remove('miss');
      msg.innerHTML = `<b class="ok">${t('right')}</b> ${opt.explain ? rich(opt.explain) : ''}`;
      markDone(opt.key, opt.lesson);
      if (opt.onRight) opt.onRight();
    } else {
      row.classList.remove('ok', 'miss');
      void row.offsetWidth;
      row.classList.add('miss');
      msg.innerHTML = `<b class="bad">${t('notQuite')}</b> ${esc(exprMsg(r.msg))}.`;
    }
  };
  go.onclick = run;
  ed.field.addEventListener('submit', run);
  const line = h('div', 'ans-line');
  line.append(ed.field, go);
  const under = h('div', 'bd-under');
  under.append(val);
  if (!touch) under.append(h('div', 'bd-help', t('typeHelp').map(([k, v]) => `<span><kbd>${esc(k)}</kbd> ${esc(v)}</span>`).join('')));
  row.append(line, under, keys, msg);
  paintVal();
  if (store.done[opt.key]) msg.innerHTML = `<b class="ok">${t('right')}</b> ${opt.explain ? rich(opt.explain) : ''}`;
  return row;
}
function renderCheck(b, ctx, i) {
  const key = `${ctx.lesson.id}:${b.id || i}`;
  const d = h('div', 'b-check');
  d.append(h('div', 'co-k', b.title ? rich(b.title) : t('try')));
  d.append(h('div', 'q prose', rich(b.q)));
  if (PRINT()) {
    ctx.tries = (ctx.tries || 0) + 1;
    const label = `${t('try')} ${ctx.tries}`;
    const ans = b.printAnswer || ('$' + (typeof b.answer === 'number' ? +b.answer.toPrecision(4) : window.Expr.preview(b.answer)) + '$');
    ctx.answers.push({ label, html: rich(ans) });
    d.querySelector('.co-k').textContent = label;
    return d;
  }
  d.append(answerRow({ key, lesson: ctx.lesson, answer: b.answer, check: Object.assign(typeof b.answer === 'number' ? { tol: 0.005, rel: true } : { tol: 1e-6 }, b.check || {}), explain: b.explain, keys: b.keys, placeholder: b.placeholder }));
  if (b.hint) d.append(revealer(t('hint'), t('hint'), rich(b.hint)));
  if (b.answerText) d.append(revealer(t('showAnswer'), t('hideAnswer'), rich(b.answerText)));
  return d;
}
/** The exact value of a typed number expression as a reduced fraction [p, q] of BigInts, or null when it is not rational. */
function exprFraction(s) {
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const mk = (p, q) => { if (!q) throw 0; if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return [p / g, q / g]; };
  const ev = n => {
    if ('num' in n) {
      const m = /^(\d+)(?:\.(\d+))?$/.exec(String(n.num));
      if (!m) throw 0;
      return mk(BigInt(m[1] + (m[2] || '')), 10n ** BigInt((m[2] || '').length));
    }
    if (n.v || n.c || n.fn) throw 0;
    const [p, q] = ev(n.a);
    if (n.op === 'neg') return [-p, q];
    if (n.op === '^') {
      const [ep, eq] = ev(n.b);
      if (eq !== 1n || ep > 64n || ep < -64n) throw 0;
      const e = ep < 0n ? -ep : ep;
      return ep < 0n ? mk(q ** e, p ** e) : mk(p ** e, q ** e);
    }
    const [r, tt] = ev(n.b);
    if (n.op === '+') return mk(p * tt + r * q, q * tt);
    if (n.op === '-') return mk(p * tt - r * q, q * tt);
    if (n.op === '*') return mk(p * r, q * tt);
    if (n.op === '/') return mk(p * tt, q * r);
    throw 0;
  };
  try { return ev(window.Expr.parse(s)); } catch (e) { return null; }
}
function exprValue(s) {
  try { const n = window.Expr.parse(s); if (window.Expr.vars(n).size) return null; const v = window.Expr.evaluate(n, {}); return Number.isFinite(v) ? v : null; } catch (e) { return null; }
}
const ME_RAD = '<svg class="me-rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 12.5 L2.6 11.2 L5.4 19.2 L9.6 0.75 L10 0.75" /></svg>';
/** A small structured maths field (rows of characters, roots, powers, fractions) edited by typing or by buttons; serialize() gives the typed-answer syntax. */
function mathEditor(onChange, saved, placeholder) {
  const root = Array.isArray(saved) ? saved : [];
  let cur = { row: root, i: root.length }, opened = null, focused = false;
  const field = h('div', 'me-field'), view = h('span', 'me-view'), ta = h('textarea', 'me-ta');
  ta.rows = 1; ta.spellcheck = false; ta.setAttribute('autocapitalize', 'off'); ta.setAttribute('autocorrect', 'off'); ta.setAttribute('autocomplete', 'off');
  field.append(view, ta);
  const SENT = '​';
  const rowsOf = n => n.t === 'frac' ? [n.a, n.b] : n.t === 'c' ? [] : [n.a];
  const parentOf = (row, within = root) => {
    for (let k = 0; k < within.length; k++) for (const r of rowsOf(within[k])) { if (r === row) return { node: within[k], prow: within, idx: k }; const f = parentOf(row, r); if (f) return f; }
    return null;
  };
  const isEmpty = n => rowsOf(n).every(r => !r.length);
  const ser = row => row.map(n => n.t === 'c' ? n.v : n.t === 'sqrt' ? `sqrt(${ser(n.a)})` : n.t === 'pow' ? `^(${ser(n.a)})` : n.t === 'grp' ? `(${ser(n.a)})` : `((${ser(n.a)})/(${ser(n.b)}))`).join('');
  const OPS = { '+': '+', '-': '−', '*': '·', '/': '/', '=': '=' };
  const charHTML = v => OPS[v] ? `<span class="me-op">${OPS[v]}</span>` : /[a-zA-Zα-ω]/.test(v) ? `<i>${esc(v)}</i>` : esc(v);
  function rowEl(row, cls = '') {
    const e = h('span', `me-row${cls}${row.length ? '' : ' empty'}${focused && row === cur.row ? ' here' : ''}`);
    e._row = row;
    const put = k => { if (focused && row === cur.row && cur.i === k) e.append(h('span', 'me-cur')); };
    row.forEach((n, k) => {
      put(k);
      let c;
      if (n.t === 'c') c = h('span', 'me-c', charHTML(n.v));
      else if (n.t === 'sqrt') { c = h('span', 'me-sqrt', ME_RAD); c.append(rowEl(n.a, ' me-under')); }
      else if (n.t === 'pow') { c = h('span', 'me-sup'); c.append(rowEl(n.a)); }
      else if (n.t === 'grp') {
        const bare = !n.a.length || (n.a.length === 1 && n.a[0].t === 'c' && !(focused && n.a === cur.row));
        c = h('span', 'me-grp');
        if (!bare) c.append(h('span', 'me-c me-par', '('));
        c.append(rowEl(n.a));
        if (!bare) c.append(h('span', 'me-c me-par', ')'));
      }
      else { c = h('span', 'me-frac'); c.append(rowEl(n.a, ' me-num'), rowEl(n.b, ' me-den')); }
      c._row = row; c._i = k;
      e.append(c);
    });
    put(row.length);
    return e;
  }
  const paint = () => { view.innerHTML = ''; view.append(!root.length && !focused ? h('span', 'me-ph', esc(placeholder || t('buildEmpty'))) : rowEl(root, ' me-root')); };
  const insert = n => { cur.row.splice(cur.i, 0, n); cur.i++; };
  const enter = (row, atEnd) => { cur = { row, i: atEnd ? row.length : 0 }; };
  const node = (tp, a = []) => tp === 'frac' ? { t: tp, a, b: [] } : { t: tp, a };
  function frac() {
    const r = cur.row;
    let s = cur.i, depth = 0;
    while (s > 0) {
      const n = r[s - 1];
      if (n.t === 'c' && n.v === ')') depth++;
      else if (n.t === 'c' && n.v === '(') { if (!depth) break; depth--; }
      else if (!depth && n.t === 'c' && '+-*/='.includes(n.v)) break;
      s--;
    }
    const n = node('frac', r.splice(s, cur.i - s));
    cur.i = s; insert(n); enter(n.a.length ? n.b : n.a);
  }
  function typeChar(ch) {
    if (ch === ' ' || ch === SENT) return;
    if (ch === '(' && opened && cur.row === opened.a && !opened.a.length) { opened.grouped = true; opened = null; return; }
    opened = null;
    if ('+-*=−×·/÷'.includes(ch)) {
      const p = parentOf(cur.row);
      if (p && p.node.t === 'pow' && !p.node.grouped && cur.i === cur.row.length && cur.row.length) cur = { row: p.prow, i: p.idx + 1 };
      else if (p && p.node.t === 'frac' && cur.row === p.node.b && '+-=−'.includes(ch) && cur.i === cur.row.length && cur.row.length && !cur.row.some(n => n.t === 'c' && '+-*/=()'.includes(n.v))) cur = { row: p.prow, i: p.idx + 1 };
    }
    if (ch === ')') {
      const p = parentOf(cur.row), open = cur.row.filter(n => n.v === '(').length - cur.row.filter(n => n.v === ')').length;
      if (p && cur.i === cur.row.length && open <= 0) {
        cur = { row: p.prow, i: p.idx + 1 };
        if (p.node.t === 'pow' && !p.node.grouped) typeChar(')');
        return;
      }
    }
    if (ch === '^') { const n = node('pow'); insert(n); enter(n.a); opened = n; return; }
    if (ch === '/' || ch === '÷') { frac(); return; }
    if (ch === '²' || ch === '³') { insert(node('pow', [{ t: 'c', v: ch === '²' ? '2' : '3' }])); return; }
    if (ch === '√') { const n = node('sqrt'); insert(n); enter(n.a); opened = n; return; }
    insert({ t: 'c', v: ch === '×' || ch === '·' ? '*' : ch === '−' ? '-' : ch });
    const r = cur.row, k = cur.i;
    if (k >= 4 && r.slice(k - 4, k).map(n => n.t === 'c' ? n.v : '#').join('').toLowerCase() === 'sqrt') {
      r.splice(k - 4, 4); cur.i = k - 4;
      const n = node('sqrt'); insert(n); enter(n.a); opened = n;
    }
  }
  function left() {
    if (cur.i > 0) { const n = cur.row[cur.i - 1]; if (n.t === 'c') cur.i--; else { const rs = rowsOf(n); enter(rs[rs.length - 1], true); } return; }
    const p = parentOf(cur.row);
    if (!p) return;
    if (p.node.t === 'frac' && cur.row === p.node.b) enter(p.node.a, true); else cur = { row: p.prow, i: p.idx };
  }
  function right() {
    if (cur.i < cur.row.length) { const n = cur.row[cur.i]; if (n.t === 'c') cur.i++; else enter(rowsOf(n)[0]); return; }
    const p = parentOf(cur.row);
    if (!p) return;
    const nx = p.prow[p.idx + 1];
    if (p.node.t === 'frac' && cur.row === p.node.a) enter(p.node.b);
    else if (p.node.t === 'grp' && nx && nx.t === 'pow') { if (nx.a.length) cur = { row: p.prow, i: p.idx + 2 }; else enter(nx.a); }
    else cur = { row: p.prow, i: p.idx + 1 };
  }
  function vert(up) { const p = parentOf(cur.row); if (p && p.node.t === 'frac') enter(up ? p.node.a : p.node.b, true); }
  function back() {
    opened = null;
    if (cur.i > 0) {
      const n = cur.row[cur.i - 1];
      if (n.t === 'c' || isEmpty(n)) { cur.row.splice(cur.i - 1, 1); cur.i--; } else { const rs = rowsOf(n); enter(rs[rs.length - 1], true); }
      return;
    }
    const p = parentOf(cur.row);
    if (!p) return;
    if (p.node.t === 'frac' && cur.row === p.node.b && p.node.b.length) { enter(p.node.a, true); return; }
    if (p.node.t === 'frac' && p.node.b.length) { cur = { row: p.prow, i: p.idx }; return; }
    const items = p.node.a;
    const nx = p.prow[p.idx + 1];
    p.prow.splice(p.idx, p.node.t === 'grp' && !items.length && nx && nx.t === 'pow' ? 2 : 1, ...items);
    cur = { row: p.prow, i: p.idx };
  }
  const changed = () => { paint(); onChange(); };
  ta.value = SENT;
  ta.addEventListener('keydown', e => {
    const moves = { ArrowLeft: left, ArrowRight: right, ArrowUp: () => vert(true), ArrowDown: () => vert(false), Home: () => { cur = { row: root, i: 0 }; }, End: () => { cur = { row: root, i: root.length }; } };
    if (e.key === 'Enter') { e.preventDefault(); field.dispatchEvent(new Event('submit')); }
    else if (e.key === 'Backspace') { e.preventDefault(); back(); changed(); }
    else if (moves[e.key]) { e.preventDefault(); opened = null; moves[e.key](); paint(); }
  });
  ta.addEventListener('input', () => {
    const v = ta.value;
    if (!v) back(); else for (const ch of v) typeChar(ch);
    ta.value = SENT; ta.setSelectionRange(1, 1);
    changed();
  });
  ta.addEventListener('focus', () => { focused = true; field.classList.add('focus'); paint(); });
  ta.addEventListener('blur', () => { focused = false; field.classList.remove('focus'); paint(); });
  field.addEventListener('mousedown', e => {
    e.preventDefault();
    const el = e.target.closest('.me-c:not(.me-par),.me-sqrt,.me-sup,.me-frac,.me-grp,.me-row');
    const r = el && el.getBoundingClientRect(), after = el && e.clientX > r.left + r.width / 2;
    if (el && el._i !== undefined) cur = { row: el._row, i: el._i + (el.classList.contains('me-sqrt') && !after ? 0 : el.classList.contains('me-c') ? (after ? 1 : 0) : 1) };
    else if (el && el._row) cur = { row: el._row, i: after ? el._row.length : 0 };
    else cur = { row: root, i: root.length };
    opened = null; ta.focus(); paint();
  });
  paint();
  const noBase = () => { const n = cur.row[cur.i - 1]; return !n || (n.t === 'c' && '(+-*/='.includes(n.v)); };
  const withBase = (ch) => {
    if (!noBase()) { typeChar(ch); return; }
    const g = node('grp'), p = ch === '²' ? node('pow', [{ t: 'c', v: '2' }]) : node('pow');
    insert(g); insert(p); enter(g.a);
  };
  const actions = { sqrt: () => typeChar('√'), pow: () => withBase('^'), sq: () => withBase('²'), frac, left, right, back, clear: () => { root.length = 0; cur = { row: root, i: 0 }; } };
  return {
    field, data: root,
    serialize: () => ser(root),
    keyboard(mode, focus) { ta.inputMode = mode; if (focus || document.activeElement === ta) { ta.blur(); ta.focus(); } },
    get keyboardMode() { return ta.inputMode; },
    key(a) { if (actions[a]) { if (a !== 'sqrt') opened = null; actions[a](); } else typeChar(a); changed(); ta.focus(); },
  };
}
const ME_KEYS = {
  sqrt: '<svg class="me-ico" viewBox="0 0 28 24"><path class="ln" d="M3 14 L6 12.5 L9.5 21 L14 3 L26 3"/><rect class="bx" rx="2" x="16" y="7" width="8" height="12"/></svg>',
  sq: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="5" y="8" width="10" height="13"/><text x="17.5" y="10" class="tx">2</text></svg>',
  pow: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="4" y="8" width="10" height="13"/><rect class="bx" rx="2" x="16.5" y="2.5" width="7" height="8.5"/></svg>',
  frac: '<svg class="me-ico" viewBox="0 0 28 24"><rect class="bx" rx="2" x="9" y="1.5" width="10" height="8"/><path class="ln" d="M5 12 L23 12"/><rect class="bx" rx="2" x="9" y="14.5" width="10" height="8"/></svg>',
  '+': '+', '-': '−', '*': '×', '(': '(', ')': ')', left: '←', right: '→', back: '⌫', kbd: '⌨',
};
const UI_BUILD = { en: 'Build it', ru: 'Соберите' };

return {
  name: 'math',
  ui: {
    en: { keyNames: { sqrt: 'Square root', sq: 'Square', pow: 'Power', frac: 'Fraction', '(': 'Open bracket', ')': 'Close bracket', '+': 'Plus', '-': 'Minus', '*': 'Times', left: 'Move left', right: 'Move right', back: 'Delete', kbd: 'Phone keyboard (for letters)', '.': 'Decimal point' }, build: UI_BUILD.en, buildEmpty: 'Answer', clear: 'Clear', typeHelp: [['sqrt', '√'], ['^', 'power'], ['/', 'fraction']] },
    ru: { keyNames: { sqrt: 'Квадратный корень', sq: 'Квадрат', pow: 'Степень', frac: 'Дробь', '(': 'Открыть скобку', ')': 'Закрыть скобку', '+': 'Плюс', '-': 'Минус', '*': 'Умножить', left: 'Влево', right: 'Вправо', back: 'Удалить', kbd: 'Клавиатура телефона (для букв)', '.': 'Десятичная точка' }, build: UI_BUILD.ru, buildEmpty: 'Ответ', clear: 'Очистить', typeHelp: [['sqrt', '√'], ['^', 'степень'], ['/', 'дробь']] },
  },
  rich: (html, opt) => math(html, opt.paint),
  protect: /\$[^$]+\$|\\\[[\s\S]*?\\\]|\\begin\{[\s\S]*?\\end\{[^}]+\}/,
  progress: (b, l, i) => b.type === 'build' ? [`${l.id}:${b.id || i}`] : [],
  widget(api, opt) { api.tex = (s, d) => tex(s, !!d, opt.paint); api.math = s => math(s, opt.paint); },
  blocks: {
    check: renderCheck,
    build: (b, ctx, i) => renderCheck(Object.assign({ title: UI_BUILD }, b), ctx, i),
  },
  tex, math, answerRow, mathEditor,
};
});
