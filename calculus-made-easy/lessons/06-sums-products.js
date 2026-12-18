{
Course.glossary({
  'gallon': { term: { ru: 'галлон' }, en: 'Thompson\'s gallon is the British (imperial) gallon, about $4.55$ litres; a cubic foot holds about $6.23$ of them, which he rounds to $6.25$. The US gallon is smaller, about $3.79$ litres.', ru: 'Галлон Томпсона — британский (имперский), около $4.55$ литра; в кубическом футе их около $6.23$, он округляет до $6.25$. Американский галлон меньше, около $3.79$ литра.' },
  'frustum': { term: { ru: 'усечённая пирамида' }, en: 'What is left of a pyramid when its top is cut off by a plane parallel to the base.', ru: 'То, что остаётся от пирамиды, если срезать её верх плоскостью, параллельной основанию.' },
  'electromotive force': { term: { ru: 'электродвижущая сила' }, en: 'The push that drives a current round a circuit, measured in volts. Now usually called EMF or simply voltage.', ru: 'То, что гонит ток по цепи; измеряется в вольтах. Сокращённо ЭДС, в обиходе — просто напряжение.' },
});
Course.autoterm([
  [{ en: /gallons?/i, ru: /галлон\p{L}*/iu }, 'gallon'], [{ en: /frustum/i, ru: /усечённ\p{L}* пирамид\p{L}*/iu }, 'frustum'],
]);

Course.lesson({
  id: 'ch6', num: 6, label: 'VI', chapter: '06', minutes: 30,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'Sums, Differences, Products and Quotients', ru: 'Суммы, разности, произведения и частные' },
  summary: { en: 'A sum is differentiated term by term. A product $uv$ gives $u\\,\\dfrac{dv}{dx} + v\\,\\dfrac{du}{dx}$, and a quotient has its own rule.', ru: 'Сумму дифференцируют почленно. Произведение $uv$ даёт $u\\,\\dfrac{dv}{dx} + v\\,\\dfrac{du}{dx}$, а у частного своё правило.' },
  blocks: [
    { type: 'orig', to: 'b14', pause: true, key:{ b11: { en: 'Sums', ru: 'Суммы' } } },
    {
      type: 'widget',
      title: { en: 'The growth of a sum is the sum of the growths', ru: 'Прирост суммы — это сумма приростов' },
      caption: { en: 'The thin blue curve is $u$, the dashed one $v$, the thick one $y = u + v$. Step from $x$ to $x + dx$: $u$ rises by $du$ (dark red), $v$ by $dv$ (light red), and the rise $dy$ of the sum is exactly the two stacked one on top of the other. Point at a red piece to see where it comes from.', ru: 'Тонкая синяя кривая — это $u$, пунктирная — $v$, толстая — $y = u + v$. Шагните от $x$ к $x + dx$: $u$ поднимется на $du$ (тёмно-красный), $v$ — на $dv$ (светло-красный), а подъём суммы $dy$ — это ровно оба куска, поставленные друг на друга. Наведите на красный кусок, чтобы увидеть, откуда он взялся.' },
      setup(el, api) {
        let x0 = 1.6, dx = 0.5;
        const u = x => 0.3 * x * x + 0.4, v = x => 0.1 * x * x * x + 0.6, y = x => u(x) + v(x);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 3.2], y: [0, 7.5], pad: { l: 36, r: 40, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', dx: 0.5, dy: 1 });
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink');
          P.curve(g, u, blue, 1.5);
          g.setLineDash([6, 4]); P.curve(g, v, blue, 1.5); g.setLineDash([]);
          P.curve(g, y, blue, 2.8);
          api.label(g, 'u', P.X(3.2) + 10, P.Y(u(3.2)), blue, 'left');
          api.label(g, 'v', P.X(3.2) + 10, P.Y(v(3.2)), blue, 'left');
          api.label(g, 'y', P.X(3.05) + 6, P.Y(y(3.05)) - 4, blue, 'left');
          const x1 = x0 + dx, du = u(x1) - u(x0), dv = v(x1) - v(x0);
          const X1 = P.X(x1);
          const near = (a, b) => f.ptr.in && Math.abs(f.ptr.x - X1) < 12 && f.ptr.y <= Math.max(a, b) + 4 && f.ptr.y >= Math.min(a, b) - 4;
          const hU = near(P.Y(u(x0)), P.Y(u(x1))) || near(P.Y(y(x0)), P.Y(y(x0) + du));
          const hV = near(P.Y(v(x0)), P.Y(v(x1))) || near(P.Y(y(x0) + du), P.Y(y(x1)));
          const aU = f.anim('u', hU ? 1 : 0), aV = f.anim('v', hV ? 1 : 0);
          const cU = hot, cV = api.alpha(hot, 0.45);
          [u, v, y].forEach(fn => api.line(g, [P.X(x0), P.Y(fn(x0))], [X1, P.Y(fn(x0))], api.alpha(ink, 0.45), 1, [3, 3]));
          api.line(g, [X1, P.Y(u(x0))], [X1, P.Y(u(x1))], cU, 3 + 1.5 * aU);
          api.line(g, [X1, P.Y(v(x0))], [X1, P.Y(v(x1))], cV, 3 + 1.5 * aV);
          api.line(g, [X1, P.Y(y(x0))], [X1, P.Y(y(x0) + du)], cU, 3.5 + 1.5 * aU);
          api.line(g, [X1, P.Y(y(x0) + du)], [X1, P.Y(y(x1))], cV, 3.5 + 1.5 * aV);
          [[u(x0), u(x1)], [y(x0), y(x0) + du]].forEach(([a, b]) => { if (aU > 0.01 || du * P.H / 7.5 > 14) api.label(g, 'du', X1 + 8, P.Y((a + b) / 2), hot, 'left', 13); });
          [[v(x0), v(x1)], [y(x0) + du, y(x1)]].forEach(([a, b]) => { if (aV > 0.01 || dv * P.H / 7.5 > 14) api.label(g, 'dv', X1 + 8, P.Y((a + b) / 2), hot, 'left', 13); });
          api.line(g, [P.X(x0), P.Y(0)], [X1, P.Y(0)], api.css('--dx'), 3);
          if (dx > 0.25) api.label(g, 'dx', (P.X(x0) + X1) / 2, P.Y(0) - 12, api.css('--dx'), 'center', 13);
          [u, v].forEach(fn => api.circle(g, [P.X(x0), P.Y(fn(x0))], 3, null, blue));
          const K = [P.X(x0), P.Y(y(x0))];
          const kh = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--x'), kh);
          f.P = P; f.K = K;
          const n = v => v.toFixed(3);
          readout.innerHTML = `${api.tex('du')} = ${n(du)}, &nbsp; ${api.tex('dv')} = ${n(dv)}, &nbsp; ${api.tex('du + dv')} = <b>${n(du + dv)}</b> &nbsp; ${api.tex('dy')} = <b>${n(y(x1) - y(x0))}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(0.1, Math.min(3.1 - dx, f.P.iX(px))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: '$dx$', min: 0.05, max: 0.9, step: 0.01, value: dx, onInput: v => { dx = v; x0 = Math.min(x0, 3.1 - dx); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b24' },
    {
      type: 'widget',
      colors: false,
      title: { en: 'The product as a rectangle', ru: 'Произведение как прямоугольник' },
      caption: { en: 'Picture $y = u \\cdot v$ as a rectangle with sides $u$ and $v$. When the sides grow by $du$ and $dv$, the area gains two strips, $u \\cdot dv$ and $v \\cdot du$ (red), and a little corner $du \\cdot dv$ (grey). Point at a piece to see its size. Make $du$ and $dv$ small and the corner is not worth counting: $dy = u\\cdot dv + v \\cdot du$.', ru: 'Представьте $y = u \\cdot v$ как прямоугольник со сторонами $u$ и $v$. Когда стороны вырастают на $du$ и $dv$, площадь получает две полосы, $u \\cdot dv$ и $v \\cdot du$ (красные), и маленький прямоугольник $du \\cdot dv$ (серый). Наведите на кусок, чтобы увидеть его размер. Сделайте $du$ и $dv$ маленькими — и этот прямоугольник не стоит считать: $dy = u\\cdot dv + v \\cdot du$.' },
      setup(el, api) {
        let U = 2.2, V = 1.5, dU = 0.5, dV = 0.4;
        const f = api.fig(el, (g, W, H, f) => {
          const s = Math.min((W - 70) / 4, (H - 50) / 3.3);
          const ox = Math.max(34, f.left(2.7 * s)), oy = H - 26;
          const R = (x, y, w, h) => [ox + x * s, oy - (y + h) * s, w * s, h * s];
          const pieces = [
            { k: 'uv', r: R(0, 0, U, V), col: api.css('--accent'), a: 0.16, tex: 'u \\cdot v', val: U * V },
            { k: 'vdu', r: R(U, 0, dU, V), col: api.css('--hot'), a: 0.45, tex: 'v \\cdot du', val: V * dU },
            { k: 'udv', r: R(0, V, U, dV), col: api.css('--hot'), a: 0.45, tex: 'u \\cdot dv', val: U * dV },
            { k: 'dudv', r: R(U, V, dU, dV), col: api.css('--mute'), a: 0.6, tex: 'du \\cdot dv', val: dU * dV },
          ];
          let hov = null;
          if (f.ptr.in && !f.dragging && !f.nearHandle) for (const p of pieces) if (api.inRect(f.ptr, ...p.r)) hov = p;
          pieces.forEach(p => {
            const lift = f.anim(p.k, hov === p ? 1 : 0);
            const [x, y, w, h] = p.r;
            g.fillStyle = api.alpha(p.col, p.a + 0.25 * lift);
            g.fillRect(x, y - 2 * lift, w, h);
            g.strokeStyle = api.alpha(api.css('--ink'), 0.5); g.lineWidth = 1;
            g.strokeRect(x, y - 2 * lift, w, h);
          });
          const ink = api.css('--ink'), hot = api.css('--hot');
          api.span(g, [ox, oy], [ox + U * s, oy], ink, 'u', 6);
          api.span(g, [ox, oy], [ox, oy - V * s], ink, 'v', 6, -1);
          if (dU * s > 2) api.span(g, [ox + U * s, oy], [ox + (U + dU) * s, oy], hot, dU * s > 16 ? 'du' : null, 6);
          if (dV * s > 2) api.span(g, [ox, oy - V * s], [ox, oy - (V + dV) * s], hot, dV * s > 14 ? 'dv' : null, 6, -1);
          const KB = [ox + U * s, oy - V * s], KR = [ox + (U + dU) * s, oy - (V + dV) * s];
          const hb = f.anim('kb', f.active === 'b' || (!f.dragging && api.near(f.ptr, KB[0], KB[1], 18)) ? 1 : 0);
          const hr = f.anim('kr', f.active === 'r' || (!f.dragging && api.near(f.ptr, KR[0], KR[1], 18)) ? 1 : 0);
          api.knob(g, KR, hot, hr);
          api.knob(g, KB, api.css('--accent'), hb);
          f.s = s; f.ox = ox; f.oy = oy; f.KB = KB; f.KR = KR;
          const n = v => v.toFixed(3);
          const grow = (U + dU) * (V + dV) - U * V, rule = U * dV + V * dU;
          readout.innerHTML = (hov ? `${api.tex(hov.tex)} = <b>${n(hov.val)}</b><br>` : '') + api.L({
            en: `growth ${api.tex('dy')} = <b>${n(grow)}</b> &nbsp; ${api.tex('u\\cdot dv + v\\cdot du')} = <b>${n(rule)}</b> &nbsp; corner ${api.tex('du\\cdot dv')} = ${n(dU * dV)} (${(100 * dU * dV / grow).toFixed(1)}% of ${api.tex('dy')})`,
            ru: `прирост ${api.tex('dy')} = <b>${n(grow)}</b> &nbsp; ${api.tex('u\\cdot dv + v\\cdot du')} = <b>${n(rule)}</b> &nbsp; малый прямоугольник ${api.tex('du\\cdot dv')} = ${n(dU * dV)} (${(100 * dU * dV / grow).toFixed(1)}% от ${api.tex('dy')})`,
          });
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.KB ? [
          { x: f.KR[0], y: f.KR[1], set: (px, py) => { f.active = 'r'; dU = Math.max(0.02, Math.min(1.2, (px - f.ox) / f.s - U)); dV = Math.max(0.02, Math.min(1, (f.oy - py) / f.s - V)); } },
          { x: f.KB[0], y: f.KB[1], set: (px, py) => { f.active = 'b'; U = Math.max(0.5, Math.min(2.8, (px - f.ox) / f.s)); V = Math.max(0.4, Math.min(2.3, (f.oy - py) / f.s)); } },
        ] : [], { radius: 20 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
      },
    },
    { type: 'orig', to: 'b30', key: { b25: { en: 'Products', ru: 'Произведения' } } },
    {
      type: 'build', id: 'prodBuild',
      q: { en: 'Use the product rule on $y = (x^2 + 1)(x^3 - 2)$: take $u = x^2 + 1$ and $v = x^3 - 2$, and build $u\\,\\dfrac{dv}{dx} + v\\,\\dfrac{du}{dx}$.', ru: 'Примените правило произведения к $y = (x^2 + 1)(x^3 - 2)$: возьмите $u = x^2 + 1$ и $v = x^3 - 2$ и соберите $u\\,\\dfrac{dv}{dx} + v\\,\\dfrac{du}{dx}$.' },
      answer: '(x^2+1)*3x^2 + (x^3-2)*2x',
      printAnswer: '$(x^2+1)\\cdot 3x^2 + (x^3-2)\\cdot 2x = 5x^4 + 3x^2 - 4x$',
      hint: { en: '$\\dfrac{dv}{dx} = 3x^2$ and $\\dfrac{du}{dx} = 2x$.', ru: '$\\dfrac{dv}{dx} = 3x^2$, а $\\dfrac{du}{dx} = 2x$.' },
      explain: { en: 'Multiplied out it is $5x^4 + 3x^2 - 4x$, the same as differentiating $x^5 + x^3 - 2x^2 - 2$ term by term.', ru: 'После раскрытия скобок это $5x^4 + 3x^2 - 4x$ — то же, что почленная производная от $x^5 + x^3 - 2x^2 - 2$.' },
    },
    {
      type: 'quiz',
      q: { en: 'Is the differential coefficient of a product the product of the differential coefficients? Try $u = v = x$, so that $uv = x^2$.', ru: 'Равен ли дифференциальный коэффициент произведения произведению дифференциальных коэффициентов? Попробуйте $u = v = x$, так что $uv = x^2$.' },
      options: [
        { text: { en: 'No: $\\dfrac{du}{dx}\\cdot\\dfrac{dv}{dx} = 1$, but $\\dfrac{d(x^2)}{dx} = 2x$', ru: 'Нет: $\\dfrac{du}{dx}\\cdot\\dfrac{dv}{dx} = 1$, а $\\dfrac{d(x^2)}{dx} = 2x$' }, why: '' },
        { text: { en: 'Yes, always', ru: 'Да, всегда' }, why: { en: 'Work out both sides for $u = v = x$.', ru: 'Посчитайте обе стороны для $u = v = x$.' } },
        { text: { en: 'Only when $u$ and $v$ are the same', ru: 'Только когда $u$ и $v$ одинаковы' }, why: { en: 'With $u = v = x$ they are the same, and it still fails: $1 \\ne 2x$.', ru: 'При $u = v = x$ они одинаковы, и всё равно не выходит: $1 \\ne 2x$.' } },
      ],
      answer: 0,
      explain: { en: 'The rule gives $u\\cdot 1 + v \\cdot 1 = 2x$. In the rectangle, the growth is the two strips, not the little corner $du\\cdot dv$.', ru: 'Правило даёт $u\\cdot 1 + v \\cdot 1 = 2x$. На прямоугольнике прирост — это две полосы, а не маленький прямоугольник $du\\cdot dv$.' },
    },
    { type: 'orig', to: 'b39', key: { b37: { en: 'Quotients', ru: 'Частные' } }, tips: { b39: { tex: { en: '\\begin{align*} \\frac{dy}{dx} &amp;= \\frac{(x^2 + a)\\, \\dfrac{d(bx^5 + c)}{dx} - (bx^5 + c)\\, \\dfrac{d(x^2 + a)}{dx}}{(x^2 + a)^2} \\\\ &amp;= \\frac{(x^2 + a)(5bx^4) - (bx^5 + c)(2x)}{(x^2 + a)^2}, \\\\ \\frac{dy}{dx} &amp;= \\frac{3bx^6 + 5abx^4 - 2cx}{(x^2 + a)^2}.\\quad\\text{(Answer.)} \\end{align*}', ru: '\\begin{align*} \\frac{dy}{dx} &amp;= \\frac{(x^2 + a)\\, \\dfrac{d(bx^5 + c)}{dx} - (bx^5 + c)\\, \\dfrac{d(x^2 + a)}{dx}}{(x^2 + a)^2} \\\\ &amp;= \\frac{(x^2 + a)(5bx^4) - (bx^5 + c)(2x)}{(x^2 + a)^2}, \\\\ \\frac{dy}{dx} &amp;= \\frac{3bx^6 + 5abx^4 - 2cx}{(x^2 + a)^2}.\\quad\\text{(Ответ.)} \\end{align*}' }, html: { en: 'Multiply out the top: \\begin{align*} (x^2 + a)(5bx^4) &= 5bx^6 + 5abx^4, \\\\ (bx^5 + c)(2x) &= 2bx^6 + 2cx. \\end{align*} Subtracting, $5bx^6 - 2bx^6 = 3bx^6$, which leaves $3bx^6 + 5abx^4 - 2cx$.', ru: 'Раскроем скобки в числителе: \\begin{align*} (x^2 + a)(5bx^4) &= 5bx^6 + 5abx^4, \\\\ (bx^5 + c)(2x) &= 2bx^6 + 2cx. \\end{align*} Вычитаем: $5bx^6 - 2bx^6 = 3bx^6$, и остаётся $3bx^6 + 5abx^4 - 2cx$.' } }, b36: { tex: '\\begin{align*} &amp;= \\dfrac{u}{v} + \\dfrac{v· du - u· dv}{v^2}. \\\\ \\end{align*}', html: { en: 'Put the two small fractions over the same denominator $v^2$ by multiplying the top and bottom of $\\dfrac{du}{v}$ by $v$: \\[\\frac{du}{v} - \\frac{u·dv}{v^2} = \\frac{v·du}{v^2} - \\frac{u·dv}{v^2} = \\frac{v·du - u·dv}{v^2}.\\]', ru: 'Приведём две малые дроби к общему знаменателю $v^2$: умножим числитель и знаменатель $\\dfrac{du}{v}$ на $v$. \\[\\frac{du}{v} - \\frac{u·dv}{v^2} = \\frac{v·du}{v^2} - \\frac{u·dv}{v^2} = \\frac{v·du - u·dv}{v^2}.\\]' } } } },
    {
      type: 'check', id: 'quotHalf',
      q: { en: 'Let $y = \\dfrac{x}{x + 1}$. What is $\\dfrac{dy}{dx}$ at $x = 1$?', ru: 'Пусть $y = \\dfrac{x}{x + 1}$. Чему равно $\\dfrac{dy}{dx}$ при $x = 1$?' },
      answer: 0.25,
      hint: { en: 'Here $u = x$, $v = x + 1$, and both differential coefficients are $1$.', ru: 'Здесь $u = x$, $v = x + 1$, и оба дифференциальных коэффициента равны $1$.' },
      explain: { en: '$\\dfrac{(x+1)\\cdot 1 - x \\cdot 1}{(x+1)^2} = \\dfrac{1}{(x+1)^2} = \\dfrac{1}{4}$.', ru: '$\\dfrac{(x+1)\\cdot 1 - x \\cdot 1}{(x+1)^2} = \\dfrac{1}{(x+1)^2} = \\dfrac{1}{4}$.' },
    },
    { type: 'orig', to: 'b61', tips: { b61: { tex: '\\[ \\dfrac{dy}{dx} = \\dfrac{(x^2 + 1)\\, 2x - x^2 × 2x}{(x^2 + 1)^2} = \\dfrac{2x}{(x^2 + 1)^2}. \\]', html: { en: 'Multiply out the top: $(x^2 + 1)\\,2x = 2x^3 + 2x$, and $x^2 × 2x = 2x^3$. The two $2x^3$ cancel, leaving $2x$.', ru: 'Раскроем скобки в числителе: $(x^2 + 1)\\,2x = 2x^3 + 2x$, а $x^2 × 2x = 2x^3$. Два $2x^3$ взаимно уничтожаются, остаётся $2x$.' } } } },
    {
      type: 'widget',
      title: { en: 'The quotient rule draws the slope', ru: 'Правило частного рисует наклон' },
      caption: { en: 'Above, a quotient $y = \\dfrac{u}{v}$; below, the curve of what the quotient rule gives. The red tangent above and the red height below always tell the same number. Pick another quotient from this chapter.', ru: 'Вверху — частное $y = \\dfrac{u}{v}$, внизу — кривая того, что даёт правило частного. Красная касательная вверху и красная высота внизу всегда показывают одно и то же число. Выберите другое частное из этой главы.' },
      setup(el, api) {
        const fns = {
          a: { tex: 'y = \\dfrac{x^2}{x^2 + 1}', y: x => x * x / (x * x + 1), d: x => 2 * x / Math.pow(x * x + 1, 2), dt: '\\dfrac{2x}{(x^2+1)^2}', ry: [-0.3, 1.3], rd: [-0.8, 0.8] },
          b: { tex: 'y = \\dfrac{2x + 3}{3x + 2}', y: x => (2 * x + 3) / (3 * x + 2), d: x => -5 / Math.pow(3 * x + 2, 2), dt: '\\dfrac{-5}{(3x+2)^2}', ry: [-4, 5], rd: [-8, 1] },
          c: { tex: 'y = \\dfrac{x^5 + 1}{x^2 + 1}', y: x => (Math.pow(x, 5) + 1) / (x * x + 1), d: x => (3 * Math.pow(x, 6) + 5 * Math.pow(x, 4) - 2 * x) / Math.pow(x * x + 1, 2), dt: '\\dfrac{3x^6 + 5x^4 - 2x}{(x^2+1)^2}', ry: [-6, 7], rd: [-2, 9] },
        };
        let key = 'a', x0 = 1;
        const xr = [-2.4, 2.4];
        const f = api.fig(el, (g, W, H, f) => {
          const F = fns[key];
          const mid = H * 0.52;
          const top = api.plot({ W, H }, { x: xr, y: F.ry, pad: { l: 40, r: 14, t: 14, b: H - mid + 10 } });
          const bot = api.plot({ W, H }, { x: xr, y: F.rd, pad: { l: 40, r: 14, t: mid + 12, b: 22 } });
          if (!f.dragging && (top.inside(f.ptr) || bot.inside(f.ptr))) x0 = Math.max(xr[0] + 0.1, Math.min(xr[1] - 0.1, top.iX(f.ptr.x)));
          if (key === 'b' && Math.abs(x0 + 2 / 3) < 0.08) x0 = -2 / 3 + (x0 < -2 / 3 ? -0.08 : 0.08);
          top.grid(g, { xl: 'x', yl: 'y', dx: 1 });
          bot.grid(g, { xl: 'x', yl: 'dy/dx', dx: 1 });
          const blue = api.css('--accent'), hot = api.css('--hot');
          const y0 = F.y(x0), s = F.d(x0), run = 0.6;
          top.clip(g);
          top.curve(g, F.y, blue, 2.3);
          api.line(g, [top.X(x0 - run), top.Y(y0 - run * s)], [top.X(x0 + run), top.Y(y0 + run * s)], hot, 2);
          g.restore();
          bot.clip(g);
          bot.curve(g, F.d, blue, 2.3);
          const lh = f.anim('h', f.ptr.in ? 1 : 0);
          const cs = Math.max(F.rd[0], Math.min(F.rd[1], s));
          api.line(g, [bot.X(x0), bot.Y(0)], [bot.X(x0), bot.Y(cs)], hot, 3 + lh);
          api.circle(g, [bot.X(x0), bot.Y(cs)], 4.5, null, hot);
          g.restore();
          const K = [top.X(x0), top.Y(Math.max(F.ry[0], Math.min(F.ry[1], y0)))];
          api.line(g, K, [bot.X(x0), bot.Y(cs)], api.alpha(api.css('--mute'), 0.5), 1, [3, 4]);
          const kh = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--x'), kh);
          f.top = top; f.K = K;
          const h = 1e-4, meas = (F.y(x0 + h) - F.y(x0 - h)) / (2 * h);
          const fmt = v => (Math.abs(v) < 0.0005 ? '0' : v.toFixed(3)).replace('-', '−');
          readout.innerHTML = `${api.tex(F.tex)}, &nbsp; ${api.tex('x = ' + fmt(x0))}: &nbsp; ${api.L({ en: 'slope of the curve', ru: 'наклон кривой' })} <b>${fmt(meas)}</b> &nbsp; ${api.L({ en: 'rule', ru: 'правило' })} ${api.tex(F.dt)} = <b>${fmt(s)}</b>`;
        }, { height: 400 });
        const readout = api.readout(el);
        api.drag(f, () => f.top ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(xr[0] + 0.1, Math.min(xr[1] - 0.1, f.top.iX(px))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.seg({ label: '$y$', options: [['a', '$\\frac{x^2}{x^2+1}$'], ['b', '$\\frac{2x+3}{3x+2}$'], ['c', '$\\frac{x^5+1}{x^2+1}$']], value: key, onChange: v => { key = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end', tips: { b67: { tex: { en: '\\[ \\dfrac{h}{3} [200^2 + (200 + 2h)^2 + 200(200 + 2h)] = 40,000h + 400h^2 + \\dfrac{4h^3}{3}. \\]', ru: '\\[ \\dfrac{h}{3} [200^2 + (200 + 2h)^2 + 200(200 + 2h)] = 40\\,000h + 400h^2 + \\dfrac{4h^3}{3}. \\]' }, html: { en: 'Here $a = 200^2$, $A = (200 + 2h)^2$ and $\\sqrt{Aa} = 200(200 + 2h)$. Inside the bracket: \\begin{align*} &40,000 + (40,000 + 800h + 4h^2) + (40,000 + 400h) \\\\ &= 120,000 + 1200h + 4h^2. \\end{align*} Multiplying by $\\dfrac{h}{3}$ gives $40,000h + 400h^2 + \\dfrac{4h^3}{3}$.', ru: 'Здесь $a = 200^2$, $A = (200 + 2h)^2$ и $\\sqrt{Aa} = 200(200 + 2h)$. В скобках: \\begin{align*} &40\\,000 + (40\\,000 + 800h + 4h^2) + (40\\,000 + 400h) \\\\ &= 120\\,000 + 1200h + 4h^2. \\end{align*} Умножив на $\\dfrac{h}{3}$, получим $40\\,000h + 400h^2 + \\dfrac{4h^3}{3}$.' } } } },
    {
      type: 'check', id: 'revenue',
      q: { en: 'A shop sells $q$ mugs a month at a price of $p$ pounds, so its takings are $R = p\\cdot q$. Right now $p = 30$ and $q = 1000$. The price is rising by $2$ pounds a year, and sales are falling by $50$ mugs a month each year. How fast are the monthly takings changing, in pounds per year?', ru: 'Лавка продаёт $q$ кружек в месяц по цене $p$ фунтов, так что её выручка $R = p\\cdot q$. Сейчас $p = 30$, $q = 1000$. Цена растёт на $2$ фунта в год, а продажи каждый год падают на $50$ кружек в месяц. Как быстро меняется месячная выручка, в фунтах за год?' },
      answer: 500,
      hint: { en: 'Product rule with time $t$ as the variable: $\\dfrac{dR}{dt} = p\\,\\dfrac{dq}{dt} + q\\,\\dfrac{dp}{dt}$, with $\\dfrac{dq}{dt} = -50$ and $\\dfrac{dp}{dt} = 2$.', ru: 'Правило произведения, где переменная — время $t$: $\\dfrac{dR}{dt} = p\\,\\dfrac{dq}{dt} + q\\,\\dfrac{dp}{dt}$, причём $\\dfrac{dq}{dt} = -50$, а $\\dfrac{dp}{dt} = 2$.' },
      explain: { en: '$30 \\times (-50) + 1000 \\times 2 = -1500 + 2000 = 500$. The takings still grow, by $500$ pounds a month per year: the dearer price wins over the lost sales, for now.', ru: '$30 \\times (-50) + 1000 \\times 2 = -1500 + 2000 = 500$. Выручка всё ещё растёт — на $500$ фунтов в месяц за год: подорожание пока перевешивает потерянные продажи.' },
    },
    {
      type: 'exercises', set: 'III',
      items: {
        2: { answer: 'a - b t', placeholder: 'dw/dt = …' },
        3: { answer: '2x', hint: { en: 'Multiply out first: $(x + \\sqrt{-1})(x - \\sqrt{-1}) = x^2 - (-1) = x^2 + 1$.', ru: 'Сначала перемножьте: $(x + \\sqrt{-1})(x - \\sqrt{-1}) = x^2 - (-1) = x^2 + 1$.' } },
        4: { answer: '14110x^4 - 65404x^3 - 2244x^2 + 8192x + 1379', hint: { en: 'Either multiply out and differentiate term by term, or use the product rule; both give the same polynomial.', ru: 'Либо перемножьте и продифференцируйте почленно, либо примените правило произведения — многочлен выйдет один и тот же.' } },
        5: { answer: '2y + 8', placeholder: 'dx/dy = …' },
        6: { answer: '185.9022654x^2 + 154.36334' },
        7: { answer: '-5/(3x+2)^2' },
        8: { answer: '(6x^4 + 6x^3 + 9x^2)/(1 + x + 2x^2)^2' },
        9: { answer: '(a d - b c)/(c x + d)^2' },
        10: { answer: '(a n x^(-n-1) + b n x^(n-1) + 2n x^(-1))/(x^(-n) + b)^2' },
        11: { answer: 'b + 2c t', placeholder: 'dC/dt = …' },
        12: { answer: 'R(a + 2b t)', placeholder: { en: 'first formula: dR/dt = …', ru: 'первая формула: dR/dt = …' }, hint: { en: 'For the first formula only. Type $R_0$ simply as $R$.', ru: 'Только для первой формулы. Наберите $R_0$ просто как $R$.' } },
        13: { answer: '1.4340(0.000014t - 0.001024)', check: { rel: true, tol: 1e-4 }, placeholder: 'dE/dt = …', hint: { en: 'Multiply out the bracket in $(t - 15)^2$, or keep it whole: its differential coefficient is $2(t - 15)$. ([[electromotive force]])', ru: 'Раскройте скобку $(t - 15)^2$ или оставьте её целой: её дифференциальный коэффициент равен $2(t - 15)$. ([[electromotive force]])' } },
        14: { answer: 'b + k/i', placeholder: 'dE/dl = …', hint: { en: 'Part (a) only: everything without $l$ is an added constant.', ru: 'Только часть (a): всё, что без $l$, — прибавленная постоянная.' } },
      },
    },
  ],
});
}
