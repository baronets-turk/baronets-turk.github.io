{
const tangent11 = (api, g, P, x0, y0, m, len, color, w) => {
  const kx = P.X(1) - P.X(0), ky = P.Y(0) - P.Y(1);
  const n = Math.hypot(kx, m * ky) || 1;
  const ux = kx / n * len, uy = m * ky / n * len;
  api.line(g, [P.X(x0) - ux, P.Y(y0) + uy], [P.X(x0) + ux, P.Y(y0) - uy], color, w);
};
const fmt11 = (v, d = 2) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−');
const cup11 = up => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${up ? 'M3 3 Q9 22 15 3' : 'M3 15 Q9 -4 15 15'}"/></svg>`;

Course.glossary({
  'cusp': { term: { ru: 'точка возврата' }, en: 'A sharp point where a curve comes in, stops and goes back the way it came, like the tip of a bird\'s beak.', ru: 'Острая точка, в которой кривая подходит, останавливается и уходит обратно тем же путём, как кончик птичьего клюва.' },
  'voltaic cell': { term: { ru: 'гальванический элемент' }, en: 'One cell of a battery: two different metals in a liquid, giving an electric current. Cells joined “in series” add their voltages.', ru: 'Одна ячейка батареи: два разных металла в жидкости, дающие электрический ток. Элементы, соединённые «последовательно», складывают свои напряжения.' },
});
Course.autoterm([
  [{ en: /cusp/, ru: /точк\p{L}* возврата/u }, 'cusp'],
  [{ en: /voltaic cells?/, ru: /гальваническ\p{L}* элемент\p{L}*/u }, 'voltaic cell'],
]);

Course.lesson({
  id: 'ch11', num: 11, label: 'XI', chapter: '11', minutes: 35,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'Maxima and Minima', ru: 'Максимумы и минимумы' },
  summary: {
    en: 'At the top of a hump and the bottom of a hollow the curve is flat, so $\\dfrac{dy}{dx} = 0$ there. Differentiate, equate to zero, and the best value falls out without any guessing.',
    ru: 'На вершине горба и на дне впадины кривая горизонтальна, поэтому там $\\dfrac{dy}{dx} = 0$. Продифференцируйте, приравняйте к нулю — и лучшее значение найдётся без всяких догадок.',
  },
  blocks: [
    { type: 'orig', to: 'b14', skip: ['b3', 'b8'] },
    {
      type: 'widget',
      figs: ['f26', 'f27'],
      title: { en: 'Try, try, try again', ru: 'Пробуй, пробуй и пробуй снова' },
      caption: {
        en: 'The black dots are the values from Thompson\'s tables. Zoom in on the bottom (or the top): the curve is so flat there that trying values tells you almost nothing about exactly where the lowest point is.',
        ru: 'Чёрные точки — значения из таблиц Томпсона. Приблизьте дно (или вершину): кривая там настолько пологая, что перебор значений почти ничего не говорит о том, где именно самая низкая точка.',
      },
      setup(el, api) {
        const C = [
          { fn: x => x * x - 4 * x + 7, x: [-0.6, 5.6], y: [0, 13], xe: 2, tab: [0, 1, 2, 3, 4, 5], tries: [1.75, 2.25], low: true, tex: 'y = x^2 - 4x + 7' },
          { fn: x => 3 * x - x * x, x: [-1.4, 5.4], y: [-10.5, 4], xe: 1.5, tab: [-1, 0, 1, 2, 3, 4, 5], tries: [1.25, 1.5, 1.6], low: false, tex: 'y = 3x - x^2' },
        ];
        let k = 0, zoom = false, x = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const c = C[k], ye = c.fn(c.xe);
          const xr = zoom ? [c.xe - 0.6, c.xe + 0.6] : c.x;
          const yr = zoom ? (c.low ? [ye - 0.05, ye + 0.4] : [ye - 0.4, ye + 0.05]) : c.y;
          x = Math.max(xr[0] + 0.02, Math.min(xr[1] - 0.02, x));
          const P = api.plot(f, { x: xr, y: yr, pad: { l: 48, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, c.fn, api.css('--accent'), 2.3);
          const dots = zoom ? c.tries.concat([c.xe]) : c.tab;
          let hov = null;
          dots.forEach((dx, i) => {
            const p = [P.X(dx), P.Y(c.fn(dx))];
            const on = !f.dragging && api.near(f.ptr, p[0], p[1], 12);
            if (on) hov = dx;
            const a = f.anim('d' + i, on ? 1 : 0);
            api.circle(g, p, 3.5 + 1.5 * a, null, api.css('--ink'));
          });
          g.restore();
          const y = c.fn(x), K = [P.X(x), P.Y(y)];
          api.line(g, [K[0], K[1]], [K[0], P.Y(yr[0])], api.css('--mute'), 1, [4, 4]);
          const hot = f.anim('k', f.dragging || (!f.dragging && api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0);
          api.knob(g, K, api.css('--x'), hot);
          if (hov !== null) api.text(g, `x = ${+hov.toFixed(2)}, y = ${+c.fn(hov).toFixed(4)}`, P.X(hov), P.Y(c.fn(hov)) + (c.low ? -16 : 16), api.css('--ink'), 'center', 12.5, 600);
          f.P = P; f.K = K; f.xr = xr;
          readout.innerHTML = `${api.tex(c.tex)}: &nbsp; ${api.tex('x = ' + x.toFixed(3))}, &nbsp; ${api.tex('y')} = <b>${y.toFixed(4)}</b>`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: px => { x = Math.max(f.xr[0], Math.min(f.xr[1], f.P.iX(px))); } }] : [], { radius: 22 });
        api.toggle(f, {
          options: [
            [0, cup11(true), { en: 'Figure 26: a minimum', ru: 'Рис. 26: минимум' }],
            [1, cup11(false), { en: 'Figure 27: a maximum', ru: 'Рис. 27: максимум' }],
          ],
          value: 0, onChange: v => { k = v; x = 1; f.redraw(); },
        });
        const c = api.controls(el);
        c.check({ label: { en: 'Zoom in on the bottom or the top', ru: 'Приблизить дно или вершину' }, value: false, onChange: v => { zoom = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b20', key: { b15: { en: 'The dodge', ru: 'Уловка' } }, notes: { b20: { en: 'Thompson\'s “Figure 24” is a slip: the curve $y = 3x - x^2$ is Figure 27 above. The figure just below shows a slope curve like his Figure 24.', ru: '«Рис. 24» у Томпсона — описка: кривая $y = 3x - x^2$ — это рис. 27 выше. Рисунок чуть ниже показывает кривую наклона, как на его рис. 24.' } } },
    {
      type: 'widget',
      figs: ['f14', 'f15', 'f24'],
      title: { en: 'Flat at the bottom, flat at the top', ru: 'Горизонтально на дне и на вершине' },
      caption: {
        en: 'Above, the curve; below, its slope $\\dfrac{dy}{dx}$ plotted against the same $x$, as Thompson did in Chapter X. Wherever the curve reaches its lowest or highest point, the slope line crosses zero, exactly underneath.',
        ru: 'Сверху — кривая, снизу — её наклон $\\dfrac{dy}{dx}$ при тех же $x$, как Томпсон строил в главе X. Там, где кривая доходит до самой низкой или самой высокой точки, линия наклона пересекает нуль — ровно под ней.',
      },
      setup(el, api) {
        const S = [
          { fn: x => x * x - 4 * x + 7, d: x => 2 * x - 4, x: [-0.4, 4.4], y: [1.5, 9], dy: [-5.5, 5.5], xe: 2, tex: 'y = x^2 - 4x + 7', dtex: '\\dfrac{dy}{dx} = 2x - 4' },
          { fn: x => 3 * x - x * x, d: x => 3 - 2 * x, x: [-0.6, 3.6], y: [-2.6, 3], dy: [-4.6, 4.6], xe: 1.5, tex: 'y = 3x - x^2', dtex: '\\dfrac{dy}{dx} = 3 - 2x' },
        ];
        let k = 0, x = 0.8;
        const f = api.fig(el, (g, W, H, f) => {
          const s = S[k], split = Math.round(H * 0.56);
          const P = api.plot({ W, H }, { x: s.x, y: s.y, pad: { l: 46, r: 18, t: 12, b: H - split + 6 } });
          const Q = api.plot({ W, H }, { x: s.x, y: s.dy, pad: { l: 46, r: 18, t: split + 30, b: 24 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          Q.grid(g, { xl: 'x' });
          api.label(g, 'dy/dx', Q.X(s.x[0]) + 10, Q.pad.t - 8, api.css('--ink'), 'left', 14);
          const y = s.fn(x), m = s.d(x);
          P.clip(g); P.curve(g, s.fn, api.css('--accent'), 2.3); tangent11(api, g, P, x, y, m, 46, api.css('--hot'), 2); g.restore();
          Q.clip(g); Q.curve(g, s.d, api.css('--accent'), 2); g.restore();
          const ex = P.X(s.xe), near = Math.abs(x - s.xe) < 0.06;
          const fl = f.anim('flat', near ? 1 : 0);
          api.line(g, [ex, P.Y(s.fn(s.xe))], [ex, Q.Y(0)], api.alpha(api.css('--mute'), 0.5 + 0.4 * fl), 1, [3, 4]);
          api.circle(g, [ex, Q.Y(0)], 3.5 + 1.5 * fl, null, api.css('--ink'));
          api.text(g, api.L({ en: 'slope 0', ru: 'наклон 0' }), ex + 8, Q.Y(0) - 12, api.css('--ink'), 'left', 12, 500 + 100 * Math.round(fl));
          const K = [P.X(x), P.Y(y)], K2 = [P.X(x), Q.Y(m)];
          api.line(g, K, K2, api.css('--mute'), 1, [4, 4]);
          api.circle(g, K2, 4.5, null, api.css('--hot'));
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) || api.near(f.ptr, K2[0], K2[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--x'), hot);
          f.P = P; f.K = K; f.K2 = K2; f.xr = s.x;
          const where = Math.abs(m) < 0.06 ? api.L({ en: 'flat: this is the lowest or highest point', ru: 'горизонтально: это самая низкая или самая высокая точка' }) : m > 0 ? api.L({ en: 'going up', ru: 'идёт вверх' }) : api.L({ en: 'going down', ru: 'идёт вниз' });
          readout.innerHTML = `${api.tex(s.dtex)}; &nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + x.toFixed(2))}: &nbsp; ${api.tex('\\dfrac{dy}{dx}')} = <b>${fmt11(m)}</b>, ${where}`;
        }, { height: 380 });
        const readout = api.readout(el);
        const setX = px => { const v = Math.max(f.xr[0] + 0.05, Math.min(f.xr[1] - 0.05, f.P.iX(px))); x = Math.abs(v - S[k].xe) < 0.04 ? S[k].xe : v; };
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: setX }, { x: f.K2[0], y: f.K2[1], set: setX }] : [], { radius: 22 });
        api.toggle(f, {
          options: [
            [0, cup11(true), { en: 'A hollow', ru: 'Впадина' }],
            [1, cup11(false), { en: 'A hump', ru: 'Горб' }],
          ],
          value: 0, onChange: v => { k = v; x = v ? 0.6 : 0.8; f.redraw(); },
        });
      },
    },
    { type: 'orig', to: 'b24' },
    {
      type: 'quiz',
      q: { en: 'For $y = 4x + \\dfrac{1}{x}$, equating to zero gave $x = \\tfrac{1}{2}$, $y = 4$. Trying $x = 0.6$ gives $y = 4.07$, and $x = 0.4$ gives $y = 4.1$. So $y = 4$ is…', ru: 'Для $y = 4x + \\dfrac{1}{x}$ приравнивание к нулю дало $x = \\tfrac{1}{2}$, $y = 4$. При $x = 0.6$ получается $y = 4.07$, а при $x = 0.4$ — $y = 4.1$. Значит, $y = 4$ —…' },
      options: [
        { text: { en: 'a minimum', ru: 'минимум' }, why: '' },
        { text: { en: 'a maximum', ru: 'максимум' }, why: { en: 'At a maximum the neighbours would be lower, not higher.', ru: 'При максимуме соседние значения были бы ниже, а не выше.' } },
        { text: { en: 'neither', ru: 'ни то ни другое' }, why: { en: 'The values rise on both sides, so the curve has a bottom here.', ru: 'Значения растут с обеих сторон, значит, у кривой здесь дно.' } },
      ],
      answer: 0,
      explain: { en: 'Both neighbours are higher than $4$, so $4$ is the bottom of a hollow: a minimum.', ru: 'Оба соседа выше $4$, значит, $4$ — дно впадины, минимум.' },
    },
    { type: 'orig', to: 'b27', key: { b27: { en: 'Equal parts', ru: 'Равные части' } } },
    {
      type: 'check', id: 'three-parts',
      q: { en: 'Cut $30$ into three parts so that their product is as large as possible. What is that product?', ru: 'Разрежьте $30$ на три части так, чтобы их произведение было как можно больше. Чему равно это произведение?' },
      answer: 1000,
      hint: { en: 'Thompson\'s rule: the parts must be equal.', ru: 'Правило Томпсона: части должны быть равны.' },
      explain: { en: '$10 \\times 10 \\times 10 = 1000$. Try $9 \\times 10 \\times 11 = 990$: a little less.', ru: '$10 \\times 10 \\times 10 = 1000$. Попробуйте $9 \\times 10 \\times 11 = 990$ — чуть меньше.' },
    },
    { type: 'orig', to: 'b39', skip: ['b35'], tips: {
      b36: { tex: '\\[ \\left\\{ \\begin{aligned} x &amp;= 3 \\\\ x &amp;= 1. \\end{aligned} \\right. \\]', html: { en: 'Look for two numbers whose product is $3$ and whose sum is $-4$: they are $-1$ and $-3$. So \\[ x^2 - 4x + 3 = (x-1)(x-3), \\] and this is zero when $x = 1$ or $x = 3$. (The quadratic formula gives the same: $x = \\frac{4 ± \\sqrt{16 - 12}}{2} = 2 ± 1$.)', ru: 'Ищем два числа, произведение которых $3$, а сумма $-4$: это $-1$ и $-3$. Значит, \\[ x^2 - 4x + 3 = (x-1)(x-3), \\] и это равно нулю при $x = 1$ или $x = 3$. (Формула корней даёт то же: $x = \\frac{4 ± \\sqrt{16 - 12}}{2} = 2 ± 1$.)' } },
    } },
    {
      type: 'widget',
      figs: ['f28'],
      title: { en: 'A hump and a hollow, and how they vanish', ru: 'Горб и впадина и как они исчезают' },
      caption: {
        en: 'Thompson\'s curve $y = \\tfrac{1}{3}x^3 - 2x^2 + 3x + 1$, with the black dots from his table. The red marks are where $\\dfrac{dy}{dx} = x^2 - 4x + 3 = 0$. Now change the $3$ in front of $x$: as it grows, the hump and the hollow slide together, meet at $4$, and then disappear, because $x^2 - 4x + c = 0$ no longer has any real roots.',
        ru: 'Кривая Томпсона $y = \\tfrac{1}{3}x^3 - 2x^2 + 3x + 1$ с чёрными точками из его таблицы. Красные отметки — там, где $\\dfrac{dy}{dx} = x^2 - 4x + 3 = 0$. Теперь меняйте $3$ перед $x$: по мере роста горб и впадина сближаются, сливаются при $4$, а потом исчезают, потому что у $x^2 - 4x + c = 0$ больше нет действительных корней.',
      },
      setup(el, api) {
        let c = 3, x = 0.3;
        const fn = x => x * x * x / 3 - 2 * x * x + c * x + 1, d = x => x * x - 4 * x + c;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-0.9, 5.6], y: [-1.6, 6.5], pad: { l: 40, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, fn, api.css('--accent'), 2.3);
          if (Math.abs(c - 3) < 1e-9) [0, 1, 2, 3, 4, 5].forEach(t => api.circle(g, [P.X(t), P.Y(fn(t))], 3.5, null, api.css('--ink')));
          const disc = 4 - c;
          const st = disc > 0.004 ? [[2 - Math.sqrt(disc), api.L({ en: 'max', ru: 'макс.' }), -1], [2 + Math.sqrt(disc), api.L({ en: 'min', ru: 'мин.' }), 1]] : Math.abs(disc) <= 0.004 ? [[2, api.L({ en: 'flat, but neither', ru: 'горизонтально, но ни то ни другое' }), -1]] : [];
          st.forEach(([sx, lab, side], i) => {
            const p = [P.X(sx), P.Y(fn(sx))];
            const a = f.anim('s' + i, !f.dragging && api.near(f.ptr, p[0], p[1], 18) ? 1 : 0);
            api.line(g, [p[0] - 26 - 6 * a, p[1]], [p[0] + 26 + 6 * a, p[1]], api.css('--hot'), 2.2 + a);
            api.text(g, lab + (a > 0.5 ? `  x = ${sx.toFixed(2)}, y = ${fn(sx).toFixed(2)}` : ''), p[0], p[1] + side * 16, api.css('--hot'), 'center', 12.5, 600);
          });
          const y = fn(x);
          tangent11(api, g, P, x, y, d(x), 40, api.css('--ink'), 1.5);
          g.restore();
          const K = [P.X(x), P.Y(y)];
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--x'), hot);
          f.P = P; f.K = K;
          const roots = disc > 0.004 ? api.L({ en: `roots $x = ${(2 - Math.sqrt(disc)).toFixed(2)}$ and $x = ${(2 + Math.sqrt(disc)).toFixed(2)}$`, ru: `корни $x = ${(2 - Math.sqrt(disc)).toFixed(2)}$ и $x = ${(2 + Math.sqrt(disc)).toFixed(2)}$` }) : Math.abs(disc) <= 0.004 ? api.L({ en: 'one double root, $x = 2$', ru: 'один двойной корень, $x = 2$' }) : api.L({ en: 'no real roots: no maximum, no minimum', ru: 'действительных корней нет: ни максимума, ни минимума' });
          readout.innerHTML = `${api.tex(`\\dfrac{dy}{dx} = x^2 - 4x + ${+c.toFixed(1)}`)}: ${api.rich(roots)}. &nbsp; ${api.L({ en: 'At the blue point', ru: 'В синей точке' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${fmt11(d(x))}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: px => { x = Math.max(-0.6, Math.min(5.2, f.P.iX(px))); } }] : [], { radius: 22 });
        const ctl = api.controls(el);
        ctl.slider({ label: { en: 'Number in front of $x$', ru: 'Число перед $x$' }, min: 2, max: 5, step: 0.1, value: 3, format: v => v.toFixed(1), onInput: v => { c = Math.round(v * 10) / 10; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b47', skip: ['b42'], tips: {
      b44: { tex: { en: '\\begin{align*} \\frac{dy}{dx} &amp;= \\frac{1}{2} \\frac{1}{\\sqrt{r^2-(x-a)^2}} × (2a-2x), \\\\ \\text{which reduces to}\\; \\frac{dy}{dx} &amp;= \\frac{a-x}{\\sqrt{r^2-(x-a)^2}}. \\end{align*}', ru: '\\begin{align*} \\frac{dy}{dx} &amp;= \\frac{1}{2} \\frac{1}{\\sqrt{r^2-(x-a)^2}} × (2a-2x), \\\\ \\text{что сводится к}\\; \\frac{dy}{dx} &amp;= \\frac{a-x}{\\sqrt{r^2-(x-a)^2}}. \\end{align*}' }, html: { en: 'The dodge of Chapter IX: put $w = r^2 - (x-a)^2$, so $y = w^{\\frac{1}{2}} + b$. \\begin{align*} \\frac{dy}{dw} &= \\frac{1}{2\\sqrt{w}} \\\\ \\frac{dw}{dx} &= -2(x-a) = 2a - 2x \\end{align*} Multiply them; the $\\frac{1}{2}$ halves $2a - 2x$ into $a - x$.', ru: 'Уловка из главы IX: положим $w = r^2 - (x-a)^2$, тогда $y = w^{\\frac{1}{2}} + b$. \\begin{align*} \\frac{dy}{dw} &= \\frac{1}{2\\sqrt{w}} \\\\ \\frac{dw}{dx} &= -2(x-a) = 2a - 2x \\end{align*} Перемножим их; $\\frac{1}{2}$ делит $2a - 2x$ пополам, получается $a - x$.' } },
    } },
    {
      type: 'widget',
      figs: ['f29'],
      title: { en: 'The circle\'s top and bottom', ru: 'Верх и низ окружности' },
      caption: {
        en: 'The centre $C$ is the point $(a, b)$. The black line is the tangent at the red point; its slope is $\\dfrac{a-x}{y-b}$, which is Thompson\'s $\\dfrac{a-x}{\\sqrt{r^2-(x-a)^2}}$ on the upper half. It is zero only when $x = a$: at the top, $y = b + r$, and at the bottom, $y = b - r$.',
        ru: 'Центр $C$ — это точка $(a, b)$. Чёрная прямая — касательная в красной точке; её наклон равен $\\dfrac{a-x}{y-b}$, что на верхней половине и есть $\\dfrac{a-x}{\\sqrt{r^2-(x-a)^2}}$ Томпсона. Он обращается в нуль только при $x = a$: наверху, где $y = b + r$, и внизу, где $y = b - r$.',
      },
      setup(el, api) {
        let a = 4, b = 3.4, r = 2.2, th = 2.4;
        const f = api.fig(el, (g, W, H, f) => {
          const pad = { l: 36, r: 16, t: 12, b: 28 };
          const yTop = 7, xTop = yTop * (W - pad.l - pad.r) / (H - pad.t - pad.b);
          const P = api.plot(f, { x: [0, xTop], y: [0, yTop], pad });
          a = Math.max(r, Math.min(xTop - r, a));
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          const R = P.X(r) - P.X(0), Cp = [P.X(a), P.Y(b)];
          P.clip(g);
          g.strokeStyle = api.css('--accent'); g.lineWidth = 2.3; g.beginPath(); g.arc(Cp[0], Cp[1], R, 0, Math.PI * 2); g.stroke();
          api.line(g, Cp, [Cp[0], P.Y(0)], api.css('--mute'), 1, [4, 4]);
          api.line(g, Cp, [P.X(0), Cp[1]], api.css('--mute'), 1, [4, 4]);
          [[b + r, 'b + r', -14], [b - r, 'b − r', 14]].forEach(([yy, lab, off], i) => {
            const p = [Cp[0], P.Y(yy)];
            const on = Math.abs(Math.sin(th) - (i ? -1 : 1)) < 0.004;
            const al = f.anim('t' + i, on || (!f.dragging && api.near(f.ptr, p[0], p[1], 18)) ? 1 : 0);
            api.line(g, [p[0] - 30, p[1]], [p[0] + 30, p[1]], api.css('--hot'), 2 + al);
            api.text(g, `y = ${lab}`, p[0] + 36, p[1] + off * 0.3, api.css('--hot'), 'left', 12.5, 500 + 100 * Math.round(al));
          });
          const px = a + r * Math.cos(th), py = b + r * Math.sin(th);
          const Pp = [P.X(px), P.Y(py)];
          const vertical = Math.abs(Math.sin(th)) < 0.02;
          if (vertical) api.line(g, [Pp[0], Pp[1] - 50], [Pp[0], Pp[1] + 50], api.css('--ink'), 1.5);
          else tangent11(api, g, P, px, py, -(px - a) / (py - b), 50, api.css('--ink'), 1.5);
          g.restore();
          api.label(g, 'a', Cp[0], P.Y(0) + 14, api.css('--ink'));
          api.label(g, 'b', P.X(0) - 12, Cp[1], api.css('--ink'));
          api.label(g, 'C', Cp[0] + 12, Cp[1] + 12, api.css('--ink'));
          const hc = f.anim('c', f.active === 'c' || (!f.dragging && api.near(f.ptr, Cp[0], Cp[1], 20)) ? 1 : 0);
          const hp = f.anim('p', f.active === 'p' || (!f.dragging && api.near(f.ptr, Pp[0], Pp[1], 20)) ? 1 : 0);
          api.knob(g, Cp, api.css('--accent'), hc);
          api.knob(g, Pp, api.css('--hot'), hp);
          f.P = P; f.Cp = Cp; f.Pp = Pp; f.xTop = xTop;
          const m = vertical ? '∞' : fmt11(-(px - a) / (py - b));
          readout.innerHTML = `${api.tex(`a = ${a.toFixed(1)},\\ b = ${b.toFixed(1)},\\ r = ${r.toFixed(1)}`)}. &nbsp; ${api.L({ en: 'Red point', ru: 'Красная точка' })} ${api.tex(`x = ${px.toFixed(2)},\\ y = ${py.toFixed(2)}`)}: &nbsp; ${api.tex('\\dfrac{dy}{dx} = \\dfrac{a-x}{y-b}')} = <b>${m}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.Cp ? [
          { x: f.Cp[0], y: f.Cp[1], set: (px, py) => { f.active = 'c'; a = Math.max(r, Math.min(f.xTop - r, f.P.iX(px))); b = Math.max(r, Math.min(7 - r, f.P.iY(py))); } },
          { x: f.Pp[0], y: f.Pp[1], set: (px, py) => { f.active = 'p'; let t = Math.atan2(f.P.iY(py) - b, f.P.iX(px) - a); [Math.PI / 2, -Math.PI / 2].forEach(s => { if (Math.abs(t - s) < 0.06) t = s; }); th = t; } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const ctl = api.controls(el);
        ctl.slider({ label: { en: 'Radius $r$', ru: 'Радиус $r$' }, min: 0.8, max: 3, step: 0.1, value: r, format: v => v.toFixed(1), onInput: v => { r = v; b = Math.max(r, Math.min(7 - r, b)); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b57', tips: {
      b55: { tex: '\\[ \\dfrac{dS}{dx} = x × -\\dfrac{x}{\\sqrt{4R^2 - x^2}} + \\sqrt{4R^2 - x^2} = \\dfrac{4R^2 - 2x^2}{\\sqrt{4R^2 - x^2}}. \\]', html: { en: 'Write the second term as a fraction with the same bottom: since $\\sqrt{w} × \\sqrt{w} = w$, \\[ \\sqrt{4R^2 - x^2} = \\frac{4R^2 - x^2}{\\sqrt{4R^2 - x^2}}. \\] Then the tops add: $-x^2 + 4R^2 - x^2 = 4R^2 - 2x^2$.', ru: 'Запишем второй член дробью с тем же знаменателем: так как $\\sqrt{w} × \\sqrt{w} = w$, \\[ \\sqrt{4R^2 - x^2} = \\frac{4R^2 - x^2}{\\sqrt{4R^2 - x^2}}. \\] Тогда числители складываются: $-x^2 + 4R^2 - x^2 = 4R^2 - 2x^2$.' } },
    } },
    {
      type: 'widget',
      title: { en: 'The largest rectangle in a circle', ru: 'Наибольший прямоугольник в круге' },
      caption: {
        en: 'The red corner lies on a circle of radius $R = 1$. One side is $x$, the other $\\sqrt{4R^2 - x^2}$, because the diagonal is always a diameter. The small graph shows the area $S = x\\sqrt{4R^2 - x^2}$; it is greatest when $x = R\\sqrt{2} = 1.414$, and the rectangle is then a square.',
        ru: 'Красный угол лежит на окружности радиуса $R = 1$. Одна сторона равна $x$, другая — $\\sqrt{4R^2 - x^2}$, потому что диагональ всегда диаметр. Маленький график показывает площадь $S = x\\sqrt{4R^2 - x^2}$; она наибольшая при $x = R\\sqrt{2} = 1.414$, и прямоугольник тогда становится квадратом.',
      },
      setup(el, api) {
        let x = 0.9;
        const S = x => x * Math.sqrt(Math.max(0, 4 - x * x));
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W > 520;
          const cw = wide ? W * 0.48 : W, ch = wide ? H : H * 0.56;
          const R = Math.min(cw, ch) / 2 - 22, O = [cw / 2, ch / 2];
          const hgt = Math.sqrt(4 - x * x);
          const corner = [O[0] + x / 2 * R, O[1] - hgt / 2 * R];
          g.strokeStyle = api.css('--accent'); g.lineWidth = 2; g.beginPath(); g.arc(O[0], O[1], R, 0, Math.PI * 2); g.stroke();
          const hov = api.inRect(f.ptr, O[0] - x / 2 * R, O[1] - hgt / 2 * R, x * R, hgt * R);
          const a = f.anim('r', hov ? 1 : 0);
          g.fillStyle = api.alpha(api.css('--hot'), 0.1 + 0.1 * a);
          g.fillRect(O[0] - x / 2 * R, O[1] - hgt / 2 * R, x * R, hgt * R);
          g.strokeStyle = api.css('--ink'); g.lineWidth = 1.6; g.strokeRect(O[0] - x / 2 * R, O[1] - hgt / 2 * R, x * R, hgt * R);
          api.line(g, [O[0] - x / 2 * R, O[1] + hgt / 2 * R], corner, api.css('--mute'), 1, [4, 4]);
          api.label(g, 'x', O[0], O[1] + hgt / 2 * R + 14, api.css('--ink'));
          api.label(g, 'R', O[0] + 6, O[1] - 10, api.css('--mute'), 'left', 14);
          api.circle(g, O, 2.5, null, api.css('--mute'));
          const hot = f.anim('k', f.dragging || api.near(f.ptr, corner[0], corner[1], 20) ? 1 : 0);
          api.knob(g, corner, api.css('--hot'), hot);
          const P = api.plot({ W, H }, { x: [0, 2], y: [0, 2.2], pad: wide ? { l: cw + 36, r: 16, t: 18, b: 30 } : { l: 40, r: 16, t: ch + 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'S', dx: 0.5, dy: 1 });
          P.curve(g, S, api.css('--accent'), 2);
          api.line(g, [P.X(Math.SQRT2), P.Y(0)], [P.X(Math.SQRT2), P.Y(2)], api.css('--mute'), 1, [3, 4]);
          api.circle(g, [P.X(x), P.Y(S(x))], 4.5, null, api.css('--hot'));
          f.O = O; f.R = R; f.corner = corner;
          readout.innerHTML = `${api.tex(`x = ${x.toFixed(3)}`)}, ${api.L({ en: 'other side', ru: 'другая сторона' })} ${api.tex(`\\sqrt{4 - x^2} = ${hgt.toFixed(3)}`)}, &nbsp; ${api.L({ en: 'area', ru: 'площадь' })} ${api.tex('S')} = <b>${S(x).toFixed(4)}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.corner ? [{ x: f.corner[0], y: f.corner[1], set: (px, py) => {
          const t = Math.atan2(f.O[1] - py, px - f.O[0]);
          let v = 2 * Math.cos(Math.max(0.05, Math.min(Math.PI / 2 - 0.05, t)));
          if (Math.abs(v - Math.SQRT2) < 0.025) v = Math.SQRT2;
          x = v;
        } }] : [], { radius: 24 });
      },
    },
    { type: 'orig', to: 'b61', notes: { b61: { en: 'A misprint in the original: the second term should be $\\pi R^3$, as in the line above. Then $2(l^2 - R^2) = R^2$, which gives $R = l\\sqrt{\\tfrac{2}{3}}$.', ru: 'Опечатка в оригинале: второй член должен быть $\\pi R^3$, как строкой выше. Тогда $2(l^2 - R^2) = R^2$, откуда $R = l\\sqrt{\\tfrac{2}{3}}$.' } } },
    {
      type: 'build', id: 'box-volume',
      q: { en: 'A square sheet of tin is $24$ cm along each side. Cut a square of side $x$ out of every corner and fold up the flaps to make an open box. Build its volume $V$ in terms of $x$.', ru: 'Квадратный лист жести со стороной $24$ см. Вырежьте в каждом углу квадрат со стороной $x$ и загните края, чтобы получилась открытая коробка. Соберите её объём $V$ через $x$.' },
      answer: 'x(24-2x)^2',
      printAnswer: '$V = x(24 - 2x)^2$',
      hint: { en: 'The height of the box is $x$. What is left of each side of the base after two corners are cut away?', ru: 'Высота коробки равна $x$. Что остаётся от каждой стороны дна, когда вырезаны два угла?' },
      explain: { en: 'The base is a square of side $24 - 2x$ and the height is $x$, so $V = x(24 - 2x)^2$.', ru: 'Дно — квадрат со стороной $24 - 2x$, высота равна $x$, поэтому $V = x(24 - 2x)^2$.' },
    },
    {
      type: 'check', id: 'box-best',
      q: { en: 'For the same box, which $x$ (in cm) makes the volume greatest?', ru: 'Для той же коробки: при каком $x$ (в см) объём наибольший?' },
      answer: 4,
      placeholder: 'x = …',
      hint: { en: '$\\dfrac{dV}{dx} = (24 - 2x)^2 - 4x(24 - 2x) = (24 - 2x)(24 - 6x)$. Which root makes a real box?', ru: '$\\dfrac{dV}{dx} = (24 - 2x)^2 - 4x(24 - 2x) = (24 - 2x)(24 - 6x)$. Какой корень даёт настоящую коробку?' },
      explain: { en: '$x = 12$ leaves no base at all, so $x = 4$: the box is $16 \\times 16 \\times 4$ and holds $1024$ cm³.', ru: 'При $x = 12$ дна не остаётся вовсе, значит, $x = 4$: коробка $16 \\times 16 \\times 4$ вмещает $1024$ см³.' },
    },
    {
      type: 'check', id: 'garden-bed',
      q: { en: 'A gardener has $36$ m of edging for three sides of a rectangular bed; the fourth side is a long wall. What is the largest area (in m²) the bed can have?', ru: 'У садовника $36$ м бордюра на три стороны прямоугольной грядки; четвёртая сторона — длинная стена. Какую наибольшую площадь (в м²) может иметь грядка?' },
      answer: 162,
      hint: { en: 'If the two sides that meet the wall are $x$ each, the side along the wall is $36 - 2x$. Maximise $x(36 - 2x)$.', ru: 'Если две стороны, упирающиеся в стену, равны $x$ каждая, то сторона вдоль стены равна $36 - 2x$. Найдите наибольшее $x(36 - 2x)$.' },
      explain: { en: '$36 - 4x = 0$ gives $x = 9$, so the bed is $9 \\times 18$ m and its area is $162$ m². The wall side is twice the others.', ru: '$36 - 4x = 0$ даёт $x = 9$, так что грядка $9 \\times 18$ м, площадь $162$ м². Сторона вдоль стены вдвое длиннее остальных.' },
    },
    { type: 'orig', to: 'b79', skip: ['b77'], notes: { b71: { en: 'A slip in the original: $x^2 - 4x + 5 = 0$ gives $x = 2 \\pm \\sqrt{-1}$, not $\\tfrac{5}{2} \\pm \\sqrt{-1}$. The conclusion stands: the roots are imaginary, so there is no maximum or minimum.', ru: 'Описка в оригинале: $x^2 - 4x + 5 = 0$ даёт $x = 2 \\pm \\sqrt{-1}$, а не $\\tfrac{5}{2} \\pm \\sqrt{-1}$. Вывод верен: корни мнимые, так что ни максимума, ни минимума нет.' } }, tips: {
      b63: { tex: '\\[ \\dfrac{dy}{dx} = \\dfrac{(4-x)-(-x)}{(4-x)^2} + \\dfrac{-x - (4-x)}{x^2} = 0 \\]', html: { en: 'Each fraction by the quotient rule: \\begin{align*} \\frac{d}{dx}\\,\\frac{x}{4-x} &= \\frac{(4-x) × 1 - x × (-1)}{(4-x)^2} = \\frac{4}{(4-x)^2} \\\\ \\frac{d}{dx}\\,\\frac{4-x}{x} &= \\frac{x × (-1) - (4-x) × 1}{x^2} = -\\frac{4}{x^2} \\end{align*} So $(4-x)^2 = x^2$, which means $4 - x = x$ (the other choice, $4 - x = -x$, is impossible), and $x = 2$.', ru: 'Каждую дробь — по правилу для частного: \\begin{align*} \\frac{d}{dx}\\,\\frac{x}{4-x} &= \\frac{(4-x) × 1 - x × (-1)}{(4-x)^2} = \\frac{4}{(4-x)^2} \\\\ \\frac{d}{dx}\\,\\frac{4-x}{x} &= \\frac{x × (-1) - (4-x) × 1}{x^2} = -\\frac{4}{x^2} \\end{align*} Значит, $(4-x)^2 = x^2$, то есть $4 - x = x$ (другой вариант, $4 - x = -x$, невозможен), и $x = 2$.' } },
    } },
    {
      type: 'widget',
      figs: ['f30'],
      title: { en: 'Two branches and a cusp', ru: 'Две ветви и точка возврата' },
      caption: {
        en: 'The curve $(y - x^2)^2 = x^5$, that is $y = x^2 \\pm x^{5/2}$. To the left of the $y$ axis there is no real $y$ at all. At the origin both branches arrive flat and turn back: $\\dfrac{dy}{dx} = 0$, yet it is not a minimum. Point anywhere to read both values of $y$, and zoom in to see the small hump on the lower branch at $x = 0.64$.',
        ru: 'Кривая $(y - x^2)^2 = x^5$, то есть $y = x^2 \\pm x^{5/2}$. Слева от оси $y$ действительных $y$ нет вовсе. В начале координат обе ветви подходят горизонтально и поворачивают назад: $\\dfrac{dy}{dx} = 0$, но это не минимум. Наведите на любое место, чтобы прочесть оба значения $y$, и приблизьте, чтобы увидеть маленький горб на нижней ветви при $x = 0.64$.',
      },
      setup(el, api) {
        let zoom = false;
        const up = x => x < 0 ? NaN : x * x + Math.pow(x, 2.5), lo = x => x < 0 ? NaN : x * x - Math.pow(x, 2.5);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, zoom ? { x: [-0.1, 1.12], y: [-0.04, 0.12], pad: { l: 52, r: 16, t: 14, b: 30 } } : { x: [-0.3, 1.3], y: [-0.45, 2], pad: { l: 44, r: 16, t: 14, b: 30 } });
          P.grid(g, zoom ? { xl: 'x', yl: 'y', dx: 0.2, dy: 0.04 } : { xl: 'x', yl: 'y', dx: 0.5, dy: 0.5 });
          g.fillStyle = api.alpha(api.css('--mute'), 0.08);
          g.fillRect(P.pad.l, P.pad.t, P.X(0) - P.pad.l, P.H);
          api.text(g, api.L({ en: 'no real y', ru: 'нет y' }), (P.pad.l + P.X(0)) / 2, P.pad.t + 14, api.css('--mute'), 'center', 11, 400);
          P.clip(g);
          P.curve(g, up, api.css('--accent'), 2.3, 0, 1.3);
          P.curve(g, lo, api.css('--accent'), 2.3, 0, 1.3);
          const mx = 0.64, my = lo(mx);
          api.line(g, [P.X(mx) - 26, P.Y(my)], [P.X(mx) + 26, P.Y(my)], api.css('--hot'), 2.2);
          g.restore();
          if (zoom) api.text(g, api.L({ en: 'max of the lower branch', ru: 'макс. нижней ветви' }), P.X(mx), P.Y(my) - 14, api.css('--hot'), 'center', 12, 600);
          api.text(g, api.L({ en: 'cusp', ru: 'точка возврата' }), P.X(0) + 8, P.Y(0) + 16, api.css('--hot'), 'left', 12, 600);
          api.circle(g, [P.X(0), P.Y(0)], 3.5, null, api.css('--hot'));
          let hx = mx;
          if (P.inside(f.ptr)) hx = P.iX(f.ptr.x);
          const a = f.anim('h', P.inside(f.ptr) ? 1 : 0);
          if (hx >= 0) {
            g.globalAlpha = 0.4 + 0.6 * a;
            api.line(g, [P.X(hx), P.pad.t], [P.X(hx), P.pad.t + P.H], api.css('--mute'), 1, [3, 4]);
            [up(hx), lo(hx)].forEach(v => { if (P.Y(v) > P.pad.t && P.Y(v) < P.pad.t + P.H) api.circle(g, [P.X(hx), P.Y(v)], 4, null, api.css('--ink')); });
            g.globalAlpha = 1;
            readout.innerHTML = `${api.tex(`x = ${hx.toFixed(3)}`)}: &nbsp; ${api.L({ en: 'upper', ru: 'верхняя' })} ${api.tex('y')} = <b>${up(hx).toFixed(4)}</b>, &nbsp; ${api.L({ en: 'lower', ru: 'нижняя' })} ${api.tex('y')} = <b>${lo(hx).toFixed(4)}</b>`;
          } else readout.innerHTML = `${api.tex(`x = ${hx.toFixed(3)}`)}: ${api.rich(api.L({ en: 'here $x^5$ is negative, and no real $y$ has a negative square', ru: 'здесь $x^5$ отрицательно, а квадрат действительного $y$ отрицательным не бывает' }))}`;
        }, { height: 330 });
        const readout = api.readout(el);
        const sq = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1"/>`;
        api.toggle(f, {
          options: [
            [false, `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6">${sq(2, 2, 14)}</svg>`, { en: 'Whole curve', ru: 'Вся кривая' }],
            [true, `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7.5" cy="7.5" r="5"/><path d="M11.5 11.5 L16 16M5 7.5h5M7.5 5v5"/></svg>`, { en: 'Zoom in on the lower branch', ru: 'Приблизить нижнюю ветвь' }],
          ],
          value: false, onChange: v => { zoom = v; f.redraw(); },
        });
      },
    },
    {
      type: 'quiz',
      q: { en: 'For $y = x^3$, $\\dfrac{dy}{dx} = 3x^2$ is zero at $x = 0$. What happens there?', ru: 'Для $y = x^3$ производная $\\dfrac{dy}{dx} = 3x^2$ равна нулю при $x = 0$. Что там происходит?' },
      options: [
        { text: { en: 'Neither a maximum nor a minimum', ru: 'Ни максимума, ни минимума' }, why: '' },
        { text: { en: 'A minimum', ru: 'Минимум' }, why: { en: 'Try $x = -0.1$: $y = -0.001$, lower than at $0$.', ru: 'Попробуйте $x = -0.1$: $y = -0.001$, ниже, чем при $0$.' } },
        { text: { en: 'A maximum', ru: 'Максимум' }, why: { en: 'Try $x = 0.1$: $y = 0.001$, higher than at $0$.', ru: 'Попробуйте $x = 0.1$: $y = 0.001$, выше, чем при $0$.' } },
      ],
      answer: 0,
      explain: { en: 'The curve rises, pauses flat for an instant, and goes on rising. As with the cusp, $\\dfrac{dy}{dx} = 0$ is not enough: always check a value on either side.', ru: 'Кривая поднимается, на мгновение становится горизонтальной и продолжает подниматься. Как и с точкой возврата, $\\dfrac{dy}{dx} = 0$ недостаточно: всегда проверяйте по значению с каждой стороны.' },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'check', id: 'oil-slick',
      q: { en: 'A round patch of oil spreads on calm water, its radius growing by $0.5$ m every minute. How fast is its area growing (in m² per minute) when the radius is $20$ m?', ru: 'Круглое пятно нефти расплывается по спокойной воде, и его радиус растёт на $0.5$ м в минуту. С какой скоростью растёт его площадь (в м² в минуту), когда радиус равен $20$ м?' },
      answer: '20pi',
      check: { tol: 0.002, rel: true },
      printAnswer: '$20\\pi \\approx 62.8$',
      hint: { en: 'As in Thompson\'s example (7): $A = \\pi r^2$, so $dA = 2\\pi r\\,dr$.', ru: 'Как в примере (7) Томпсона: $A = \\pi r^2$, поэтому $dA = 2\\pi r\\,dr$.' },
      explain: { en: '$2\\pi \\times 20 \\times 0.5 = 20\\pi \\approx 62.8$ m² per minute. The same growth of radius adds more area the bigger the patch.', ru: '$2\\pi \\times 20 \\times 0.5 = 20\\pi \\approx 62.8$ м² в минуту. Один и тот же прирост радиуса добавляет тем больше площади, чем больше пятно.' },
    },
    {
      type: 'exercises', set: 'IX',
      items: {
        1: { answer: '-2', placeholder: { en: 'x for the maximum = …', ru: 'x для максимума = …' }, hint: { en: '$\\dfrac{dy}{dx} = \\dfrac{x^2 + 2x}{(x+1)^2}$. Odd as it looks, the maximum $y = -4$ is lower than the minimum $y = 0$: the two lie on separate branches.', ru: '$\\dfrac{dy}{dx} = \\dfrac{x^2 + 2x}{(x+1)^2}$. Как ни странно, максимум $y = -4$ ниже минимума $y = 0$: они лежат на разных ветвях.' } },
        2: { answer: 'a', placeholder: 'x = …', hint: { en: '$\\dfrac{dy}{dx} = \\dfrac{a^2 - x^2}{(a^2 + x^2)^2}$.', ru: '$\\dfrac{dy}{dx} = \\dfrac{a^2 - x^2}{(a^2 + x^2)^2}$.' } },
        3: { answer: 'p/4', placeholder: { en: 'each side = …', ru: 'каждая сторона = …' }, hint: { en: 'Sides $x$ and $\\tfrac{1}{2}p - x$; area $x(\\tfrac{1}{2}p - x)$.', ru: 'Стороны $x$ и $\\tfrac{1}{2}p - x$; площадь $x(\\tfrac{1}{2}p - x)$.' } },
        4: { answer: '25 sqrt(3)', check: { tol: 0.002, rel: true }, placeholder: { en: 'area = …', ru: 'площадь = …' }, hint: { en: 'By Thompson\'s rule of equal parts the triangle is equilateral, with sides of $10$ inches.', ru: 'По правилу равных частей треугольник равносторонний, со сторонами по $10$ дюймов.' } },
        5: { answer: '-10/x^2 + 10/(8-x)^2', placeholder: 'dy/dx = …', hint: { en: 'Then $\\dfrac{dy}{dx} = 0$ when $x^2 = (8 - x)^2$.', ru: 'Затем $\\dfrac{dy}{dx} = 0$, когда $x^2 = (8 - x)^2$.' } },
        6: { answer: '-1', placeholder: { en: 'x for the maximum = …', ru: 'x для максимума = …' }, hint: '$\\dfrac{dy}{dx} = 5x^4 - 5$.' },
        7: { answer: '1/2', placeholder: { en: 'its area ÷ the given area = …', ru: 'его площадь ÷ площадь данного = …' }, hint: { en: 'Put the corners of the small square at distance $x$ from the corners of the big one, along its sides. Its area is $x^2 + (a - x)^2$.', ru: 'Поставьте вершины малого квадрата на сторонах большого на расстоянии $x$ от его углов. Площадь малого равна $x^2 + (a - x)^2$.' } },
        8: { answer: '2/3 R', placeholder: { en: 'r for the greatest volume = …', ru: 'r для наибольшего объёма = …' }, hint: { en: 'A cylinder of radius $r$ in this cone has height $R - r$, so $V = \\pi r^2 (R - r)$.', ru: 'Цилиндр радиуса $r$ в этом конусе имеет высоту $R - r$, поэтому $V = \\pi r^2 (R - r)$.' } },
        9: { answer: 'R sqrt(2/3)', placeholder: { en: 'r for the greatest volume = …', ru: 'r для наибольшего объёма = …' }, hint: { en: 'Height $2\\sqrt{R^2 - r^2}$, so $V = 2\\pi r^2\\sqrt{R^2 - r^2}$.', ru: 'Высота $2\\sqrt{R^2 - r^2}$, поэтому $V = 2\\pi r^2\\sqrt{R^2 - r^2}$.' } },
        10: { answer: '8/r', placeholder: { en: 'rate = …', ru: 'скорость = …' }, hint: { en: '$dV = 4\\pi r^2\\,dr$ and $dS = 8\\pi r\\,dr$, so $dS = \\dfrac{2}{r}\\,dV$.', ru: '$dV = 4\\pi r^2\\,dr$ и $dS = 8\\pi r\\,dr$, поэтому $dS = \\dfrac{2}{r}\\,dV$.' } },
        11: { answer: 'R sqrt(8)/3', placeholder: { en: 'radius of the base r = …', ru: 'радиус основания r = …' }, hint: { en: 'If the base is at distance $h$ below the centre, $r^2 = R^2 - h^2$ and the cone\'s height is $R + h$.', ru: 'Если основание лежит на $h$ ниже центра, то $r^2 = R^2 - h^2$, а высота конуса $R + h$.' } },
        12: { answer: 'sqrt(N R / r)', placeholder: 'n = …', hint: { en: 'Make the denominator $\\dfrac{R}{n} + \\dfrac{rn}{N}$ as small as possible.', ru: 'Сделайте знаменатель $\\dfrac{R}{n} + \\dfrac{rn}{N}$ как можно меньше.' } },
      },
    },
  ],
});
}
