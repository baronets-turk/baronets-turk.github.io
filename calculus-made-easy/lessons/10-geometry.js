{
Course.glossary({
  'abscissa': { term: { ru: 'абсцисса' }, en: 'The distance of a point from the $y$-axis, measured along the $x$ direction: its $x$-coordinate.', ru: 'Расстояние точки от оси $y$, отсчитанное в направлении $x$: её координата $x$.' },
  'ordinate': { term: { ru: 'ордината' }, en: 'The height of a point above the $x$-axis: its $y$-coordinate. Also the vertical line drawn from the axis up to the point.', ru: 'Высота точки над осью $x$: её координата $y$. Так же называют и вертикальный отрезок от оси до точки.' },
});
Course.autoterm([
  [{ en: /\babscissa\b/i, ru: /абсцисс\p{L}*/iu }, 'abscissa'],
  [{ en: /\bordinate\b/i, ru: /ординат\p{L}*/iu }, 'ordinate'],
]);

const geoFmt = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
const geoTex = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
const geoJump = (api, el, map, go) => {
  const onClick = e => {
    const r = e.target.closest && e.target.closest('.figref');
    if (!r || !(r.dataset.fig in map)) return;
    go(map[r.dataset.fig]);
    const fig = el.closest('figure');
    if (!fig) return;
    fig.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    fig.classList.remove('flash'); void fig.offsetWidth; fig.classList.add('flash');
  };
  document.addEventListener('click', onClick);
  api.onDispose(() => document.removeEventListener('click', onClick));
};
const geoIco = d => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="${d}"/></svg>`;

Course.lesson({
  id: 'ch10', num: 10, label: 'X', chapter: '10', minutes: 35,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'Geometrical Meaning of Differentiation', ru: 'Геометрический смысл дифференцирования' },
  summary: { en: '$\\dfrac{dy}{dx}$ is the slope of the curve: the slope of the tangent at that point. Level places have $\\dfrac{dy}{dx} = 0$.', ru: '$\\dfrac{dy}{dx}$ — это наклон кривой, то есть наклон касательной в данной точке. В горизонтальных местах $\\dfrac{dy}{dx} = 0$.' },
  blocks: [
    { type: 'orig', to: 'b2' },
    {
      type: 'widget', figs: ['f7', 'f8', 'f9', 'f10', 'f11'],
      title: { en: 'The slope at $Q$', ru: 'Наклон в точке $Q$' },
      caption: { en: 'The solid black line goes through $Q$ and $T$ on the curve; its slope is $\\dfrac{dy}{dx}$ for this step $dx$. Shrink $dx$ and the black line settles on the dashed tangent at $Q$. Where the curve climbs at $45°$, $dy = dx$; steeper, $\\dfrac{dy}{dx}$ is more than $1$; gentler, a fraction; going down, negative. Both axes have the same scale, so the angles are true.', ru: 'Сплошная чёрная прямая проходит через точки $Q$ и $T$ кривой; её наклон — это $\\dfrac{dy}{dx}$ для данного шага $dx$. Уменьшайте $dx$ — и чёрная прямая ложится на пунктирную касательную в $Q$. Где кривая поднимается под $45°$, там $dy = dx$; круче — $\\dfrac{dy}{dx}$ больше $1$; положе — дробь; вниз — отрицательно. Масштаб по обеим осям одинаковый, так что углы настоящие.' },
      setup(el, api) {
        const A = 1.5, K = 1.33, PH = 1.6, Y0 = 1.8;
        const fn = x => Y0 + A * Math.sin(K * x - PH), dfn = x => A * K * Math.cos(K * x - PH);
        const atSlope = s => (Math.acos(Math.max(-1, Math.min(1, s / (A * K)))) + PH) / K;
        let x0 = atSlope(1), dxs = 0.6;
        const f = api.fig(el, (g, W, H, f) => {
          const pad = { l: 36, r: 14, t: 14, b: 28 };
          const yr = [-0.2, 3.8], xr = [0, (yr[1] - yr[0]) * (W - pad.l - pad.r) / (H - pad.t - pad.b)];
          f.xmax = xr[1];
          x0 = Math.min(x0, xr[1] - 0.3);
          const P = api.plot(f, { x: xr, y: yr, pad });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.clip(g);
          P.curve(g, fn, api.css('--accent'), 2.3);
          const y0 = fn(x0), x1 = x0 + dxs, y1 = fn(x1), sec = (y1 - y0) / dxs, tan = dfn(x0);
          const ext = 30;
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * tan)], [P.X(x0 + ext), P.Y(y0 + ext * tan)], api.css('--mute'), 1.5, [6, 4]);
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * sec)], [P.X(x0 + ext), P.Y(y0 + ext * sec)], api.css('--ink'), 1.6);
          const Q = [P.X(x0), P.Y(y0)], T = [P.X(x1), P.Y(y1)], C = [P.X(x1), P.Y(y0)];
          const ang = Math.atan(tan);
          g.strokeStyle = api.css('--ink'); g.lineWidth = 1.2; g.beginPath();
          g.arc(Q[0], Q[1], 30, 0, -ang, ang > 0); g.stroke();
          api.line(g, Q, [Q[0] + 44, Q[1]], api.css('--mute'), 1, [2, 3]);
          api.text(g, `${geoFmt(ang * 180 / Math.PI, 0)}°`, Q[0] + 44 * Math.cos(ang / 2) + 8, Q[1] - 44 * Math.sin(ang / 2), api.css('--ink'), 'left', 12, 500);
          api.line(g, Q, C, api.css('--dx'), 2.4);
          api.line(g, C, T, api.css('--dy'), 2.4);
          if (Math.abs(C[0] - Q[0]) > 26) api.label(g, 'dx', (Q[0] + C[0]) / 2, Q[1] + (tan >= 0 ? 14 : -14), api.css('--dx'), 'center', 14);
          if (Math.abs(T[1] - C[1]) > 22) api.label(g, 'dy', C[0] + 16, (C[1] + T[1]) / 2, api.css('--dy'), 'center', 14);
          g.restore();
          const hq = f.anim('q', f.active === 'q' || (!f.dragging && api.near(f.ptr, Q[0], Q[1], 20)) ? 1 : 0);
          const ht = f.anim('t', f.active === 't' || (!f.dragging && api.near(f.ptr, T[0], T[1], 20)) ? 1 : 0);
          api.knob(g, T, api.css('--dx'), ht);
          api.knob(g, Q, api.css('--x'), hq);
          api.label(g, 'Q', Q[0] - 12, Q[1] - 14, api.css('--ink'), 'center', 15);
          api.label(g, 'T', T[0] + 12, T[1] - 14, api.css('--ink'), 'center', 15);
          f.P = P; f.Q = Q; f.T = T;
          const kind = Math.abs(tan) < 0.03 ? { en: 'level: $dy = 0$, so $\\dfrac{dy}{dx} = 0$', ru: 'горизонтально: $dy = 0$, так что $\\dfrac{dy}{dx} = 0$' }
            : Math.abs(tan - 1) < 0.03 ? { en: '$45°$: $dy = dx$, so $\\dfrac{dy}{dx} = 1$ (Figure 8)', ru: '$45°$: $dy = dx$, так что $\\dfrac{dy}{dx} = 1$ (рис. 8)' }
            : tan > 1 ? { en: 'steeper than $45°$: $\\dfrac{dy}{dx} > 1$ (Figure 9)', ru: 'круче $45°$: $\\dfrac{dy}{dx} > 1$ (рис. 9)' }
            : tan > 0 ? { en: 'gentler than $45°$: $\\dfrac{dy}{dx}$ is a fraction less than $1$ (Figure 10)', ru: 'положе $45°$: $\\dfrac{dy}{dx}$ — дробь меньше $1$ (рис. 10)' }
            : { en: 'going down: $dy$ is negative, so is $\\dfrac{dy}{dx}$ (Figure 11)', ru: 'вниз: $dy$ отрицательно, а с ним и $\\dfrac{dy}{dx}$ (рис. 11)' };
          readout.innerHTML = `${api.L({ en: 'slope of the black line', ru: 'наклон чёрной прямой' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${geoFmt(sec, 3)}</b> &nbsp; ${api.L({ en: 'slope of the tangent at', ru: 'наклон касательной в' })} ${api.tex('Q')} = <b>${geoFmt(tan, 3)}</b><br>${api.rich(api.L(kind))}`;
        }, { height: 320 });
        const readout = api.readout(el);
        let sl;
        api.drag(f, () => f.P ? [
          { x: f.Q[0], y: f.Q[1], set: px => { f.active = 'q'; x0 = Math.max(0.1, Math.min(f.xmax - 0.3, f.P.iX(px))); } },
          { x: f.T[0], y: f.T[1], set: px => { f.active = 't'; dxs = Math.max(0.002, Math.min(2, f.P.iX(px) - x0)); sl.set(-Math.log10(dxs)); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        sl = c.slider({ label: '$dx$', min: -0.3, max: 2.5, step: 0.01, value: -Math.log10(dxs), format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { dxs = Math.pow(10, -v); f.redraw(); } });
        geoJump(api, el, { f8: 1, f9: 1.7, f10: 0.35, f11: -0.8 }, s => { x0 = atSlope(s); f.redraw(); });
      },
    },
    { type: 'orig', to: 'b19', skip: ['b3', 'b9', 'b12', 'b14', 'b15'], key: { b8: { en: 'The meaning of $\\dfrac{dy}{dx}$', ru: 'Смысл $\\dfrac{dy}{dx}$' } } },
    {
      type: 'widget', figs: ['f13', 'f14', 'f15', 'f16', 'f17', 'f18'],
      title: { en: 'A curve and its slope', ru: 'Кривая и её наклон' },
      caption: { en: 'The red line is the tangent to the curve at the point, and the graph underneath plots its slope $\\dfrac{dy}{dx}$ as a height. Where the curve is level, the lower graph crosses zero: a trough gives a minimum of $y$, a summit a maximum. On the last curve the slope runs off to infinity at the nose, where the curve stands upright.', ru: 'Красная прямая — касательная к кривой в точке, а нижний график откладывает её наклон $\\dfrac{dy}{dx}$ в виде высоты. Где кривая горизонтальна, нижний график пересекает ноль: впадина даёт минимум $y$, вершина — максимум. На последней кривой наклон уходит в бесконечность на «носу», где кривая встаёт отвесно.' },
      setup(el, api) {
        const fx = (f, d) => ({ X: t => 0.2 + 3.6 * t, Y: t => f(0.2 + 3.6 * t), M: t => d(0.2 + 3.6 * t), byX: true });
        const shapes = {
          f13: fx(x => 0.3 + 0.2 * x * x, x => 0.4 * x),
          f14: fx(x => 0.2 + 3 * (1 - Math.exp(-0.9 * x)), x => 2.7 * Math.exp(-0.9 * x)),
          f15: fx(x => 0.6 + 0.45 * (x - 2) * (x - 2), x => 0.9 * (x - 2)),
          f16: fx(x => 2.8 - 0.45 * (x - 2) * (x - 2), x => -0.9 * (x - 2)),
          f17: fx(x => 1.2 + 0.35 * x + 0.15 * Math.pow(x - 2, 3), x => 0.35 + 0.45 * (x - 2) * (x - 2)),
          f18: { X: t => 3.3 - 0.55 * Math.pow(0.3 + 3.2 * t - 1.9, 2), Y: t => 0.3 + 3.2 * t, M: t => { const v = 1.1 * (0.3 + 3.2 * t - 1.9); return Math.abs(v) < 1e-9 ? Infinity : -1 / v; }, byX: false },
        };
        const names = {
          f13: { en: 'Figure 13: turning more and more upwards', ru: 'Рис. 13: загибается всё круче вверх' },
          f14: { en: 'Figure 14: getting flatter and flatter', ru: 'Рис. 14: становится всё более пологой' },
          f15: { en: 'Figure 15: a trough, $y$ passes a minimum', ru: 'Рис. 15: впадина, $y$ проходит через минимум' },
          f16: { en: 'Figure 16: a summit, $y$ passes a maximum', ru: 'Рис. 16: вершина, $y$ проходит через максимум' },
          f17: { en: 'Figure 17: always rising, least steep in the middle', ru: 'Рис. 17: всё время растёт, положе всего посередине' },
          f18: { en: 'Figure 18: a nose that stands upright', ru: 'Рис. 18: «нос», где кривая отвесна' },
        };
        let key = 'f15', tc = 0.25;
        const N = 240;
        const f = api.fig(el, (g, W, H, f) => {
          const S = shapes[key];
          const split = Math.round(H * 0.6);
          const P = api.plot(f, { x: [0, 4], y: [0, 4.4], pad: { l: 40, r: 16, t: 12, b: H - split + 4 } });
          const B = api.plot(f, { x: [0, 4], y: [-3, 3], pad: { l: 40, r: 16, t: split + 22, b: 22 } });
          if (f.ptr.in && !f.dragging) {
            if (P.inside(f.ptr) || B.inside(f.ptr)) {
              if (S.byX) tc = Math.max(0, Math.min(1, (P.iX(f.ptr.x) - 0.2) / 3.6));
              else {
                const top = P.inside(f.ptr);
                let best = Infinity;
                for (let i = 0; i <= N; i++) {
                  const t = i / N, m = S.M(t);
                  const px = (top ? P : B).X(S.X(t)), py = top ? P.Y(S.Y(t)) : B.Y(Math.max(-3.2, Math.min(3.2, m)));
                  const dd = Math.hypot(px - f.ptr.x, py - f.ptr.y);
                  if (dd < best) { best = dd; tc = t; }
                }
              }
            }
          }
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          B.grid(g, { xl: 'x', yl: 'dy/dx', dx: 1, dy: 1 });
          const acc = api.css('--accent'), hot = api.css('--hot'), mute = api.css('--mute');
          P.clip(g);
          g.strokeStyle = acc; g.lineWidth = 2.3; g.lineJoin = 'round'; g.beginPath();
          for (let i = 0; i <= N; i++) { const t = i / N; const p = [P.X(S.X(t)), P.Y(S.Y(t))]; if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
          g.stroke();
          const q = [P.X(S.X(tc)), P.Y(S.Y(tc))];
          const e = 0.002, t1 = Math.max(0, tc - e), t2 = Math.min(1, tc + e);
          let vx = P.X(S.X(t2)) - P.X(S.X(t1)), vy = P.Y(S.Y(t2)) - P.Y(S.Y(t1));
          const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
          api.line(g, [q[0] - 80 * vx, q[1] - 80 * vy], [q[0] + 80 * vx, q[1] + 80 * vy], hot, 1.8);
          g.restore();
          g.save(); g.beginPath(); g.rect(B.pad.l, B.pad.t - 4, B.W, B.H + 8); g.clip();
          g.strokeStyle = acc; g.lineWidth = 2; g.beginPath();
          let pen = false;
          for (let i = 0; i <= N; i++) {
            const t = i / N, m = S.M(t);
            if (!Number.isFinite(m) || Math.abs(m) > 3.4) { pen = false; continue; }
            const p = [B.X(S.X(t)), B.Y(m)];
            if (pen) g.lineTo(p[0], p[1]); else { g.moveTo(p[0], p[1]); pen = true; }
          }
          g.stroke();
          const m = S.M(tc), mc = Math.max(-3.1, Math.min(3.1, Number.isFinite(m) ? m : 3.1));
          const b = [B.X(S.X(tc)), B.Y(mc)];
          api.line(g, [b[0], B.Y(0)], b, hot, 3);
          g.restore();
          api.line(g, [q[0], q[1] + 8], [b[0], b[1] - 8], mute, 1, [3, 4]);
          const lift = f.anim('k', f.dragging || api.near(f.ptr, q[0], q[1], 22) ? 1 : 0);
          api.knob(g, q, api.css('--x'), lift);
          if (Math.abs(m) > 3.1 || !Number.isFinite(m)) api.text(g, m > 0 || !Number.isFinite(m) ? '↑' : '↓', b[0] + 10, b[1], hot, 'left', 14, 700);
          api.circle(g, b, 4, null, hot);
          f.P = P; f.q = q;
          const big = !Number.isFinite(m) || Math.abs(m) > 40;
          const state = big ? { en: 'the curve is upright: $\\dfrac{dy}{dx}$ is infinitely great', ru: 'кривая отвесна: $\\dfrac{dy}{dx}$ бесконечно велико' }
            : Math.abs(m) < 0.03 ? { en: 'level here: $\\dfrac{dy}{dx} = 0$', ru: 'здесь горизонтально: $\\dfrac{dy}{dx} = 0$' }
            : m > 0 ? { en: 'rising: $\\dfrac{dy}{dx}$ is positive', ru: 'подъём: $\\dfrac{dy}{dx}$ положительно' }
            : { en: 'falling: $\\dfrac{dy}{dx}$ is negative', ru: 'спуск: $\\dfrac{dy}{dx}$ отрицательно' };
          readout.innerHTML = `${api.rich(api.L(names[key]))}<br>${api.tex('x = ' + S.X(tc).toFixed(2))}, &nbsp; ${api.tex('\\dfrac{dy}{dx}')} = <b>${big ? '∞' : geoFmt(m)}</b> &nbsp; ${api.rich(api.L(state))}`;
        }, { height: 400 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.q[0], y: f.q[1], set: (px, py) => {
          const S = shapes[key];
          if (S.byX) { tc = Math.max(0, Math.min(1, (f.P.iX(px) - 0.2) / 3.6)); return; }
          let best = Infinity;
          for (let i = 0; i <= N; i++) { const t = i / N, dd = Math.hypot(f.P.X(S.X(t)) - px, f.P.Y(S.Y(t)) - py); if (dd < best) { best = dd; tc = t; } }
        } }] : [], { radius: 24 });
        const plain = n => ({ en: n.en.replace(/\$/g, ''), ru: n.ru.replace(/\$/g, '') });
        const tog = api.toggle(f, {
          options: [
            ['f13', geoIco('M2 15 Q12 15 16 3'), plain(names.f13)],
            ['f14', geoIco('M2 15 Q4 4 16 4'), plain(names.f14)],
            ['f15', geoIco('M2 4 Q9 22 16 4'), plain(names.f15)],
            ['f16', geoIco('M2 14 Q9 -4 16 14'), plain(names.f16)],
            ['f17', geoIco('M2 16 C6 6 12 13 16 2'), plain(names.f17)],
            ['f18', geoIco('M5 2 Q22 9 5 16'), plain(names.f18)],
          ],
          value: key, onChange: v => { key = v; tc = 0.25; f.redraw(); },
        });
        geoJump(api, el, { f13: 'f13', f14: 'f14', f15: 'f15', f16: 'f16', f17: 'f17', f18: 'f18' }, v => { key = v; tc = 0.25; tog.set(v); f.redraw(); });
      },
    },
    { type: 'orig', to: 'b34', skip: ['b21', 'b23', 'b24', 'b27', 'b28', 'b32'], key: { b26: { en: 'At a minimum', ru: 'В минимуме' }, b30: { en: 'At a maximum', ru: 'В максимуме' } } },
    {
      type: 'quiz',
      q: { en: 'A curve comes down into a trough and goes up again. Just to the <i>left</i> of the bottom, what is $\\dfrac{dy}{dx}$?', ru: 'Кривая спускается во впадину и снова поднимается. Чуть <i>левее</i> дна чему равно $\\dfrac{dy}{dx}$?' },
      options: [
        { text: { en: 'Small and negative', ru: 'Маленькое и отрицательное' }, why: '' },
        { text: { en: 'Exactly zero', ru: 'Ровно ноль' }, why: { en: 'Only at the very bottom. A little to the left the curve is still going down.', ru: 'Только на самом дне. Чуть левее кривая ещё идёт вниз.' } },
        { text: { en: 'Small and positive', ru: 'Маленькое и положительное' }, why: { en: 'That is just to the right of the bottom, where the curve has started to climb.', ru: 'Так будет чуть правее дна, где кривая уже начала подниматься.' } },
      ],
      answer: 0,
      explain: { en: 'Going from left to right, the curve still falls a little before the bottom: $dy$ is a small step down, so $\\dfrac{dy}{dx}$ is small and negative. It passes through zero at the bottom and is positive after.', ru: 'Если идти слева направо, перед дном кривая ещё немного опускается: $dy$ — маленький шаг вниз, так что $\\dfrac{dy}{dx}$ маленькое и отрицательное. На дне оно проходит через ноль, а дальше положительно.' },
    },
    {
      type: 'widget', figs: ['f19', 'f20', 'f21'],
      title: { en: 'The straight line $y = ax + b$', ru: 'Прямая $y = ax + b$' },
      caption: { en: 'The blue point sets $b$, where the line crosses the $y$-axis; the red one sets the slope $a$. The little step triangle is the same everywhere, because a straight line has one slope, $\\dfrac{dy}{dx} = a$. With $a = \\frac{1}{3}$ it rises $1$ in $3$, as in Figure 21. Equal scales, so $a = 1$ really is $45°$.', ru: 'Синяя точка задаёт $b$ — место, где прямая пересекает ось $y$, красная — наклон $a$. Маленький треугольник шагов везде один и тот же, потому что у прямой один наклон, $\\dfrac{dy}{dx} = a$. При $a = \\frac{1}{3}$ она поднимается на $1$ на каждые $3$, как на рис. 21. Масштабы одинаковые, так что $a = 1$ — это действительно $45°$.' },
      setup(el, api) {
        let a = 1 / 3, b = 1, xt = 0.8;
        const f = api.fig(el, (g, W, H, f) => {
          const pad = { l: 36, r: 14, t: 14, b: 28 };
          const yr = [-1, 4.5], span = (yr[1] - yr[0]) * (W - pad.l - pad.r) / (H - pad.t - pad.b);
          const xr = [-1, -1 + span];
          const P = api.plot(f, { x: xr, y: yr, pad });
          const xs = Math.min(3, xr[1] - 0.6);
          if (P.inside(f.ptr) && !f.dragging) xt = Math.max(xr[0] + 0.2, Math.min(xr[1] - 0.4, P.iX(f.ptr.x)));
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          const ink = api.css('--ink'), mute = api.css('--mute'), hot = api.css('--hot');
          P.clip(g);
          api.line(g, [P.X(0), P.Y(b)], [P.X(xr[1]), P.Y(b)], mute, 1, [5, 4]);
          api.line(g, [P.X(xr[0]), P.Y(a * xr[0] + b)], [P.X(xr[1]), P.Y(a * xr[1] + b)], api.css('--accent'), 2.4);
          const step = Math.max(0.5, Math.min(3, xr[1] - 0.2 - xt));
          const p0 = [P.X(xt), P.Y(a * xt + b)], p1 = [P.X(xt + step), P.Y(a * xt + b)], p2 = [P.X(xt + step), P.Y(a * (xt + step) + b)];
          const lift = f.anim('tri', P.inside(f.ptr) ? 1 : 0);
          g.fillStyle = api.alpha(hot, 0.06 + 0.08 * lift);
          g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath(); g.fill();
          api.line(g, p0, p1, api.css('--dx'), 2.2);
          api.line(g, p1, p2, api.css('--dy'), 2.2);
          api.label(g, `dx = ${+step.toFixed(2)}`, (p0[0] + p1[0]) / 2, p1[1] + (a >= 0 ? 14 : -14), api.css('--dx'), 'center', 13);
          if (Math.abs(p2[1] - p1[1]) > 12) api.label(g, `dy = ${geoFmt(a * step)}`, p1[0] + 8, (p1[1] + p2[1]) / 2, api.css('--dy'), 'left', 13);
          g.restore();
          api.label(g, 'b', P.X(0) - 12, (P.Y(0) + P.Y(b)) / 2, ink, 'center', 15);
          const KB = [P.X(0), P.Y(b)], KA = [P.X(xs), P.Y(a * xs + b)];
          const hb = f.anim('b', f.active === 'b' || (!f.dragging && api.near(f.ptr, KB[0], KB[1], 20)) ? 1 : 0);
          const ha = f.anim('a', f.active === 'a' || (!f.dragging && api.near(f.ptr, KA[0], KA[1], 20)) ? 1 : 0);
          api.knob(g, KB, api.css('--accent'), hb);
          api.knob(g, KA, hot, ha);
          f.P = P; f.KA = KA; f.KB = KB; f.xs = xs;
          const deg = Math.atan(a) * 180 / Math.PI;
          const ratio = Math.abs(a - 1) < 0.01 ? api.L({ en: 'a gradient of 1 in 1', ru: 'подъём 1 на 1' })
            : a > 0.01 ? api.L({ en: `rises 1 in ${+(1 / a).toFixed(2)}`, ru: `поднимается на 1 на каждые ${+(1 / a).toFixed(2)}` })
            : a < -0.01 ? api.L({ en: `falls 1 in ${+(-1 / a).toFixed(2)}`, ru: `опускается на 1 на каждые ${+(-1 / a).toFixed(2)}` })
            : api.L({ en: 'level', ru: 'горизонтальна' });
          readout.innerHTML = `${api.tex(`y = ${geoTex(a)}x ${b < 0 ? '-' : '+'} ${geoTex(Math.abs(b))}`)} &nbsp; ${api.tex('\\dfrac{dy}{dx} = a = ' + geoTex(a))} &nbsp; ${api.L({ en: 'angle', ru: 'угол' })} <b>${geoFmt(deg, 1)}°</b>, ${ratio}`;
        }, { height: 300 });
        const readout = api.readout(el);
        let seg;
        api.drag(f, () => f.P ? [
          { x: f.KB[0], y: f.KB[1], set: (px, py) => { f.active = 'b'; b = Math.round(Math.max(-0.5, Math.min(3.8, f.P.iY(py))) * 20) / 20; } },
          { x: f.KA[0], y: f.KA[1], set: (px, py) => { f.active = 'a'; a = Math.round(Math.max(-1.5, Math.min(3, (f.P.iY(py) - b) / f.xs)) * 100) / 100; seg.set(a); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        seg = c.seg({ label: '$a$', options: [[1, '1'], [1 / 3, '⅓'], [-0.5, '−½']], value: a, onChange: v => { a = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b50', skip: ['b35', 'b36', 'b42', 'b45'], notes: { b49: { en: 'The bottom row of the table is $\\dfrac{dy}{dx}$.', ru: 'Нижняя строка таблицы — это $\\dfrac{dy}{dx}$.' } } },
    {
      type: 'widget', figs: ['f22', 'f23', 'f24'],
      title: { en: '$y = ax^2 + b$ and its slope $\\dfrac{dy}{dx} = 2ax$', ru: '$y = ax^2 + b$ и его наклон $\\dfrac{dy}{dx} = 2ax$' },
      caption: { en: 'The upper graph is the curve, the lower one its slope; the dots are the values in Thompson\'s table, for $a = \\frac{1}{4}$, $b = 3$. The red step on the tangent is drawn with $dx = 1$, so its height is $\\dfrac{dy}{dx}$, and that is exactly the height of the red bar below. Left of the $y$-axis the slope is negative; at $x = 0$ the curve is level.', ru: 'Верхний график — сама кривая, нижний — её наклон; точки — значения из таблицы Томпсона при $a = \\frac{1}{4}$, $b = 3$. Красный шаг на касательной взят с $dx = 1$, поэтому его высота равна $\\dfrac{dy}{dx}$ — ровно высоте красного столбика внизу. Левее оси $y$ наклон отрицательный; при $x = 0$ кривая горизонтальна.' },
      setup(el, api) {
        let a = 0.25, b = 3, xc = 3;
        const xr = [-3.4, 5.6];
        const f = api.fig(el, (g, W, H, f) => {
          const fn = x => a * x * x + b, d = x => 2 * a * x;
          const ys = [fn(xr[0]), fn(xr[1]), fn(0)];
          let lo = Math.min(0, ...ys), hi = Math.max(1, ...ys);
          const padY = (hi - lo) * 0.08; lo -= padY * (lo < 0 ? 1 : 0); hi += padY;
          const mm = Math.max(1, Math.abs(d(xr[0])), Math.abs(d(xr[1]))) * 1.15;
          const split = Math.round(H * 0.6);
          const P = api.plot(f, { x: xr, y: [lo, hi], pad: { l: 40, r: 16, t: 12, b: H - split + 4 } });
          const B = api.plot(f, { x: xr, y: [-mm, mm], pad: { l: 40, r: 16, t: split + 22, b: 22 } });
          if ((P.inside(f.ptr) || B.inside(f.ptr)) && !f.dragging) xc = Math.max(xr[0] + 0.1, Math.min(xr[1] - 1.1, P.iX(f.ptr.x)));
          P.grid(g, { xl: 'x', yl: 'y', dx: 1 });
          B.grid(g, { xl: 'x', yl: 'dy/dx', dx: 1 });
          const acc = api.css('--accent'), hot = api.css('--hot'), mute = api.css('--mute');
          P.clip(g);
          P.curve(g, fn, acc, 2.3);
          for (let k = 0; k <= 5; k++) api.circle(g, [P.X(k), P.Y(fn(k))], 2.6, null, mute);
          const y0 = fn(xc), m = d(xc);
          api.line(g, [P.X(xc - 2), P.Y(y0 - 2 * m)], [P.X(xc + 2), P.Y(y0 + 2 * m)], hot, 1.6);
          api.line(g, [P.X(xc), P.Y(y0)], [P.X(xc + 1), P.Y(y0)], api.css('--dx'), 2.2);
          api.line(g, [P.X(xc + 1), P.Y(y0)], [P.X(xc + 1), P.Y(y0 + m)], api.css('--dy'), 2.6);
          g.restore();
          g.save(); g.beginPath(); g.rect(B.pad.l, B.pad.t - 4, B.W, B.H + 8); g.clip();
          B.curve(g, d, acc, 2);
          for (let k = 0; k <= 5; k++) api.circle(g, [B.X(k), B.Y(d(k))], 2.6, null, mute);
          api.line(g, [B.X(xc), B.Y(0)], [B.X(xc), B.Y(m)], hot, 3);
          g.restore();
          const q = [P.X(xc), P.Y(y0)], r = [B.X(xc), B.Y(m)];
          api.line(g, [q[0], q[1] + 8], [r[0], Math.min(r[1], B.Y(0)) - 8], mute, 1, [3, 4]);
          const lift = f.anim('k', f.dragging || api.near(f.ptr, q[0], q[1], 22) ? 1 : 0);
          api.knob(g, q, api.css('--x'), lift);
          api.circle(g, r, 4, null, hot);
          f.P = P; f.q = q;
          readout.innerHTML = `${api.tex(`y = ${geoTex(a)}x^2 + ${geoTex(b)}`)}, &nbsp; ${api.tex(`\\dfrac{dy}{dx} = ${geoTex(2 * a)}x`)} &nbsp;&nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + geoTex(xc))}: &nbsp; ${api.tex('y')} = <b>${geoFmt(y0)}</b>, &nbsp; ${api.tex('\\dfrac{dy}{dx}')} = <b>${geoFmt(m)}</b>`;
        }, { height: 400 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.q[0], y: f.q[1], set: px => { xc = Math.max(xr[0] + 0.1, Math.min(xr[1] - 1.1, f.P.iX(px))); } }] : [], { radius: 24 });
        const c = api.controls(el);
        c.slider({ label: '$a$', min: -0.5, max: 0.5, step: 0.05, value: a, format: v => geoFmt(v), onInput: v => { a = v; f.redraw(); } });
        c.slider({ label: '$b$', min: 0, max: 4, step: 0.25, value: b, format: v => geoFmt(v), onInput: v => { b = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end', skip: ['b51', 'b52'], notes: { b61: { en: '$26° 34\'$ is $26$ degrees $34$ minutes of arc (a minute is $\\frac{1}{60}$ of a degree), about $26.57°$. Today one would find it with the $\\tan^{-1}$ key: $\\tan^{-1} 0.5 \\approx 26.57°$.', ru: '$26° 34\'$ — это $26$ градусов $34$ угловые минуты (минута — $\\frac{1}{60}$ градуса), около $26.57°$. Сегодня его нашли бы клавишей $\\tan^{-1}$: $\\tan^{-1} 0.5 \\approx 26.57°$.' } }, tips: {
      b58: { tex: '\\[ x(2x + \\tfrac{1}{2}) = 0. \\]', html: { en: 'Take $2$ from both sides and bring everything to the left: $2x^2 + \\tfrac{1}{2}x = 0$. Both terms contain $x$, so take it outside a bracket. A product is zero only when one of its factors is zero: $x = 0$, or $2x + \\tfrac{1}{2} = 0$, that is $x = -\\tfrac{1}{4}$.', ru: 'Вычтем $2$ из обеих частей и перенесём всё влево: $2x^2 + \\tfrac{1}{2}x = 0$. В обоих членах есть $x$, вынесем его за скобку. Произведение равно нулю, только когда равен нулю один из множителей: $x = 0$ или $2x + \\tfrac{1}{2} = 0$, то есть $x = -\\tfrac{1}{4}$.' } },
      b68: { tex: 'x^2 - 4x + 3 = 0', html: { en: 'Here $a = 2x - 5$ from (iv) and $b = -1 - 2a$ from (iii). Open the brackets on the right: \\[ (2x-5)x - 1 - 2(2x-5) = 2x^2 - 5x - 1 - 4x + 10 = 2x^2 - 9x + 9. \\] So $x^2 - 5x + 6 = 2x^2 - 9x + 9$; move everything to the right: $0 = x^2 - 4x + 3 = (x-1)(x-3)$.', ru: 'Здесь $a = 2x - 5$ из (iv) и $b = -1 - 2a$ из (iii). Раскроем скобки справа: \\[ (2x-5)x - 1 - 2(2x-5) = 2x^2 - 5x - 1 - 4x + 10 = 2x^2 - 9x + 9. \\] Значит, $x^2 - 5x + 6 = 2x^2 - 9x + 9$; перенесём всё вправо: $0 = x^2 - 4x + 3 = (x-1)(x-3)$.' } },
    } },
    {
      type: 'build', id: 'tangent3',
      q: { en: 'Write the equation of the tangent to $y = x^2 - 4x + 1$ at the point where $x = 3$, in the form $y = ax + b$.', ru: 'Запишите уравнение касательной к $y = x^2 - 4x + 1$ в точке, где $x = 3$, в виде $y = ax + b$.' },
      answer: '2x-8',
      keys: ['+', '-', '*', '(', ')', 'left', 'right', 'back'],
      placeholder: { en: 'y = …', ru: 'y = …' },
      printAnswer: '$y = 2x - 8$',
      hint: { en: 'The slope is $\\dfrac{dy}{dx} = 2x - 4$ at $x = 3$. The point is $(3, -2)$. Then find $b$ as in example (4).', ru: 'Наклон равен $\\dfrac{dy}{dx} = 2x - 4$ при $x = 3$. Точка — $(3, -2)$. Затем найдите $b$, как в примере (4).' },
      explain: { en: 'The slope is $a = 2$. The line passes through $(3, -2)$, so $-2 = 2 \\times 3 + b$ and $b = -8$.', ru: 'Наклон $a = 2$. Прямая проходит через $(3, -2)$, так что $-2 = 2 \\times 3 + b$ и $b = -8$.' },
    },
    {
      type: 'check', id: 'rollingball',
      q: { en: 'A ball rolls down a long ramp; after $t$ seconds it has gone $s = 1.5t^2$ metres. On a graph of $s$ against $t$, the slope is the speed. How fast, in metres per second, is the ball going at $t = 4$?', ru: 'Шар катится по длинному скату; через $t$ секунд он проходит $s = 1.5t^2$ метров. На графике $s$ против $t$ наклон — это скорость. С какой скоростью, в метрах в секунду, катится шар при $t = 4$?' },
      answer: 12,
      placeholder: { en: 'ds/dt = …', ru: 'ds/dt = …' },
      hint: { en: 'The slope of the graph is $\\dfrac{ds}{dt} = 3t$.', ru: 'Наклон графика равен $\\dfrac{ds}{dt} = 3t$.' },
      explain: { en: '$\\dfrac{ds}{dt} = 3t = 12$ metres per second. Between $t = 4$ and $t = 4.1$ the ball goes $1.5(4.1^2 - 4^2) = 1.215$ m, which is $12.15$ m/s on average, close to $12$.', ru: '$\\dfrac{ds}{dt} = 3t = 12$ метров в секунду. Между $t = 4$ и $t = 4.1$ шар проходит $1.5(4.1^2 - 4^2) = 1.215$ м, то есть в среднем $12.15$ м/с, почти $12$.' },
    },
    {
      type: 'exercises', set: 'VIII',
      items: {
        1: { answer: '3/2 x', placeholder: { en: 'slope dy/dx = …', ru: 'наклон dy/dx = …' }, hint: { en: 'The angle $\\theta$ of the slope has $\\tan\\theta = \\dfrac{dy}{dx}$. Instead of a printed table of natural tangents, use the $\\tan^{-1}$ key of a calculator.', ru: 'Угол наклона $\\theta$ таков, что $\\tan\\theta = \\dfrac{dy}{dx}$. Вместо печатной таблицы натуральных тангенсов воспользуйтесь клавишей $\\tan^{-1}$ калькулятора.' } },
        2: { answer: '1.44' },
        3: { answer: '(a+b)/2', placeholder: { en: 'x = …', ru: 'x = …' }, hint: { en: 'Multiply out: $y = x^2 - (a+b)x + ab$.', ru: 'Раскройте скобки: $y = x^2 - (a+b)x + ab$.' } },
        4: { answer: '3x^2+3', placeholder: { en: 'dy/dx = …', ru: 'dy/dx = …' } },
        5: { answer: 'sqrt(2)', placeholder: { en: 'x = … (the positive one)', ru: 'x = … (положительное)' }, hint: { en: 'Differentiate both sides: $2x + 2y\\,\\dfrac{dy}{dx} = 0$, so $\\dfrac{dy}{dx} = -\\dfrac{x}{y}$. A slope of $1$ means $y = -x$.', ru: 'Продифференцируйте обе части: $2x + 2y\\,\\dfrac{dy}{dx} = 0$, так что $\\dfrac{dy}{dx} = -\\dfrac{x}{y}$. Наклон $1$ означает $y = -x$.' } },
        6: { answer: '-4x/(9y)', placeholder: { en: 'dy/dx = …', ru: 'dy/dx = …' }, hint: { en: 'Differentiate both sides: $\\dfrac{2x}{9} + \\dfrac{2y}{4}\\,\\dfrac{dy}{dx} = 0$.', ru: 'Продифференцируйте обе части: $\\dfrac{2x}{9} + \\dfrac{2y}{4}\\,\\dfrac{dy}{dx} = 0$.' } },
        7: { answer: '4x-3', placeholder: { en: 'y = mx + n = …', ru: 'y = mx + n = …' }, hint: { en: 'At $x = 2$: $y = 5$ and $\\dfrac{dy}{dx} = -2 + 1.5x^2 = 4$.', ru: 'При $x = 2$: $y = 5$ и $\\dfrac{dy}{dx} = -2 + 1.5x^2 = 4$.' } },
        8: { answer: '153.43', check: { tol: 0.0005 }, placeholder: { en: 'angle at x = 1, in degrees', ru: 'угол при x = 1, в градусах' }, hint: { en: 'At $x = 1$ the slopes are $7$ and $-3$. A slope $m$ makes the angle $\\tan^{-1} m$ with the horizontal; subtract the two angles.', ru: 'При $x = 1$ наклоны равны $7$ и $-3$. Наклон $m$ образует с горизонталью угол $\\tan^{-1} m$; вычтите один угол из другого.' } },
        9: { answer: '25/7', check: { tol: 0.001 }, placeholder: { en: 'x of the crossing = …', ru: 'x точки пересечения = …' }, hint: { en: 'Take the upper half. The tangents at $(3, 4)$ and $(4, 3)$ are $3x + 4y = 25$ and $4x + 3y = 25$. They cross where $x = y = \\frac{25}{7} \\approx 3.57$; the printed $y = 3.50$ is a slip.', ru: 'Возьмите верхнюю половину. Касательные в точках $(3, 4)$ и $(4, 3)$ — это $3x + 4y = 25$ и $4x + 3y = 25$. Они пересекаются там, где $x = y = \\frac{25}{7} \\approx 3.57$; напечатанное $y = 3.50$ — опечатка.' } },
        10: { answer: '-5/3', placeholder: { en: 'b = …', ru: 'b = …' }, hint: { en: 'Where they touch, the slopes agree: $6x = 2$.', ru: 'В точке касания наклоны совпадают: $6x = 2$.' } },
      },
    },
    {
      type: 'quiz',
      q: { en: 'At the nose of the curve in Figure 18, where it stands upright, what is $\\dfrac{dy}{dx}$?', ru: 'Чему равно $\\dfrac{dy}{dx}$ на «носу» кривой рис. 18, где она стоит отвесно?' },
      options: [
        { text: { en: 'Infinitely great', ru: 'Бесконечно велико' }, why: '' },
        { text: { en: 'Zero', ru: 'Ноль' }, why: { en: 'Zero is a level place. At the nose a tiny $dx$ goes with a comparatively huge $dy$.', ru: 'Ноль бывает в горизонтальном месте. На носу малому $dx$ отвечает несравнимо большое $dy$.' } },
        { text: { en: 'One', ru: 'Единица' }, why: { en: 'That is a slope of $45°$, not an upright one.', ru: 'Это наклон в $45°$, а не отвесный.' } },
      ],
      answer: 0,
      explain: { en: 'Upright means $dx$ is nothing compared with $dy$, so the ratio $\\dfrac{dy}{dx}$ grows without limit. Above the nose it is a huge negative number, below it a huge positive one.', ru: 'Отвесно — значит $dx$ ничто по сравнению с $dy$, и отношение $\\dfrac{dy}{dx}$ растёт без предела. Над носом это огромное отрицательное число, под ним — огромное положительное.' },
    },
  ],
});
}
