{
Course.glossary({
  'pyrometer': { term: { ru: 'пирометр' }, en: 'An instrument that measures a high temperature from a distance, by the heat or light the hot body gives off.', ru: 'Прибор, который измеряет высокую температуру на расстоянии — по теплу или свету, которые испускает горячее тело.' },
  'candle power': { term: { ru: 'сила света в свечах' }, en: 'The old measure of how bright a lamp is, compared with a standard candle. Today\'s unit, the candela, is about the same size.', ru: 'Старая мера яркости лампы — в сравнении с эталонной свечой. Нынешняя единица, кандела, примерно такой же величины.' },
});
Course.autoterm([
  [{ en: /pyrometer/i, ru: /пирометр\p{L}*/iu }, 'pyrometer'],
]);

Course.lesson({
  id: 'ch5', num: 5, label: 'V', chapter: '05', minutes: 25,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'What to do with Constants', ru: 'Что делать с постоянными' },
  summary: { en: 'An added constant vanishes when you differentiate; a multiplied constant stays: $ax^n$ gives $a\\cdot nx^{n-1}$.', ru: 'Прибавленная постоянная при дифференцировании исчезает, а умноженная остаётся: $ax^n$ даёт $a\\cdot nx^{n-1}$.' },
  blocks: [
    { type: 'orig', to: 'b6', pause: true, key:{ b5: { en: 'Added constants', ru: 'Прибавленные постоянные' } } },
    {
      type: 'widget',
      title: { en: 'An added constant only lifts the curve', ru: 'Прибавленная постоянная только поднимает кривую' },
      caption: { en: 'The blue curve is $y = x^3 + c$; the dashed grey one is $y = x^3$. Change $c$ and the whole curve slides up or down, but its steepness at every $x$ stays the same: the two red and grey tangents are always parallel.', ru:'Синяя кривая — это $y = x^3 + c$, серая пунктирная — $y = x^3$. Меняйте $c$: вся кривая сдвигается вверх или вниз, но её крутизна при каждом $x$ остаётся прежней — красная и серая касательные всегда параллельны.' },
      setup(el, api) {
        let c = 5, x0 = 1.2;
        const fn = x => x * x * x;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-2.4, 2.4], y: [-12, 18], pad: { l: 40, r: 14, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'y', dy: 5, dx: 1 });
          P.clip(g);
          g.setLineDash([5, 4]);
          P.curve(g, fn, api.css('--mute'), 1.5);
          g.setLineDash([]);
          const hovC = P.inside(f.ptr) && !f.dragging && Math.abs(P.Y(fn(P.iX(f.ptr.x)) + c) - f.ptr.y) < 14;
          const lc = f.anim('c', hovC ? 1 : 0);
          P.curve(g, x => fn(x) + c, api.css('--accent'), 2.3 + 0.8 * lc);
          const sl = 3 * x0 * x0, y0 = fn(x0), run = 0.9;
          api.line(g, [P.X(x0 - run), P.Y(y0 - run * sl)], [P.X(x0 + run), P.Y(y0 + run * sl)], api.css('--mute'), 1.4, [5, 4]);
          api.line(g, [P.X(x0 - run), P.Y(y0 + c - run * sl)], [P.X(x0 + run), P.Y(y0 + c + run * sl)], api.css('--hot'), 2);
          if (Math.abs(c) >= 1) {
            const ax = P.X(x0) - 16;
            api.arrow(g, [ax, P.Y(y0)], [ax, P.Y(y0 + c)], api.css('--ink'), 1.2);
            api.text(g, (c > 0 ? '+' : '−') + Math.abs(c), ax - 6, P.Y(y0 + c / 2), api.css('--ink'), 'right', 12.5, 600);
          }
          api.circle(g, [P.X(x0), P.Y(y0)], 3.5, null, api.css('--mute'));
          g.restore();
          const K = [P.X(x0), P.Y(y0 + c)];
          const hot = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, api.css('--x'), hot);
          f.P = P; f.K = K;
          readout.innerHTML = `${api.tex('y = x^3 ' + (c < 0 ? '- ' + -c : '+ ' + c))}, &nbsp; ${api.tex('x = ' + x0.toFixed(2))}: &nbsp; ${api.L({ en: 'slope of both curves', ru: 'наклон обеих кривых' })} ${api.tex('3x^2')} = <b>${sl.toFixed(2)}</b>. &nbsp;${api.L({ en: 'The constant moved the curve but changed no slope.', ru: 'Постоянная сдвинула кривую, но не изменила ни одного наклона.' })}`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(-2, Math.min(2, f.P.iX(px))); } }] : [], { radius: 22 });
        const c1 = api.controls(el);
        c1.slider({ label: { en: 'Added constant $c$', ru: 'Прибавленная постоянная $c$' }, min: -8, max: 8, step: 1, value: c, format: v => String(v).replace('-', '−'), onInput: v => { c = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b16', skip: ['b13', 'b15'] },
    {
      type: 'widget',
      figs: ['f6'],
      title: { en: '$y = ax^2$ and the curve of its slopes', ru: '$y = ax^2$ и кривая её наклонов' },
      caption: { en: 'Above, Thompson\'s curve $y = 7x^2$ (Fig. 6); below, the derived curve $\\dfrac{dy}{dx} = 14x$ (Fig. 6a). The dots are the values of his table. The red height below is always the slope of the red tangent above. Left of the origin the curve runs downhill and the height goes negative. Change $a$ and both curves are multiplied by the same number.', ru: 'Вверху — кривая Томпсона $y = 7x^2$ (рис. 6), внизу — производная кривая $\\dfrac{dy}{dx} = 14x$ (рис. 6a). Точки — значения из его таблицы. Красная высота внизу всегда равна наклону красной касательной вверху. Левее начала координат кривая идёт под гору, и высота становится отрицательной. Измените $a$ — и обе кривые умножатся на одно и то же число.' },
      setup(el, api) {
        let a = 7, x0 = 2;
        const f = api.fig(el, (g, W, H, f) => {
          const mid = H * 0.55;
          const top = api.plot({ W, H }, { x: [-3.6, 5.6], y: [0, 190], pad: { l: 44, r: 14, t: 14, b: H - mid + 10 } });
          const bot = api.plot({ W, H }, { x: [-3.6, 5.6], y: [-50, 80], pad: { l: 44, r: 14, t: mid + 12, b: 22 } });
          if (!f.dragging && (top.inside(f.ptr) || bot.inside(f.ptr))) x0 = Math.max(-3.4, Math.min(5.4, top.iX(f.ptr.x)));
          top.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 50 });
          bot.grid(g, { xl: 'x', yl: 'dy/dx', dx: 1, dy: 25 });
          const y = x => a * x * x, d = x => 2 * a * x;
          const hot = api.css('--hot'), ink = api.css('--ink'), blue = api.css('--accent');
          top.clip(g);
          top.curve(g, y, blue, 2.3);
          for (let k = -3; k <= 5; k++) api.circle(g, [top.X(k), top.Y(y(k))], 3, null, api.alpha(ink, 0.55));
          const y0 = y(x0), s = d(x0), run = 1.1;
          api.line(g, [top.X(x0 - run), top.Y(y0 - run * s)], [top.X(x0 + run), top.Y(y0 + run * s)], hot, 2);
          api.line(g, [top.X(x0), top.Y(y0)], [top.X(x0 + 1), top.Y(y0)], api.css('--dx'), 2);
          api.line(g, [top.X(x0 + 1), top.Y(y0)], [top.X(x0 + 1), top.Y(y0 + s)], api.css('--dy'), 2);
          g.restore();
          bot.clip(g);
          bot.curve(g, d, blue, 2.3);
          for (let k = -3; k <= 5; k++) api.circle(g, [bot.X(k), bot.Y(d(k))], 3, null, api.alpha(ink, 0.55));
          const lh = f.anim('h', f.ptr.in ? 1 : 0);
          api.line(g, [bot.X(x0), bot.Y(0)], [bot.X(x0), bot.Y(s)], hot, 3 + lh);
          api.circle(g, [bot.X(x0), bot.Y(s)], 4.5, null, hot);
          g.restore();
          api.line(g, [top.X(x0), top.Y(Math.min(190, y0))], [bot.X(x0), bot.Y(Math.max(-50, Math.min(80, s)))], api.alpha(api.css('--mute'), 0.5), 1, [3, 4]);
          const fmt = v => (Math.abs(v) < 0.005 ? '0' : +v.toFixed(2) + '').replace('-', '−');
          api.text(g, fmt(s), bot.X(x0) + 8, bot.Y(Math.max(-50, Math.min(80, s))) + (s >= 0 ? -10 : 10), hot, 'left', 12.5, 600);
          const K = [top.X(x0), top.Y(Math.min(190, y0))];
          const kh = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          if (y0 <= 190) api.knob(g, K, api.css('--x'), kh);
          f.top = top; f.K = K;
          readout.innerHTML = `${api.tex('x = ' + fmt(x0))}: &nbsp; ${api.tex('y = ' + fmt(y0))}, &nbsp; ${api.L({ en: 'slope of the curve', ru: 'наклон кривой' })} ${api.tex('\\dfrac{dy}{dx} = ' + (a === 1 / 7 ? '\\tfrac{2}{7}' : 2 * a) + 'x')} = <b>${fmt(s)}</b>`;
        }, { height: 400 });
        const readout = api.readout(el);
        api.drag(f, () => f.top ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(-3.4, Math.min(5.4, f.top.iX(px))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.seg({ label: '$a$', options: [[1 / 7, '$\\tfrac{1}{7}$'], [1, '1'], [7, '7'], [8, '8']], value: 7, onChange: v => { a = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b18', key: { b18: { en: 'Multiplied constants', ru: 'Умноженные постоянные' } } },
    {
      type: 'check', id: 'const3x4',
      q: { en: 'Let $y = 3x^4 + 11$. What is $\\dfrac{dy}{dx}$ when $x = 2$?', ru: 'Пусть $y = 3x^4 + 11$. Чему равно $\\dfrac{dy}{dx}$ при $x = 2$?' },
      answer: 96,
      hint: { en: 'The $11$ vanishes; the $3$ stays in front of $4x^3$.', ru: '$11$ исчезает, а $3$ остаётся множителем перед $4x^3$.' },
      explain: { en: '$\\dfrac{dy}{dx} = 3 \\times 4x^3 = 12x^3$, and $12 \\times 8 = 96$.', ru: '$\\dfrac{dy}{dx} = 3 \\times 4x^3 = 12x^3$, и $12 \\times 8 = 96$.' },
    },
    {
      type: 'quiz',
      q: { en: 'Two curves: $y = x^2$ and $y = x^2 + 1000$. Which one is steeper at $x = 3$?', ru: 'Две кривые: $y = x^2$ и $y = x^2 + 1000$. Какая из них круче при $x = 3$?' },
      options: [
        { text: { en: 'Neither: both have slope $6$ there', ru: 'Ни одна: у обеих там наклон $6$' }, why: '' },
        { text: { en: '$y = x^2 + 1000$, because it is higher', ru: '$y = x^2 + 1000$, потому что она выше' }, why: { en: 'Being higher is not being steeper. The $1000$ lifts every point by the same amount.', ru: 'Быть выше — не значит быть круче. $1000$ поднимает каждую точку на одну и ту же величину.' } },
        { text: '$y = x^2$', why: { en: 'Adding $1000$ changes no slope, so it cannot make the other curve flatter either.', ru: 'Прибавление $1000$ не меняет ни одного наклона, значит, и пологой другую кривую сделать не может.' } },
      ],
      answer: 0,
      explain: { en: 'The added constant vanishes: both give $\\dfrac{dy}{dx} = 2x = 6$.', ru: 'Прибавленная постоянная исчезает: обе дают $\\dfrac{dy}{dx} = 2x = 6$.' },
    },
    { type: 'orig', to: 'b33', tips: { b29: { tex: '\\[ (a-b)^2 y^2 + (a + b)^2 x^2 + 2(a+b)(a-b)xy = (x^2+y^2+2xy)(a^2-b^2), \\]', html: { en: 'Since $(a+b)(a-b) = a^2 - b^2$, the $xy$ terms on both sides are the same, $2(a^2 - b^2)xy$, and cancel. Then gather $y^2$ on the left and $x^2$ on the right: \\begin{align*} (a-b)^2 - (a^2 - b^2) &= -2ab + 2b^2 = 2b(b-a), \\\\ (a^2 - b^2) - (a+b)^2 &= -2ab - 2b^2 = -2b(b+a). \\end{align*} Dividing by $2b(b-a)$ gives $y^2 = \\dfrac{a+b}{a-b}\\,x^2$.', ru: 'Так как $(a+b)(a-b) = a^2 - b^2$, члены с $xy$ в обеих частях одинаковы, $2(a^2 - b^2)xy$, и взаимно уничтожаются. Соберём $y^2$ слева, а $x^2$ справа: \\begin{align*} (a-b)^2 - (a^2 - b^2) &= -2ab + 2b^2 = 2b(b-a), \\\\ (a^2 - b^2) - (a+b)^2 &= -2ab - 2b^2 = -2b(b+a). \\end{align*} Разделив на $2b(b-a)$, получим $y^2 = \\dfrac{a+b}{a-b}\\,x^2$.' } } }, notes: { b32: { en: 'Thompson takes $\\pi = 3.14$. With a more exact $\\pi$ the three numbers are $691.2$, $1570.8$ and $2261.9$; the figure below uses the exact value.', ru: 'Томпсон берёт $\\pi = 3.14$. С более точным $\\pi$ эти три числа равны $691.2$, $1570.8$ и $2261.9$; рисунок ниже считает с точным значением.' } } },
    {
      type: 'widget',
      colors: false,
      title: { en: 'The cylinder grows by a thin shell', ru: 'Цилиндр прирастает тонкой оболочкой' },
      caption: { en: 'Make the radius $r$ grow by $dr$ and the cylinder gains a thin red shell: its area round the side is $2\\pi r h$, its thickness $dr$, so the volume grows by about $2\\pi r h \\cdot dr$. Point at the shell. Shrink $dr$ and the exact growth per inch comes down to $2\\pi r h$.', ru: 'Пусть радиус $r$ вырастет на $dr$ — цилиндр получит тонкую красную оболочку: её боковая площадь $2\\pi r h$, толщина $dr$, так что объём вырастет примерно на $2\\pi r h \\cdot dr$. Наведите на оболочку. Уменьшайте $dr$ — и точный прирост на дюйм сойдётся к $2\\pi r h$.' },
      setup(el, api) {
        let r = 5.5, h = 20, dr = 1;
        const IN = api.L({ en: 'in', ru: 'дюйм.' }), CU = api.L({ en: 'cu. in', ru: 'куб. дюйм.' });
        const f = api.fig(el, (g, W, H, f) => {
          const K = 0.28;
          const s = Math.min((W - 110) / 24, (H - 46) / (30 + 2 * 12 * K));
          const R = r + dr, cx = f.left(24 * s + 60) + 12 * s;
          const base = H - 16 - 12 * K * s, topY = base - h * s;
          const hot = api.css('--hot'), blue = api.css('--accent'), ink = api.css('--ink');
          const inShell = f.ptr.in && Math.abs(f.ptr.x - cx) > r * s - 2 && Math.abs(f.ptr.x - cx) < R * s + 4 && f.ptr.y > topY - R * s * K && f.ptr.y < base + R * s * K;
          const ls = f.anim('s', inShell ? 1 : 0);
          const body = (rad, fill, stroke, opaque) => {
            const rx = rad * s, ry = rad * s * K;
            g.beginPath();
            g.moveTo(cx - rx, topY); g.lineTo(cx - rx, base);
            g.ellipse(cx, base, rx, ry, 0, Math.PI, 0, true);
            g.lineTo(cx + rx, topY);
            g.ellipse(cx, topY, rx, ry, 0, 0, Math.PI, true);
            g.closePath();
            if (opaque) { g.fillStyle = api.css('--card'); g.fill(); }
            g.fillStyle = fill; g.fill();
            if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
          };
          const ell = (rad, fill, stroke) => {
            g.beginPath(); g.ellipse(cx, topY, rad * s, rad * s * K, 0, 0, Math.PI * 2);
            g.fillStyle = api.css('--card'); g.fill();
            g.fillStyle = fill; g.fill();
            if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1.2; g.stroke(); }
          };
          body(R, api.css('--card'), null, true);
          body(r, api.alpha(blue, 0.28), api.alpha(ink, 0.45));
          body(R, api.alpha(hot, 0.22 + 0.2 * ls), api.alpha(hot, 0.9));
          ell(R, api.alpha(hot, 0.35 + 0.25 * ls), api.alpha(hot, 0.9));
          ell(r, api.alpha(blue, 0.3), api.alpha(ink, 0.6));
          api.line(g, [cx, topY], [cx + r * s, topY], blue, 1.6);
          api.line(g, [cx + r * s, topY], [cx + R * s, topY], hot, 2.4);
          api.label(g, 'r', cx + r * s / 2, topY - 10, blue);
          if (dr * s > 10) api.label(g, 'dr', cx + (r + dr / 2) * s, topY - 12, hot, 'center', 14);
          const hx = cx + R * s + 18;
          api.dim(g, [hx, base], [hx, topY], ink, '', 1);
          api.label(g, 'h', hx + 14, (base + topY) / 2, ink);
          const V = Math.PI * r * r * h, rate = 2 * Math.PI * r * h, grow = Math.PI * (R * R - r * r) * h;
          const n = v => (+v.toFixed(1)).toLocaleString('en').replace(/,/g, api.lang === 'ru' ? '\u202f' : ',');
          readout.innerHTML = (inShell ? api.L({ en: `shell: side ${api.tex('2\\pi r h')} = ${n(rate)} sq. in, thickness ${api.tex('dr')} = ${+dr.toFixed(2)} ${IN}<br>`, ru: `оболочка: боковая площадь ${api.tex('2\\pi r h')} = ${n(rate)} кв. дюйм., толщина ${api.tex('dr')} = ${+dr.toFixed(2)} ${IN}<br>` }) : '') +
            `${api.tex('V = \\pi r^2 h')} = ${n(V)} ${CU} &nbsp; ${api.L({ en: 'exact growth', ru: 'точный прирост' })} = ${n(grow)}, ${api.L({ en: 'per inch', ru: 'на дюйм' })} ${api.tex('\\dfrac{\\Delta V}{dr}')} = <b>${n(grow / dr)}</b> &nbsp; ${api.L({ en: 'rule', ru: 'правило' })} ${api.tex('\\dfrac{dV}{dr} = 2\\pi r h')} = <b>${n(rate)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Radius $r$', ru: 'Радиус $r$' }, min: 1, max: 10, step: 0.5, value: r, format: v => `${v} ${IN}`, onInput: v => { r = v; f.redraw(); } });
        c.slider({ label: { en: 'Height $h$', ru: 'Высота $h$' }, min: 5, max: 30, step: 1, value: h, format: v => `${v} ${IN}`, onInput: v => { h = v; f.redraw(); } });
        c.slider({ label: '$dr$', min: 0.05, max: 2, step: 0.05, value: dr, format: v => `${+v.toFixed(2)} ${IN}`, onInput: v => { dr = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end', tips: { b36: { tex: { en: '\\[ \\dfrac{d\\theta}{dt} = \\dfrac{100t^3}{1000^4} = \\dfrac{t^3}{10,000,000,000}. \\]', ru: '\\[ \\dfrac{d\\theta}{dt} = \\dfrac{100t^3}{1000^4} = \\dfrac{t^3}{10\\,000\\,000\\,000}. \\]' }, html: { en: 'Differentiating $25t^4$ gives $4 × 25t^3 = 100t^3$. And $1000^4 = 10^{12}$; divided by $100$ it leaves $10^{10}$, that is $10,000,000,000$.', ru: 'Дифференцируя $25t^4$, получаем $4 × 25t^3 = 100t^3$. А $1000^4 = 10^{12}$; после деления на $100$ остаётся $10^{10}$, то есть $10\\,000\\,000\\,000$.' } } } },
    {
      type: 'check', id: 'pyro1100',
      q: { en: 'The same pyrometer, $\\dfrac{d\\theta}{dt} = \\dfrac{t^3}{10^{10}}$. How sensitive is it at $1100°$C?', ru: 'Тот же пирометр, $\\dfrac{d\\theta}{dt} = \\dfrac{t^3}{10^{10}}$. Какова его чувствительность при $1100°$C?' },
      answer: 0.1331,
      check: { tol: 0.002, rel: true },
      hint: { en: '$1100^3 = 1\\,331\\,000\\,000$.', ru: '$1100^3 = 1\\,331\\,000\\,000$.' },
      explain: { en: '$\\dfrac{1.331 \\times 10^9}{10^{10}} = 0.1331$ of a division per degree, between Thompson\'s $0.1$ at $1000°$ and $0.1728$ at $1200°$.', ru: '$\\dfrac{1.331 \\times 10^9}{10^{10}} = 0.1331$ деления на градус — между томпсоновскими $0.1$ при $1000°$ и $0.1728$ при $1200°$.' },
    },
    {
      type: 'check', id: 'carEnergy',
      q: { en: 'A car of mass $m = 1200$ kg moving at speed $v$ carries the energy $E = \\tfrac{1}{2} m v^2$ joules. At $v = 20$ m/s, how many joules does each extra metre per second add? Find $\\dfrac{dE}{dv}$.', ru: 'Автомобиль массой $m = 1200$ кг, движущийся со скоростью $v$, несёт энергию $E = \\tfrac{1}{2} m v^2$ джоулей. Сколько джоулей добавляет каждый лишний метр в секунду при $v = 20$ м/с? Найдите $\\dfrac{dE}{dv}$.' },
      answer: 24000,
      hint: { en: '$\\tfrac{1}{2}m$ is a multiplied constant; $v^2$ gives $2v$.', ru: '$\\tfrac{1}{2}m$ — умноженная постоянная; $v^2$ даёт $2v$.' },
      explain: { en: '$\\dfrac{dE}{dv} = \\tfrac{1}{2}m \\times 2v = mv = 1200 \\times 20 = 24\\,000$ J per m/s. The faster the car, the more each extra bit of speed costs.', ru: '$\\dfrac{dE}{dv} = \\tfrac{1}{2}m \\times 2v = mv = 1200 \\times 20 = 24\\,000$ Дж на м/с. Чем быстрее машина, тем дороже каждый лишний кусочек скорости.' },
    },
    {
      type: 'exercises', set: 'II',
      items: {
        3: { answer: '6x^(-1/2)' },
        5: { answer: 'a n/c z^(n-1)', placeholder: 'du/dz = …', hint: { en: 'Split it: $u = \\dfrac{a}{c}z^n - \\dfrac{1}{c}$.', ru: 'Разбейте: $u = \\dfrac{a}{c}z^n - \\dfrac{1}{c}$.' } },
        6: { answer: '2.36t', placeholder: 'dy/dt = …' },
        7: { answer: '0.000012 l', check: { rel: true }, placeholder: 'dl/dt = …', hint: { en: 'Type $l_0$ simply as $l$. Multiply out: $l_t = l_0 + 0.000012\\,l_0 t$.', ru: 'Наберите $l_0$ просто как $l$. Раскройте скобки: $l_t = l_0 + 0.000012\\,l_0 t$.' } },
        8: { answer: 'a b V^(b-1)', placeholder: 'dc/dV = …', hint: { en: 'Only the first part, the general rate. For the numbers, put $a = 0.5\\times10^{-10}$, $b = 6$ into it. ([[candle power]])', ru: 'Только первая часть, общая формула скорости. Для чисел подставьте в неё $a = 0.5\\times10^{-10}$, $b = 6$. ([[candle power]])' } },
        9: { answer: '-1/(D L^2) sqrt(g T/(pi σ))', placeholder: 'dn/dL = …', hint: { en: 'Here only the rate with respect to $L$: everything except $\\dfrac{1}{L} = L^{-1}$ is a constant multiplier.', ru: 'Здесь только скорость по $L$: всё, кроме $\\dfrac{1}{L} = L^{-1}$, — постоянный множитель.' } },
        10: { answer: '-D/t', placeholder: '(dP/dt) / (dP/dD) = …', hint: { en: '$\\dfrac{dP}{dt}$ has $3t^2$ where $P$ had $t^3$; $\\dfrac{dP}{dD}$ has $-3D^{-4}$ where $P$ had $D^{-3}$. Divide one by the other.', ru: 'В $\\dfrac{dP}{dt}$ стоит $3t^2$ там, где в $P$ было $t^3$; в $\\dfrac{dP}{dD}$ стоит $-3D^{-4}$ там, где было $D^{-3}$. Разделите одно на другое.' } },
        11: { answer: '2pi', placeholder: { en: '(a) rate of the circumference = …', ru: '(a) скорость длины окружности = …' }, hint: { en: 'Part (a) only: the circumference is $2\\pi r$.', ru: 'Только часть (a): длина окружности равна $2\\pi r$.' } },
        12: { answer: '0.000012 l/pi', check: { rel: true }, placeholder: 'dD/dT = …', hint: { en: 'The tyre\'s length round is $L = \\pi D$, so $D = \\dfrac{L}{\\pi}$. Type $l_t$ simply as $l$.', ru: 'Длина обода по окружности $L = \\pi D$, значит $D = \\dfrac{L}{\\pi}$. Наберите $l_t$ просто как $l$.' } },
      },
    },
  ],
});
}
