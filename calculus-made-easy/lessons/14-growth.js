{
const fmtN = (v, d) => v.toFixed(d).replace('-', '−');

Course.glossary({
  'incommensurable': { term: { ru: 'несоизмеримый' }, en: 'Having no common measure with $1$: not equal to any fraction of whole numbers. Today we say such a number is <b>irrational</b>; its decimals never end and never repeat.', ru: 'Не имеющий общей меры с $1$, то есть не равный никакой дроби из целых чисел. Сегодня такое число называют <b>иррациональным</b>: его десятичные знаки никогда не кончаются и не повторяются.' },
  'naperian logarithm': { term: { ru: 'неперов логарифм' }, en: 'A logarithm to the base $\\epsilon = 2.71828\\ldots$, named after John Napier, the inventor of logarithms. Today it is called the <b>natural logarithm</b> and written $\\ln x$.', ru: 'Логарифм по основанию $\\epsilon = 2.71828\\ldots$, названный в честь Джона Непера, изобретателя логарифмов. Сегодня его называют <b>натуральным логарифмом</b> и пишут $\\ln x$.' },
  'hyperbolic logarithm': { term: { ru: 'гиперболический логарифм' }, en: 'An old name for the natural logarithm: $\\log_\\epsilon x$ is the area under the hyperbola $y = 1/t$ from $t = 1$ to $t = x$.', ru: 'Старое название натурального логарифма: $\\log_\\epsilon x$ равен площади под гиперболой $y = 1/t$ от $t = 1$ до $t = x$.' },
  'modulus': { term: { ru: 'модуль перехода' }, en: 'The factor $0.4343 = \\log_{10}\\epsilon$ that turns a natural logarithm into a common (base $10$) one.', ru: 'Множитель $0.4343 = \\log_{10}\\epsilon$, переводящий натуральный логарифм в десятичный.' },
});
Course.autoterm([
  [{ en: /incommensurable/i, ru: /несоизмерим\p{L}*/iu }, 'incommensurable'],
  [{ en: /Naperian/, ru: /неперов\p{L}*/iu }, 'naperian logarithm'],
  [{ en: /Hyperbolic Logarithms/i, ru: /гиперболическ\p{L}* логарифм\p{L}*/iu }, 'hyperbolic logarithm'],
  [{ en: /the modulus/, ru: /модул\p{L}* перехода/u }, 'modulus'],
]);

Course.lesson({
  id: 'ch14', num: 14, label: 'XIV', chapter: '14', minutes: 45,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'On True Compound Interest and the Law of Organic Growth', ru: 'О настоящих сложных процентах и законе органического роста' },
  summary: {
    en: 'Add the interest on more and more often and £1 grows not to £2 but to $\\epsilon = 2.71828\\ldots$ Then $\\epsilon^x$ turns out to be its own differential coefficient, and $\\log_\\epsilon x$ has $\\dfrac{1}{x}$ for its.',
    ru: 'Прибавляйте проценты всё чаще — и £1 вырастет не до £2, а до $\\epsilon = 2.71828\\ldots$ А $\\epsilon^x$ оказывается собственным дифференциальным коэффициентом, и у $\\log_\\epsilon x$ он равен $\\dfrac{1}{x}$.',
  },
  blocks: [
    {
      type: 'orig', to: 'b14', skip: ['b12', 'b14'],
      notes: {
        b5: {
          en: 'Old British money: £1 = 20 shillings (<i>s</i>), 1 shilling = 12 pence (<i>d</i>). So £259 7<i>s</i> 6<i>d</i> is £259.375, and £12 2<i>s</i> is £12.10.',
          ru: 'Старые британские деньги: £1 = 20 шиллингов (<i>s</i>), 1 шиллинг = 12 пенсов (<i>d</i>). Так что £259 7<i>s</i> 6<i>d</i> — это £259.375, а £12 2<i>s</i> — £12.10.',
        },
      },
      key: { b10: { en: 'The number $\\epsilon$', ru: 'Число $\\epsilon$' } },
    },
    {
      type: 'widget',
      figs: ['f36', 'f37'],
      title: { en: 'Ten years at 10 per cent, reckoned $n$ times', ru: 'Десять лет под 10 процентов, счёт $n$ раз' },
      caption: {
        en: '£100 lent for ten years at 10 per cent a year. The blue steps are simple interest: every step adds the same £$\\frac{100}{n}$, and the money just doubles. The red steps are compound interest: each step adds $\\frac{1}{n}$ of what is there at that moment, so later steps are taller. Make $n$ bigger and the red steps hug the grey dashed curve, which ends at £$271.83$, that is £$100 \\times \\epsilon$. Point at a step to see it.',
        ru: '£100 отданы в рост на десять лет под 10 процентов годовых. Синие ступеньки — простые проценты: каждая добавляет одни и те же £$\\frac{100}{n}$, и деньги просто удваиваются. Красные ступеньки — сложные проценты: каждая добавляет $\\frac{1}{n}$ того, что есть в этот момент, поэтому дальние ступеньки выше. Увеличивайте $n$ — и красные ступеньки прижмутся к серой пунктирной кривой, которая кончается на £$271.83$, то есть £$100 \\times \\epsilon$. Наведите на ступеньку, чтобы рассмотреть её.',
      },
      setup(el, api) {
        const NS = [1, 2, 3, 5, 10, 20, 50, 100, 1000];
        let k = 4;
        const f = api.fig(el, (g, W, H, f) => {
          const n = NS[k], T = 10;
          const P = api.plot(f, { x: [0, T], y: [0, 300], pad: { l: 44, r: 58, t: 16, b: 30 } });
          P.grid(g, { dx: 2, dy: 50, xl: api.L({ en: 'years', ru: 'годы' }) });
          const simple = j => 100 * (1 + j / n), comp = j => 100 * Math.pow(1 + 1 / n, j);
          const stair = (fn, color, w) => {
            g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath();
            g.moveTo(P.X(0), P.Y(fn(0)));
            for (let j = 0; j < n; j++) { const t1 = T * (j + 1) / n; g.lineTo(P.X(t1), P.Y(fn(j))); g.lineTo(P.X(t1), P.Y(fn(j + 1))); }
            g.stroke();
          };
          api.line(g, [P.X(0), P.Y(100)], [P.X(T), P.Y(100)], api.alpha(api.css('--mute'), 0.6), 1, [4, 4]);
          g.setLineDash([6, 4]);
          P.curve(g, t => 100 * Math.exp(t / T), api.css('--mute'), 1.6);
          g.setLineDash([]);
          stair(simple, api.css('--accent'), 2);
          stair(comp, api.css('--hot'), 2.2);
          let hj = -1;
          if (P.inside(f.ptr)) hj = Math.max(0, Math.min(n - 1, Math.floor(P.iX(f.ptr.x) / T * n)));
          const a = f.anim('hov', hj >= 0 ? 1 : 0);
          if (hj >= 0) f.lastJ = hj;
          const j = f.lastJ;
          if (a > 0.01 && j != null && j < n) {
            const t0 = T * j / n, t1 = T * (j + 1) / n;
            g.fillStyle = api.alpha(api.css('--hot'), 0.1 * a);
            g.fillRect(P.X(t0), P.Y(300), Math.max(2, P.X(t1) - P.X(t0)), P.Y(0) - P.Y(300));
            api.line(g, [P.X(t1), P.Y(comp(j))], [P.X(t1), P.Y(comp(j + 1))], api.alpha(api.css('--hot'), a), 4.5);
            const tx = Math.min(P.X(t1) + 8, W - 150);
            g.globalAlpha = a;
            api.text(g, api.L({ en: `step ${j + 1}: £${comp(j).toFixed(2)} + £${(comp(j) / n).toFixed(2)}`, ru: `шаг ${j + 1}: £${comp(j).toFixed(2)} + £${(comp(j) / n).toFixed(2)}` }), tx, Math.max(28, P.Y(comp(j + 1)) - 16), api.css('--ink'), 'left', 12.5, 600);
            g.globalAlpha = 1;
          }
          api.label(g, 'P', P.X(0) - 12, P.Y(100) - 10, api.css('--ink'));
          const end = comp(n), lim = 100 * Math.E;
          const yLim = P.Y(lim), yEnd = Math.max(P.Y(end), yLim + 14), ySim = Math.max(P.Y(200), yEnd + 14);
          api.text(g, '£272', P.X(T) + 6, yLim, api.css('--mute'), 'left', 12, 500);
          api.text(g, `£${end.toFixed(0)}`, P.X(T) + 6, yEnd, api.css('--hot'), 'left', 12, 600);
          api.text(g, '£200', P.X(T) + 6, ySim, api.css('--accent'), 'left', 12, 600);
          readout.innerHTML = api.L({
            en: `${api.tex('n = ' + n)}: &nbsp; simple £100 → <b>£200</b> &nbsp;&nbsp; compound ${api.tex('100\\left(1 + \\tfrac{1}{' + n + '}\\right)^{' + n + '}')} = <b>£${end.toFixed(2)}</b> &nbsp;&nbsp; at every instant ${api.tex('100\\,\\epsilon')} = £271.83`,
            ru: `${api.tex('n = ' + n)}: &nbsp; простые £100 → <b>£200</b> &nbsp;&nbsp; сложные ${api.tex('100\\left(1 + \\tfrac{1}{' + n + '}\\right)^{' + n + '}')} = <b>£${end.toFixed(2)}</b> &nbsp;&nbsp; в каждый миг ${api.tex('100\\,\\epsilon')} = £271.83`,
          });
        }, { height: 330 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Times the interest is added, $n$', ru: 'Сколько раз прибавляют проценты, $n$' }, min: 0, max: NS.length - 1, step: 1, value: k, format: v => String(NS[v]), onInput: v => { k = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'cont100',
      q: { en: 'Thompson\'s £100 at 10 per cent for ten years, with the interest added at every instant. To the nearest penny, how many pounds does it grow to?', ru: 'Те же £100 Томпсона под 10 процентов на десять лет, но проценты прибавляются в каждый миг. До сотых: до скольких фунтов вырастет капитал?' },
      answer: 271.83,
      check: { tol: 0.00005, rel: true },
      placeholder: { en: '£ …', ru: '£ …' },
      hint: { en: 'With $n$ steps it is $100\\left(1 + \\frac{1}{n}\\right)^n$. What does the bracket become when $n$ is endless?', ru: 'При $n$ шагах это $100\\left(1 + \\frac{1}{n}\\right)^n$. Чем становится скобка при бесконечно большом $n$?' },
      explain: { en: '$100 \\times 2.71828 = 271.83$, that is £271 16<i>s</i> 7<i>d</i>: only a few pence more than Thompson\'s $10,000$ steps.', ru: '$100 \\times 2.71828 = 271.83$, то есть £271 16<i>s</i> 7<i>d</i> — всего на несколько пенсов больше, чем при $10\\,000$ шагах Томпсона.' },
    },
    {
      type: 'quiz',
      q: { en: 'As $n$ grows without end, what happens to $\\left(1 + \\dfrac{1}{n}\\right)^n$?', ru: 'Что происходит с $\\left(1 + \\dfrac{1}{n}\\right)^n$, когда $n$ растёт без конца?' },
      options: [
        { text: { en: 'It creeps up towards $2.71828\\ldots$ and never passes it', ru: 'Медленно подбирается к $2.71828\\ldots$ и никогда его не переходит' }, why: '' },
        { text: { en: 'It grows without end, because the power $n$ grows', ru: 'Растёт без конца, ведь показатель $n$ растёт' }, why: { en: 'The power grows, but the bracket shrinks towards $1$ just as fast. Look at the table: $2.705$, $2.7169$, $2.7181$…', ru: 'Показатель растёт, но скобка так же быстро сжимается к $1$. Посмотрите на таблицу: $2.705$, $2.7169$, $2.7181$…' } },
        { text: { en: 'It stays at $2$, as with simple interest', ru: 'Остаётся равным $2$, как при простых процентах' }, why: { en: 'Already for $n = 2$ it is $2.25$: the interest earns interest.', ru: 'Уже при $n = 2$ получается $2.25$: проценты сами приносят проценты.' } },
      ],
      answer: 0,
      explain: { en: 'The more often the interest is added, the more it earns, but each extra step brings less. The limit is $\\epsilon$.', ru: 'Чем чаще прибавляют проценты, тем больше они приносят, но каждый лишний шаг даёт всё меньше. Предел — число $\\epsilon$.' },
    },
    {
      type: 'orig', to: 'b19',
      notes: {
        b15: {
          en: 'Today this number is written $e$, not $\\epsilon$, and $\\epsilon^x$ is written $e^x$ or $\\exp x$.',
          ru: 'Сегодня это число обозначают $e$, а не $\\epsilon$, а $\\epsilon^x$ пишут как $e^x$ или $\\exp x$.',
        },
        b18: {
          en: 'Today growth in proportion to the size at every instant is called <b>exponential growth</b>; in banking, interest added at every instant is <b>continuous compounding</b>.',
          ru: 'Сегодня рост, в каждый миг пропорциональный величине, называют <b>экспоненциальным ростом</b>, а в банковском деле проценты, прибавляемые в каждый миг, — <b>непрерывным начислением</b>.',
        },
      },
    },
    {
      type: 'check', id: 'yeast',
      q: { en: 'A colony of yeast grows in proportion to its size at every instant. At noon there are $400$ cells; at 3 p.m. there are $1200$. How many will there be at 6 p.m.?', ru: 'Колония дрожжей в каждый миг растёт пропорционально своей величине. В полдень в ней $400$ клеток, в три часа дня — $1200$. Сколько их будет в шесть вечера?' },
      answer: 3600,
      hint: { en: 'Organic growth multiplies by the same factor in equal times. What did three hours multiply the colony by?', ru: 'Органический рост за равные промежутки времени умножает на один и тот же множитель. Во сколько раз колония выросла за три часа?' },
      explain: { en: 'Three hours multiply it by $3$, so the next three hours do the same: $1200 \\times 3 = 3600$. Not $2000$: that would be growth by equal steps, like simple interest.', ru: 'За три часа колония утроилась, значит, следующие три часа снова её утроят: $1200 \\times 3 = 3600$. Не $2000$ — так рос бы капитал равными шагами, как при простых процентах.' },
    },
    { type: 'orig', to: 'b31', tips: {
      b23: { tex: 'b = \\dfrac{1}{n}', html: {
        en: 'How each term simplifies: with $a = 1$ every power of $a$ is just $1$, and each power of $b$ puts one more $n$ underneath. The third term, for instance: \\[ n(n-1) \\cdot \\frac{1}{2!} \\cdot \\frac{1}{n^2} = \\frac{1}{2!} \\cdot \\frac{n(n-1)}{n \\cdot n} = \\frac{1}{2!}\\left(\\frac{n-1}{n}\\right). \\] The second term is $n \\cdot \\frac{1}{n} = 1$, and the fourth is $\\frac{1}{3!} \\cdot \\frac{n(n-1)(n-2)}{n^3} = \\frac{1}{3!} \\cdot \\frac{(n-1)(n-2)}{n^2}$.',
        ru: 'Как упрощается каждый член: при $a = 1$ любая степень $a$ равна $1$, а каждая степень $b$ добавляет в знаменатель ещё одно $n$. Например, третий член: \\[ n(n-1) \\cdot \\frac{1}{2!} \\cdot \\frac{1}{n^2} = \\frac{1}{2!} \\cdot \\frac{n(n-1)}{n \\cdot n} = \\frac{1}{2!}\\left(\\frac{n-1}{n}\\right). \\] Второй член равен $n \\cdot \\frac{1}{n} = 1$, а четвёртый — $\\frac{1}{3!} \\cdot \\frac{n(n-1)(n-2)}{n^3} = \\frac{1}{3!} \\cdot \\frac{(n-1)(n-2)}{n^2}$.',
      } },
      b29: { tex: '\\left(1 + \\dfrac{1}{n}\\right)^{nx}', html: {
        en: 'In the expansion below every power of $1$ is $1$. Multiply out the brackets: $nx(nx-1) = n^2x^2 - nx$ and $nx(nx-1)(nx-2) = n^3x^3 - 3n^2x^2 + 2nx$. Then divide each term by the power of $n$ underneath: \\[ \\frac{n^2x^2 - nx}{n^2} = x^2 - \\frac{x}{n}. \\] When $n$ is made enormous, every piece that still has $n$ underneath dwindles to nothing.',
        ru: 'В разложении ниже любая степень $1$ равна $1$. Раскройте скобки: $nx(nx-1) = n^2x^2 - nx$ и $nx(nx-1)(nx-2) = n^3x^3 - 3n^2x^2 + 2nx$. Затем разделите каждое слагаемое на степень $n$ в знаменателе: \\[ \\frac{n^2x^2 - nx}{n^2} = x^2 - \\frac{x}{n}. \\] Когда $n$ становится огромным, каждый член, у которого в знаменателе осталось $n$, исчезает.',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'The exponential series, term by term', ru: 'Показательный ряд по членам' },
      caption: {
        en: 'The blue curve is $\\epsilon^x$. The red one is the sum of the first few terms of $1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$. Add terms and the red curve lies down on the blue one over a wider and wider stretch.',
        ru: 'Синяя кривая — это $\\epsilon^x$. Красная — сумма первых нескольких членов ряда $1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$. Добавляйте члены — и красная кривая ложится на синюю на всё более широком участке.',
      },
      setup(el, api) {
        let N = 3, x0 = 1;
        const S = (x, m) => { let s = 0, t = 1; for (let i = 0; i < m; i++) { s += t; t *= x / (i + 1); } return s; };
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-3, 3], y: [-2, 14], pad: { l: 40, r: 16, t: 14, b: 30 } });
          P.grid(g, { dx: 1, dy: 2, xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, Math.exp, api.css('--accent'), 2.4);
          P.curve(g, x => S(x, N), api.css('--hot'), 2.2);
          const ye = Math.exp(x0), ys = S(x0, N), X0 = P.X(x0);
          api.line(g, [X0, P.Y(0)], [X0, P.Y(Math.max(ye, ys))], api.css('--mute'), 1, [4, 3]);
          api.circle(g, [X0, P.Y(ye)], 4, null, api.css('--accent'));
          api.circle(g, [X0, P.Y(ys)], 4, null, api.css('--hot'));
          g.restore();
          api.label(g, 'εˣ', P.X(2.45) - 14, P.Y(Math.exp(2.45)), api.css('--accent'), 'right');
          const K = [X0, P.Y(0)];
          const hot = f.anim('k', f.dragging || (!f.dragging && api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0);
          api.knob(g, K, api.css('--ink'), hot);
          f.P = P; f.K = K;
          const last = N === 1 ? '1' : N === 2 ? '1 + x' : N === 3 ? '1 + x + \\frac{x^2}{2!}' : `1 + x + \\cdots + \\frac{x^{${N - 1}}}{${N - 1}!}`;
          readout.innerHTML = `${api.tex(last)} ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + fmtN(x0, 2))}: <b>${fmtN(ys, 6)}</b> &nbsp;&nbsp; ${api.tex('\\epsilon^x')} = <b>${fmtN(ye, 6)}</b>`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(-2.9, Math.min(2.6, f.P.iX(px))); } }] : [], { radius: 24 });
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of terms', ru: 'Число членов' }, min: 1, max: 10, step: 1, value: N, format: v => String(v), onInput: v => { N = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b40', key: { b32: { en: 'Unchanged by differentiation', ru: 'Не меняется при дифференцировании' } } },
    {
      type: 'widget',
      title: { en: 'Slope against height', ru: 'Наклон и высота' },
      caption: {
        en: 'The curve is $y = a^x$. The blue upright is the height $y$ at the point, the black line is the tangent there, and the red piece of the axis runs from where the tangent meets the axis to the foot of the point. The slope is the height divided by that red piece. Wherever the point is, for a given $a$ the red piece keeps its length, so the slope is always the same multiple of the height. Only for $a = \\epsilon$ is the red piece exactly $1$ long, and the slope equals the height.',
        ru: 'Кривая — это $y = a^x$. Синий отрезок — высота $y$ в точке, чёрная прямая — касательная в ней, а красный кусок оси идёт от места, где касательная пересекает ось, до основания точки. Наклон равен высоте, делённой на этот красный кусок. Где бы ни была точка, при данном $a$ красный кусок сохраняет длину, так что наклон всегда составляет одну и ту же долю высоты. Только при $a = \\epsilon$ красный кусок равен ровно $1$, и наклон равен высоте.',
      },
      setup(el, api) {
        let a = Math.E, x0 = 0.8;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-2.5, 2.5], y: [-0.5, 7], pad: { l: 40, r: 16, t: 14, b: 30 } });
          P.grid(g, { dx: 1, dy: 1, xl: 'x', yl: 'y' });
          const la = Math.log(a), y0 = Math.pow(a, x0), s = y0 * la, sub = 1 / la, xa = x0 - sub;
          P.clip(g);
          P.curve(g, x => Math.pow(a, x), api.css('--accent'), 2.4);
          api.line(g, [P.X(xa - 1), P.Y(-s)], [P.X(x0 + 2), P.Y(y0 + 2 * s)], api.css('--ink'), 1.5);
          api.line(g, [P.X(xa), P.Y(0)], [P.X(x0), P.Y(0)], api.css('--hot'), 4);
          api.line(g, [P.X(x0), P.Y(0)], [P.X(x0), P.Y(y0)], api.css('--y'), 3);
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const hx = P.iX(f.ptr.x), hy = Math.pow(a, hx);
            const gh = f.anim('ghost', 1);
            g.globalAlpha = 0.7 * gh;
            api.circle(g, [P.X(hx), P.Y(hy)], 4, null, api.css('--mute'));
            api.text(g, `${api.L({ en: 'height', ru: 'высота' })} ${hy.toFixed(2)}, ${api.L({ en: 'slope', ru: 'наклон' })} ${(hy * la).toFixed(2)}`, P.X(hx), P.Y(hy) - 16, api.css('--mute'), 'center', 12);
            g.globalAlpha = 1;
          } else f.anim('ghost', 0);
          g.restore();
          api.label(g, 'y', P.X(x0) + 10, (P.Y(0) + P.Y(y0)) / 2, api.css('--y'), 'left');
          if (P.X(x0) - P.X(xa) > 30) api.text(g, fmtN(sub, 2), (P.X(xa) + P.X(x0)) / 2, P.Y(0) + 14, api.css('--hot'), 'center', 12.5, 600);
          const K = [P.X(x0), P.Y(y0)];
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          f.P = P; f.K = K;
          const isE = Math.abs(a - Math.E) < 0.006;
          readout.innerHTML = `${api.tex(isE ? 'y = \\epsilon^x' : 'y = ' + a.toFixed(2) + '^x')} ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + fmtN(x0, 2))}: &nbsp; ${api.L({ en: 'height', ru: 'высота' })} <b>${y0.toFixed(3)}</b>, &nbsp; ${api.L({ en: 'slope', ru: 'наклон' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${s.toFixed(3)}</b>, &nbsp; ${api.L({ en: 'slope ÷ height', ru: 'наклон ÷ высота' })} = ${api.tex('\\log_\\epsilon a')} = <b>${la.toFixed(3)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(-2, Math.min(Math.log(6.8) / Math.log(a), f.P.iX(px))); } }] : [], { radius: 24 });
        const c = api.controls(el);
        const sl = c.slider({ label: '$a$', min: 1.5, max: 5, step: 0.01, value: a, format: v => Math.abs(v - Math.E) < 0.006 ? 'ε' : v.toFixed(2), onInput: v => { a = v; x0 = Math.min(x0, Math.log(6.8) / Math.log(a)); f.redraw(); } });
        c.button({ label: { en: '$a = \\epsilon$', ru: '$a = \\epsilon$' }, onClick: () => { a = Math.E; sl.set(a); f.redraw(); } });
        c.button({ label: { en: '$a = 2$', ru: '$a = 2$' }, onClick: () => { a = 2; sl.set(a); x0 = Math.min(x0, Math.log(6.8) / Math.log(a)); f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'For $y = 2^x$, how does the slope of the curve compare with its height, wherever you are on it?', ru: 'Как для $y = 2^x$ наклон кривой соотносится с её высотой, в какой бы точке вы ни были?' },
      options: [
        { text: { en: 'The slope is always $0.693$ times the height', ru: 'Наклон всегда равен высоте, умноженной на $0.693$' }, why: '' },
        { text: { en: 'The slope always equals the height', ru: 'Наклон всегда равен высоте' }, why: { en: 'That is true only for $\\epsilon^x$. Set $a = 2$ in the figure above.', ru: 'Так бывает только у $\\epsilon^x$. Поставьте $a = 2$ на рисунке выше.' } },
        { text: { en: 'The ratio changes from point to point', ru: 'Отношение меняется от точки к точке' }, why: { en: 'Drag the point in the figure with $a = 2$: the ratio in the readout does not move.', ru: 'Двигайте точку на рисунке при $a = 2$: отношение в строке под ним не меняется.' } },
      ],
      answer: 0,
      explain: { en: '$2^x = \\epsilon^{x \\log_\\epsilon 2}$, so its differential coefficient is $\\log_\\epsilon 2 \\times 2^x = 0.693 \\times 2^x$. The chapter proves this later as $\\dfrac{d(a^x)}{dx} = a^x \\log_\\epsilon a$.', ru: '$2^x = \\epsilon^{x \\log_\\epsilon 2}$, поэтому её дифференциальный коэффициент равен $\\log_\\epsilon 2 \\times 2^x = 0.693 \\times 2^x$. Дальше в главе это доказано как $\\dfrac{d(a^x)}{dx} = a^x \\log_\\epsilon a$.' },
    },
    {
      type: 'orig', to: 'b51', skip: ['b47', 'b50'],
      notes: {
        b42: {
          en: 'Today $\\log_\\epsilon x$ is written $\\ln x$, the natural logarithm. On a calculator the <b>ln</b> key gives it; the <b>log</b> key gives $\\log_{10} x$.',
          ru: 'Сегодня $\\log_\\epsilon x$ пишут как $\\ln x$ — натуральный логарифм. На калькуляторе его даёт клавиша <b>ln</b>, а клавиша <b>log</b> даёт $\\log_{10} x$.',
        },
      },
    },
    {
      type: 'widget',
      figs: ['f38', 'f39'],
      title: { en: 'One curve, read two ways', ru: 'Одна кривая, прочитанная двояко' },
      caption: {
        en: 'Read across, the curve says $y = \\epsilon^x$; read the other way, $x = \\log_\\epsilon y$. The switch in the corner turns the figure over, putting $y$ along the bottom as in Figure 39. The open circles are the points of Thompson\'s tables; point at one to see its numbers.',
        ru: 'Если читать кривую в одну сторону, она говорит $y = \\epsilon^x$, если в другую — $x = \\log_\\epsilon y$. Переключатель в углу переворачивает рисунок и кладёт $y$ вдоль нижней оси, как на рис. 39. Кружки — точки из таблиц Томпсона; наведите на любой, чтобы увидеть его числа.',
      },
      setup(el, api) {
        let flip = false, xv = Math.log(3);
        const T38 = [[0, 1], [0.5, 1.65], [1, 2.71], [1.5, 4.5], [2, 7.39]];
        const T39 = [[0, 1], [0.69, 2], [1.1, 3], [1.39, 4], [2.08, 8]];
        const f = api.fig(el, (g, W, H, f) => {
          const pad = { l: 40, r: 16, t: 16, b: 30 };
          const P = flip ? api.plot(f, { x: [0, 8.6], y: [-1.6, 2.4], pad }) : api.plot(f, { x: [-1.6, 2.4], y: [0, 8.6], pad });
          P.grid(g, flip ? { dx: 1, dy: 0.5, xl: 'y', yl: 'x' } : { dx: 0.5, dy: 1, xl: 'x', yl: 'y' });
          const pt = (x, y) => flip ? [P.X(y), P.Y(x)] : [P.X(x), P.Y(y)];
          P.clip(g);
          g.strokeStyle = api.css('--accent'); g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath();
          for (let i = 0; i <= 300; i++) { const x = -1.6 + 3.8 * i / 300, q = pt(x, Math.exp(x)); if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
          g.stroke();
          const yv = Math.exp(xv), K = pt(xv, yv), A = pt(xv, 0), B = pt(0, yv);
          api.line(g, A, K, api.css('--dx'), 1.6, [5, 4]);
          api.line(g, B, K, api.css('--dy'), 1.6, [5, 4]);
          let hov = null;
          (flip ? T39 : T38).forEach(([x, y], i) => {
            const q = pt(x, y), near = !f.dragging && api.near(f.ptr, q[0], q[1], 12);
            const h = f.anim('p' + i, near ? 1 : 0);
            api.circle(g, q, 4.5 + 1.5 * h, api.css('--ink'), api.css('--bg'), 1.4);
            if (near) hov = [x, y, q];
          });
          g.restore();
          if (hov) api.text(g, flip ? `y = ${hov[1]}, x = ${hov[0]}` : `x = ${hov[0]}, y = ${hov[1]}`, hov[2][0] + 10, hov[2][1] - 14, api.css('--ink'), 'left', 12.5, 600);
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          f.P = P; f.K = K;
          readout.innerHTML = `${api.tex('x = ' + fmtN(xv, 2))}, &nbsp; ${api.tex('y = \\epsilon^{' + fmtN(xv, 2) + '} = ' + yv.toFixed(2))} &nbsp;&nbsp; ${api.L({ en: 'and', ru: 'и' })} &nbsp; ${api.tex('\\log_\\epsilon ' + yv.toFixed(2) + ' = ' + fmtN(xv, 2))}`;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { xv = flip ? Math.log(Math.max(0.21, Math.min(8.5, f.P.iX(px)))) : Math.max(-1.55, Math.min(Math.log(8.5), f.P.iX(px))); } }] : [], { radius: 24 });
        const ico = d => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2.5 15.5h13M2.5 15.5v-13" stroke-width="1.1"/><path d="${d}"/></svg>`;
        api.toggle(f, {
          options: [
            [false, ico('M3 14 C9 14 12 11 15 3'), { en: 'y = εˣ, as in Figure 38', ru: 'y = εˣ, как на рис. 38' }],
            [true, ico('M4 15 C5 8 8 5 16 4'), { en: 'x = log y, as in Figure 39', ru: 'x = log y, как на рис. 39' }],
          ],
          value: false, onChange: v => { flip = v; f.redraw(); },
        });
      },
    },
    { type: 'orig', to: 'b68', key: { b59: { en: 'The logarithm', ru: 'Логарифм' } } },
    {
      type: 'check', id: 'e3xlog',
      q: { en: 'Differentiate $y = \\epsilon^{3x} + \\log_\\epsilon x$.', ru: 'Продифференцируйте $y = \\epsilon^{3x} + \\log_\\epsilon x$.' },
      answer: '3e^(3x) + 1/x',
      keys: ['e', 'l', 'n'],
      placeholder: { en: 'dy/dx = …', ru: 'dy/dx = …' },
      hint: { en: '$\\epsilon^{ax}$ gives $a\\epsilon^{ax}$, and $\\log_\\epsilon x$ gives $\\dfrac{1}{x}$. Type $\\epsilon$ as <b>e</b>.', ru: '$\\epsilon^{ax}$ даёт $a\\epsilon^{ax}$, а $\\log_\\epsilon x$ даёт $\\dfrac{1}{x}$. Вводите $\\epsilon$ как <b>e</b>.' },
      explain: { en: '$\\dfrac{dy}{dx} = 3\\epsilon^{3x} + \\dfrac{1}{x}$.', ru: '$\\dfrac{dy}{dx} = 3\\epsilon^{3x} + \\dfrac{1}{x}$.' },
    },
    {
      type: 'orig', to: 'b86',
      tips: {
        b79: { tex: "\\begin{align*} \\frac{dy}{dz} &amp;= \\frac{1}{z};\\quad \\frac{dz}{dx} = 6x + \\frac{x}{\\sqrt{x^2+a}}; \\\\ \\frac{dy}{dx} &amp;= \\frac{6x + \\dfrac{x}{\\sqrt{x^2+a}}}{3x^2 + \\sqrt{a+x^2}} = \\frac{x(1 + 6\\sqrt{x^2+a})}{(3x^2 + \\sqrt{x^2+a}) \\sqrt{x^2+a}}. \\end{align*}", html: {
          en: 'The last step multiplies the top and the bottom of the fraction by $\\sqrt{x^2+a}$ (and $\\sqrt{a+x^2}$ is the same thing): \\begin{align*} \\Bigl(6x + \\frac{x}{\\sqrt{x^2+a}}\\Bigr)\\sqrt{x^2+a} &= 6x\\sqrt{x^2+a} + x \\\\ &= x(1 + 6\\sqrt{x^2+a}). \\end{align*} The bottom becomes $(3x^2 + \\sqrt{x^2+a})\\sqrt{x^2+a}$.',
          ru: 'Последний шаг — умножить числитель и знаменатель дроби на $\\sqrt{x^2+a}$ (а $\\sqrt{a+x^2}$ — то же самое): \\begin{align*} \\Bigl(6x + \\frac{x}{\\sqrt{x^2+a}}\\Bigr)\\sqrt{x^2+a} &= 6x\\sqrt{x^2+a} + x \\\\ &= x(1 + 6\\sqrt{x^2+a}). \\end{align*} Знаменатель становится $(3x^2 + \\sqrt{x^2+a})\\sqrt{x^2+a}$.',
        } },
        b85: { tex: "\\begin{align*} \\log y &amp;= -ax \\log a^{x} = -ax^{2} \\cdot \\log a.\\\\ \\frac{1}{y} \\frac{dy}{dx} &amp;= -2ax \\cdot \\log a\\\\ \\frac{dy}{dx} &amp;= -2ax\\left(\\frac{1}{a^{x}}\\right)^{ax} \\cdot \\log a = -2x a^{1-ax^{2}} \\cdot \\log a. \\end{align*}", html: {
          en: 'Two rules for logarithms do the work: $\\log \\frac{1}{q} = -\\log q$ and $\\log q^k = k\\log q$. So \\[ \\log\\Bigl(\\frac{1}{a^x}\\Bigr)^{ax} = ax \\cdot \\log\\frac{1}{a^x} = -ax \\cdot \\log a^x = -ax \\cdot x\\log a. \\] At the end, $\\bigl(\\frac{1}{a^x}\\bigr)^{ax} = a^{-ax^2}$, and $a \\cdot a^{-ax^2} = a^{1-ax^2}$.',
          ru: 'Всю работу делают два правила логарифмов: $\\log \\frac{1}{q} = -\\log q$ и $\\log q^k = k\\log q$. Поэтому \\[ \\log\\Bigl(\\frac{1}{a^x}\\Bigr)^{ax} = ax \\cdot \\log\\frac{1}{a^x} = -ax \\cdot \\log a^x = -ax \\cdot x\\log a. \\] В конце $\\bigl(\\frac{1}{a^x}\\bigr)^{ax} = a^{-ax^2}$, а $a \\cdot a^{-ax^2} = a^{1-ax^2}$.',
        } },
      },
      notes: {
        b78: {
          en: 'Here and in example (12) Thompson writes plain $\\log$; he means $\\log_\\epsilon$.',
          ru: 'Здесь и в примере (12) Томпсон пишет просто $\\log$; имеется в виду $\\log_\\epsilon$.',
        },
      },
    },
    {
      type: 'exercises', set: 'XII',
      items: {
        1: { answer: 'ab(e^(ax) + e^(-ax))', keys: ['e'], hint: { en: 'Type $\\epsilon$ as <b>e</b>. $\\epsilon^{-ax}$ gives $-a\\epsilon^{-ax}$.', ru: 'Вводите $\\epsilon$ как <b>e</b>. $\\epsilon^{-ax}$ даёт $-a\\epsilon^{-ax}$.' } },
        2: { answer: '2at + 2/t', placeholder: 'du/dt = …' },
        3: { answer: 'ln(n)', keys: ['l'], hint: { en: '$\\log_\\epsilon y = t\\log_\\epsilon n$. Type the logarithm as <b>ln</b>.', ru: '$\\log_\\epsilon y = t\\log_\\epsilon n$. Логарифм вводите как <b>ln</b>.' } },
        4: { answer: 'a^(bx)', hint: { en: '$a^{bx}$ differentiates to $a^{bx}\\cdot b\\log_\\epsilon a$; the factors in front cancel it.', ru: '$a^{bx}$ при дифференцировании даёт $a^{bx}\\cdot b\\log_\\epsilon a$; множители впереди это сокращают.' } },
        5: { answer: 'npv^(n-1)', placeholder: 'dw/dv = …' },
        6: { answer: 'n/x', hint: { en: '$\\log_\\epsilon x^n = n\\log_\\epsilon x$.', ru: '$\\log_\\epsilon x^n = n\\log_\\epsilon x$.' } },
        7: { answer: '3e^(-x/(x-1))/(x-1)^2', keys: ['e'], hint: { en: 'Put $z = -\\dfrac{x}{x-1}$; then $\\dfrac{dz}{dx} = \\dfrac{1}{(x-1)^2}$.', ru: 'Положите $z = -\\dfrac{x}{x-1}$; тогда $\\dfrac{dz}{dx} = \\dfrac{1}{(x-1)^2}$.' } },
        8: { answer: '(6x - 5(3x^2+1))e^(-5x)', keys: ['e'], hint: { en: 'Product of $3x^2 + 1$ and $\\epsilon^{-5x}$.', ru: 'Произведение $3x^2 + 1$ и $\\epsilon^{-5x}$.' } },
        9: { answer: 'a x^(a-1)/(x^a + a)' },
        10: { answer: '6x(sqrt(x) + 1) + (3x^2 - 1)/(2sqrt(x))', hint: { en: 'No logarithms needed: it is a product. Thompson\'s answer is the same thing written via $\\dfrac{1}{y}\\dfrac{dy}{dx}$.', ru: 'Логарифмы не нужны: это произведение. Ответ Томпсона — то же самое, записанное через $\\dfrac{1}{y}\\dfrac{dy}{dx}$.' } },
        11: { answer: '(1 - ln(x+3))/(x+3)^2', keys: ['l', 'n'] },
        12: { answer: 'a^x(a x^(a-1) + x^a ln(a))', keys: ['l', 'n'], hint: { en: '$\\log_\\epsilon y = x\\log_\\epsilon a + a\\log_\\epsilon x$.', ru: '$\\log_\\epsilon y = x\\log_\\epsilon a + a\\log_\\epsilon x$.' } },
        13: { answer: '1/sqrt(e)', keys: ['e'], check: { tol: 0.001 }, placeholder: 'y = …', hint: { en: '$\\dfrac{ds}{dy} = a\\left(2y\\log_\\epsilon\\dfrac{1}{y} - y\\right)$. Set it to zero.', ru: '$\\dfrac{ds}{dy} = a\\left(2y\\log_\\epsilon\\dfrac{1}{y} - y\\right)$. Приравняйте нулю.' } },
        14: { answer: '(1/3)^(1/3)', check: { tol: 0.002 }, placeholder: 'x = …', hint: { en: '$\\dfrac{dy}{dx} = 3x^2 - \\dfrac{1}{x} = 0$ gives $x^3 = \\dfrac{1}{3}$. Type the $x$ of the minimum; then work out $y$ there.', ru: '$\\dfrac{dy}{dx} = 3x^2 - \\dfrac{1}{x} = 0$ даёт $x^3 = \\dfrac{1}{3}$. Введите $x$ минимума, а затем вычислите там $y$.' } },
        15: { answer: '(1 + x)/x', hint: { en: '$\\log_\\epsilon(ax\\epsilon^x) = \\log_\\epsilon a + \\log_\\epsilon x + x$.', ru: '$\\log_\\epsilon(ax\\epsilon^x) = \\log_\\epsilon a + \\log_\\epsilon x + x$.' } },
        16: { answer: '3(ln(ax))^2/x', keys: ['l', 'n'] },
      },
    },
    {
      type: 'build', id: 'double5',
      q: { en: 'Money grows at $5$ per cent a year added at every instant, so after $t$ years £1 has become $\\epsilon^{0.05t}$. How many years does it take to double? Build the expression; the book does the arithmetic.', ru: 'Деньги растут на $5$ процентов в год, прибавляемых в каждый миг, так что через $t$ лет £1 превращается в $\\epsilon^{0.05t}$. За сколько лет сумма удвоится? Соберите выражение — считать будет книга.' },
      answer: 'ln(2)/0.05',
      keys: ['l', 'n'],
      printAnswer: '$\\dfrac{\\log_\\epsilon 2}{0.05} \\approx 13.86$',
      hint: { en: 'Solve $\\epsilon^{0.05t} = 2$: take the logarithm of both sides, $0.05t = \\log_\\epsilon 2$. Type the logarithm as <b>ln</b>.', ru: 'Решите $\\epsilon^{0.05t} = 2$: прологарифмируйте обе части, $0.05t = \\log_\\epsilon 2$. Логарифм вводите как <b>ln</b>.' },
      explain: { en: 'About $13.9$ years, against $20$ years at simple interest. Since $\\log_\\epsilon 2 = 0.693$, money at $r$ per cent doubles in about $69 \\div r$ years.', ru: 'Около $13.9$ года — против $20$ лет при простых процентах. Так как $\\log_\\epsilon 2 = 0.693$, деньги под $r$ процентов удваиваются примерно за $69 \\div r$ лет.' },
    },
    { type: 'orig', to: 'end', skip: ['b125', 'b126'] },
    {
      type: 'widget',
      figs: ['f40', 'f41'],
      title: { en: 'Steps in a constant ratio, and their logarithms', ru: 'Ступеньки с постоянным отношением и их логарифмы' },
      caption: {
        en: 'The blue curve is $y = bp^x$: each upright is $p$ times the one before, so the red rises grow. The switch in the corner plots $\\log_\\epsilon y$ instead, as in Figure 41: the rises become equal, each $\\log_\\epsilon p$, and the curve becomes a straight line starting at $\\log_\\epsilon b$. Point at a step to see its rise.',
        ru: 'Синяя кривая — это $y = bp^x$: каждая ордината в $p$ раз выше предыдущей, поэтому красные подъёмы растут. Переключатель в углу строит вместо этого $\\log_\\epsilon y$, как на рис. 41: подъёмы становятся одинаковыми, каждый по $\\log_\\epsilon p$, а кривая превращается в прямую, начинающуюся на высоте $\\log_\\epsilon b$. Наведите на ступеньку, чтобы увидеть её подъём.',
      },
      setup(el, api) {
        let p = 1.2, b = 1, logv = false;
        const f = api.fig(el, (g, W, H, f) => {
          const lv = f.anim('lv', logv ? 1 : 0);
          const lb = Math.log(b), lp = Math.log(p), XM = 6.6;
          const V = y => (1 - lv) * y + lv * Math.log(y);
          const lo = lv * Math.min(0, lb - 0.1);
          const hi = (1 - lv) * (b * Math.pow(p, XM) * 1.08) + lv * Math.max(1, (lb + XM * lp) * 1.1);
          const P = api.plot(f, { x: [0, 7], y: [lo, hi], pad: { l: 46, r: 16, t: 16, b: 30 } });
          P.grid(g, { dx: 1, xl: 'x', yl: logv ? 'log y' : 'y' });
          const yAt = x => b * Math.pow(p, x);
          let hj = -1;
          if (P.inside(f.ptr)) hj = Math.min(5, Math.max(0, Math.floor(P.iX(f.ptr.x))));
          for (let j = 1; j <= 6; j++) api.line(g, [P.X(j), P.Y(0)], [P.X(j), P.Y(V(yAt(j - 1)))], api.alpha(api.css('--mute'), 0.8), 1, [4, 4]);
          api.line(g, [P.X(0), P.Y(0)], [P.X(0), P.Y(V(b))], api.css('--accent'), 4);
          api.label(g, logv ? 'log b' : 'b', P.X(0) - 8, (P.Y(0) + P.Y(V(b))) / 2, api.css('--accent'), 'right', 14);
          P.curve(g, x => V(yAt(x)), api.css('--accent'), 2.4, 0, XM);
          for (let j = 0; j < 6; j++) {
            const y0 = V(yAt(j)), y1 = V(yAt(j + 1));
            const h = f.anim('s' + j, hj === j ? 1 : 0);
            api.line(g, [P.X(j), P.Y(y0)], [P.X(j + 1), P.Y(y0)], api.css('--ink'), 1.3);
            api.line(g, [P.X(j + 1), P.Y(y0)], [P.X(j + 1), P.Y(y1)], api.css('--hot'), 2.4 + 2 * h);
          }
          if (hj >= 0) {
            const y0 = yAt(hj), y1 = yAt(hj + 1);
            const s = logv ? `+ ${(Math.log(y1) - Math.log(y0)).toFixed(3)}` : `× ${p.toFixed(2)}  (+${(y1 - y0).toFixed(2)})`;
            api.text(g, s, P.X(hj + 1) + 8, P.Y(V((y0 + y1) / 2)), api.css('--hot'), 'left', 12.5, 600);
          }
          readout.innerHTML = `${api.tex('y = bp^x = ' + b.toFixed(2) + '\\times' + p.toFixed(2) + '^x = ' + b.toFixed(2) + '\\,\\epsilon^{' + lp.toFixed(4) + 'x}')} &nbsp;&nbsp; ${api.tex('a = \\log_\\epsilon p = ' + lp.toFixed(4))}`;
        }, { height: 330 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Ratio $p$', ru: 'Отношение $p$' }, min: 1.05, max: 1.5, step: 0.01, value: p, format: v => Math.abs(v - 1.2) < 0.001 ? '6/5' : v.toFixed(2), onInput: v => { p = v; f.redraw(); } });
        c.slider({ label: { en: 'Start $b$', ru: 'Начало $b$' }, min: 0.5, max: 2, step: 0.05, value: b, format: v => v.toFixed(2), onInput: v => { b = v; f.redraw(); } });
        const ico = d => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2.5 15.5h13M2.5 15.5v-13" stroke-width="1.1"/><path d="${d}"/></svg>`;
        api.toggle(f, {
          options: [
            [false, ico('M3 12 C8 12 12 9 15 3'), { en: 'Heights y, as in Figure 40', ru: 'Высоты y, как на рис. 40' }],
            [true, ico('M3 12 L15 4'), { en: 'Logarithms log y, as in Figure 41', ru: 'Логарифмы log y, как на рис. 41' }],
          ],
          value: false, onChange: v => { logv = v; f.redraw(); },
        });
      },
    },
  ],
});
}
