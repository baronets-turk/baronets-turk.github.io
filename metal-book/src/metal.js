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
