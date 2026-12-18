{
const GAP = 48, MIN_W = 440, MAX_W = 620, NOTE_W = 320, STACK = 24, TEXT = 650;
let lesson = null, ro = null, queued = false;

const queue = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; layout(); }); } };
const isAside = x => x.classList.contains('mnote') || x.classList.contains('o-fn') || (x.classList.contains('b-widget') && !x.dataset.fig);

function anchorOf(x) {
  if (x.classList.contains('mnote') || x.classList.contains('o-fn')) { let n = x.nextElementSibling; while (n && isAside(n)) n = n.nextElementSibling; return n; }
  let p = x.previousElementSibling;
  while (p && isAside(p)) p = p.previousElementSibling;
  if (p && p.classList.contains('o-text')) {
    let c = p.lastElementChild;
    while (c && isAside(c)) c = c.previousElementSibling;
    return c || p;
  }
  return p;
}

function asides(L) {
  return [...L.querySelectorAll(':scope > .b-widget:not([data-fig]), :scope > .mnote, :scope > .o-text > .mnote, :scope > .o-text > .o-fn')];
}

const MAX_P = 6;
const isMain = c => !c.classList.contains('mnote') && !c.classList.contains('o-fn');

function splitBefore(t, c) {
  while (c.previousElementSibling && !isMain(c.previousElementSibling)) c = c.previousElementSibling;
  if (!c.previousElementSibling) return t;
  const n = document.createElement('div');
  n.className = t.className + ' o-split';
  n.home = t;
  while (c) { const x = c.nextElementSibling; n.append(c); c = x; }
  t.after(n);
  return n;
}

function pauseAfter(w) {
  let p = 0, weak = null;
  for (let s = w.nextElementSibling; s; s = s.nextElementSibling) {
    if (s.classList.contains('b-widget') && s.dataset.fig) { p++; continue; }
    if (!s.classList.contains('o-text')) return { before: s };
    for (const c of s.children) {
      if (!isMain(c)) continue;
      if (c.classList.contains('o-h')) return { t: s, c };
      if (c.classList.contains('o-num') && p && !weak) weak = { t: s, c };
      if (p >= MAX_P) return weak;
      p++;
      if (c.classList.contains('o-key')) {
        let n = c.nextElementSibling;
        while (n && !isMain(n)) n = n.nextElementSibling;
        return n ? { t: s, c: n } : { before: s.nextElementSibling, after: s };
      }
    }
  }
  return weak;
}

/** Moves each added figure from the paragraph it illustrates forward to the nearest pause in Thompson's text (a heading, a key result, a new example, or the end of the passage), at most MAX_P paragraphs on, so that on a narrow page it does not cut a thought in half. */
function inline(L) {
  if (L.dataset.placed) return;
  L.dataset.placed = '1';
  for (const w of L.querySelectorAll(':scope > .b-widget:not([data-fig])')) {
    const prev = w.previousElementSibling;
    if (prev && prev.dataset.pause !== undefined) continue;
    const at = pauseAfter(w);
    if (!at) continue;
    const home = document.createComment('w');
    w.before(home);
    w.home = home;
    if (at.c) splitBefore(at.t, at.c).before(w);
    else if (at.before) at.before.before(w);
    else at.after.after(w);
  }
}

function uninline(L) {
  if (!L.dataset.placed) return;
  delete L.dataset.placed;
  L.querySelectorAll(':scope > .b-widget').forEach(w => { if (w.home) { w.home.replaceWith(w); w.home = null; } });
  [...L.querySelectorAll(':scope > .o-split')].reverse().forEach(n => { n.home.append(...n.children); n.remove(); });
}

function reset(L) {
  L.classList.remove('side-on');
  L.style.removeProperty('--fw');
  L.style.minHeight = '';
  L.querySelectorAll('.w-side').forEach(x => { x.classList.remove('w-side'); x.style.top = x.style.left = x.style.width = ''; });
}

/** Puts margin notes and every figure that is not one of Thompson's own into one column to the right of the text, each beside the paragraph it belongs to, when the window is wide enough. */
function layout() {
  const L = lesson;
  if (!L || !L.isConnected) return;
  const cw = document.documentElement.clientWidth, p2 = 2 * Math.max(0.04 * innerWidth, 16), need0 = TEXT + GAP + MIN_W;
  const compact = cw > 1100 && cw - 300 - p2 < need0 && cw - p2 >= need0 && !document.body.classList.contains('print');
  if (document.body.classList.contains('nav-compact') !== compact) document.body.classList.toggle('nav-compact', compact);
  const pad = parseFloat(getComputedStyle(L).paddingLeft) || 0;
  const avail = L.parentElement.clientWidth - 2 * pad;
  const items = asides(L);
  if (document.body.classList.contains('print') || !items.length || avail < TEXT + GAP + MIN_W) { if (L.classList.contains('side-on')) reset(L); inline(L); return; }
  uninline(L);
  const fw = Math.min(MAX_W, avail - TEXT - GAP);
  L.style.setProperty('--fw', fw + 'px');
  L.classList.add('side-on');
  items.forEach(x => x.classList.add('w-side'));
  const box = L.getBoundingClientRect(), top0 = box.top;
  const left = pad + TEXT + GAP;
  const placed = items.map(x => { const a = anchorOf(x); return { x, at: a ? a.getBoundingClientRect().top - top0 : 0 }; }).sort((a, b) => a.at - b.at);
  let bottom = 0;
  for (const { x, at } of placed) {
    const w = x.classList.contains('b-widget') ? fw : Math.min(fw, NOTE_W);
    const y = Math.max(at, bottom ? bottom + STACK : 0);
    const o = (x.offsetParent || L).getBoundingClientRect();
    const ty = Math.round(y - (o.top - box.top)) + 'px', tx = Math.round(left - (o.left - box.left)) + 'px';
    if (x.style.top !== ty) x.style.top = ty;
    if (x.style.left !== tx) x.style.left = tx;
    if (x.style.width !== w + 'px') x.style.width = w + 'px';
    bottom = y + x.offsetHeight;
  }
  const need = bottom + 40 + 'px';
  if (L.style.minHeight !== need) L.style.minHeight = need;
}

function watch() {
  const L = document.querySelector('.lesson');
  if (L !== lesson) {
    if (ro) ro.disconnect();
    lesson = L;
    if (L) {
      ro = new ResizeObserver(queue);
      ro.observe(L);
      L.querySelectorAll(':scope > .b-widget, :scope > .o-text').forEach(x => ro.observe(x));
      queue();
    }
  }
}
new MutationObserver(() => document.querySelectorAll('.print .pchap:not([data-placed])').forEach(inline)).observe(document.documentElement, { childList: true, subtree: true });
setInterval(watch, 250);
addEventListener('resize', queue);
}
