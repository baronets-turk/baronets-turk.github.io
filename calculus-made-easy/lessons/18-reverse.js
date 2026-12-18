{
Course.glossary({
  'constant of integration': { term: { ru: 'постоянная интегрирования' }, en: 'The undetermined constant $C$ added to every result of integrating. Differentiating throws a constant away, so working backwards cannot tell what it was; some other fact, such as one known point of the curve, has to fix it.', ru: 'Неопределённая постоянная $C$, которую прибавляют к каждому результату интегрирования. Дифференцирование выбрасывает постоянную, поэтому обратный ход не может сказать, какой она была; её должен установить какой-то другой факт, например одна известная точка кривой.' },
  'euston station': { term: { ru: 'вокзал Юстон' }, en: 'A big railway terminus in London, about two miles north of Trafalgar Square, the square at the centre of the city. Easy to walk between, if you have done it before.', ru: 'Большой лондонский вокзал, примерно в трёх километрах к северу от Трафальгарской площади в центре города. Дойти легко — если вы уже ходили этой дорогой.' },
});
Course.autoterm([
  [{ en: /constant of integration/, ru: /постоянн\p{L}* интегрирования/u }, 'constant of integration'],
  [{ en: /Euston Station/, ru: /вокзал\p{L}* Юстон/u }, 'euston station'],
]);

Course.lesson({
  id: 'ch18', num: 18, label: 'XVIII', chapter: '18', minutes: 30,
  part: { en: 'Integrating', ru: 'Интегрирование' },
  title: { en: 'Integrating as the Reverse of Differentiating', ru: 'Интегрирование как обращение дифференцирования' },
  summary: { en: 'To integrate, find your way back: raise the power by one, divide by the new power, and never forget the constant $C$. The one power the rule cannot handle, $x^{-1}$, belongs to the logarithm.', ru: 'Интегрировать — значит найти дорогу назад: увеличьте степень на единицу, разделите на новую степень и никогда не забывайте постоянную $C$. Единственная степень, с которой правило не справляется, $x^{-1}$, достаётся логарифму.' },
  blocks: [
    { type: 'orig', to: 'b9', pause: true, key:{ b3: { en: 'The rule for powers', ru: 'Правило для степеней' }, b8: { en: 'Never forget', ru: 'Не забывайте' } } },
    {
      type: 'widget',
      title: { en: 'One slope, many curves', ru: 'Один наклон — много кривых' },
      caption: { en: 'The short grey strokes show the slope $\\dfrac{dy}{dx}$ at each place. Every faint blue curve follows them, and they differ only by an added constant. The bold curve through the red point is the one integral that fits, and the point fixes $C$. Point anywhere to see the slope there.', ru: 'Короткие серые штрихи показывают наклон $\\dfrac{dy}{dx}$ в каждом месте. Каждая бледная синяя кривая идёт вдоль них, и отличаются они только прибавленной постоянной. Жирная кривая через красную точку — тот единственный интеграл, который подходит, а точка определяет $C$. Наведите в любое место, чтобы увидеть наклон там.' },
      setup(el, api) {
        const fns = {
          sq: { f: x => x * x, F: x => x * x * x / 3, d: 'x^2', i: '\\tfrac13 x^3' },
          cube: { f: x => 4 * x * x * x, F: x => x * x * x * x, d: '4x^3', i: 'x^4' },
          cos: { f: x => Math.cos(x), F: x => Math.sin(x), d: '\\cos x', i: '\\sin x' },
        };
        let fn = fns.sq, qx = 1, qy = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-2.2, 2.2], y: [-3, 3], pad: { l: 30, r: 16, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.clip(g);
          const C = qy - fn.F(qx);
          const mute = api.alpha(api.css('--mute'), 0.55);
          for (let x = -2; x <= 2.001; x += 0.4) for (let y = -2.75; y <= 2.8; y += 0.5) {
            const vx = P.X(x + 1) - P.X(x), vy = P.Y(fn.f(x)) - P.Y(0), len = Math.hypot(vx, vy), s = 7 / len;
            api.line(g, [P.X(x) - vx * s, P.Y(y) - vy * s], [P.X(x) + vx * s, P.Y(y) + vy * s], mute, 1.2);
          }
          const faint = api.alpha(api.css('--accent'), 0.22);
          for (let k = -8; k <= 8; k++) P.curve(g, x => fn.F(x) + k * 0.75 + (C % 0.75), faint, 1.2);
          P.curve(g, x => fn.F(x) + C, api.css('--accent'), 2.5);
          const show = P.inside(f.ptr) && !f.dragging && !f.nearHandle;
          const a = f.anim('ghost', show ? 1 : 0);
          if (show) f.hx = P.iX(f.ptr.x);
          if (a > 0.01 && f.hx !== undefined) {
            const hx = f.hx, hy = fn.F(hx) + C, s = fn.f(hx), e = 0.45;
            g.globalAlpha = a;
            api.line(g, [P.X(hx - e), P.Y(hy - e * s)], [P.X(hx + e), P.Y(hy + e * s)], api.css('--hot'), 2);
            api.circle(g, [P.X(hx), P.Y(hy)], 3.5, null, api.css('--hot'));
            api.text(g, `${api.L({ en: 'slope', ru: 'наклон' })} ${s.toFixed(2)}`, P.X(hx), P.Y(hy) - 16, api.css('--hot'), 'center', 12);
            g.globalAlpha = 1;
          }
          g.restore();
          const K = [P.X(qx), P.Y(qy)];
          api.knob(g, K, api.css('--hot'), f.anim('kn', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0));
          f.P = P; f.K = K;
          const cs = C >= 0 ? `+ ${C.toFixed(2)}` : `- ${(-C).toFixed(2)}`;
          readout.innerHTML = `${api.tex('\\dfrac{dy}{dx} = ' + fn.d)} &nbsp;→&nbsp; ${api.tex('y = ' + fn.i + ' + C')}; &nbsp; ${api.L({ en: 'through the red point', ru: 'через красную точку' })} ${api.tex(`(${qx.toFixed(2)},\\ ${qy.toFixed(2)})`)}: ${api.tex('y = ' + fn.i + cs)}`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { qx = Math.max(-2, Math.min(2, f.P.iX(px))); qy = Math.max(-2.8, Math.min(2.8, f.P.iY(py))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.seg({ label: '$\\dfrac{dy}{dx}$', options: [['sq', '$x^2$'], ['cube', '$4x^3$'], ['cos', '$\\cos x$']], value: 'sq', onChange: v => { fn = fns[v]; qy = Math.max(-2.8, Math.min(2.8, qy)); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b29' },
    {
      type: 'check', id: 'cubeback',
      q: { en: 'A curve has $\\dfrac{dy}{dx} = 3x^2$ and passes through $x = 1$, $y = 5$. What is $y$ when $x = 2$?', ru: 'У кривой $\\dfrac{dy}{dx} = 3x^2$, и она проходит через точку $x = 1$, $y = 5$. Чему равен $y$ при $x = 2$?' },
      answer: 12,
      hint: { en: 'Integrate first: $y = x^3 + C$. Then put $x = 1$, $y = 5$ to find $C$.', ru: 'Сначала проинтегрируйте: $y = x^3 + C$. Затем подставьте $x = 1$, $y = 5$, чтобы найти $C$.' },
      explain: { en: '$5 = 1 + C$, so $C = 4$ and $y = 2^3 + 4 = 12$.', ru: '$5 = 1 + C$, значит, $C = 4$ и $y = 2^3 + 4 = 12$.' },
    },
    {
      type: 'orig', to: 'b51',
      tips: {
        b51: { tex: "\\[ \\int (x^2 + 3x + 2)\\, dx. \\]", html: {
          en: 'Multiply each term of the first bracket by each term of the second: \\[ (x+1)(x+2) = x^2 + 2x + x + 2 = x^2 + 3x + 2. \\]',
          ru: 'Умножьте каждое слагаемое первой скобки на каждое слагаемое второй: \\[ (x+1)(x+2) = x^2 + 2x + x + 2 = x^2 + 3x + 2. \\]',
        } },
      },
      notes: {
        b46: { en: 'Thompson writes $\\epsilon$ for the number $e = 2.718\\ldots$ and $\\log_\\epsilon x$ for the natural logarithm, today written $\\ln x$. A plain $\\log$ in his answers below means the same.', ru: 'Томпсон пишет $\\epsilon$ вместо числа $e = 2.718\\ldots$, а $\\log_\\epsilon x$ — вместо натурального логарифма, который сегодня пишут $\\ln x$. Просто $\\log$ в его ответах ниже означает то же самое.' },
        b48: { en: 'Today we know more than “no one has yet found it”: it has been proved that no combination of powers, roots, logarithms, exponentials and sines has $a^{-x^2}$ as its differential coefficient. The integral is needed so often, in probability above all, that it was given a name of its own, the error function.', ru: 'Сегодня мы знаем больше, чем «никто пока не нашёл»: доказано, что никакая комбинация степеней, корней, логарифмов, показательных функций и синусов не имеет $a^{-x^2}$ своим дифференциальным коэффициентом. Этот интеграл нужен так часто, прежде всего в теории вероятностей, что получил собственное имя — функция ошибок.' },
      },
    },
    {
      type: 'widget',
      title: { en: 'The missing power, $x^{-1}$', ru: 'Недостающая степень, $x^{-1}$' },
      caption: { en: 'The blue curve is the power rule\'s integral of $x^n$, that is $\\dfrac{x^{n+1}}{n+1} + C$, with $C$ chosen so that every curve passes through $x = 1$, $y = 0$. The red dashed curve is $\\log_\\epsilon x$. Slide $n$ towards $-1$: the rule would divide by nought there, yet its curves close in on the logarithm, which fills the gap exactly.', ru: 'Синяя кривая — интеграл от $x^n$ по правилу степеней, то есть $\\dfrac{x^{n+1}}{n+1} + C$, где $C$ выбрана так, чтобы каждая кривая проходила через точку $x = 1$, $y = 0$. Красная пунктирная кривая — $\\log_\\epsilon x$. Двигайте $n$ к $-1$: там правило делило бы на нуль, но его кривые сходятся к логарифму, который как раз и заполняет пробел.' },
      setup(el, api) {
        let n = -0.5;
        const G = x => Math.abs(n + 1) < 1e-6 ? Math.log(x) : (Math.pow(x, n + 1) - 1) / (n + 1);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 4.2], y: [-3, 3], pad: { l: 36, r: 16, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.clip(g);
          g.setLineDash([6, 4]);
          P.curve(g, Math.log, api.css('--hot'), 2, 0.01, 4.2);
          g.setLineDash([]);
          const exact = Math.abs(n + 1) < 1e-6;
          if (!exact) P.curve(g, G, api.css('--accent'), 2.5, 0.005, 4.2);
          const show = P.inside(f.ptr);
          const a = f.anim('ghost', show ? 1 : 0);
          if (show) f.hx = Math.max(0.05, P.iX(f.ptr.x));
          let cmp = '';
          if (a > 0.01 && f.hx !== undefined) {
            const hx = f.hx;
            g.globalAlpha = a;
            api.line(g, [P.X(hx), P.pad.t], [P.X(hx), P.pad.t + P.H], api.css('--mute'), 1, [3, 3]);
            api.circle(g, [P.X(hx), P.Y(Math.log(hx))], 3.5, null, api.css('--hot'));
            if (!exact) api.circle(g, [P.X(hx), P.Y(G(hx))], 3.5, null, api.css('--accent'));
            g.globalAlpha = 1;
            if (show) cmp = api.L({ en: `at ${api.tex('x = ' + hx.toFixed(2))}: rule <b>${exact ? '—' : G(hx).toFixed(3)}</b>, logarithm <b>${Math.log(hx).toFixed(3)}</b><br>`, ru: `при ${api.tex('x = ' + hx.toFixed(2))}: правило <b>${exact ? '—' : G(hx).toFixed(3)}</b>, логарифм <b>${Math.log(hx).toFixed(3)}</b><br>` });
          }
          g.restore();
          api.circle(g, [P.X(1), P.Y(0)], 4, api.css('--ink'), api.css('--bg'), 1.5);
          readout.innerHTML = cmp + (exact
            ? api.L({ en: `${api.tex('n = -1')}: the rule asks for ${api.tex('\\dfrac{x^0}{0}')}, which means nothing. The answer is ${api.tex('\\log_\\epsilon x + C')}.`, ru: `${api.tex('n = -1')}: правило требует ${api.tex('\\dfrac{x^0}{0}')}, что лишено смысла. Ответ — ${api.tex('\\log_\\epsilon x + C')}.` })
            : `${api.tex(`\\int x^{${+n.toFixed(2)}}\\,dx = \\dfrac{x^{${+(n + 1).toFixed(2)}}}{${+(n + 1).toFixed(2)}} + C`)} &nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = 3')}: <b>${G(3).toFixed(3)}</b>, &nbsp; ${api.tex('\\log_\\epsilon 3')} = <b>${Math.log(3).toFixed(3)}</b>`);
        }, { height: 320 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Power $n$', ru: 'Степень $n$' }, min: -2, max: 1, step: 0.05, value: n, format: v => (+(+v).toFixed(2)).toString().replace('-', '−'), onInput: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'Why does the rule $\\int x^n\\,dx = \\dfrac{1}{n+1}x^{n+1}$ fail for $x^{-1}$?', ru: 'Почему правило $\\int x^n\\,dx = \\dfrac{1}{n+1}x^{n+1}$ не работает для $x^{-1}$?' },
      options: [
        { text: { en: 'It would divide by $n + 1 = 0$', ru: 'Пришлось бы делить на $n + 1 = 0$' }, why: '' },
        { text: { en: '$x^{-1}\\,dx$ cannot be integrated at all', ru: '$x^{-1}\\,dx$ вообще нельзя проинтегрировать' }, why: { en: 'It can: its integral is $\\log_\\epsilon x + C$. Only the power rule cannot give it.', ru: 'Можно: его интеграл равен $\\log_\\epsilon x + C$. Его не может дать только правило степеней.' } },
        { text: { en: 'The rule only works for positive powers', ru: 'Правило работает только для положительных степеней' }, why: { en: 'It works for $x^{-2}$, $x^{-\\frac12}$ and every other power except $-1$. Try the figure.', ru: 'Оно работает для $x^{-2}$, $x^{-\\frac12}$ и любой другой степени, кроме $-1$. Попробуйте на рисунке.' } },
      ],
      answer: 0,
      explain: { en: 'Raising $-1$ by one gives $0$, and dividing by $0$ is meaningless. As Thompson says, $x^0$ is a constant, so nothing differentiates into $x^{-1}$ by the power rule; the logarithm does.', ru: 'Увеличив $-1$ на единицу, получим $0$, а делить на $0$ бессмысленно. Как говорит Томпсон, $x^0$ — постоянная, поэтому по правилу степеней ничто не даёт при дифференцировании $x^{-1}$; это делает логарифм.' },
    },
    { type: 'orig', to: 'b56', tips: {
      b54: { tex: "\\[ \\cos 2\\theta = \\cos^2\\theta - \\sin^2\\theta = 2\\cos^2 \\theta - 1; \\\\ \\]", html: {
        en: 'The second step uses $\\sin^2\\theta + \\cos^2\\theta = 1$, that is $\\sin^2\\theta = 1 - \\cos^2\\theta$: \\[ \\cos^2\\theta - (1 - \\cos^2\\theta) = 2\\cos^2\\theta - 1. \\] Further on, $\\int \\cos 2\\theta\\, d\\theta = \\frac{\\sin 2\\theta}{2}$, because differentiating $\\sin 2\\theta$ gives $2\\cos 2\\theta$.',
        ru: 'Второй шаг опирается на $\\sin^2\\theta + \\cos^2\\theta = 1$, то есть $\\sin^2\\theta = 1 - \\cos^2\\theta$: \\[ \\cos^2\\theta - (1 - \\cos^2\\theta) = 2\\cos^2\\theta - 1. \\] Дальше $\\int \\cos 2\\theta\\, d\\theta = \\frac{\\sin 2\\theta}{2}$, потому что производная $\\sin 2\\theta$ равна $2\\cos 2\\theta$.',
      } },
    }, notes: { b53: { en: 'Here $\\log_{10} x = 0.4343\\,\\log_\\epsilon x$: logarithms to base $10$ were the ones in printed tables. Calculators made the tables unnecessary, but the factor still converts one logarithm into the other.', ru: 'Здесь $\\log_{10} x = 0.4343\\,\\log_\\epsilon x$: в печатных таблицах были логарифмы по основанию $10$. Калькуляторы сделали таблицы ненужными, но этот множитель по-прежнему переводит один логарифм в другой.' } } },
    {
      type: 'build', id: 'cos3x',
      q: { en: 'Build $\\int \\cos 3x\\,dx$. Leave out the $+\\,C$ here, and put the angle in brackets: sin(3x).', ru: 'Соберите $\\int \\cos 3x\\,dx$. Здесь $+\\,C$ не пишите, а угол заключите в скобки: sin(3x).' },
      answer: 'sin(3x)/3',
      keys: ['frac', '(', ')', '+', '-', 'left', 'right', 'back'],
      printAnswer: '$\\tfrac13 \\sin 3x + C$',
      hint: { en: 'Differentiating $\\sin 3x$ gives $3\\cos 3x$, three times too much.', ru: 'Дифференцирование $\\sin 3x$ даёт $3\\cos 3x$ — втрое больше, чем нужно.' },
      explain: { en: '$\\tfrac13 \\sin 3x + C$: Thompson\'s $\\int \\cos ax\\,dx = \\dfrac1a \\sin ax + C$ with $a = 3$.', ru: '$\\tfrac13 \\sin 3x + C$: формула Томпсона $\\int \\cos ax\\,dx = \\dfrac1a \\sin ax + C$ при $a = 3$.' },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'widget',
      title: { en: 'A surface-integral as a sum of little rectangles', ru: 'Поверхностный интеграл как сумма маленьких прямоугольников' },
      caption: { en: 'Thompson\'s example $u = x^2 + y^2$, summed over a rectangle from $0$ to $x$ and from $0$ to $y$. Each little rectangle carries $u \\cdot dx \\cdot dy$, with $u$ taken at its centre; the deeper the blue, the larger $u$. With finer rectangles the sum closes in on $\\tfrac13 x^3 y + \\tfrac13 x y^3$, his result. Point at a rectangle to see what it adds.', ru: 'Пример Томпсона $u = x^2 + y^2$, просуммированный по прямоугольнику от $0$ до $x$ и от $0$ до $y$. Каждый маленький прямоугольник несёт $u \\cdot dx \\cdot dy$, где $u$ берётся в его центре; чем гуще синий, тем больше $u$. С прямоугольниками помельче сумма приближается к $\\tfrac13 x^3 y + \\tfrac13 x y^3$ — его результату. Наведите на прямоугольник, чтобы увидеть, что он добавляет.' },
      setup(el, api) {
        let X = 2, Y = 1.5, n = 8;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 2.6], y: [0, 2.6], pad: { l: 34, r: 18, t: 14, b: 26 } });
          const dx = X / n, dy = Y / n;
          let hov = null, S = 0;
          const acc = api.css('--accent');
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            const xc = (i + 0.5) * dx, yc = (j + 0.5) * dy, u = xc * xc + yc * yc;
            S += u * dx * dy;
            const x0 = P.X(i * dx), x1 = P.X((i + 1) * dx), y0 = P.Y((j + 1) * dy), y1 = P.Y(j * dy);
            const on = !f.dragging && api.inRect(f.ptr, x0, y0, x1 - x0, y1 - y0);
            if (on) hov = { xc, yc, u };
            g.fillStyle = api.alpha(acc, 0.08 + 0.62 * u / 13.52);
            g.fillRect(x0, y0, x1 - x0, y1 - y0);
            if (n <= 16) { g.strokeStyle = api.css('--bg'); g.lineWidth = 1; g.strokeRect(x0, y0, x1 - x0, y1 - y0); }
            if (on) { g.strokeStyle = api.css('--hot'); g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2); }
          }
          P.grid(g, { xl: 'x', yl: 'y', dx: 0.5, dy: 0.5 });
          const K = [P.X(X), P.Y(Y)];
          api.knob(g, K, api.css('--hot'), f.anim('kn', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0));
          f.P = P; f.K = K;
          const E = X * X * X * Y / 3 + X * Y * Y * Y / 3;
          const cell = hov ? api.L({ en: `this rectangle: ${api.tex('u = ' + hov.u.toFixed(3))}, ${api.tex('u\\cdot dx\\cdot dy = ' + (hov.u * dx * dy).toFixed(4))}<br>`, ru: `этот прямоугольник: ${api.tex('u = ' + hov.u.toFixed(3))}, ${api.tex('u\\cdot dx\\cdot dy = ' + (hov.u * dx * dy).toFixed(4))}<br>` }) : '';
          readout.innerHTML = cell + `${api.tex(`x = ${X.toFixed(2)},\\ y = ${Y.toFixed(2)}`)}: &nbsp; ${api.L({ en: `sum of ${n * n} pieces`, ru: `сумма ${n * n} кусочков` })} ${api.tex('\\sum u\\cdot dx\\cdot dy')} = <b>${S.toFixed(4)}</b> &nbsp; ${api.tex('\\tfrac13 x^3y + \\tfrac13 xy^3')} = <b>${E.toFixed(4)}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { X = Math.max(0.25, Math.min(2.5, f.P.iX(px))); Y = Math.max(0.25, Math.min(2.5, f.P.iY(py))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Rectangles each way', ru: 'Прямоугольников по стороне' }, options: [[2, '2'], [4, '4'], [8, '8'], [16, '16'], [50, '50']], value: n, onChange: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'build', id: 'stone',
      q: { en: 'A stone is thrown straight up at $20$ metres per second. Gravity slows it, so after $t$ seconds its upward speed is $\\dfrac{dh}{dt} = 20 - 9.8t$. It leaves the hand at height $h = 0$. Build its height $h$ after $t$ seconds.', ru: 'Камень подбросили вертикально вверх со скоростью $20$ метров в секунду. Тяготение его тормозит, так что через $t$ секунд его скорость вверх равна $\\dfrac{dh}{dt} = 20 - 9.8t$. Он покидает руку на высоте $h = 0$. Соберите его высоту $h$ через $t$ секунд.' },
      answer: '20t - 4.9t^2',
      keys: ['sq', 'pow', '+', '-', '*', '.', 'left', 'right', 'back'],
      printAnswer: '$h = 20t - 4.9t^2$',
      hint: { en: 'Integrate term by term: the constant $20$ gives $20t$; $-9.8t$ gives $-9.8 \\cdot \\tfrac12 t^2$. Then use $h = 0$ at $t = 0$ to find $C$.', ru: 'Интегрируйте почленно: постоянная $20$ даёт $20t$, а $-9.8t$ даёт $-9.8 \\cdot \\tfrac12 t^2$. Затем по условию $h = 0$ при $t = 0$ найдите $C$.' },
      explain: { en: '$h = 20t - 4.9t^2 + C$ and $C = 0$. The stone stops rising when $20 - 9.8t = 0$, at about $2.04$ seconds, about $20.4$ metres up.', ru: '$h = 20t - 4.9t^2 + C$, причём $C = 0$. Камень перестаёт подниматься, когда $20 - 9.8t = 0$, примерно через $2.04$ секунды, на высоте около $20.4$ метра.' },
    },
    {
      type: 'exercises', set: 'XVII',
      items: {
        1: { answer: '4/3 sqrt(a) x^(3/2) + C', placeholder: '… + C', hint: { en: 'First solve for $y$: $y = 2\\sqrt{a}\\,x^{\\frac12}$. The $2\\sqrt a$ is a constant multiplier.', ru: 'Сначала выразите $y$: $y = 2\\sqrt{a}\\,x^{\\frac12}$. Множитель $2\\sqrt a$ постоянный.' } },
        2: { answer: '-1/x^3 + C', placeholder: '… + C', hint: { en: 'Write it as $3x^{-4}$ and use the rule: the power becomes $-3$.', ru: 'Запишите как $3x^{-4}$ и примените правило: степень станет $-3$.' } },
        3: { answer: 'x^4/(4a) + C', placeholder: '… + C' },
        4: { answer: 'x^3/3 + a x + C', placeholder: '… + C', hint: { en: 'The constant term $a$ comes back multiplied by $x$.', ru: 'Постоянный член $a$ возвращается умноженным на $x$.' } },
        5: { answer: '-2x^(-5/2) + C', placeholder: '… + C', hint: { en: '$-\\frac72 + 1 = -\\frac52$; divide by $-\\frac52$.', ru: '$-\\frac72 + 1 = -\\frac52$; разделите на $-\\frac52$.' } },
        6: { answer: 'x^4 + x^3 + x^2 + x + C', placeholder: '… + C' },
        7: { answer: 'a x^2/4 + b x^3/9 + c x^4/16 + C', placeholder: 'y = … + C' },
        8: { answer: 'x^2/2 - a x + (a^2 + a) ln(x + a) + C', placeholder: '… + C', hint: { en: 'Divide first: $\\dfrac{x^2 + a}{x + a} = x - a + \\dfrac{a^2 + a}{x + a}$, and $\\int \\dfrac{dx}{x + a} = \\log_\\epsilon(x + a)$. Type $\\log_\\epsilon$ as ln.', ru: 'Сначала разделите: $\\dfrac{x^2 + a}{x + a} = x - a + \\dfrac{a^2 + a}{x + a}$, а $\\int \\dfrac{dx}{x + a} = \\log_\\epsilon(x + a)$. $\\log_\\epsilon$ вводите как ln.' } },
        9: { answer: 'x^4/4 + 3x^3 + 27/2 x^2 + 27x + C', placeholder: '… + C', hint: { en: 'Multiply out $(x + 3)^3$ first and integrate term by term. (Writing $\\tfrac14(x+3)^4$ is also right, but it differs from the multiplied-out form by a constant, and here the multiplied-out form is checked.)', ru: 'Сначала раскройте $(x + 3)^3$ и интегрируйте почленно. (Запись $\\tfrac14(x+3)^4$ тоже верна, но отличается от раскрытой на постоянную, а здесь проверяется раскрытая.)' } },
        10: { answer: 'x^3/3 + (2 - a)/2 x^2 - 2a x + C', placeholder: '… + C', hint: { en: 'Multiply out: $(x + 2)(x - a) = x^2 + (2 - a)x - 2a$.', ru: 'Раскройте скобки: $(x + 2)(x - a) = x^2 + (2 - a)x - 2a$.' } },
        11: { answer: 'a^2(2x^(3/2) + 9/4 x^(4/3)) + C', placeholder: '… + C', hint: { en: '$3a^2$ is a constant multiplier; $\\sqrt x = x^{\\frac12}$ and $\\sqrt[3]x = x^{\\frac13}$.', ru: '$3a^2$ — постоянный множитель; $\\sqrt x = x^{\\frac12}$, $\\sqrt[3]x = x^{\\frac13}$.' } },
        12: { answer: '-cos(θ)/3 - θ/6 + C', placeholder: '… + C' },
        13: { answer: 'θ/2 + sin(2aθ)/(4a) + C', placeholder: '… + C', hint: { en: 'Type the angle in brackets, sin(2aθ). Use the dodge with $a\\theta$ in place of $\\theta$: $\\cos^2 a\\theta = \\tfrac12(\\cos 2a\\theta + 1)$.', ru: 'Угол вводите в скобках: sin(2aθ). Примените ту же уловку с $a\\theta$ вместо $\\theta$: $\\cos^2 a\\theta = \\tfrac12(\\cos 2a\\theta + 1)$.' } },
        14: { answer: 'θ/2 - sin(2θ)/4 + C', placeholder: '… + C', hint: { en: '$\\cos 2\\theta = 1 - 2\\sin^2\\theta$, so $\\sin^2\\theta = \\tfrac12(1 - \\cos 2\\theta)$. Type the angle in brackets, sin(2θ).', ru: '$\\cos 2\\theta = 1 - 2\\sin^2\\theta$, поэтому $\\sin^2\\theta = \\tfrac12(1 - \\cos 2\\theta)$. Угол вводите в скобках: sin(2θ).' } },
        15: { answer: 'θ/2 - sin(2aθ)/(4a) + C', placeholder: '… + C', hint: { en: 'Combine the last two: $\\sin^2 a\\theta = \\tfrac12(1 - \\cos 2a\\theta)$. Type the angle in brackets, sin(2aθ).', ru: 'Соедините два предыдущих: $\\sin^2 a\\theta = \\tfrac12(1 - \\cos 2a\\theta)$. Угол вводите в скобках: sin(2aθ).' } },
        16: { answer: 'e^(3x)/3 + C', placeholder: '… + C', hint: { en: 'Differentiating $\\epsilon^{3x}$ gives $3\\epsilon^{3x}$. Type $\\epsilon$ as e.', ru: 'Дифференцирование $\\epsilon^{3x}$ даёт $3\\epsilon^{3x}$. $\\epsilon$ вводите как e.' } },
        17: { answer: 'ln(1 + x) + C', placeholder: '… + C' },
        18: { answer: '-ln(1 - x) + C', placeholder: '… + C', check: { range: { x: [0.05, 0.9] } }, hint: { en: 'Differentiating $\\log_\\epsilon(1 - x)$ gives $-\\dfrac{1}{1 - x}$: mind the sign.', ru: 'Дифференцирование $\\log_\\epsilon(1 - x)$ даёт $-\\dfrac{1}{1 - x}$: следите за знаком.' } },
      },
    },
  ],
});
}
