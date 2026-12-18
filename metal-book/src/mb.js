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
