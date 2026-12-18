{
const tangent12 = (api, g, P, x0, y0, m, len) => {
  const kx = P.X(1) - P.X(0), ky = P.Y(0) - P.Y(1);
  const n = Math.hypot(kx, m * ky) || 1;
  return [kx / n * len, -m * ky / n * len];
};
const fmt12 = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
const icon12 = path => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${path}"/></svg>`;

Course.glossary({
  'candle-power': { term: { ru: 'сила света в свечах' }, en: 'The old measure of how bright a lamp is, compared with a standard candle. A “16 candle-power” lamp shone like 16 candles; today brightness is given in lumens (one candle-power is about 12.6 lumens).', ru: 'Старая мера яркости лампы в сравнении с эталонной свечой. Лампа «в 16 свечей» светила как 16 свечей; сегодня яркость указывают в люменах (одна свеча — около 12.6 люмена).' },
  'commercial efficiency': { term: { ru: 'промышленная экономичность' }, en: 'For old electric lamps: the watts used for each candle-power of light. A smaller number meant a more economical lamp, but one that ran hotter and burned out sooner.', ru: 'Для старых электрических ламп — число ватт на каждую свечу света. Меньшее число означало более экономичную лампу, которая, однако, грелась сильнее и быстрее перегорала.' },
  'nautical mile': { term: { ru: 'морская миля' }, en: 'The sea mile, $1852$ m (in Thompson\'s day about $1853$ m). One nautical mile per hour is a knot.', ru: 'Морская миля, $1852$ м (во времена Томпсона около $1853$ м). Одна морская миля в час — это узел.' },
});
Course.autoterm([
  [{ en: /candle-power/, ru: /(?<!\p{L})свеч(?:ах|ей)(?!\p{L})/u }, 'candle-power'],
  [{ en: /commercial efficiency/, ru: /промышленн\p{L}* экономичност\p{L}*/u }, 'commercial efficiency'],
  [{ en: /nautical miles?/, ru: /морск\p{L}* мил\p{L}*/u }, 'nautical mile'],
]);

Course.lesson({
  id: 'ch12', num: 12, label: 'XII', chapter: '12', minutes: 25,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'Curvature of Curves', ru: 'Кривизна кривых' },
  summary: {
    en: '$\\dfrac{d^2y}{dx^2}$ is the slope of the slope: positive where a curve bends upward, negative where it bends down. So it tells a minimum from a maximum.',
    ru: '$\\dfrac{d^2y}{dx^2}$ — наклон наклона: он положителен там, где кривая загибается вверх, и отрицателен, где вниз. Поэтому он отличает минимум от максимума.',
  },
  blocks: [
    { type: 'orig', to: 'b7', skip: ['b2', 'b3'] },
    {
      type: 'widget',
      figs: ['f31', 'f32', 'f33'],
      title: { en: 'Equal steps along, and the steps up', ru: 'Равные шаги вдоль и шаги вверх' },
      caption: {
        en: 'Walk along the curve in equal steps $dx$. On a straight line every step up, $dy$, is the same, so the slope does not change and $\\dfrac{d^2y}{dx^2} = 0$. On a curve bending upward the steps up get taller, and $\\dfrac{d^2y}{dx^2}$ is positive; on one bending downward they get shorter, and it is negative, even though the curve still climbs. Point at a step to read its height.',
        ru: 'Идите вдоль кривой равными шагами $dx$. На прямой каждый шаг вверх, $dy$, одинаков, так что наклон не меняется и $\\dfrac{d^2y}{dx^2} = 0$. На кривой, загибающейся вверх, шаги вверх становятся выше, и $\\dfrac{d^2y}{dx^2}$ положительно; на загибающейся вниз они становятся ниже, и оно отрицательно, хотя кривая всё ещё поднимается. Наведите на ступеньку, чтобы прочесть её высоту.',
      },
      setup(el, api) {
        const F = [
          { fn: x => 1 + 0.5 * x, d2: 0 },
          { fn: x => 1 + 0.1 * x + 0.12 * x * x, d2: 0.24 },
          { fn: x => 1 + 1.1 * x - 0.12 * x * x, d2: -0.24 },
        ];
        let k = 0, n = 5;
        const f = api.fig(el, (g, W, H, f) => {
          const c = F[k];
          const P = api.plot(f, { x: [-0.3, 5.6], y: [0, 5], pad: { l: 40, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          api.line(g, [P.X(-0.3), P.Y(c.fn(0))], [P.X(5.6), P.Y(c.fn(0))], api.css('--mute'), 1, [4, 4]);
          P.curve(g, c.fn, api.css('--accent'), 2.3, -0.2, 5.5);
          const rises = [];
          let hov = -1;
          for (let i = 0; i < n; i++) {
            const x0 = 5 * i / n, x1 = 5 * (i + 1) / n, y0 = c.fn(x0), y1 = c.fn(x1);
            rises.push(y1 - y0);
            if (api.inRect(f.ptr, P.X(x0), P.Y(y1) - 4, P.X(x1) - P.X(x0) + 8, P.Y(y0) - P.Y(y1) + 8)) hov = i;
            api.line(g, [P.X(x1), P.Y(y0)], [P.X(x1), P.Y(0)], api.css('--mute'), 1, [3, 4]);
          }
          for (let i = 0; i < n; i++) {
            const x0 = 5 * i / n, x1 = 5 * (i + 1) / n, y0 = c.fn(x0), y1 = c.fn(x1);
            const a = f.anim('r' + i, hov === i ? 1 : 0);
            api.line(g, [P.X(x0), P.Y(y0)], [P.X(x1), P.Y(y0)], api.css('--ink'), 1.4);
            api.line(g, [P.X(x1), P.Y(y0)], [P.X(x1), P.Y(y1)], api.css('--dy'), 2.4 + 1.2 * a);
            if (hov === i) api.text(g, `dy = ${(y1 - y0).toFixed(3)}`, P.X(x1) + 8, (P.Y(y0) + P.Y(y1)) / 2, api.css('--dy'), 'left', 12.5, 600);
          }
          const dx = 5 / n;
          readout.innerHTML = `${api.tex(`dx = ${+dx.toFixed(3)}`)}; &nbsp; ${api.L({ en: 'steps up', ru: 'шаги вверх' })} ${api.tex('dy')}: ${rises.map(v => v.toFixed(2)).join(', ')} &nbsp; ${api.tex('\\dfrac{d^2y}{dx^2}')} = <b>${fmt12(c.d2)}</b>`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.toggle(f, {
          options: [
            [0, icon12('M3 15 L15 3'), { en: 'Figure 31: constant slope', ru: 'Рис. 31: постоянный наклон' }],
            [1, icon12('M3 15 Q12 14 15 3'), { en: 'Figure 32: slope growing', ru: 'Рис. 32: наклон растёт' }],
            [2, icon12('M3 15 Q5 4 15 3'), { en: 'Figure 33: slope shrinking', ru: 'Рис. 33: наклон уменьшается' }],
          ],
          value: 0, onChange: v => { k = v; f.redraw(); },
        });
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of steps', ru: 'Число шагов' }, min: 3, max: 12, step: 1, value: n, format: v => String(v), onInput: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'A curve keeps climbing, but less and less steeply as $x$ increases. Its $\\dfrac{d^2y}{dx^2}$ is…', ru: 'Кривая всё время поднимается, но всё менее круто по мере роста $x$. Её $\\dfrac{d^2y}{dx^2}$…' },
      options: [
        { text: { en: 'negative', ru: 'отрицательно' }, why: '' },
        { text: { en: 'positive, because the curve goes up', ru: 'положительно, потому что кривая идёт вверх' }, why: { en: 'Going up makes $\\dfrac{dy}{dx}$ positive. $\\dfrac{d^2y}{dx^2}$ asks whether that slope grows or shrinks.', ru: 'Подъём делает положительным $\\dfrac{dy}{dx}$. А $\\dfrac{d^2y}{dx^2}$ спрашивает, растёт этот наклон или уменьшается.' } },
        { text: { en: 'zero', ru: 'равно нулю' }, why: { en: 'Zero would mean the slope stays the same, as on a straight line.', ru: 'Нуль означал бы, что наклон не меняется, как у прямой.' } },
      ],
      answer: 0,
      explain: { en: 'The slope is positive but shrinking, so the slope of the slope is negative, as in Figure 33.', ru: 'Наклон положителен, но уменьшается, значит, наклон наклона отрицателен, как на рис. 33.' },
    },
    { type: 'orig', to: 'b13', skip: ['b8', 'b10', 'b11'], key: { b9: { en: 'The rule', ru: 'Правило' } }, notes: { b13: { en: 'Thompson calls a curve that bends downward, like an arch, <i>convex</i>. Modern books usually say <b>concave down</b>, and in modern mathematics a “convex function” is one that bends <i>upward</i>, the opposite of his use.', ru: 'Кривую, загибающуюся вниз, как арка, Томпсон называет <i>выпуклой</i>. В современных учебниках чаще говорят <b>выпуклая вверх</b> (или «вогнутая вниз»), а «выпуклой функцией» сейчас называют как раз ту, что загибается <i>вверх</i>, то есть наоборот.' } } },
    {
      type: 'widget',
      figs: ['f34', 'f35'],
      title: { en: 'How the slope turns at $M$', ru: 'Как поворачивает наклон в точке $M$' },
      caption: {
        en: 'The grey arrows show the slope at equal steps along the curve. At a minimum such as $M$ the arrow turns from pointing down to pointing up: the slope grows, so $\\dfrac{d^2y}{dx^2}$ is positive. At a maximum it turns from up to down, and $\\dfrac{d^2y}{dx^2}$ is negative.',
        ru: 'Серые стрелки показывают наклон через равные шаги вдоль кривой. В минимуме, таком как $M$, стрелка поворачивает с направления вниз на направление вверх: наклон растёт, и $\\dfrac{d^2y}{dx^2}$ положительно. В максимуме она поворачивает сверху вниз, и $\\dfrac{d^2y}{dx^2}$ отрицательно.',
      },
      setup(el, api) {
        const F = [
          { fn: x => 1.2 + 0.22 * (x - 3) * (x - 3), d: x => 0.44 * (x - 3), d2: 0.44 },
          { fn: x => 4.2 - 0.22 * (x - 3) * (x - 3), d: x => -0.44 * (x - 3), d2: -0.44 },
        ];
        let k = 0, x = 1.4;
        const f = api.fig(el, (g, W, H, f) => {
          const c = F[k];
          const P = api.plot(f, { x: [-0.3, 6.4], y: [0, 5.2], pad: { l: 36, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.curve(g, c.fn, api.css('--accent'), 2.3, 0.2, 5.8);
          for (let i = 0; i <= 6; i++) {
            const xi = 0.6 + i * 0.8, [ux, uy] = tangent12(api, g, P, xi, c.fn(xi), c.d(xi), 24);
            const p = [P.X(xi), P.Y(c.fn(xi))];
            const a = f.anim('a' + i, !f.dragging && api.near(f.ptr, p[0], p[1], 16) ? 1 : 0);
            api.arrow(g, p, [p[0] + ux * (1 + 0.25 * a), p[1] + uy * (1 + 0.25 * a)], api.alpha(api.css('--mute'), 0.7 + 0.3 * a), 1.4);
          }
          const M = [P.X(3), P.Y(c.fn(3))];
          api.line(g, M, [M[0], P.Y(0)], api.css('--mute'), 1, [4, 4]);
          api.label(g, 'M', M[0], M[1] + (k ? -16 : -14), api.css('--ink'));
          const y = c.fn(x), K = [P.X(x), P.Y(y)], [ux, uy] = tangent12(api, g, P, x, y, c.d(x), 46);
          api.arrow(g, K, [K[0] + ux, K[1] + uy], api.css('--hot'), 2.2);
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--hot'), hot);
          f.P = P; f.K = K;
          const m = c.d(x);
          const what = Math.abs(m) < 0.02 ? api.L({ en: 'level, at $M$', ru: 'горизонтально, в точке $M$' }) : m < 0 ? api.L({ en: 'downward', ru: 'вниз' }) : api.L({ en: 'upward', ru: 'вверх' });
          readout.innerHTML = `${api.tex('x = ' + x.toFixed(2))}: &nbsp; ${api.L({ en: 'slope', ru: 'наклон' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${fmt12(m)}</b> (${api.rich(what)}), &nbsp; ${api.tex('\\dfrac{d^2y}{dx^2}')} = <b>${fmt12(c.d2)}</b> ${api.L({ en: 'everywhere', ru: 'везде' })}: ${k ? api.L({ en: 'a maximum', ru: 'максимум' }) : api.L({ en: 'a minimum', ru: 'минимум' })}`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: px => { const v = Math.max(0.3, Math.min(5.7, f.P.iX(px))); x = Math.abs(v - 3) < 0.05 ? 3 : v; } }] : [], { radius: 22 });
        api.toggle(f, {
          options: [
            [0, icon12('M3 3 Q9 22 15 3'), { en: 'Figure 34: a minimum', ru: 'Рис. 34: минимум' }],
            [1, icon12('M3 15 Q9 -4 15 15'), { en: 'Figure 35: a maximum', ru: 'Рис. 35: максимум' }],
          ],
          value: 0, onChange: v => { k = v; f.redraw(); },
        });
      },
    },
    { type: 'orig', to: 'b20', tips: {
      b17: { tex: 'x =+2.73', html: { en: 'The top must be zero: $2x - x^2 + 2 = 0$, or, changing all signs, $x^2 - 2x - 2 = 0$. The quadratic formula gives \\[ x = \\frac{2 ± \\sqrt{4 + 8}}{2} = 1 ± \\sqrt{3} = 1 ± 1.732, \\] that is $2.73$ and $-0.73$.', ru: 'Числитель должен быть равен нулю: $2x - x^2 + 2 = 0$, или, если сменить все знаки, $x^2 - 2x - 2 = 0$. Формула корней даёт \\[ x = \\frac{2 ± \\sqrt{4 + 8}}{2} = 1 ± \\sqrt{3} = 1 ± 1.732, \\] то есть $2.73$ и $-0.73$.' } },
    } },
    {
      type: 'widget',
      title: { en: 'Where the curve bends up and where it bends down', ru: 'Где кривая загибается вверх, а где вниз' },
      caption: {
        en: 'Thompson\'s examples, coloured by the sign of $\\dfrac{d^2y}{dx^2}$: blue where it is positive (bending upward), red where it is negative (bending downward). Every minimum sits on blue, every maximum on red. The black dots are the points of inflexion, where the bending changes over. Point along a curve to read both coefficients.',
        ru: 'Примеры Томпсона, раскрашенные по знаку $\\dfrac{d^2y}{dx^2}$: синим там, где он положителен (кривая загибается вверх), красным — где отрицателен (загибается вниз). Каждый минимум лежит на синем, каждый максимум — на красном. Чёрные точки — точки перегиба, где изгиб меняется. Ведите указателем вдоль кривой, чтобы прочесть оба коэффициента.',
      },
      setup(el, api) {
        const E = [
          { tex: 'y = 4x^2 - 9x - 6', fn: x => 4 * x * x - 9 * x - 6, d: x => 8 * x - 9, d2: () => 8, x: [-1, 3.3], y: [-13, 8], st: [9 / 8] },
          { tex: 'y = x^3 - 3x + 16', fn: x => x * x * x - 3 * x + 16, d: x => 3 * x * x - 3, d2: x => 6 * x, x: [-2.5, 2.5], y: [8, 24], st: [-1, 1] },
          { tex: 'y = \\dfrac{x-1}{x^2+2}', fn: x => (x - 1) / (x * x + 2), d: x => (2 * x - x * x + 2) / Math.pow(x * x + 2, 2), d2: null, x: [-4, 7.5], y: [-0.8, 0.35], st: [1 - Math.sqrt(3), 1 + Math.sqrt(3)] },
        ];
        E[2].d2 = x => { const h = 1e-4; return (E[2].d(x + h) - E[2].d(x - h)) / (2 * h); };
        let k = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const c = E[k];
          const P = api.plot(f, { x: c.x, y: c.y, pad: { l: 50, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          const N = Math.max(120, Math.round(P.W));
          const blue = api.css('--accent'), red = api.css('--hot');
          const infl = [];
          let prev = null;
          for (let i = 0; i < N; i++) {
            const a = c.x[0] + (c.x[1] - c.x[0]) * i / N, b = c.x[0] + (c.x[1] - c.x[0]) * (i + 1) / N, s = c.d2((a + b) / 2) >= 0;
            if (prev !== null && prev !== s) infl.push(a);
            prev = s;
            api.line(g, [P.X(a), P.Y(c.fn(a))], [P.X(b), P.Y(c.fn(b))], s ? blue : red, 2.6);
          }
          infl.forEach(xi => api.circle(g, [P.X(xi), P.Y(c.fn(xi))], 4, api.css('--bg'), api.css('--ink'), 1.5));
          c.st.forEach((xs, i) => {
            const p = [P.X(xs), P.Y(c.fn(xs))], mx = c.d2(xs) < 0;
            const a = f.anim('s' + i, !f.dragging && api.near(f.ptr, p[0], p[1], 18) ? 1 : 0);
            api.line(g, [p[0] - 22 - 6 * a, p[1]], [p[0] + 22 + 6 * a, p[1]], api.css('--ink'), 1.4 + a);
            api.text(g, mx ? api.L({ en: 'max', ru: 'макс.' }) : api.L({ en: 'min', ru: 'мин.' }), p[0], p[1] + (mx ? -15 : 15), api.css('--ink'), 'center', 12.5, 600);
          });
          g.restore();
          let hx = c.st[0];
          if (P.inside(f.ptr)) hx = P.iX(f.ptr.x);
          const al = f.anim('h', P.inside(f.ptr) ? 1 : 0);
          const hp = [P.X(hx), P.Y(c.fn(hx))];
          if (al > 0.01) { g.globalAlpha = al; api.circle(g, hp, 4.5, api.css('--bg'), api.css('--ink'), 2); g.globalAlpha = 1; }
          const d2 = c.d2(hx);
          readout.innerHTML = `${api.tex(c.tex)}, &nbsp; ${api.tex('x = ' + hx.toFixed(2))}: &nbsp; ${api.tex('\\dfrac{dy}{dx}')} = <b>${fmt12(c.d(hx), 3)}</b>, &nbsp; ${api.tex('\\dfrac{d^2y}{dx^2}')} = <b>${fmt12(d2, 3)}</b> (${d2 >= 0 ? api.L({ en: 'bending up', ru: 'загибается вверх' }) : api.L({ en: 'bending down', ru: 'загибается вниз' })})`;
        }, { height: 330 });
        const readout = api.readout(el);
        const num = t => `<svg viewBox="0 0 18 18"><text x="9" y="13.5" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor">${t}</text></svg>`;
        api.toggle(f, {
          options: [
            [0, num('1'), { en: 'Example (1a)', ru: 'Пример (1a)' }],
            [1, num('2'), { en: 'Example (2)', ru: 'Пример (2)' }],
            [2, num('3'), { en: 'Example (3)', ru: 'Пример (3)' }],
          ],
          value: 1, onChange: v => { k = v; f.redraw(); },
        });
      },
    },
    {
      type: 'check', id: 'd2-at-1',
      q: { en: '$y = x^3 - 6x^2 + 9x + 1$ is level at $x = 1$ and at $x = 3$. What is $\\dfrac{d^2y}{dx^2}$ at $x = 1$?', ru: '$y = x^3 - 6x^2 + 9x + 1$ горизонтальна при $x = 1$ и при $x = 3$. Чему равно $\\dfrac{d^2y}{dx^2}$ при $x = 1$?' },
      answer: -6,
      hint: { en: '$\\dfrac{dy}{dx} = 3x^2 - 12x + 9$; differentiate once more.', ru: '$\\dfrac{dy}{dx} = 3x^2 - 12x + 9$; продифференцируйте ещё раз.' },
      explain: { en: '$\\dfrac{d^2y}{dx^2} = 6x - 12 = -6$ at $x = 1$: negative, so $y = 5$ is a maximum. At $x = 3$ it is $+6$, and $y = 1$ is a minimum.', ru: '$\\dfrac{d^2y}{dx^2} = 6x - 12 = -6$ при $x = 1$: отрицательно, значит, $y = 5$ — максимум. При $x = 3$ оно равно $+6$, и $y = 1$ — минимум.' },
    },
    {
      type: 'build', id: 'd2-quartic',
      q: { en: 'Build $\\dfrac{d^2y}{dx^2}$ for $y = x^4 - 4x^3$.', ru: 'Соберите $\\dfrac{d^2y}{dx^2}$ для $y = x^4 - 4x^3$.' },
      answer: '12x^2 - 24x',
      printAnswer: '$12x^2 - 24x$',
      hint: { en: 'First $\\dfrac{dy}{dx} = 4x^3 - 12x^2$.', ru: 'Сначала $\\dfrac{dy}{dx} = 4x^3 - 12x^2$.' },
      explain: { en: '$\\dfrac{dy}{dx} = 4x^3 - 12x^2$ is zero at $x = 0$ and $x = 3$. At $x = 3$, $\\dfrac{d^2y}{dx^2} = 36$: a minimum, $y = -27$. At $x = 0$ it is $0$ and the rule says nothing; trying values on either side shows the curve just pauses there on its way down.', ru: '$\\dfrac{dy}{dx} = 4x^3 - 12x^2$ обращается в нуль при $x = 0$ и $x = 3$. При $x = 3$ $\\dfrac{d^2y}{dx^2} = 36$: минимум, $y = -27$. При $x = 0$ оно равно $0$, и правило молчит; пробные значения с обеих сторон показывают, что кривая там лишь замирает по пути вниз.' },
    },
    { type: 'orig', to: 'end', notes: { b23: { en: 'Prices here are in old pence, 240 to the pound.', ru: 'Цены здесь в старых пенсах, 240 пенсов в фунте.' } }, tips: {
      b21: { tex: 'P = ±\\sqrt{\\dfrac{b}{a}} - c', html: { en: 'Turn the equation round step by step: \\begin{align*} a &= \\frac{b}{(c+P)^2} \\\\ (c+P)^2 &= \\frac{b}{a} \\\\ c + P &= ±\\sqrt{\\frac{b}{a}} \\end{align*} A square root may be taken with either sign; then take $c$ from both sides.', ru: 'Преобразуем равенство шаг за шагом: \\begin{align*} a &= \\frac{b}{(c+P)^2} \\\\ (c+P)^2 &= \\frac{b}{a} \\\\ c + P &= ±\\sqrt{\\frac{b}{a}} \\end{align*} Квадратный корень можно взять с любым знаком; остаётся вычесть $c$ из обеих частей.' } },
    } },
    {
      type: 'widget',
      title: { en: 'The cheapest way to run a lamp', ru: 'Самый дешёвый режим лампы' },
      caption: {
        en: 'Cost per lamp per hour, in pence, for Thompson\'s numbers. Run the lamp more economically (smaller $E$) and it burns out sooner, so renewals cost more (grey, falling); run it less economically and the energy bill grows (grey, rising). The blue total has its lowest point where the two slopes cancel. Change $n$ and the best $E$ moves.',
        ru: 'Стоимость одной лампы в час, в пенсах, по числам Томпсона. Чем экономичнее режим (меньше $E$), тем скорее лампа перегорает и тем дороже замены (серая, падает); чем расточительнее, тем больше счёт за энергию (серая, растёт). Синяя сумма имеет низшую точку там, где два наклона гасят друг друга. Меняйте $n$ — и лучшее $E$ сдвигается.',
      },
      setup(el, api) {
        let n = 3.6, E = 4;
        const ren = e => 1.7 * Math.pow(e, -n), en = e => 0.08 * e, tot = e => ren(e) + en(e);
        const best = () => Math.pow(21.25 * n, 1 / (n + 1));
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [1, 5.5], y: [0, 0.8], pad: { l: 46, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'E', yl: 'C', dx: 1, dy: 0.2 });
          P.clip(g);
          P.curve(g, ren, api.css('--mute'), 1.6);
          P.curve(g, en, api.css('--mute'), 1.6);
          P.curve(g, tot, api.css('--accent'), 2.5);
          const b = best(), bp = [P.X(b), P.Y(tot(b))];
          const ab = f.anim('b', !f.dragging && api.near(f.ptr, bp[0], bp[1], 18) ? 1 : 0);
          api.line(g, [bp[0] - 26 - 6 * ab, bp[1]], [bp[0] + 26 + 6 * ab, bp[1]], api.css('--ink'), 1.4 + ab);
          api.line(g, bp, [bp[0], P.Y(0)], api.css('--mute'), 1, [3, 4]);
          g.restore();
          api.text(g, `E = ${b.toFixed(2)}`, bp[0], P.Y(0) - 10, api.css('--ink'), 'center', 12, 600);
          api.text(g, api.L({ en: 'renewals', ru: 'замены' }), P.X(1.25), P.Y(Math.min(0.75, ren(1.25))) + 4, api.css('--mute'), 'left', 11.5, 500);
          api.text(g, api.L({ en: 'energy', ru: 'энергия' }), P.X(5.2), P.Y(en(5.2)) + 14, api.css('--mute'), 'right', 11.5, 500);
          const K = [P.X(E), P.Y(tot(E))];
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--hot'), hot);
          f.P = P; f.K = K;
          const slope = -n * 1.7 * Math.pow(E, -n - 1) + 0.08;
          readout.innerHTML = `${api.tex('E = ' + E.toFixed(2))}: ${api.L({ en: 'renewals', ru: 'замены' })} ${ren(E).toFixed(3)} + ${api.L({ en: 'energy', ru: 'энергия' })} ${en(E).toFixed(3)} = <b>${tot(E).toFixed(3)}</b> ${api.L({ en: 'pence per hour', ru: 'пенса в час' })}; &nbsp; ${api.tex('\\dfrac{dC}{dE}')} = ${fmt12(slope, 3)}`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: px => { const v = Math.max(1.3, Math.min(5.4, f.P.iX(px))); E = Math.abs(v - best()) < 0.04 ? best() : v; } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: '$n$', min: 2, max: 5, step: 0.1, value: n, format: v => v.toFixed(1), onInput: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'van-speed',
      q: { en: 'A delivery van costs $32 + \\dfrac{v^2}{200}$ pounds an hour to run at a steady $v$ km per hour: the driver\'s wage is fixed, the fuel grows quickly with speed. On a $400$ km trip, what speed gives the lowest total cost?', ru: 'Час работы фургона на постоянной скорости $v$ км/ч стоит $32 + \\dfrac{v^2}{200}$ фунтов: зарплата водителя постоянна, а расход топлива быстро растёт со скоростью. Какая скорость даёт наименьшую полную стоимость поездки на $400$ км?' },
      answer: 80,
      placeholder: 'v = …',
      hint: { en: 'The trip takes $\\dfrac{400}{v}$ hours, so the cost is $\\dfrac{12800}{v} + 2v$.', ru: 'Поездка занимает $\\dfrac{400}{v}$ часов, поэтому стоимость равна $\\dfrac{12800}{v} + 2v$.' },
      explain: { en: '$-\\dfrac{12800}{v^2} + 2 = 0$ gives $v = 80$ km per hour. The second coefficient $\\dfrac{25600}{v^3}$ is positive, so it is a minimum: £$320$ for the trip.', ru: '$-\\dfrac{12800}{v^2} + 2 = 0$ даёт $v = 80$ км/ч. Второй коэффициент $\\dfrac{25600}{v^3}$ положителен, значит, это минимум: £$320$ за поездку.' },
    },
    {
      type: 'quiz',
      q: { en: 'For $y = x^4$, at $x = 0$ both $\\dfrac{dy}{dx}$ and $\\dfrac{d^2y}{dx^2}$ are zero. What does Thompson\'s rule tell you?', ru: 'Для $y = x^4$ при $x = 0$ и $\\dfrac{dy}{dx}$, и $\\dfrac{d^2y}{dx^2}$ равны нулю. Что говорит правило Томпсона?' },
      options: [
        { text: { en: 'Nothing: try values on either side', ru: 'Ничего: пробуйте значения с обеих сторон' }, why: '' },
        { text: { en: 'It is a minimum', ru: 'Это минимум' }, why: { en: 'It is in fact a minimum, but the rule did not tell you so: zero is neither positive nor negative.', ru: 'На самом деле это минимум, но правило этого не сказало: нуль ни положителен, ни отрицателен.' } },
        { text: { en: 'It is a maximum', ru: 'Это максимум' }, why: { en: 'All other values of $x^4$ are bigger than $0$.', ru: 'Все остальные значения $x^4$ больше $0$.' } },
      ],
      answer: 0,
      explain: { en: 'The rule only works when $\\dfrac{d^2y}{dx^2}$ comes out positive or negative. When it is zero, go back to trying a value on each side; here $x = \\pm 0.1$ give $0.0001$, so $0$ is a minimum.', ru: 'Правило работает, только когда $\\dfrac{d^2y}{dx^2}$ выходит положительным или отрицательным. Если оно равно нулю, вернитесь к пробным значениям с каждой стороны; здесь $x = \\pm 0.1$ дают $0.0001$, так что $0$ — минимум.' },
    },
    {
      type: 'exercises', set: 'X',
      items: {
        1: { answer: '(-1 - sqrt(31))/3', check: { tol: 0.003, rel: true }, placeholder: { en: 'x for the maximum = …', ru: 'x для максимума = …' }, hint: { en: '$\\dfrac{dy}{dx} = 3x^2 + 2x - 10 = 0$; $\\dfrac{d^2y}{dx^2} = 6x + 2$ is negative for the left root.', ru: '$\\dfrac{dy}{dx} = 3x^2 + 2x - 10 = 0$; $\\dfrac{d^2y}{dx^2} = 6x + 2$ отрицательно для левого корня.' } },
        2: { answer: 'b/(2 a c)', placeholder: 'x = …', hint: { en: '$\\dfrac{d^2y}{dx^2} = -2c$, negative when $c$ is positive.', ru: '$\\dfrac{d^2y}{dx^2} = -2c$, отрицательно при положительном $c$.' } },
        3: { answer: '2', placeholder: { en: 'minima of the first curve: …', ru: 'минимумов у первой кривой: …' }, hint: { en: 'For the first curve $\\dfrac{dy}{dx} = -x + \\dfrac{x^3}{6} = x\\left(\\dfrac{x^2}{6} - 1\\right)$.', ru: 'Для первой кривой $\\dfrac{dy}{dx} = -x + \\dfrac{x^3}{6} = x\\left(\\dfrac{x^2}{6} - 1\\right)$.' } },
        4: { answer: 'cbrt(5)', check: { tol: 0.003, rel: true }, placeholder: 'x = …', hint: { en: '$\\dfrac{dy}{dx} = 2 - \\dfrac{10}{x^3}$.', ru: '$\\dfrac{dy}{dx} = 2 - \\dfrac{10}{x^3}$.' } },
        5: { answer: '-1/2', placeholder: 'x = …', hint: { en: '$y$ is greatest where the denominator $x^2 + x + 1$ is least.', ru: '$y$ наибольший там, где знаменатель $x^2 + x + 1$ наименьший.' } },
        6: { answer: 'sqrt(2)', check: { tol: 0.003, rel: true }, placeholder: { en: 'x for the maximum = …', ru: 'x для максимума = …' }, hint: { en: '$\\dfrac{dy}{dx} = \\dfrac{5(2 - x^2)}{(2 + x^2)^2}$. At the minimum, $x = -1.414$, the value is $y = -1.7675$; the printed answer drops the minus sign.', ru: '$\\dfrac{dy}{dx} = \\dfrac{5(2 - x^2)}{(2 + x^2)^2}$. В минимуме, при $x = -1.414$, значение $y = -1.7675$; в напечатанном ответе потерян знак минус.' } },
        7: { answer: 'sqrt(6 + sqrt(45))', check: { tol: 0.003, rel: true }, placeholder: { en: 'x for the minimum = …', ru: 'x для минимума = …' }, hint: { en: 'Setting $\\dfrac{dy}{dx} = 0$ leads to $x^4 - 12x^2 - 9 = 0$.', ru: 'Условие $\\dfrac{dy}{dx} = 0$ приводит к $x^4 - 12x^2 - 9 = 0$.' } },
        8: { answer: '0.4 N', placeholder: { en: 'the part whose square is tripled = …', ru: 'часть, квадрат которой утраивается = …' }, hint: { en: 'Minimise $3x^2 + 2(N - x)^2$.', ru: 'Найдите наименьшее $3x^2 + 2(N - x)^2$.' } },
        9: { answer: 'sqrt(a/c)', placeholder: 'x = …', hint: { en: '$u$ is greatest where $\\dfrac{a}{x} + b + cx$ is least.', ru: '$u$ наибольший там, где $\\dfrac{a}{x} + b + cx$ наименьшее.' } },
        10: { answer: 'cbrt(650)', check: { tol: 0.003, rel: true }, placeholder: 'v = …', hint: { en: 'Per hour the ship costs $1.3 + 0.001v^3$ tons of coal, and the voyage takes $\\dfrac{1000}{v}$ hours.', ru: 'Час плавания стоит $1.3 + 0.001v^3$ тонны угля, а рейс длится $\\dfrac{1000}{v}$ часов.' } },
        11: { answer: '7.5', placeholder: 'x = …', hint: { en: '$y^2 = \\dfrac{x^3(10 - x)}{36}$; make $x^3(10 - x)$ greatest.', ru: '$y^2 = \\dfrac{x^3(10 - x)}{36}$; сделайте $x^3(10 - x)$ наибольшим.' } },
        12: { answer: '1/2', placeholder: { en: 'x for the minimum = …', ru: 'x для минимума = …' }, hint: { en: '$\\dfrac{dy}{dx} = 12x^2 - 2x - 2 = 2(3x + 1)(2x - 1)$.', ru: '$\\dfrac{dy}{dx} = 12x^2 - 2x - 2 = 2(3x + 1)(2x - 1)$.' } },
      },
    },
  ],
});
}
