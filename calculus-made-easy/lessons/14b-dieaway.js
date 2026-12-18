{
Course.glossary({
  'condenser': { term: { ru: 'конденсатор' }, en: 'The old name for a <b>capacitor</b>: two conducting plates kept apart by an insulator, which store electric charge. Its capacity $K$ is measured in farads.', ru: 'Две проводящие пластины, разделённые изолятором, которые накапливают электрический заряд. В английском его раньше называли condenser, теперь capacitor. Ёмкость $K$ измеряют в фарадах.' },
  'electromotive force': { term: { ru: 'электродвижущая сила' }, en: 'The old name for the voltage of a source, such as a battery, that drives a current round a circuit; measured in volts.', ru: 'Напряжение источника, например батареи, которое гонит ток по цепи; измеряется в вольтах.' },
});
Course.autoterm([
  [{ en: /condenser/i, ru: /конденсатор\p{L}*/iu }, 'condenser'],
  [{ en: /electromotive force/i, ru: /электродвижущ\p{L}* сил\p{L}*/iu }, 'electromotive force'],
]);

const falling = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2.5 3 C5 11, 9 14, 15.5 15"/></svg>';
const rising = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2.5 15 C5 7, 9 4, 15.5 3"/></svg>';

Course.lesson({
  id: 'ch14b', num: 14.5, label: '', chapter: '14b', minutes: 25,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'The Die-away Curve', ru: 'Кривая затухания' },
  summary: {
    en: 'When something dies away at a rate proportional to what is left, it follows $y = b\\epsilon^{-t/T}$, and the time-constant $T$ says how fast.',
    ru: 'Когда что-то убывает со скоростью, пропорциональной тому, что осталось, оно следует закону $y = b\\epsilon^{-t/T}$, а постоянная времени $T$ говорит, как быстро.',
  },
  blocks: [
    { type: 'orig', to: 'b3', skip: ['b2'], key: { b3: { en: 'The die-away curve', ru: 'Кривая затухания' } }, tips: {
      b3: { tex: 'p=\\epsilon^{-a}', html: {
        en: '$\\log_\\epsilon p = -a$ says just this: $\\epsilon$ raised to the power $-a$ gives $p$. Then \\[ bp^x = b\\bigl(\\epsilon^{-a}\\bigr)^x = b\\epsilon^{-ax}, \\] because a power of a power multiplies the indices.',
        ru: '$\\log_\\epsilon p = -a$ означает ровно это: $\\epsilon$ в степени $-a$ даёт $p$. Тогда \\[ bp^x = b\\bigl(\\epsilon^{-a}\\bigr)^x = b\\epsilon^{-ax}, \\] потому что при возведении степени в степень показатели перемножаются.',
      } },
    } },
    {
      type: 'widget',
      figs: ['f42'],
      title: { en: 'Each ordinate a fixed fraction of the one before', ru: 'Каждая ордината — постоянная доля предыдущей' },
      caption: {
        en: 'Thompson\'s staircase, with $b = 1$: at each step along $x$ the height is multiplied by the same proper fraction $p$, and the red drops are what is lost on the way. The blue curve $y = b\\epsilon^{-ax}$ with $a = -\\log_\\epsilon p$ passes through every corner. Point at a step to see its numbers. The drops shrink as the curve gets lower, because each is the same fraction of the height it falls from.',
        ru: 'Лестница Томпсона при $b = 1$: на каждом шаге по $x$ высота умножается на одну и ту же правильную дробь $p$, а красные ступеньки — то, что теряется по пути. Синяя кривая $y = b\\epsilon^{-ax}$, где $a = -\\log_\\epsilon p$, проходит через все углы. Наведите на ступеньку, чтобы увидеть её числа. Чем ниже кривая, тем меньше ступеньки: каждая — одна и та же доля высоты, с которой она падает.',
      },
      setup(el, api) {
        let p = 0.75;
        const N = 6;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, N + 0.5], y: [0, 1.12], pad: { l: 42, r: 16, t: 14, b: 30 } });
          P.grid(g, { dx: 1, dy: 0.25, xl: 'x', yl: 'y' });
          const ink = api.css('--ink'), hot = api.css('--hot'), mute = api.css('--mute'), acc = api.css('--accent');
          const hk = P.inside(f.ptr) && !f.dragging && !f.nearHandle ? Math.floor(P.iX(f.ptr.x)) : -1;
          for (let k = 1; k <= N; k++) api.line(g, [P.X(k), P.Y(0)], [P.X(k), P.Y(Math.pow(p, k))], mute, 1, [4, 4]);
          for (let k = 0; k < N; k++) {
            const y0 = Math.pow(p, k), y1 = y0 * p;
            const lift = f.anim('s' + k, hk === k ? 1 : 0);
            g.fillStyle = api.alpha(hot, 0.07 + 0.2 * lift);
            g.fillRect(P.X(k), P.Y(y0), P.X(k + 1) - P.X(k), P.Y(y1) - P.Y(y0));
            api.line(g, [P.X(k), P.Y(y0)], [P.X(k + 1), P.Y(y0)], ink, 1.2);
            api.line(g, [P.X(k + 1), P.Y(y0)], [P.X(k + 1), P.Y(y1)], hot, 2.2 + lift);
          }
          P.curve(g, x => Math.pow(p, x), acc, 2.4, 0, N + 0.3);
          api.knob(g, [P.X(1), P.Y(p)], acc, f.anim('k', f.dragging || f.nearHandle ? 1 : 0));
          f.P = P;
          const a = -Math.log(p);
          let s = api.L({ en: 'each ordinate is', ru: 'каждая ордината равна' }) + ` <b>${p.toFixed(2)}</b> ` + api.L({ en: 'of the one before', ru: 'от предыдущей' }) + `, &nbsp; ${api.tex('a = -\\log_\\epsilon p = ' + a.toFixed(3))}, &nbsp; ${api.tex('y = \\epsilon^{-' + a.toFixed(3) + 'x}')}`;
          if (hk >= 0 && hk < N) {
            const y0 = Math.pow(p, hk), y1 = y0 * p;
            s += `<br>${api.tex('x = ' + hk)}: ${api.tex('y = ' + y0.toFixed(4))} &nbsp;→&nbsp; ${api.tex('x = ' + (hk + 1))}: ${api.tex('y = ' + y1.toFixed(4))}; &nbsp;` + api.L({ en: 'the drop', ru: 'спуск' }) + ` ${(y0 - y1).toFixed(4)} = <b>${Math.round((1 - p) * 100)}%</b> ` + api.L({ en: 'of the height', ru: 'высоты' });
          }
          readout.innerHTML = s;
        }, { height: 300 });
        const readout = api.readout(el);
        let sl;
        api.drag(f, () => f.P ? [{ x: f.P.X(1), y: f.P.Y(p), set: (px, py) => { p = Math.max(0.3, Math.min(0.95, f.P.iY(py))); sl.set(p); } }] : [], { radius: 22 });
        const c = api.controls(el);
        sl = c.slider({ label: '$p$', min: 0.3, max: 0.95, step: 0.01, value: p, format: v => (+v).toFixed(2), onInput: v => { p = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b8' },
    {
      type: 'widget',
      title: { en: 'The slope is always $-a$ times the height', ru: 'Наклон всегда равен высоте, умноженной на $-a$' },
      caption: {
        en: 'The blue height is $y$; the red line is the tangent at that point. Wherever the point is, the tangent comes down to the axis exactly $T = \\dfrac{1}{a}$ further along (the red stretch), because the slope is $-ay$: height divided by slope is always $\\dfrac{1}{a}$. Point anywhere on the curve to see the same thing there in grey. Change $a$ and every tangent changes together.',
        ru: 'Синяя высота — это $y$, красная прямая — касательная в этой точке. Где бы ни была точка, касательная спускается к оси ровно на $T = \\dfrac{1}{a}$ дальше (красный отрезок), потому что наклон равен $-ay$: высота, делённая на наклон, всегда равна $\\dfrac{1}{a}$. Наведите на любое место кривой — серым покажется то же самое там. Измените $a$ — и все касательные изменятся вместе.',
      },
      setup(el, api) {
        let a = 0.6, x0 = 1.2;
        const XM = 6;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, XM], y: [0, 1.12], pad: { l: 42, r: 16, t: 14, b: 30 } });
          P.grid(g, { dx: 1, dy: 0.25, xl: 'x', yl: 'y' });
          const hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute');
          const T = 1 / a, y0 = Math.exp(-a * x0);
          P.clip(g);
          P.curve(g, x => Math.exp(-a * x), acc, 2.4);
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const hx = Math.max(0, Math.min(XM, P.iX(f.ptr.x))), hy = Math.exp(-a * hx);
            const gh = f.anim('ghost', 1);
            g.globalAlpha = 0.7 * gh;
            api.line(g, [P.X(hx), P.Y(0)], [P.X(hx), P.Y(hy)], mute, 1, [2, 3]);
            api.line(g, [P.X(hx), P.Y(hy)], [P.X(hx + T), P.Y(0)], mute, 1.5, [5, 4]);
            api.line(g, [P.X(hx), P.Y(0) - 1], [P.X(hx + T), P.Y(0) - 1], mute, 3);
            api.circle(g, [P.X(hx), P.Y(hy)], 4, null, mute);
            g.globalAlpha = 1;
          } else f.anim('ghost', 0);
          api.line(g, [P.X(x0), P.Y(0)], [P.X(x0), P.Y(y0)], acc, 2.2);
          api.line(g, [P.X(x0 - 0.6), P.Y(y0 + 0.6 * a * y0)], [P.X(x0 + T), P.Y(0)], hot, 2);
          api.line(g, [P.X(x0), P.Y(0) - 1.5], [P.X(x0 + T), P.Y(0) - 1.5], hot, 3.5);
          g.restore();
          const tx = (P.X(x0) + Math.min(P.X(x0 + T), P.pad.l + P.W)) / 2;
          api.label(g, 'T', tx, P.Y(0) - 13, hot);
          api.label(g, 'y', P.X(x0) - 9, P.Y(y0 / 2), acc, 'right');
          api.knob(g, [P.X(x0), P.Y(y0)], acc, f.anim('k', f.dragging || f.nearHandle ? 1 : 0));
          f.P = P;
          readout.innerHTML = `${api.tex('y = ' + y0.toFixed(3))}, &nbsp; ${api.L({ en: 'slope', ru: 'наклон' })} ${api.tex('\\dfrac{dy}{dx} = ' + (-a * y0).toFixed(3))} = ${api.tex('-ay')} &nbsp;&nbsp; ` + api.L({ en: 'the tangent reaches the axis', ru: 'касательная доходит до оси' }) + ` ${api.tex('T = \\dfrac{1}{a} = ' + T.toFixed(2))} ` + api.L({ en: 'further on, wherever the point is', ru: 'дальше, где бы ни была точка' });
        }, { height: 300 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.P.X(x0), y: f.P.Y(Math.exp(-a * x0)), set: px => { x0 = Math.max(0, Math.min(4.5, f.P.iX(px))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: '$a$', min: 0.3, max: 1.5, step: 0.05, value: a, format: v => (+v).toFixed(2), onInput: v => { a = v; f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'On the die-away curve $y = b\\epsilon^{-ax}$, point A is at height $2$ and point B, further along, at height $1$. How do the slopes at A and B compare?', ru: 'На кривой затухания $y = b\\epsilon^{-ax}$ точка A находится на высоте $2$, а точка B, дальше по кривой, на высоте $1$. Как соотносятся наклоны в A и в B?' },
      options: [
        { text: { en: 'The curve is twice as steep at A', ru: 'В A кривая вдвое круче' }, why: '' },
        { text: { en: 'They are the same', ru: 'Они одинаковы' }, why: { en: 'Only a straight line has the same slope everywhere. Here $\\dfrac{dy}{dx} = -ay$ depends on $y$.', ru: 'Одинаковый наклон всюду бывает только у прямой. Здесь $\\dfrac{dy}{dx} = -ay$ зависит от $y$.' } },
        { text: { en: 'The curve is twice as steep at B', ru: 'В B кривая вдвое круче' }, why: { en: 'The curve gets flatter as it gets lower, not steeper.', ru: 'Чем ниже кривая, тем она положе, а не круче.' } },
      ],
      answer: 0,
      explain: { en: 'The slope is $-ay$: proportional to the height. Twice the height, twice the slope, whatever $a$ and $b$ are.', ru: 'Наклон равен $-ay$, то есть пропорционален высоте. Вдвое выше — вдвое круче, каковы бы ни были $a$ и $b$.' },
    },
    { type: 'orig', to: 'b20', key: { b9: { en: 'The time-constant', ru: 'Постоянная времени' } }, notes: { b16: {
      en: 'Thompson means the whole bracket here: when $t$ is very large, $\\epsilon^{-\\frac{Rt}{L}}$ itself shrinks to $0$, so $1 - \\epsilon^{-\\frac{Rt}{L}}$ becomes $1$.',
      ru: 'Томпсон имеет здесь в виду всю скобку: при очень большом $t$ сам член $\\epsilon^{-\\frac{Rt}{L}}$ становится $0$, а $1 - \\epsilon^{-\\frac{Rt}{L}}$ становится $1$.',
    } } },
    {
      type: 'widget',
      title: { en: 'The time-constant: every step of $T$ takes the same fraction', ru: 'Постоянная времени: каждый шаг $T$ отнимает одну и ту же долю' },
      caption: {
        en: 'Two of Thompson\'s examples: the hot body $72°$ above its surroundings with $T = 20$ minutes, and (switch at the top right) the current $C = 10 - 10\\epsilon^{-t/0.01}$ with $T = 0.01$ second. Point at a dashed line to read the value after $T$, $2T$, $3T$…: each step of $T$ leaves $\\dfrac{1}{\\epsilon} = 0.368$ of the change still to come. The grey dashed line keeps the starting slope; at that rate the whole change would be over in exactly one time-constant.',
        ru: 'Два примера Томпсона: горячее тело на $72°$ теплее окружающих предметов при $T = 20$ минутам и (переключатель вверху справа) ток $C = 10 - 10\\epsilon^{-t/0.01}$ при $T = 0.01$ секунды. Наведите на пунктирную линию, чтобы прочесть значение через $T$, $2T$, $3T$…: каждый шаг $T$ оставляет $\\dfrac{1}{\\epsilon} = 0.368$ от изменения, которое ещё впереди. Серая пунктирная прямая сохраняет начальный наклон: с такой скоростью всё изменение закончилось бы ровно за одну постоянную времени.',
      },
      setup(el, api) {
        const modes = {
          cool: { T: 20, end: 0, start: 72, xr: [0, 100], yr: [0, 80], dx: 20, dy: 20, yl: 'θ' },
          cur: { T: 0.01, end: 10, start: 0, xr: [0, 0.05], yr: [0, 11], dx: 0.01, dy: 2, yl: 'C' },
        };
        let mode = 'cool', u = 1;
        const val = (m, t) => m.end + (m.start - m.end) * Math.exp(-t / m.T);
        const f = api.fig(el, (g, W, H, f) => {
          const m = modes[mode];
          const P = api.plot(f, { x: m.xr, y: m.yr, pad: { l: 44, r: 18, t: 16, b: 32 } });
          P.grid(g, { dx: m.dx, dy: m.dy, xl: 't', yl: m.yl });
          const hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute'), ink = api.css('--ink');
          P.clip(g);
          if (m.end) api.line(g, [P.X(0), P.Y(m.end)], [P.X(m.xr[1]), P.Y(m.end)], mute, 1, [3, 4]);
          api.line(g, [P.X(0), P.Y(m.start)], [P.X(m.T), P.Y(m.end)], mute, 1.4, [6, 4]);
          let hk = 0;
          for (let k = 1; k <= 5; k++) {
            const t = k * m.T, v = val(m, t);
            const near = f.ptr.in && !f.dragging && !f.nearHandle && Math.abs(f.ptr.x - P.X(t)) < 10;
            if (near) hk = k;
            const lift = f.anim('m' + k, near ? 1 : 0);
            api.line(g, [P.X(t), P.Y(0)], [P.X(t), P.Y(v)], api.alpha(mute, 0.55 + 0.45 * lift), 1 + lift, [4, 4]);
          }
          P.curve(g, t => val(m, t), acc, 2.4);
          g.restore();
          for (let k = 1; k <= 5; k++) {
            const t = k * m.T, v = val(m, t);
            api.text(g, k === 1 ? 'T' : k + 'T', P.X(t), P.Y(v) - 12, hk === k ? ink : mute, 'center', 12, hk === k ? 700 : 500);
          }
          if (hk) {
            const t = hk * m.T, v = val(m, t), left = Math.exp(-hk);
            api.text(g, `${v.toFixed(mode === 'cool' ? 1 : 2)}${mode === 'cool' ? '°' : ''}  (${(100 * (mode === 'cool' ? left : 1 - left)).toFixed(1)}%)`, P.X(t) + 8, P.Y(v) + (mode === 'cool' ? -28 : 18), ink, 'left', 12, 600);
          }
          const t = u * m.T, v = val(m, t);
          api.line(g, [P.X(t), P.Y(0)], [P.X(t), P.Y(v)], hot, 2);
          api.knob(g, [P.X(t), P.Y(v)], hot, f.anim('k', f.dragging || f.nearHandle ? 1 : 0));
          f.P = P;
          const e = Math.exp(-u);
          readout.innerHTML = mode === 'cool'
            ? `${api.tex('t = ' + t.toFixed(1))} ${api.L({ en: 'min', ru: 'мин' })}, &nbsp; ${api.tex('\\dfrac{t}{T} = ' + u.toFixed(2))}, &nbsp; ${api.tex('\\epsilon^{-t/T} = ' + e.toFixed(4))}: &nbsp; ${api.tex('\\theta = 72° \\times ' + e.toFixed(4) + ' = ')} <b>${v.toFixed(2)}°</b>`
            : `${api.tex('t = ' + t.toFixed(4))} ${api.L({ en: 's', ru: 'с' })}, &nbsp; ${api.tex('\\dfrac{t}{T} = ' + u.toFixed(2))}, &nbsp; ${api.tex('\\epsilon^{-t/T} = ' + e.toFixed(4))}: &nbsp; ${api.tex('C = 10 - 10 \\times ' + e.toFixed(4) + ' = ')} <b>${v.toFixed(3)}</b>`;
        }, { height: 310 });
        const readout = api.readout(el);
        const setT = px => { const m = modes[mode]; u = Math.max(0, Math.min(m.xr[1] / m.T, f.P.iX(px) / m.T)); };
        api.drag(f, () => {
          if (!f.P) return [];
          const m = modes[mode], t = u * m.T;
          return [{ x: f.P.X(t), y: f.P.Y(val(m, t)), set: px => setT(px) }];
        }, { radius: 22, onEmpty: (x, y) => { if (f.P && f.P.inside({ in: true, x, y })) setT(x); } });
        api.toggle(f, {
          options: [['cool', falling, { en: 'A hot body cooling', ru: 'Остывающее тело' }], ['cur', rising, { en: 'A current rising', ru: 'Нарастающий ток' }]],
          value: mode, onChange: v => { mode = v; f.redraw(); },
        });
        const c = api.controls(el);
        c.button({ label: { en: 'Thompson\'s example', ru: 'Пример Томпсона' }, onClick: () => { u = mode === 'cool' ? 3 : 0.1; f.redraw(); } });
      },
    },
    {
      type: 'build', id: 'halfT',
      q: {
        en: 'A body cools with a time-constant of $T = 20$ minutes. How long does it take for its excess of temperature to fall to half? Build the expression; the book does the arithmetic.',
        ru: 'Тело остывает с постоянной времени $T = 20$ минут. За какое время превышение его температуры упадёт вдвое? Соберите выражение — считать будет книга.',
      },
      answer: '20 ln(2)',
      printAnswer: '$20\\log_\\epsilon 2 \\approx 13.9$',
      hint: { en: 'Solve $\\epsilon^{-t/20} = \\frac{1}{2}$. Take logarithms: $\\dfrac{t}{20} = \\log_\\epsilon 2$. Type <b>ln</b> for $\\log_\\epsilon$.', ru: 'Решите $\\epsilon^{-t/20} = \\frac{1}{2}$. Прологарифмируйте: $\\dfrac{t}{20} = \\log_\\epsilon 2$. Для $\\log_\\epsilon$ наберите <b>ln</b>.' },
      explain: { en: 'About $13.9$ minutes. Halving always takes $T\\log_\\epsilon 2 \\approx 0.69\\,T$, from whatever height you start.', ru: 'Около $13.9$ минуты. Уменьшение вдвое всегда занимает $T\\log_\\epsilon 2 \\approx 0.69\\,T$, с какой бы высоты ни начать.' },
    },
    { type: 'orig', to: 'end', notes: {
      b23: {
        en: 'Here $\\log$ is the common logarithm, to base $10$, read from printed tables: $\\log 0.5 = -0.3010$ and $\\log\\epsilon = 0.4343$. With the natural logarithm it is one step: $l = \\dfrac{\\log_\\epsilon 2}{0.02} = 34.66$.',
        ru: 'Здесь $\\log$ — десятичный логарифм, по основанию $10$, взятый из таблиц: $\\log 0.5 = -0.3010$ и $\\log\\epsilon = 0.4343$. С натуральным логарифмом это один шаг: $l = \\dfrac{\\log_\\epsilon 2}{0.02} = 34.66$.',
      },
      b25: {
        en: 'What Thompson calls the “mean life” is today called the <b>half-life</b>, $\\dfrac{\\log_\\epsilon 2}{\\lambda}$. “Mean life” now means $\\dfrac{1}{\\lambda}$, the time-constant. “Radium A” is the old name of polonium-218, whose half-life is about $3.1$ minutes.',
        ru: 'То, что Томпсон называет «средней жизнью», сегодня называют <b>периодом полураспада</b>, $\\dfrac{\\log_\\epsilon 2}{\\lambda}$. «Средним временем жизни» теперь называют $\\dfrac{1}{\\lambda}$, то есть постоянную времени. «Радий A» — старое название полония-218, период полураспада которого около $3.1$ минуты.',
      },
    } },
    {
      type: 'check', id: 'soup',
      q: {
        en: 'A bowl of soup is $70°$ hotter than the room. Ten minutes later it is $40°$ hotter. If the excess dies away as $\\epsilon^{-at}$, how many minutes after the start will the soup be only $10°$ hotter than the room?',
        ru: 'Тарелка супа на $70°$ горячее комнаты. Через десять минут она горячее на $40°$. Если превышение затухает как $\\epsilon^{-at}$, через сколько минут от начала суп будет горячее комнаты всего на $10°$?',
      },
      answer: 34.772,
      hint: { en: 'First find $a$ from $40 = 70\\,\\epsilon^{-10a}$. Then solve $10 = 70\\,\\epsilon^{-at}$ for $t$.', ru: 'Сначала найдите $a$ из $40 = 70\\,\\epsilon^{-10a}$. Затем решите $10 = 70\\,\\epsilon^{-at}$ относительно $t$.' },
      explain: { en: '$a = \\dfrac{\\log_\\epsilon 1.75}{10} = 0.0560$ per minute, and $t = \\dfrac{\\log_\\epsilon 7}{a} \\approx 34.8$ minutes. The first $30°$ go in ten minutes; the next $30°$ take another twenty-five.', ru: '$a = \\dfrac{\\log_\\epsilon 1.75}{10} = 0.0560$ в минуту, и $t = \\dfrac{\\log_\\epsilon 7}{a} \\approx 34.8$ минуты. Первые $30°$ уходят за десять минут, а следующие $30°$ — ещё за двадцать пять.' },
    },
    {
      type: 'check', id: 'dose',
      q: {
        en: 'A patient is given $400$ mg of a medicine. The body clears it at a rate proportional to the amount still in the blood, and after $3$ hours $250$ mg are left. How many milligrams are left after $8$ hours?',
        ru: 'Больному дали $400$ мг лекарства. Организм выводит его со скоростью, пропорциональной количеству, которое ещё осталось в крови, и через $3$ часа осталось $250$ мг. Сколько миллиграммов останется через $8$ часов?',
      },
      answer: 114.22,
      hint: { en: 'In $3$ hours the amount is multiplied by $\\dfrac{250}{400} = 0.625$. In $8$ hours it is multiplied by $0.625^{8/3}$.', ru: 'За $3$ часа количество умножается на $\\dfrac{250}{400} = 0.625$. За $8$ часов — на $0.625^{8/3}$.' },
      explain: { en: '$400 \\times 0.625^{8/3} \\approx 114$ mg. You never need $a$ itself: equal times multiply by equal fractions.', ru: '$400 \\times 0.625^{8/3} \\approx 114$ мг. Само $a$ даже не понадобилось: за равные времена количество умножается на равные доли.' },
    },
    {
      type: 'quiz',
      q: { en: 'After three time-constants, roughly how much of the original quantity is left?', ru: 'Сколько примерно останется от исходной величины через три постоянные времени?' },
      options: [
        { text: { en: 'About $5\\%$', ru: 'Около $5\\%$' }, why: '' },
        { text: { en: 'Nothing: it has all died away', ru: 'Ничего: всё уже затухло' }, why: { en: 'A die-away curve never quite reaches zero; each time-constant only takes away the same fraction of what is left.', ru: 'Кривая затухания никогда не доходит до нуля: каждая постоянная времени отнимает лишь одну и ту же долю остатка.' } },
        { text: { en: 'A third', ru: 'Треть' }, why: { en: 'A third is nearly what is left after <i>one</i> time-constant: $\\dfrac{1}{\\epsilon} = 0.368$.', ru: 'Около трети остаётся через <i>одну</i> постоянную времени: $\\dfrac{1}{\\epsilon} = 0.368$.' } },
      ],
      answer: 0,
      explain: { en: '$\\epsilon^{-3} = 0.0498$: Thompson\'s $72°$ body is down to $3.6°$ after $60$ minutes.', ru: '$\\epsilon^{-3} = 0.0498$: тело Томпсона, бывшее на $72°$ теплее, через $60$ минут теплее лишь на $3.6°$.' },
    },
    {
      type: 'widget',
      colors: false,
      title: { en: 'Three curves that look alike (Exercises XIII, No. 4)', ru: 'Три похожие кривые (упражнения XIII, № 4)' },
      caption: {
        en: 'The three curves of exercise 4 with $a = 100$ and $b = 30$: (i) blue, (ii) red, (iii) black. Point along the graph to read all three at the same $x$. Switch to their slopes at the top right, as exercise 11 of the next chapter asks: near $x = 0$ curves (i) and (ii) start equally steep, near $x = 30$ curves (i) and (iii) have the same height, and far out every slope dies away.',
        ru: 'Три кривые из упражнения 4 при $a = 100$ и $b = 30$: (i) синяя, (ii) красная, (iii) чёрная. Ведите указатель по графику, чтобы прочесть все три при одном и том же $x$. Переключитесь на их наклоны вверху справа, как просит упражнение 11 следующей главы: около $x = 0$ кривые (i) и (ii) начинаются одинаково круто, около $x = 30$ у кривых (i) и (iii) одинаковая высота, а вдали все наклоны затухают.',
      },
      setup(el, api) {
        let view = 'y';
        const A = 100, B = 30, XM = 200;
        const cs = [
          { y: x => A * x / (x + B), d: x => A * B / ((x + B) * (x + B)), col: '--accent', n: '(i)' },
          { y: x => A * (1 - Math.exp(-x / B)), d: x => A / B * Math.exp(-x / B), col: '--hot', n: '(ii)' },
          { y: x => A * 2 / Math.PI * Math.atan(x / B), d: x => A * 2 / Math.PI * B / (B * B + x * x), col: '--ink', n: '(iii)' },
        ];
        const f = api.fig(el, (g, W, H, f) => {
          const sl = view === 'd';
          const P = api.plot(f, { x: [0, XM], y: sl ? [0, 3.6] : [0, 106], pad: { l: 44, r: 34, t: 16, b: 32 } });
          P.grid(g, { dx: 50, dy: sl ? 1 : 25, xl: 'x', yl: sl ? 'dy/dx' : 'y' });
          const hov = P.inside(f.ptr) && !f.dragging;
          const xs = hov ? Math.max(0, Math.min(XM, P.iX(f.ptr.x))) : 30;
          const gl = f.anim('g', hov ? 1 : 0);
          api.line(g, [P.X(xs), P.Y(0)], [P.X(xs), P.pad.t], api.alpha(api.css('--mute'), 0.5 + 0.4 * gl), 1, [4, 4]);
          cs.forEach(c => P.curve(g, sl ? c.d : c.y, api.css(c.col), 2.2, 0, XM));
          if (!sl) cs.forEach(c => api.text(g, c.n, P.X(XM) + 4, P.Y(c.y(XM)), api.css(c.col), 'left', 11.5, 600));
          cs.forEach(c => api.circle(g, [P.X(xs), P.Y((sl ? c.d : c.y)(xs))], 4 + gl, api.css('--bg'), api.css(c.col), 1.5));
          readout.innerHTML = `${api.tex('x = ' + xs.toFixed(0))}: &nbsp; ` + cs.map(c => `<span style="color:${api.css(c.col)}">${c.n}</span> ${api.tex((sl ? '\\dfrac{dy}{dx} = ' : 'y = ') + (sl ? c.d(xs).toFixed(3) : c.y(xs).toFixed(1)))}`).join(' &nbsp; ');
        }, { height: 300 });
        const readout = api.readout(el);
        api.toggle(f, {
          options: [['y', rising, { en: 'The curves', ru: 'Кривые' }], ['d', falling, { en: 'Their slopes', ru: 'Их наклоны' }]],
          value: view, onChange: v => { view = v; f.redraw(); },
        });
      },
    },
    {
      type: 'exercises', set: 'XIII',
      items: {
        2: { answer: '24/ln(2)', check: { tol: 0.002, rel: true }, placeholder: 'T = …', hint: { en: 'After $24$ minutes the factor $\\epsilon^{-t/T}$ is $\\frac{1}{2}$, so $\\dfrac{24}{T} = \\log_\\epsilon 2$. This field checks $T$; for the second part solve $\\epsilon^{-t/T} = 0.01$.', ru: 'Через $24$ минуты множитель $\\epsilon^{-t/T}$ равен $\\frac{1}{2}$, значит, $\\dfrac{24}{T} = \\log_\\epsilon 2$. Это поле проверяет $T$; для второй части решите $\\epsilon^{-t/T} = 0.01$.' } },
        5: { answer: 'x^x (1 + ln(x))', hint: { en: 'Take logarithms first: $\\log_\\epsilon y = x\\log_\\epsilon x$, then differentiate both sides. This field checks part (a).', ru: 'Сначала прологарифмируйте: $\\log_\\epsilon y = x\\log_\\epsilon x$, затем продифференцируйте обе части. Это поле проверяет часть (a).' } },
        6: { answer: 'ln(2)/5', check: { tol: 0.02, rel: true }, placeholder: 't = …', hint: { en: 'Solve $0.5 = \\epsilon^{-5t}$. Thorium A is today\'s polonium-216.', ru: 'Решите $0.5 = \\epsilon^{-5t}$. Торий A — это нынешний полоний-216.' } },
        7: { answer: '20 e^(-2.5)', check: { tol: 0.003, rel: true }, placeholder: 'V = …', hint: { en: '$KR = 4 \\times 10^{-6} \\times 10\\,000 = 0.04$ second. This field checks (a), $t = 0.1$.', ru: '$KR = 4 \\times 10^{-6} \\times 10\\,000 = 0.04$ секунды. Это поле проверяет (a), $t = 0.1$.' } },
        8: { answer: 'ln(1.25)/600', check: { tol: 0.01, rel: true }, placeholder: 'μ = …', hint: { en: 'Ten minutes is $600$ seconds: $16 = 20\\,\\epsilon^{-600\\mu}$. This field checks $\\mu$.', ru: 'Десять минут — это $600$ секунд: $16 = 20\\,\\epsilon^{-600\\mu}$. Это поле проверяет $\\mu$.' } },
        9: { answer: 'e^(-0.456)', check: { tol: 0.005, rel: true }, placeholder: 'i / i₀ = …', hint: { en: '$\\beta l = 0.0114 \\times 40 = 0.456$. Give the fraction $\\dfrac{i}{i_0}$: $63.4\\%$ is $0.634$.', ru: '$\\beta l = 0.0114 \\times 40 = 0.456$. Введите долю $\\dfrac{i}{i_0}$: $63.4\\%$ — это $0.634$.' } },
        10: { answer: 'ln(760/199.2)/10', check: { tol: 0.01, rel: true }, placeholder: 'k = …', hint: { en: 'For $10$ km: $199.2 = 760\\,\\epsilon^{-10k}$. This field checks $k$ at $10$ km.', ru: 'Для $10$ км: $199.2 = 760\\,\\epsilon^{-10k}$. Это поле проверяет $k$ для $10$ км.' } },
        11: { answer: '1/e', check: { tol: 0.002 }, placeholder: 'x = …', hint: { en: 'From exercise 5, $\\dfrac{dy}{dx} = x^x(1 + \\log_\\epsilon x)$. When is it zero?', ru: 'Из упражнения 5: $\\dfrac{dy}{dx} = x^x(1 + \\log_\\epsilon x)$. Когда он равен нулю?' } },
        12: { answer: 'e', check: { tol: 0.002 }, placeholder: 'x = …', hint: { en: '$\\log_\\epsilon y = \\dfrac{\\log_\\epsilon x}{x}$. Differentiate and set the result to zero.', ru: '$\\log_\\epsilon y = \\dfrac{\\log_\\epsilon x}{x}$. Продифференцируйте и приравняйте результат нулю.' } },
        13: { answer: 'ln(a)', placeholder: 'x = …', hint: { en: '$\\log_\\epsilon y = \\log_\\epsilon x + \\dfrac{\\log_\\epsilon a}{x}$.', ru: '$\\log_\\epsilon y = \\log_\\epsilon x + \\dfrac{\\log_\\epsilon a}{x}$.' } },
      },
    },
  ],
});
}
