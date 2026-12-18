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
