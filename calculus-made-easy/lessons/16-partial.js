{
Course.glossary({
  'total differential': { term: { ru: 'полный дифференциал' }, en: 'The whole change of a quantity that depends on several variables when all of them change a little: $dy = \\dfrac{\\partial y}{\\partial u}\\,du + \\dfrac{\\partial y}{\\partial v}\\,dv$, the sum of the changes each variable would cause alone.', ru: 'Всё изменение величины, зависящей от нескольких переменных, когда каждая из них немного меняется: $dy = \\dfrac{\\partial y}{\\partial u}\\,du + \\dfrac{\\partial y}{\\partial v}\\,dv$ — сумма изменений, которые вызвала бы каждая переменная в одиночку.' },
  'telpherage': { term: { ru: 'подвесная дорога' }, en: 'An overhead cable or rail line along which buckets of coal, ore or earth were carried by small electric motors; a telpherage bucket hangs from it.', ru: 'Подвесная канатная или рельсовая дорога, по которой небольшие электромоторы возили ковши с углём, рудой или землёй; ковш висит на ней.' },
  'girth': { term: { ru: 'обхват' }, en: 'The distance round a parcel, measured across its length: for a box with a $w \\times d$ cross section it is $2w + 2d$.', ru: 'Длина пути вокруг посылки поперёк её длины: для ящика с сечением $w \\times d$ это $2w + 2d$.' },
});
Course.autoterm([
  [{ en: /total differential/, ru: /полн\p{L}* дифференциал\p{L}*/u }, 'total differential'],
]);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const icoBox = body => `<svg viewBox="0 0 18 18" fill="currentColor" fill-opacity=".35">${body}</svg>`;

Course.lesson({
  id: 'ch16', num: 16, label: 'XVI', chapter: '16', minutes: 25,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'Partial Differentiation', ru: 'Частное дифференцирование' },
  summary: {
    en: 'When $y$ depends on two things at once, change one and hold the other still: that gives $\\dfrac{\\partial y}{\\partial u}$ and $\\dfrac{\\partial y}{\\partial v}$, and together they make $dy$.',
    ru: 'Когда $y$ зависит сразу от двух величин, меняйте одну и держите другую неподвижной: так получаются $\\dfrac{\\partial y}{\\partial u}$ и $\\dfrac{\\partial y}{\\partial v}$, а вместе они дают $dy$.',
  },
  blocks: [
    { type: 'orig', to: 'b6', key: { b6: { en: 'The total differential', ru: 'Полный дифференциал' } } },
    {
      type: 'widget',
      title: { en: '$y = u \\times v$ as a rectangle', ru: '$y = u \\times v$ как прямоугольник' },
      caption: {
        en: 'The blue rectangle has sides $u$ and $v$, so its area is $y$. Let only $u$ grow and $y$ gains the red strip $v\\,du$; let only $v$ grow and it gains $u\\,dv$. When both grow, $dy$ is both strips, plus the grey corner $du\\,dv$, which is a small quantity of the second order and is thrown away. The switch in the top corner chooses which side grows.',
        ru: 'Синий прямоугольник имеет стороны $u$ и $v$, так что его площадь — это $y$. Пусть растёт только $u$ — и $y$ получает красную полосу $v\\,du$; пусть растёт только $v$ — и он получает $u\\,dv$. Когда растут обе, $dy$ — это обе полосы и ещё серый малый прямоугольник $du\\,dv$, малая величина второго порядка, которую отбрасывают. Переключатель в верхнем углу выбирает, какая сторона растёт.',
      },
      setup(el, api) {
        let u = 3, v = 2, du = 0.7, dv = 0.5, mode = 'both';
        const f = api.fig(el, (g, W, H, f) => {
          const S = Math.min((W - 80) / 5.3, (H - 56) / 4.3);
          const ox = Math.max(44, f.left(3.7 * S)), oy = H - 34;
          const gu = f.anim('gu', mode === 'v' ? 0 : du), gv = f.anim('gv', mode === 'u' ? 0 : dv);
          const R = (x, y, w, h) => [ox + x * S, oy - (y + h) * S, w * S, h * S];
          const pieces = [
            { k: 'base', r: R(0, 0, u, v), col: '--accent', a: 0.14 },
            { k: 'su', r: R(u, 0, gu, v), col: '--hot', a: 0.32 },
            { k: 'sv', r: R(0, v, u, gv), col: '--hot', a: 0.32 },
            { k: 'c', r: R(u, v, gu, gv), col: '--mute', a: 0.45 },
          ];
          let hov = null;
          if (f.ptr.in && !f.dragging && !f.nearHandle) pieces.forEach(p => { if (p.r[2] > 1 && p.r[3] > 1 && api.inRect(f.ptr, p.r[0], p.r[1], p.r[2], p.r[3])) hov = p.k; });
          pieces.forEach(p => {
            if (p.r[2] < 0.5 || p.r[3] < 0.5) return;
            const lift = f.anim('h' + p.k, hov === p.k ? 1 : 0);
            g.fillStyle = api.alpha(api.css(p.col), p.a + 0.2 * lift);
            g.fillRect(p.r[0], p.r[1] - 2 * lift, p.r[2], p.r[3]);
            g.strokeStyle = api.alpha(api.css('--ink'), 0.5); g.lineWidth = 1;
            g.strokeRect(p.r[0], p.r[1] - 2 * lift, p.r[2], p.r[3]);
          });
          api.span(g, [ox, oy], [ox + u * S, oy], api.css('--x'), 'u', 6);
          api.span(g, [ox, oy], [ox, oy - v * S], api.css('--y'), 'v', 6, -1);
          if (gu * S > 2) api.span(g, [ox + u * S, oy], [ox + (u + gu) * S, oy], api.css('--dx'), gu * S > 18 ? 'du' : null, 6);
          if (gv * S > 2) api.span(g, [ox, oy - v * S], [ox, oy - (v + gv) * S], api.css('--dy'), gv * S > 16 ? 'dv' : null, 6, -1);
          const area = { base: ['u\\,v', u * v], su: ['v\\,du', v * gu], sv: ['u\\,dv', u * gv], c: ['du\\,dv', gu * gv] };
          if (hov) {
            const p = pieces.find(q => q.k === hov);
            api.text(g, `${area[hov][0].replace('\\,', '·')} = ${area[hov][1].toFixed(2)}`, p.r[0] + p.r[2] / 2, p.r[1] - 12, api.css('--ink'), 'center', 12.5, 600);
          }
          const K0 = [ox + u * S, oy - v * S], K1 = [ox + (u + gu) * S, oy - (v + gv) * S];
          const h0 = f.anim('k0', f.active === 'uv' || (!f.dragging && api.near(f.ptr, K0[0], K0[1], 18)) ? 1 : 0);
          const h1 = f.anim('k1', f.active === 'd' || (!f.dragging && api.near(f.ptr, K1[0], K1[1], 18)) ? 1 : 0);
          api.knob(g, K0, api.css('--x'), h0);
          if (gu > 0.02 || gv > 0.02) api.knob(g, K1, api.css('--dx'), h1);
          f.S = S; f.ox = ox; f.oy = oy; f.K0 = K0; f.K1 = K1;
          const n = x => x.toFixed(2);
          const U = mode === 'v' ? 0 : du, V = mode === 'u' ? 0 : dv;
          readout.innerHTML = mode === 'u'
            ? `${api.L({ en: '$v$ held constant:', ru: '$v$ постоянно:' }).replace(/\$([^$]+)\$/g, (m, s) => api.tex(s))} ${api.tex('dy_v = v\\,du')} = ${n(v)} × ${n(du)} = <b>${n(v * du)}</b>`
            : mode === 'v'
              ? `${api.L({ en: '$u$ held constant:', ru: '$u$ постоянно:' }).replace(/\$([^$]+)\$/g, (m, s) => api.tex(s))} ${api.tex('dy_u = u\\,dv')} = ${n(u)} × ${n(dv)} = <b>${n(u * dv)}</b>`
              : `${api.tex('v\\,du + u\\,dv')} = ${n(v * U)} + ${n(u * V)} = <b>${n(v * U + u * V)}</b> &nbsp; ${api.L({ en: 'exact growth', ru: 'точный прирост' })} = <b>${n((u + U) * (v + V) - u * v)}</b> &nbsp;(${api.tex('du\\,dv')} = ${n(U * V)})`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.S ? [
          { x: f.K1[0], y: f.K1[1], set: (px, py) => {
            f.active = 'd';
            if (mode !== 'v') du = clamp((px - f.ox) / f.S - u, 0.05, 1.2);
            if (mode !== 'u') dv = clamp((f.oy - py) / f.S - v, 0.05, 1.2);
          } },
          { x: f.K0[0], y: f.K0[1], set: (px, py) => { f.active = 'uv'; u = clamp((px - f.ox) / f.S, 1, 4); v = clamp((f.oy - py) / f.S, 0.8, 3); } },
        ] : [], { radius: 20 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        api.toggle(f, {
          options: [
            ['u', icoBox('<rect x="2" y="5" width="9" height="11" rx="1"/><rect x="12" y="5" width="4" height="11" rx="1" fill-opacity="1"/>'), { en: 'Only u grows', ru: 'Растёт только u' }],
            ['v', icoBox('<rect x="2" y="7" width="12" height="9" rx="1"/><rect x="2" y="2" width="12" height="4" rx="1" fill-opacity="1"/>'), { en: 'Only v grows', ru: 'Растёт только v' }],
            ['both', icoBox('<rect x="2" y="7" width="10" height="9" rx="1"/><rect x="13" y="7" width="3" height="9" rx="1" fill-opacity="1"/><rect x="2" y="2" width="10" height="4" rx="1" fill-opacity="1"/>'), { en: 'Both grow', ru: 'Растут обе' }],
          ],
          value: 'both', onChange: m => { mode = m; f.redraw(); },
        });
      },
    },
    {
      type: 'quiz',
      q: { en: 'For $y = u \\times v$, what do you do to find $\\dfrac{\\partial y}{\\partial u}$?', ru: 'Что нужно сделать для $y = u \\times v$, чтобы найти $\\dfrac{\\partial y}{\\partial u}$?' },
      options: [
        { text: { en: 'Treat $v$ as a constant and differentiate with respect to $u$', ru: 'Считать $v$ постоянной и дифференцировать по $u$' }, why: '' },
        { text: { en: 'Treat $u$ as a constant and differentiate with respect to $v$', ru: 'Считать $u$ постоянной и дифференцировать по $v$' }, why: { en: 'That gives $\\dfrac{\\partial y}{\\partial v} = u$, the other partial.', ru: 'Так получится $\\dfrac{\\partial y}{\\partial v} = u$ — другой частный коэффициент.' } },
        { text: { en: 'Let both change and add up the changes', ru: 'Дать меняться обеим и сложить изменения' }, why: { en: 'That builds the total differential $dy$, not one partial coefficient.', ru: 'Так строится полный дифференциал $dy$, а не один частный коэффициент.' } },
      ],
      answer: 0,
      explain: { en: 'Hold $v$ still: $y$ is then just a constant times $u$, and $\\dfrac{\\partial y}{\\partial u} = v$.', ru: 'Держите $v$ неподвижной: тогда $y$ — просто постоянная, умноженная на $u$, и $\\dfrac{\\partial y}{\\partial u} = v$.' },
    },
    { type: 'orig', to: 'b8' },
    {
      type: 'build', id: 'partial-y',
      q: { en: 'Let $z = x^3y^2 + 4xy$. Hold $x$ constant and differentiate with respect to $y$. What is $\\dfrac{\\partial z}{\\partial y}$?', ru: 'Пусть $z = x^3y^2 + 4xy$. Считая $x$ постоянной, продифференцируйте по $y$. Чему равно $\\dfrac{\\partial z}{\\partial y}$?' },
      answer: '2x^3 y + 4x',
      placeholder: '∂z/∂y = …',
      hint: { en: 'With $x$ fixed, $x^3$ and $4x$ are plain constant multipliers.', ru: 'При постоянном $x$ множители $x^3$ и $4x$ — просто постоянные.' },
      explain: { en: '$\\dfrac{\\partial z}{\\partial y} = 2x^3y + 4x$. For comparison, $\\dfrac{\\partial z}{\\partial x} = 3x^2y^2 + 4y$.', ru: '$\\dfrac{\\partial z}{\\partial y} = 2x^3y + 4x$. Для сравнения, $\\dfrac{\\partial z}{\\partial x} = 3x^2y^2 + 4y$.' },
    },
    {
      type: 'check', id: 'temp-east',
      q: { en: 'The temperature on a metal plate is $T = 20 + 3x^2 - xy + 2y$ degrees, with $x$ and $y$ in centimetres. A tiny bug sits at $x = 1$, $y = 2$ and walks in the direction of growing $x$. How many degrees per centimetre does its temperature rise, that is, what is $\\dfrac{\\partial T}{\\partial x}$ there?', ru: 'Температура металлической пластинки равна $T = 20 + 3x^2 - xy + 2y$ градусов, где $x$ и $y$ — в сантиметрах. Крошечный жучок сидит в точке $x = 1$, $y = 2$ и ползёт в сторону растущего $x$. На сколько градусов на сантиметр растёт его температура, то есть чему там равно $\\dfrac{\\partial T}{\\partial x}$?' },
      answer: 4,
      hint: { en: 'Hold $y$ at $2$: $\\dfrac{\\partial T}{\\partial x} = 6x - y$.', ru: 'Держите $y$ равным $2$: $\\dfrac{\\partial T}{\\partial x} = 6x - y$.' },
      explain: { en: '$6 \\times 1 - 2 = 4$ degrees per centimetre. Walking in the direction of growing $y$ instead, the rise would be $\\dfrac{\\partial T}{\\partial y} = -x + 2 = 1$.', ru: '$6 \\times 1 - 2 = 4$ градуса на сантиметр. А в сторону растущего $y$ рост был бы $\\dfrac{\\partial T}{\\partial y} = -x + 2 = 1$.' },
    },
    { type: 'orig', to: 'b11', notes: { b9: { en: 'Thompson writes $\\log_\\epsilon x$ for the natural logarithm, which today is written $\\ln x$; his $\\epsilon$ is the number $e = 2.718\\ldots$', ru: 'Томпсон пишет $\\log_\\epsilon x$ для натурального логарифма, который сегодня обозначают $\\ln x$; его $\\epsilon$ — это число $e = 2.718\\ldots$' } } },
    {
      type: 'check', id: 'cyl-dv',
      q: { en: 'A can is a cylinder with $V = \\pi r^2 h$, radius $r = 5$ cm and height $h = 10$ cm. In the press the radius grows by $dr = 0.1$ cm while the height shrinks by $0.2$ cm, so $dh = -0.2$. Use the total differential to estimate the change of volume $dV$, in cubic centimetres.', ru: 'Банка — цилиндр с $V = \\pi r^2 h$, радиусом $r = 5$ см и высотой $h = 10$ см. Под прессом радиус растёт на $dr = 0.1$ см, а высота уменьшается на $0.2$ см, так что $dh = -0.2$. Оцените по полному дифференциалу изменение объёма $dV$ в кубических сантиметрах.' },
      answer: 5 * Math.PI,
      hint: { en: '$dV = \\dfrac{\\partial V}{\\partial r}\\,dr + \\dfrac{\\partial V}{\\partial h}\\,dh = 2\\pi r h\\,dr + \\pi r^2\\,dh$.', ru: '$dV = \\dfrac{\\partial V}{\\partial r}\\,dr + \\dfrac{\\partial V}{\\partial h}\\,dh = 2\\pi r h\\,dr + \\pi r^2\\,dh$.' },
      explain: { en: '$2\\pi \\times 50 \\times 0.1 - \\pi \\times 25 \\times 0.2 = 10\\pi - 5\\pi = 5\\pi \\approx 15.7$. Widening wins over squashing. The exact change is $\\pi(5.1^2 \\times 9.8 - 250) \\approx 15.4$; the small difference is the second-order bits.', ru: '$2\\pi \\times 50 \\times 0.1 - \\pi \\times 25 \\times 0.2 = 10\\pi - 5\\pi = 5\\pi \\approx 15.7$. Расширение пересиливает сплющивание. Точное изменение $\\pi(5.1^2 \\times 9.8 - 250) \\approx 15.4$; маленькая разница — это кусочки второго порядка.' },
    },
    { type: 'orig', to: 'b13' },
    {
      type: 'widget',
      title: { en: 'Two shapes running apart', ru: 'Две формы разбегаются' },
      caption: {
        en: 'Here $F$ is a smooth hump and $f$ a pointed one, both drawn dashed; the blue curve is $y = F(x+at) + f(x-at)$. Move the time $t$: the hump $F$ slides to the left and $f$ to the right, both at speed $a$, and neither changes its shape. Any $F$ and $f$ do this, which is why this equation describes waves on a string, sound and light. Point at the graph to read the three heights.',
        ru: 'Здесь $F$ — плавный горб, а $f$ — острый, оба нарисованы пунктиром; синяя кривая — это $y = F(x+at) + f(x-at)$. Двигайте время $t$: горб $F$ уезжает влево, а $f$ — вправо, оба со скоростью $a$, и ни один не меняет формы. Так ведут себя любые $F$ и $f$, поэтому это уравнение описывает волны на струне, звук и свет. Наведите на график, чтобы прочесть три высоты.',
      },
      setup(el, api) {
        let t = 0, a = 1;
        const F = w => Math.exp(-w * w);
        const fp = v => 0.7 * Math.max(0, 1 - Math.abs(v) / 1.4);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-9, 9], y: [-0.3, 2], pad: { l: 30, r: 14, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 3, dy: 1 });
          P.clip(g);
          const yF = x => F(x + a * t), yf = x => fp(x - a * t), ys = x => yF(x) + yf(x);
          g.setLineDash([5, 4]);
          P.curve(g, yF, api.css('--mute'), 1.5);
          P.curve(g, yf, api.css('--mute'), 1.5);
          g.setLineDash([]);
          P.curve(g, ys, api.css('--accent'), 2.6);
          if (a * t > 0.4) {
            api.arrow(g, [P.X(-a * t) + 14, P.Y(1.35)], [P.X(-a * t) - 16, P.Y(1.35)], api.css('--hot'), 2);
            api.arrow(g, [P.X(a * t) - 14, P.Y(1.05)], [P.X(a * t) + 16, P.Y(1.05)], api.css('--hot'), 2);
            api.label(g, 'F', P.X(-a * t), P.Y(1.6), api.css('--mute'), 'center', 15);
            api.label(g, 'f', P.X(a * t), P.Y(1.3), api.css('--mute'), 'center', 15);
          }
          const on = P.inside(f.ptr);
          const al = f.anim('guide', on ? 1 : 0);
          if (al > 0.01 && on) f.gx = P.iX(f.ptr.x);
          if (al > 0.01 && f.gx !== undefined) {
            const x = f.gx;
            g.globalAlpha = al;
            api.line(g, [P.X(x), P.pad.t], [P.X(x), P.pad.t + P.H], api.css('--line'), 1);
            api.line(g, [P.X(x) - 3, P.Y(0)], [P.X(x) - 3, P.Y(yF(x))], api.css('--hot'), 3);
            api.line(g, [P.X(x) + 3, P.Y(yF(x))], [P.X(x) + 3, P.Y(ys(x))], api.alpha(api.css('--hot'), 0.55), 3);
            api.circle(g, [P.X(x), P.Y(ys(x))], 4, null, api.css('--accent'));
            api.text(g, `F = ${yF(x).toFixed(2)}, f = ${yf(x).toFixed(2)}, y = ${ys(x).toFixed(2)}`, clamp(P.X(x), P.pad.l + 80, P.pad.l + P.W - 80), P.pad.t + 8, api.css('--ink'), 'center', 12);
            g.globalAlpha = 1;
          }
          g.restore();
          readout.innerHTML = `${api.tex('y = F(x + at) + f(x - at)')}, &nbsp;${api.tex('at = ' + (a * t).toFixed(2))}: ${api.L({ en: 'each shape has moved this far, one each way', ru: 'каждая форма сдвинулась на столько, в разные стороны' })}`;
        }, { height: 280 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Time $t$', ru: 'Время $t$' }, min: 0, max: 7, step: 0.05, value: t, format: v => v.toFixed(2), onInput: v => { t = v; f.redraw(); } });
        c.slider({ label: { en: 'Speed $a$', ru: 'Скорость $a$' }, min: 0.5, max: 1.5, step: 0.05, value: a, format: v => v.toFixed(2), onInput: v => { a = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b20', key: { b17: { en: 'Both slopes zero', ru: 'Оба наклона равны нулю' } }, tips: {
      b16: { tex: "\\begin{align*} P &amp;= (15-x)(15-y)(x+y-15) \\\\ &amp;= xy^2 + x^2y - 15x^2 - 15y^2 - 45xy + 450x + 450y - 3375. \\end{align*}", html: {
        en: 'Multiply out step by step. First $(15-x)(15-y) = 225 - 15x - 15y + xy$. Then multiply each of these four terms by $(x + y - 15)$: \\begin{align*} 225(x+y-15) &= 225x + 225y - 3375 \\\\ -15x(x+y-15) &= -15x^2 - 15xy + 225x \\\\ -15y(x+y-15) &= -15xy - 15y^2 + 225y \\\\ xy(x+y-15) &= x^2y + xy^2 - 15xy \\end{align*} Adding up: $-15xy$ three times makes $-45xy$, and $225x$ twice makes $450x$ (likewise $450y$).',
        ru: 'Раскрываем скобки по шагам. Сначала $(15-x)(15-y) = 225 - 15x - 15y + xy$. Затем умножаем каждое из этих четырёх слагаемых на $(x + y - 15)$: \\begin{align*} 225(x+y-15) &= 225x + 225y - 3375 \\\\ -15x(x+y-15) &= -15x^2 - 15xy + 225x \\\\ -15y(x+y-15) &= -15xy - 15y^2 + 225y \\\\ xy(x+y-15) &= x^2y + xy^2 - 15xy \\end{align*} Складываем: трижды $-15xy$ дают $-45xy$, а дважды $225x$ — $450x$ (так же и $450y$).',
      } },
      b19: { tex: "\\[ P = (15-x)^2 (2x-15) = 2x^3 - 75x^2 + 900x - 3375. \\]", html: {
        en: 'With $y = x$: $(15-x)(15-y)$ becomes $(15-x)^2$, and $x + y - 15$ becomes $2x - 15$. Multiplying out: \\begin{align*} (15-x)^2 &= 225 - 30x + x^2, \\\\ (225 - 30x + x^2)(2x - 15) &= 450x - 3375 - 60x^2 + 450x + 2x^3 - 15x^2 \\\\ &= 2x^3 - 75x^2 + 900x - 3375. \\end{align*} And $6x^2 - 150x + 900 = 6(x^2 - 25x + 150) = 6(x - 10)(x - 15)$, which is zero at $x = 10$ and at $x = 15$.',
        ru: 'При $y = x$ произведение $(15-x)(15-y)$ становится $(15-x)^2$, а $x + y - 15$ — это $2x - 15$. Раскрываем скобки: \\begin{align*} (15-x)^2 &= 225 - 30x + x^2, \\\\ (225 - 30x + x^2)(2x - 15) &= 450x - 3375 - 60x^2 + 450x + 2x^3 - 15x^2 \\\\ &= 2x^3 - 75x^2 + 900x - 3375. \\end{align*} А $6x^2 - 150x + 900 = 6(x^2 - 25x + 150) = 6(x - 10)(x - 15)$, что обращается в нуль при $x = 10$ и при $x = 15$.',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'The string triangle on a map', ru: 'Треугольник из бечёвки на карте' },
      caption: {
        en: 'A string $30$ long is cut into $x$, $y$ and $30 - x - y$ to make a triangle (drawn in the empty corner). Each point of the map is one choice of $x$ and $y$; the darker the blue, the larger the area $A$. The red lines are the two slices through the blue point: along one only $x$ changes, along the other only $y$. The small graphs below show $A$ along each slice, and the red tangents have slopes $\\dfrac{\\partial A}{\\partial x}$ and $\\dfrac{\\partial A}{\\partial y}$. Where both tangents lie flat, the area is greatest.',
        ru: 'Бечёвку длиной $30$ режут на куски $x$, $y$ и $30 - x - y$ и складывают из них треугольник (он нарисован в пустом углу). Каждая точка карты — один выбор $x$ и $y$; чем темнее синий, тем больше площадь $A$. Красные прямые — два среза через синюю точку: вдоль одного меняется только $x$, вдоль другого только $y$. Маленькие графики внизу показывают $A$ вдоль каждого среза, а наклоны красных касательных — это $\\dfrac{\\partial A}{\\partial x}$ и $\\dfrac{\\partial A}{\\partial y}$. Там, где обе касательные лежат горизонтально, площадь наибольшая.',
      },
      setup(el, api) {
        let x0 = 12.5, y0 = 7;
        const Pf = (x, y) => (15 - x) * (15 - y) * (x + y - 15);
        const Ar = (x, y) => (x < 15 && y < 15 && x + y > 15 ? Math.sqrt(15 * Math.max(0, Pf(x, y))) : 0);
        const AMAX = Math.sqrt(1875), h = 1e-4;
        const f = api.fig(el, (g, W, H, f) => {
          const side = Math.min(W - 60, H - 190, 330);
          const l = 40 + Math.max(0, (W - 60 - side) / 2);
          const M = api.plot(f, { x: [0, 15], y: [0, 15], pad: { l, r: W - l - side, t: 14, b: H - 14 - side } });
          const N = 45, cw = side / N, acc = api.css('--accent');
          for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
            const A = Ar((i + 0.5) * 15 / N, (j + 0.5) * 15 / N);
            if (A <= 0) continue;
            g.fillStyle = api.alpha(acc, 0.05 + 0.06 * Math.floor(A / AMAX * 7.999));
            g.fillRect(M.X(i * 15 / N), M.Y((j + 1) * 15 / N), cw + 0.6, cw + 0.6);
          }
          api.line(g, [M.X(0), M.Y(15)], [M.X(15), M.Y(0)], api.css('--mute'), 1, [4, 4]);
          M.grid(g, { xl: 'x', yl: 'y', dx: 5, dy: 5 });
          const sy = M.pad.t + side + 40, half = W / 2;
          const S1 = api.plot(f, { x: [0, 15], y: [0, 50], pad: { l: 30, r: W - half + 8, t: sy, b: 24 } });
          const S2 = api.plot(f, { x: [0, 15], y: [0, 50], pad: { l: half + 26, r: 12, t: sy, b: 24 } });
          const hs1 = f.anim('s1', S1.inside(f.ptr) ? 1 : 0), hs2 = f.anim('s2', S2.inside(f.ptr) ? 1 : 0);
          const hot = api.css('--hot');
          api.line(g, [M.X(15 - y0), M.Y(y0)], [M.X(15), M.Y(y0)], api.alpha(hot, 0.6 + 0.4 * hs1), 1.5 + 1.5 * hs1);
          api.line(g, [M.X(x0), M.Y(15 - x0)], [M.X(x0), M.Y(15)], api.alpha(hot, 0.6 + 0.4 * hs2), 1.5 + 1.5 * hs2);
          const a = x0, b = y0, c = 30 - x0 - y0;
          const Cx = (c * c + b * b - a * a) / (2 * c), Cy = Math.sqrt(Math.max(0, b * b - Cx * Cx));
          const bx = M.X(0.7), bs = M.X(7.2) - M.X(0.7), by = M.Y(0.7), k = bs / 15;
          const minX = Math.min(0, Cx), wd = Math.max(c, Cx) - minX;
          const T = (X, Y) => [bx + (bs - wd * k) / 2 + (X - minX) * k, by - Y * k];
          const tA = T(0, 0), tB = T(c, 0), tC = T(Cx, Cy);
          g.beginPath(); g.moveTo(tA[0], tA[1]); g.lineTo(tB[0], tB[1]); g.lineTo(tC[0], tC[1]); g.closePath();
          g.fillStyle = api.alpha(acc, 0.18); g.fill(); g.strokeStyle = api.css('--ink'); g.lineWidth = 1.4; g.stroke();
          const mid = (p, q, dx, dy) => [(p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy];
          const lb = mid(tB, tC, 9, -4), la = mid(tA, tC, -9, -4);
          api.label(g, 'x', lb[0], lb[1], api.css('--ink'), 'left', 14);
          api.label(g, 'y', la[0], la[1], api.css('--ink'), 'right', 14);
          const A0 = Ar(x0, y0);
          const sx = (Ar(x0 + h, y0) - Ar(x0 - h, y0)) / (2 * h), syy = (Ar(x0, y0 + h) - Ar(x0, y0 - h)) / (2 * h);
          [[S1, 'x', y0, sx, x0, X => Ar(X, y0), 15 - y0, { en: `y held at ${y0.toFixed(1)}`, ru: `y постоянно, ${y0.toFixed(1)}` }],
           [S2, 'y', x0, syy, y0, Y => Ar(x0, Y), 15 - x0, { en: `x held at ${x0.toFixed(1)}`, ru: `x постоянно, ${x0.toFixed(1)}` }]].forEach(([S, name, , slope, at, fn, from, ttl], i) => {
            S.grid(g, { xl: name, yl: i ? '' : 'A', dx: 5, dy: 20 });
            api.text(g, api.L(ttl), S.pad.l + S.W / 2, S.pad.t - 12, api.css('--mute'), 'center', 11.5, 500);
            S.clip(g);
            S.curve(g, fn, acc, 2.2, from + 1e-6, 15 - 1e-6);
            const hv = i ? hs2 : hs1;
            api.line(g, [S.X(at - 2), S.Y(A0 - 2 * slope)], [S.X(at + 2), S.Y(A0 + 2 * slope)], hot, 2 + hv);
            g.restore();
            api.circle(g, [S.X(at), S.Y(A0)], 4, null, acc);
          });
          const K = [M.X(x0), M.Y(y0)];
          const hk = f.anim('k', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0);
          api.knob(g, K, acc, hk);
          f.M = M; f.K = K;
          const flat = Math.abs(sx) < 0.15 && Math.abs(syy) < 0.15;
          readout.innerHTML = `${api.L({ en: 'sides', ru: 'стороны' })} ${x0.toFixed(1)}, ${y0.toFixed(1)}, ${c.toFixed(1)} &nbsp; ${api.tex('A')} = <b>${A0.toFixed(2)}</b> &nbsp; ${api.tex('\\dfrac{\\partial A}{\\partial x}')} = <b>${sx.toFixed(2).replace('-', '−')}</b>, &nbsp;${api.tex('\\dfrac{\\partial A}{\\partial y}')} = <b>${syy.toFixed(2).replace('-', '−')}</b>` + (flat ? ` &nbsp; ${api.L({ en: 'both are zero: the largest triangle, with all three sides equal', ru: 'оба равны нулю: наибольший треугольник, все три стороны равны' })}` : '');
        }, { height: 500 });
        const readout = api.readout(el);
        api.drag(f, () => f.M ? [{ x: f.K[0], y: f.K[1], set: (px, py) => {
          let x = clamp(f.M.iX(px), 1, 14.6), y = clamp(f.M.iY(py), 1, 14.6);
          if (x + y < 15.6) { const d = (15.6 - x - y) / 2; x += d; y += d; }
          x = Math.round(clamp(x, 1, 14.6) * 10) / 10; y = Math.round(clamp(y, 1, 14.6) * 10) / 10;
          if (Math.hypot(x - 10, y - 10) < 0.3) { x = 10; y = 10; }
          x0 = x; y0 = y;
        } }] : [], { radius: 24 });
      },
    },
    {
      type: 'quiz',
      q: { en: 'On the map of a hill, you stand on its very top. What are $\\dfrac{\\partial h}{\\partial x}$ and $\\dfrac{\\partial h}{\\partial y}$ of the height $h$ there?', ru: 'Вы стоите на самой вершине холма. Чему там равны $\\dfrac{\\partial h}{\\partial x}$ и $\\dfrac{\\partial h}{\\partial y}$ высоты $h$?' },
      options: [
        { text: { en: 'Both zero', ru: 'Оба равны нулю' }, why: '' },
        { text: { en: 'Only one of them needs to be zero', ru: 'Нулю достаточно быть одному из них' }, why: { en: 'Halfway up a ridge running east–west, the east slope is zero but you can still climb north.', ru: 'На середине склона хребта, идущего с востока на запад, наклон к востоку равен нулю, но к северу ещё можно подниматься.' } },
        { text: { en: 'Both negative', ru: 'Оба отрицательны' }, why: { en: 'Then stepping back towards smaller $x$ and $y$ would take you higher, so this is not the top.', ru: 'Тогда шаг назад, к меньшим $x$ и $y$, поднял бы вас выше, и это не вершина.' } },
      ],
      answer: 0,
      explain: { en: 'At the top the ground is level in every direction, so both slices are flat at once. That is the condition Thompson writes as $\\dfrac{\\partial P}{\\partial x} = 0$ and $\\dfrac{\\partial P}{\\partial y} = 0$.', ru: 'На вершине земля горизонтальна во все стороны, поэтому оба среза плоские одновременно. Это и есть условие, которое Томпсон пишет как $\\dfrac{\\partial P}{\\partial x} = 0$ и $\\dfrac{\\partial P}{\\partial y} = 0$.' },
    },
    { type: 'orig', to: 'b23', tips: {
      b23: { tex: "\\[ x = \\sqrt[3]{2V}. \\]", html: {
        en: 'Where the cube root comes from: with $y = x$ the depth is $\\frac{V}{x^2}$, so $S = x^2 + \\frac{2V}{x} + \\frac{2V}{x} = x^2 + \\frac{4V}{x}$. Setting $2x - \\frac{4V}{x^2} = 0$ and multiplying by $\\frac{x^2}{2}$ gives $x^3 = 2V$, so $x = \\sqrt[3]{2V}$.',
        ru: 'Откуда кубический корень: при $y = x$ глубина равна $\\frac{V}{x^2}$, так что $S = x^2 + \\frac{2V}{x} + \\frac{2V}{x} = x^2 + \\frac{4V}{x}$. Приравняв $2x - \\frac{4V}{x^2}$ нулю и умножив на $\\frac{x^2}{2}$, получаем $x^3 = 2V$, то есть $x = \\sqrt[3]{2V}$.',
      } },
    } },
    {
      type: 'check', id: 'box32',
      q: { en: 'An open steel tank (no lid) with a rectangular base must hold $32$ cubic metres. Using the result above, how long should it be, in metres, to use the least steel?', ru: 'Открытый стальной бак (без крышки) с прямоугольным дном должен вмещать $32$ кубических метра. Какой длины, по полученному выше результату, он должен быть, чтобы стали ушло меньше всего?' },
      answer: 4,
      hint: { en: '$x = y = \\sqrt[3]{2V}$.', ru: '$x = y = \\sqrt[3]{2V}$.' },
      explain: { en: '$\\sqrt[3]{64} = 4$: the base is $4$ by $4$ and the depth is $\\dfrac{32}{16} = 2$, half the width. The surface is $16 + 4 \\times 8 = 48$ square metres.', ru: '$\\sqrt[3]{64} = 4$: дно $4$ на $4$, глубина $\\dfrac{32}{16} = 2$, половина ширины. Площадь стенок и дна $16 + 4 \\times 8 = 48$ квадратных метров.' },
    },
    {
      type: 'exercises', set: 'XV',
      items: {
        1: { answer: 'x^2 - 6x^2 y - 2y^2', placeholder: '∂/∂x = …', hint: { en: 'Here type the coefficient with respect to $x$. Thompson\'s printed answer starts with $x^3$, a misprint: $\\dfrac{x^3}{3}$ gives $x^2$. The one with respect to $y$ is $\\tfrac{1}{3} - 2x^3 - 4xy$.', ru: 'Здесь введите коэффициент по $x$. Ответ Томпсона начинается с $x^3$ — это опечатка: $\\dfrac{x^3}{3}$ даёт $x^2$. Коэффициент по $y$ равен $\\tfrac{1}{3} - 2x^3 - 4xy$.' } },
        2: { answer: '2xyz + y^2 z + z^2 y + 2x y^2 z^2', placeholder: '∂/∂x = …', hint: { en: 'Type the one with respect to $x$; the other two follow by symmetry.', ru: 'Введите коэффициент по $x$; два других получаются по симметрии.' } },
        3: { answer: '(x+y+z-a-b-c)/r', placeholder: '∂r/∂x + ∂r/∂y + ∂r/∂z = …', hint: { en: 'The exercise asks for the sum of the three first partials (and then of the second ones). Differentiate $r^2$: $2r\\,\\dfrac{\\partial r}{\\partial x} = 2(x-a)$, so $\\dfrac{\\partial r}{\\partial x} = \\dfrac{x-a}{r}$. Answer in terms of $r$.', ru: 'В упражнении спрашивается сумма трёх первых частных производных (а затем вторых). Продифференцируйте $r^2$: $2r\\,\\dfrac{\\partial r}{\\partial x} = 2(x-a)$, так что $\\dfrac{\\partial r}{\\partial x} = \\dfrac{x-a}{r}$. Ответ выразите через $r$.' } },
        4: { answer: 'u^v ln(u)', placeholder: '∂y/∂v = …', hint: { en: 'Type the part that multiplies $dv$. With $u$ fixed, $u^v$ is an exponential in $v$: its coefficient is $u^v \\ln u$.', ru: 'Введите множитель при $dv$. При постоянном $u$ выражение $u^v$ — показательная функция от $v$: её коэффициент $u^v \\ln u$.' } },
        5: { answer: '3u^2 sin(v)', placeholder: '∂y/∂u = …', hint: { en: 'Type the part of $dy$ that multiplies $du$ for the first one, $y = u^3 \\sin v$.', ru: 'Введите множитель при $du$ в $dy$ для первого выражения, $y = u^3 \\sin v$.' } },
        6: { answer: '3k^(1/3)', placeholder: 'x + y + z = …', hint: { en: 'Put $z = \\dfrac{k}{xy}$ and set both partials of $x + y + \\dfrac{k}{xy}$ to zero: you get $x = y = z = \\sqrt[3]{k}$. Type the sum there. For positive quantities it is in fact the smallest sum, not the largest: with $k = 1$, $4 + \\tfrac{1}{2} + \\tfrac{1}{2} = 5$ is more than $3$.', ru: 'Положите $z = \\dfrac{k}{xy}$ и приравняйте нулю обе частные производные от $x + y + \\dfrac{k}{xy}$: получится $x = y = z = \\sqrt[3]{k}$. Введите сумму в этой точке. Для положительных величин это на самом деле наименьшая сумма, а не наибольшая: при $k = 1$ сумма $4 + \\tfrac{1}{2} + \\tfrac{1}{2} = 5$ больше $3$.' } },
        7: { answer: '-1/2', placeholder: 'x = y = …', hint: { en: '$\\dfrac{\\partial u}{\\partial x} = 1 + 2y$ and $\\dfrac{\\partial u}{\\partial y} = 2x + 1$. Strictly, this point is a saddle, like a mountain pass: $u$ rises in some directions and falls in others.', ru: '$\\dfrac{\\partial u}{\\partial x} = 1 + 2y$ и $\\dfrac{\\partial u}{\\partial y} = 2x + 1$. Строго говоря, эта точка — седло, как горный перевал: в одних направлениях $u$ растёт, в других убывает.' } },
        8: { answer: 2, placeholder: 'V = …', hint: { en: 'Type the volume in cubic feet for case (a). The [[girth]] of a box $w$ wide and $d$ deep is $2w + 2d$. For case (b) the radius is $\\dfrac{2}{\\pi}$ feet, which is $7.64$ inches (the printed $7.46$ has two digits swapped), and the volume is $\\dfrac{8}{\\pi} \\approx 2.55$ cubic feet.', ru: 'Введите объём в кубических футах для случая (а). [[girth|Обхват]] ящика шириной $w$ и глубиной $d$ равен $2w + 2d$. В случае (б) радиус $\\dfrac{2}{\\pi}$ фута, то есть $7.64$ дюйма (в напечатанном $7.46$ переставлены цифры), а объём $\\dfrac{8}{\\pi} \\approx 2.55$ кубического фута.' } },
        9: { answer: 'pi/3', placeholder: { en: 'each part = …', ru: 'каждая часть = …' }, hint: { en: 'With parts $x$, $y$ and $\\pi - x - y$, the partials of $\\sin x \\sin y \\sin(x+y)$ vanish when $x = y$.', ru: 'При частях $x$, $y$ и $\\pi - x - y$ частные производные от $\\sin x \\sin y \\sin(x+y)$ обращаются в нуль при $x = y$.' } },
        10: { answer: 1, placeholder: 'x = y = …', hint: { en: '$\\dfrac{\\partial u}{\\partial x} = \\dfrac{e^{x+y}}{xy}\\left(1 - \\dfrac{1}{x}\\right)$.', ru: '$\\dfrac{\\partial u}{\\partial x} = \\dfrac{e^{x+y}}{xy}\\left(1 - \\dfrac{1}{x}\\right)$.' } },
        11: { answer: '1/2', placeholder: 'x = …', hint: { en: '$\\dfrac{\\partial u}{\\partial x} = 2 - \\dfrac{1}{x}$ and $\\dfrac{\\partial u}{\\partial y} = 1 - \\dfrac{2}{y}$.', ru: '$\\dfrac{\\partial u}{\\partial x} = 2 - \\dfrac{1}{x}$ и $\\dfrac{\\partial u}{\\partial y} = 1 - \\dfrac{2}{y}$.' } },
        12: { answer: '(2V)^(1/3)', placeholder: { en: 'length = …', ru: 'длина = …' }, hint: { en: 'A [[telpherage]] bucket. Let the equal sides be $s$, the angle between them $\\theta$ and the length $l$: $V = \\tfrac{1}{2}s^2 l \\sin\\theta$, and the iron is $2sl + s^2\\sin\\theta$. Type the length in terms of $V$.', ru: 'Ковш [[telpherage|подвесной дороги]]. Пусть равные стороны $s$, угол между ними $\\theta$, длина $l$: $V = \\tfrac{1}{2}s^2 l \\sin\\theta$, а железа уходит $2sl + s^2\\sin\\theta$. Введите длину через $V$.' } },
      },
    },
  ],
});
}
