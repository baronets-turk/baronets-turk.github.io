{
const fitPlot = (api, f, xr, yr, pad) => {
  const p = Object.assign({ l: 40, r: 16, t: 16, b: 30 }, pad || {});
  const Wp = f.W - p.l - p.r, Hp = f.H - p.t - p.b;
  const u = Math.max((xr[1] - xr[0]) / Wp, (yr[1] - yr[0]) / Hp);
  const cx = (xr[0] + xr[1]) / 2, cy = (yr[0] + yr[1]) / 2;
  return api.plot(f, { x: [cx - u * Wp / 2, cx + u * Wp / 2], y: [cy - u * Hp / 2, cy + u * Hp / 2], pad: p });
};
const num = (v, d = 3) => String(+v.toFixed(d)).replace('-', '−');
const REL = { tol: 0.005, rel: true };
const AREA = { en: 'area', ru: 'площадь' };

Course.glossary({
  'mensuration': { term: { ru: 'измерение площадей' }, en: 'The old school name for working out lengths, areas and volumes of figures by ready-made rules: the area of a triangle or a circle, the volume of a cone.', ru: 'Старое школьное название раздела, где длины, площади и объёмы фигур находят по готовым правилам: площадь треугольника или круга, объём конуса.' },
  'adiabatic curve': { term: { ru: 'адиабата' }, en: 'The curve of pressure against volume when a gas is squeezed or let expand so quickly that no heat gets in or out. Along it $pv^n$ stays constant; for air $n$ is about $1.4$.', ru: 'Кривая давления в зависимости от объёма, когда газ сжимают или дают ему расшириться так быстро, что тепло не успевает ни войти, ни выйти. Вдоль неё $pv^n$ постоянно; для воздуха $n$ около $1.4$.' },
  'form-factor': { term: { ru: 'коэффициент формы' }, en: 'The quadratic (r.m.s.) mean of a varying quantity divided by its arithmetic mean. For half a sine wave it is $1.11$; electrical engineers still use it under the name <i>form factor</i>.', ru: 'Квадратичное (среднеквадратичное) значение переменной величины, делённое на её арифметическое среднее. Для полуволны синусоиды оно равно $1.11$; электротехники пользуются им до сих пор.' },
});
Course.autoterm([
  [{ en: /mensuration/i, ru: /правил\p{L}* измерения площадей/u }, 'mensuration'],
  [{ en: /adiabatic curve/i, ru: /адиабат\p{L}*/u }, 'adiabatic curve'],
  [{ en: /form-factor/i, ru: /коэффициент\p{L}* формы/u }, 'form-factor'],
]);

Course.lesson({
  id: 'ch19', num: 19, label: 'XIX', chapter: '19', minutes: 35,
  part: { en: 'Integrating', ru: 'Интегрирование' },
  title: { en: 'On Finding Areas by Integrating', ru: 'О нахождении площадей интегрированием' },
  summary: {
    en: 'Cut an area into strips $y\\,dx$ and add them up: that is the integral. Between limits you subtract, and the same idea gives volumes, mean values and r.m.s. values.',
    ru: 'Разрежьте площадь на полосы $y\\,dx$ и сложите их — это и есть интеграл. В пределах нужно вычитать, а та же мысль даёт объёмы, средние и действующие значения.',
  },
  blocks: [
    { type: 'orig', to: 'b8', skip: ['b3', 'b7'], key: { b8: { en: 'Area by strips', ru: 'Площадь по полосам' } } },
    {
      type: 'widget',
      figs: ['f52'],
      title: { en: 'The area under $PQ$, strip by strip', ru: 'Площадь под $PQ$, полоса за полосой' },
      caption: {
        en: 'The curve is Thompson\'s $y = b + ax^2$ with $b = 10$ and $a = 0.06$. Each blue strip is $dx$ wide and as tall as the curve at its left side, so its area is $y\\,dx$; the red slivers are the bits of curved top it misses. Double the number of strips and the slivers shrink, so the sum closes in on the integral. Point at a strip to see its size. The second view shows the same area as the whole from $A$ to $Q$ less the piece from $A$ to $P$.',
        ru: 'Кривая — это $y = b + ax^2$ Томпсона при $b = 10$ и $a = 0.06$. Каждая синяя полоса шириной $dx$, а высотой с кривую у своего левого края, так что её площадь $y\\,dx$; красные краешки — это кусочки изогнутой крышки, которых ей не хватает. Удвойте число полосок — краешки уменьшатся, и сумма подберётся к интегралу. Наведите на полосу, чтобы увидеть её размер. Второй вид показывает ту же площадь как всю площадь от $A$ до $Q$ без куска от $A$ до $P$.',
      },
      setup(el, api) {
        const b = 10, a = 0.06, Y = x => b + a * x * x, F = x => b * x + a / 3 * x * x * x;
        let x1 = 4, x2 = 9, n = 8, view = 'strips';
        const T = api.L({
          en: { strips: 'strips', sum: 'sum of', exact: 'integral', missed: 'missed', strip: 'this strip', diff: 'difference' },
          ru: { strips: 'полосок', sum: 'сумма', exact: 'интеграл', missed: 'не хватает', strip: 'эта полоса', diff: 'разность' },
        });
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 10.8], y: [0, 18.5], pad: { l: 40, r: 16, t: 16, b: 30 } });
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const under = (lo, hi, color) => {
            g.beginPath(); g.moveTo(P.X(lo), P.Y(0));
            for (let i = 0; i <= 60; i++) { const x = lo + (hi - lo) * i / 60; g.lineTo(P.X(x), P.Y(Y(x))); }
            g.lineTo(P.X(hi), P.Y(0)); g.closePath(); g.fillStyle = color; g.fill();
          };
          const free = P.inside(f.ptr) && !f.dragging && !f.nearHandle;
          const dx = (x2 - x1) / n;
          let line = '';
          if (view === 'strips') {
            let hov = -1;
            if (free) { const k = Math.floor((P.iX(f.ptr.x) - x1) / dx); if (k >= 0 && k < n && P.iY(f.ptr.y) <= Y(x1 + (k + 1) * dx)) hov = k; }
            let sum = 0;
            for (let k = 0; k < n; k++) {
              const xa = x1 + k * dx, xb = xa + dx, yl = Y(xa), lift = f.anim('s' + k, hov === k ? 1 : 0);
              sum += yl * dx;
              const X0 = P.X(xa), X1 = P.X(xb), Tp = P.Y(yl) - 3 * lift, B = P.Y(0) - 3 * lift;
              g.fillStyle = api.alpha(blue, k % 2 ? 0.24 : 0.16); g.fillRect(X0, Tp, X1 - X0, B - Tp);
              if (lift > 0.01) { g.fillStyle = api.alpha(hot, 0.35 * lift); g.fillRect(X0, Tp, X1 - X0, B - Tp); }
              if (X1 - X0 > 3) { g.strokeStyle = api.alpha(blue, 0.65); g.lineWidth = 1; g.strokeRect(X0, Tp, X1 - X0, B - Tp); }
              g.beginPath(); g.moveTo(X0, P.Y(yl));
              for (let i = 0; i <= 8; i++) { const x = xa + dx * i / 8; g.lineTo(P.X(x), P.Y(Y(x))); }
              g.lineTo(X1, P.Y(yl)); g.closePath(); g.fillStyle = api.alpha(hot, 0.7); g.fill();
              if (hov === k) line = `${T.strip}: ${api.tex('y\\,dx')} = ${num(yl)} × ${num(dx)} = <b>${num(yl * dx)}</b><br>`;
            }
            const ex = F(x2) - F(x1);
            readout.innerHTML = line + `${n} ${T.strips}, ${api.tex('dx = ' + num(dx))}: &nbsp; ${T.sum} ${api.tex('y\\,dx')} = <b>${num(sum)}</b> &nbsp; ${T.exact} ${api.tex('\\int_{' + num(x1, 2) + '}^{' + num(x2, 2) + '} y\\,dx')} = <b>${num(ex)}</b> &nbsp; ${T.missed} ${num(ex - sum)}`;
          } else {
            const hx = free ? P.iX(f.ptr.x) : -1;
            const hl = hx < 0 ? null : hx < x1 ? 'small' : hx <= x2 ? 'diff' : null;
            const ls = f.anim('small', hl === 'small' ? 1 : 0), ld = f.anim('diff', hl === 'diff' ? 1 : 0);
            under(0, x1, api.alpha(mute, 0.16 + 0.16 * ls));
            under(x1, x2, api.alpha(hot, 0.22 + 0.2 * ld));
            if (P.X(x1) - P.X(0) > 46) api.label(g, 'APMO', P.X(x1 / 2), P.Y(Y(x1 / 2) / 2), ls > 0.5 ? ink : mute, 'center', 14);
            if (P.X(x2) - P.X(x1) > 46) api.label(g, 'PQNM', P.X((x1 + x2) / 2), P.Y(Y((x1 + x2) / 2) / 2), ld > 0.5 ? ink : hot, 'center', 14);
            const big = F(x2), small = F(x1);
            readout.innerHTML = `${api.tex('AQNO = \\int_0^{' + num(x2, 2) + '} y\\,dx')} = ${num(big)} &nbsp; ${api.tex('APMO = \\int_0^{' + num(x1, 2) + '} y\\,dx')} = ${num(small)}<br>${T.diff} ${api.tex('PQNM')} = <b>${num(big - small)}</b>`;
          }
          P.clip(g); P.curve(g, Y, blue, 2.3, 0, 10.8); g.restore();
          P.grid(g, { xl: 'x', yl: 'y' });
          const Pp = [P.X(x1), P.Y(Y(x1))], Qp = [P.X(x2), P.Y(Y(x2))];
          api.line(g, Pp, [Pp[0], P.Y(0)], ink, 1.4);
          api.line(g, Qp, [Qp[0], P.Y(0)], ink, 1.4);
          api.label(g, 'A', P.X(0) + 12, P.Y(b) - 12, ink);
          api.label(g, 'P', Pp[0] - 6, Pp[1] - 18, ink);
          api.label(g, 'Q', Qp[0] - 6, Qp[1] - 18, ink);
          api.label(g, 'M', Pp[0] - 11, P.Y(0) - 11, ink);
          api.label(g, 'N', Qp[0] + 11, P.Y(0) - 11, ink);
          const h1 = f.anim('k1', f.active === 1 || (!f.dragging && api.near(f.ptr, Pp[0], Pp[1], 20)) ? 1 : 0);
          const h2 = f.anim('k2', f.active === 2 || (!f.dragging && api.near(f.ptr, Qp[0], Qp[1], 20)) ? 1 : 0);
          api.knob(g, Pp, blue, h1);
          api.knob(g, Qp, blue, h2);
          f.P = P; f.Pp = Pp; f.Qp = Qp;
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [
          { x: f.Pp[0], y: f.Pp[1], set: px => { f.active = 1; x1 = Math.max(0, Math.min(x2 - 0.3, f.P.iX(px))); } },
          { x: f.Qp[0], y: f.Qp[1], set: px => { f.active = 2; x2 = Math.max(x1 + 0.3, Math.min(10.5, f.P.iX(px))); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const bars = '<rect x="1" y="9" width="3" height="7" rx=".8"/><rect x="5.3" y="7" width="3" height="9" rx=".8"/><rect x="9.6" y="5.5" width="3" height="10.5" rx=".8"/><rect x="13.9" y="3.5" width="3" height="12.5" rx=".8"/>';
        const two = '<path d="M1 16V11Q9 8 17 3V16Z" fill-opacity=".3"/><path d="M8 16V9.4Q12.5 7.5 17 3V16Z"/>';
        const ico = body => `<svg viewBox="0 0 18 18" fill="currentColor">${body}</svg>`;
        api.toggle(f, {
          options: [
            ['strips', ico(bars), { en: 'Strips', ru: 'Полосы' }],
            ['diff', ico(two), { en: 'Big area less small area', ru: 'Большая площадь без малой' }],
          ],
          value: 'strips', onChange: v => { view = v; f.redraw(); },
        });
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of strips', ru: 'Число полосок' }, min: 1, max: 6, step: 1, value: 3, format: v => String(Math.pow(2, v)), onInput: v => { n = Math.pow(2, v); f.redraw(); } });
        c.button({ label: { en: 'Thompson\'s numbers: from 6 to 8', ru: 'Числа Томпсона: от 6 до 8' }, onClick: () => { x1 = 6; x2 = 8; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b17', notes: { b12: {
      en: 'Thompson\'s <i>inferior</i> and <i>superior</i> limits are today simply the <b>lower</b> and <b>upper</b> limits, and his <i>general integral</i> is now called the <b>indefinite integral</b>.',
      ru: 'В оригинале пределы названы «inferior» и «superior»; сегодня говорят просто <b>нижний</b> и <b>верхний</b> предел. А «общий интеграл» Томпсона теперь называют <b>неопределённым интегралом</b>.',
    } } },
    {
      type: 'widget',
      title: { en: 'The whole area from $0$ up to $x$', ru: 'Вся площадь от $0$ до $x$' },
      caption: {
        en: 'Above, Thompson\'s curve $y = b + ax^2$ ($b = 10$, $a = 0.06$), with the area under it from $0$ up to $x$ shaded blue. Below, that area drawn as a curve of its own, $S = bx + \\tfrac{a}{3}x^3$. When $x$ grows by $dx$, the area takes on the red strip, and $S$ rises by the red step $dS$: the step is that strip, about $y\\,dx$. So the slope of $S$ is $\\dfrac{dS}{dx} = y$, and the red tangent below is as steep as the curve above is high. Make $dx$ smaller and the step and $y\\,dx$ agree ever more closely.',
        ru: 'Вверху — кривая Томпсона $y = b + ax^2$ ($b = 10$, $a = 0.06$), площадь под ней от $0$ до $x$ закрашена синим. Внизу эта площадь нарисована как отдельная кривая, $S = bx + \\tfrac{a}{3}x^3$. Когда $x$ растёт на $dx$, к площади добавляется красная полоса, а $S$ поднимается на красную ступеньку $dS$: ступенька — это и есть полоса, примерно $y\\,dx$. Значит, наклон $S$ равен $\\dfrac{dS}{dx} = y$, и красная касательная внизу так же крута, как высока кривая вверху. Уменьшайте $dx$ — и ступенька с $y\\,dx$ сходятся всё точнее.',
      },
      setup(el, api) {
        const b = 10, a = 0.06, Y = x => b + a * x * x, S = x => b * x + a / 3 * x * x * x;
        const XR = [0, 10.8], YM = 18.5, SM = S(XR[1]) * 1.05;
        let x0 = 5, dx = 0.8;
        const T = api.L({
          en: { strip: 'red strip', step: 'step', slope: 'slope of $S$', height: 'height $y$' },
          ru: { strip: 'красная полоса', step: 'ступенька', slope: 'наклон $S$', height: 'высота $y$' },
        });
        const tx = s => s.replace(/\$([^$]+)\$/g, (m, q) => api.tex(q));
        const f = api.fig(el, (g, W, H, f) => {
          const padL = 44, padR = 18, top = 12, gap = 30, bottom = 26;
          const h1 = (H - top - gap - bottom) * 0.5, h2 = H - top - gap - bottom - h1, t2 = top + h1 + gap;
          const X = x => padL + (x - XR[0]) / (XR[1] - XR[0]) * (W - padL - padR);
          const iX = px => XR[0] + (px - padL) / (W - padL - padR) * (XR[1] - XR[0]);
          const Y1 = y => top + h1 - y / YM * h1, Y2 = s => t2 + h2 - s / SM * h2;
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const x1 = Math.min(XR[1], x0 + dx);
          const p = f.ptr, free = p.in && !f.dragging && !f.nearHandle;
          const onStrip = free && p.x >= X(x0) && p.x <= X(x1) && ((p.y >= Y1(Y(x1)) - 4 && p.y <= Y1(0)) || (p.y >= Y2(S(x1)) - 6 && p.y <= Y2(S(x0)) + 6));
          const lift = f.anim('strip', onStrip ? 1 : 0);
          [[top, h1, Y1, [5, 10, 15], 'y'], [t2, h2, Y2, [50, 100], 'S']].forEach(([t0, hh, YY, ticks, name]) => {
            api.arrow(g, [padL, t0 + hh], [W - padR + 6, t0 + hh], ink, 1);
            api.line(g, [padL, t0 + hh], [padL, t0], ink, 1);
            ticks.forEach(v => { api.line(g, [padL - 4, YY(v)], [padL, YY(v)], ink, 1); api.text(g, String(v), padL - 7, YY(v), mute, 'right', 11, 400); });
            for (let x = 1; x <= XR[1]; x++) api.line(g, [X(x), t0 + hh], [X(x), t0 + hh + 4], ink, 1);
            api.label(g, name, padL + 12, t0 + 6, ink, 'left');
          });
          for (let x = 2; x <= XR[1]; x += 2) api.text(g, String(x), X(x), H - 10, mute, 'center', 11, 400);
          api.label(g, 'x', W - padR + 4, H - 12, ink);
          g.beginPath(); g.moveTo(X(0), Y1(0));
          for (let i = 0; i <= 80; i++) { const x = x0 * i / 80; g.lineTo(X(x), Y1(Y(x))); }
          g.lineTo(X(x0), Y1(0)); g.closePath(); g.fillStyle = api.alpha(blue, 0.16); g.fill();
          g.beginPath(); g.moveTo(X(x0), Y1(0));
          for (let i = 0; i <= 20; i++) { const x = x0 + (x1 - x0) * i / 20; g.lineTo(X(x), Y1(Y(x)) - 2 * lift); }
          g.lineTo(X(x1), Y1(0)); g.closePath(); g.fillStyle = api.alpha(hot, 0.3 + 0.2 * lift); g.fill();
          api.line(g, [X(x0), Y1(Y(x0))], [X(x0), Y1(0)], ink, 1.4);
          g.save(); g.beginPath(); g.rect(padL, top - 4, W - padL - padR, h1 + 4); g.clip();
          g.strokeStyle = blue; g.lineWidth = 2.3; g.lineJoin = 'round'; g.beginPath();
          for (let i = 0; i <= 200; i++) { const x = XR[0] + (XR[1] - XR[0]) * i / 200; if (i) g.lineTo(X(x), Y1(Y(x))); else g.moveTo(X(x), Y1(Y(x))); }
          g.stroke(); g.restore();
          api.label(g, 'dx', (X(x0) + X(x1)) / 2, Y1(0) + 13, hot, 'center', 13);
          if (X(x0) - X(0) > 40) api.label(g, 'S', X(x0 / 2), Y1(Y(x0 / 2) / 2), blue, 'center', 16);
          g.save(); g.beginPath(); g.rect(padL, t2 - 4, W - padL - padR, h2 + 4); g.clip();
          g.strokeStyle = blue; g.lineWidth = 2.3; g.beginPath();
          for (let i = 0; i <= 200; i++) { const x = XR[0] + (XR[1] - XR[0]) * i / 200; if (i) g.lineTo(X(x), Y2(S(x))); else g.moveTo(X(x), Y2(S(x))); }
          g.stroke();
          const w = 1.6, sl = Y(x0);
          api.line(g, [X(x0 - w), Y2(S(x0) - w * sl)], [X(x0 + w), Y2(S(x0) + w * sl)], hot, 1.6);
          g.restore();
          const s0 = [X(x0), Y2(S(x0))], c = [X(x1), Y2(S(x0))], s1 = [X(x1), Y2(S(x1))];
          api.line(g, s0, c, hot, 2 + lift);
          api.line(g, c, s1, hot, 2 + lift);
          api.label(g, 'dx', (s0[0] + c[0]) / 2, c[1] + 13, hot, 'center', 13);
          if (c[1] - s1[1] > 10) api.label(g, 'dS', c[0] + 8, (c[1] + s1[1]) / 2, hot, 'left', 13);
          api.circle(g, s1, 3.5, null, hot);
          api.circle(g, s0, 4.5, null, blue);
          api.line(g, [X(x0), Y1(0)], [X(x0), t2 + h2], api.alpha(mute, 0.5), 1, [3, 4]);
          const K = [X(x0), Y1(Y(x0))];
          api.knob(g, K, blue, f.anim('k', f.dragging || (!f.dragging && api.near(p, K[0], K[1], 20)) ? 1 : 0));
          f.K = K; f.iX = iX;
          const dS = S(x1) - S(x0), dd = x1 - x0;
          const n = (v, d = 2) => String(+v.toFixed(d)).replace('-', '−');
          readout.innerHTML = `${api.tex('x = ' + n(x0))}, ${api.tex('dx = ' + n(dd))}: &nbsp; ${T.strip} = ${T.step} ${api.tex('dS')} = <b>${n(dS, 3)}</b>, &nbsp; ${api.tex('y\\,dx')} = ${n(Y(x0) * dd, 3)}<br>${api.tex('\\dfrac{dS}{dx}')} = ${n(dS / dd, 3)} &nbsp; → &nbsp; ${tx(T.slope)} = <b>${n(sl, 3)}</b> = ${tx(T.height)}`;
        }, { height: 440 });
        const readout = api.readout(el);
        const setX = px => { if (f.iX) x0 = Math.max(0.2, Math.min(XR[1] - 0.3, f.iX(px))); };
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: setX }] : [], { radius: 22, onEmpty: setX });
        const c = api.controls(el);
        c.slider({ label: '$dx$', min: 0.05, max: 1.5, step: 0.05, value: dx, onInput: v => { dx = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b22', key: { b22: { en: 'Between limits', ru: 'В пределах' } } },
    {
      type: 'quiz',
      q: { en: 'The general integral carries an added constant $C$. What becomes of it in a definite integral?', ru: 'К общему интегралу добавлена постоянная $C$. Что с ней происходит в определённом интеграле?' },
      options: [
        { text: { en: 'It cancels: the same $C$ is in both values that are subtracted', ru: 'Она сокращается: одна и та же $C$ есть в обоих вычитаемых значениях' }, why: '' },
        { text: { en: 'It has to be found from the limits first', ru: 'Её сначала нужно найти по пределам' }, why: { en: 'No need: whatever $C$ is, it sits in both values and drops out.', ru: 'Не нужно: какой бы ни была $C$, она входит в оба значения и выпадает.' } },
        { text: { en: 'It is added once at the end', ru: 'Её добавляют один раз в конце' }, why: { en: 'It is in both the larger and the smaller area, so it is subtracted away.', ru: 'Она входит и в большую, и в меньшую площадь, поэтому вычитается.' } },
      ],
      answer: 0,
      explain: { en: '$\\left(F(x_2) + C\\right) - \\left(F(x_1) + C\\right) = F(x_2) - F(x_1)$.', ru: '$\\left(F(x_2) + C\\right) - \\left(F(x_1) + C\\right) = F(x_2) - F(x_1)$.' },
    },
    { type: 'orig', to: 'b34' },
    {
      type: 'check', id: 'x3from3to15',
      q: { en: 'Thompson\'s further exercise: work out $\\displaystyle\\int_{3}^{15} \\frac{x}{3}\\,dx$.', ru: 'Упражнение Томпсона: вычислите $\\displaystyle\\int_{3}^{15} \\frac{x}{3}\\,dx$.' },
      answer: 36,
      hint: { en: 'The general integral is $\\dfrac{x^2}{6}$. Put in $15$, then $3$, and subtract.', ru: 'Общий интеграл равен $\\dfrac{x^2}{6}$. Подставьте $15$, затем $3$ и вычтите.' },
      explain: { en: '$\\dfrac{225}{6} - \\dfrac{9}{6} = \\dfrac{216}{6} = 36$. On squared paper it is a trapezium $12$ wide with sides $1$ and $5$: $12 \\times 3 = 36$.', ru: '$\\dfrac{225}{6} - \\dfrac{9}{6} = \\dfrac{216}{6} = 36$. На клетчатой бумаге это трапеция шириной $12$ с боковыми сторонами $1$ и $5$: $12 \\times 3 = 36$.' },
    },
    { type: 'orig', to: 'b37', notes: { b36: {
      en: 'Thompson writes $\\epsilon$ for the number $e = 2.718\\ldots$, so $\\log_\\epsilon$ is the natural logarithm, written $\\ln$ today.',
      ru: 'Томпсон обозначает буквой $\\epsilon$ число $e = 2.718\\ldots$, так что $\\log_\\epsilon$ — натуральный логарифм, который сейчас пишут как $\\ln$.',
    } } },
    {
      type: 'check', id: 'between',
      q: { en: 'The parabola $y = 4 - x^2$ and the straight line $y = x + 2$ cross twice. Find the area enclosed between them.', ru: 'Парабола $y = 4 - x^2$ и прямая $y = x + 2$ пересекаются дважды. Найдите площадь, заключённую между ними.' },
      answer: 4.5,
      hint: { en: 'First find where they cross: $4 - x^2 = x + 2$ gives $x = -2$ and $x = 1$. Between these limits the parabola is on top, so each strip is $\\left[(4 - x^2) - (x + 2)\\right]dx$.', ru: 'Сначала найдите точки пересечения: $4 - x^2 = x + 2$ даёт $x = -2$ и $x = 1$. Между этими пределами парабола выше, так что каждая полоса равна $\\left[(4 - x^2) - (x + 2)\\right]dx$.' },
      explain: { en: '$\\left[2x - \\tfrac{x^2}{2} - \\tfrac{x^3}{3}\\right]_{-2}^{1} = \\tfrac{7}{6} - \\left(-\\tfrac{10}{3}\\right) = 4.5$. Upper curve less lower curve, strip by strip: the same subtraction Thompson uses for the ring.', ru: '$\\left[2x - \\tfrac{x^2}{2} - \\tfrac{x^3}{3}\\right]_{-2}^{1} = \\tfrac{7}{6} - \\left(-\\tfrac{10}{3}\\right) = 4.5$. Верхняя кривая минус нижняя, полоса за полосой: то же вычитание, что у Томпсона для кольца.' },
    },
    { type: 'orig', to: 'b52', skip: ['b48'], tips: {
      b45: { tex: {
        en: "\\begin{align*} \\text{area} &amp;= \\int^{v=v_2}_{v=v_1} cv^{-n} · dv \\\\ &amp;= c\\left[\\frac{1}{1-n} v^{1-n} \\right]^{v_2} _{v_1} \\\\ &amp;= c \\frac{1}{1-n} (v_2^{1-n} - v_1^{1-n}) \\\\ &amp;= \\frac{-c}{0.42}\\left(\\frac{1}{v_2^{0.42}} - \\frac{1}{v_1^{0.42}}\\right). \\end{align*}",
        ru: "\\begin{align*} \\text{площадь} &amp;= \\int^{v=v_2}_{v=v_1} cv^{-n} · dv \\\\ &amp;= c\\left[\\frac{1}{1-n} v^{1-n} \\right]^{v_2} _{v_1} \\\\ &amp;= c \\frac{1}{1-n} (v_2^{1-n} - v_1^{1-n}) \\\\ &amp;= \\frac{-c}{0.42}\\left(\\frac{1}{v_2^{0.42}} - \\frac{1}{v_1^{0.42}}\\right). \\end{align*}",
      }, html: {
        en: 'From $pv^n = c$ the curve is $p = cv^{-n}$. The last line puts in $n = 1.42$: then $1 - n = -0.42$, so $\\frac{c}{1-n} = \\frac{-c}{0.42}$, and $v^{-0.42} = \\frac{1}{v^{0.42}}$, because a negative power means one over the positive power.',
        ru: 'Из $pv^n = c$ кривая записывается как $p = cv^{-n}$. В последней строке подставлено $n = 1.42$: тогда $1 - n = -0.42$, так что $\\frac{c}{1-n} = \\frac{-c}{0.42}$, а $v^{-0.42} = \\frac{1}{v^{0.42}}$, ведь отрицательная степень означает единицу, делённую на положительную.',
      } },
    } },
    {
      type: 'widget',
      figs: ['f59'],
      colors: false,
      title: { en: 'A circle made of rings', ru: 'Круг из колец' },
      caption: {
        en: 'Cut the circle into thin rings, each $dr$ wide. Cut each ring open and straighten it: it becomes a strip $2\\pi r$ long and $dr$ wide, so its area is $2\\pi r\\,dr$. Laid one above another, the strips build a triangle of height $R$ and base $2\\pi R$, whose area is $\\tfrac12 \\cdot 2\\pi R \\cdot R = \\pi R^2$. Point at a ring or at a strip to find its partner.',
        ru: 'Разрежьте круг на тонкие кольца шириной $dr$. Разрежьте каждое кольцо и распрямите: получится полоса длиной $2\\pi r$ и шириной $dr$, так что её площадь $2\\pi r\\,dr$. Уложенные одна над другой, полосы складываются в треугольник высотой $R$ с основанием $2\\pi R$, площадь которого $\\tfrac12 \\cdot 2\\pi R \\cdot R = \\pi R^2$. Наведите на кольцо или полосу, чтобы найти её пару.',
      },
      setup(el, api) {
        let n = 8;
        const T = api.L({
          en: { ring: 'ring', from: 'from', to: 'to', strip: 'straightened, a strip', long: 'long and', wide: 'wide', area: 'area', rings: 'rings', all: 'all together' },
          ru: { ring: 'кольцо', from: 'от', to: 'до', strip: 'распрямлённое — полоса длиной', long: 'и шириной', wide: '', area: 'площадь', rings: 'колец', all: 'все вместе' },
        });
        const f = api.fig(el, (g, W, H, f) => {
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink');
          const TAU = 2 * Math.PI;
          const S = Math.min((W - 48) / TAU, (H - 76) / 3);
          const y0 = (H - (3 * S + 56)) / 2;
          const tx = f.left(TAU * S), cx = tx + TAU * S / 2, cy = y0 + S;
          const top = y0 + 2 * S + 40, bot = top + S;
          let hov = -1;
          if (f.ptr.in) {
            const d = Math.hypot(f.ptr.x - cx, f.ptr.y - cy) / S;
            if (d < 1) hov = Math.floor(d * n);
            else {
              const r = (bot - f.ptr.y) / S;
              if (r >= 0 && r < 1 && f.ptr.x >= tx - 4 && f.ptr.x <= tx + TAU * Math.max(r, 0.05) * S + 4) hov = Math.floor(r * n);
            }
          }
          for (let k = 0; k < n; k++) {
            const ra = k / n, rb = (k + 1) / n, lift = f.anim('r' + k, hov === k ? 1 : 0);
            const base = api.alpha(blue, k % 2 ? 0.3 : 0.12);
            g.beginPath(); g.arc(cx, cy, rb * S, 0, TAU); g.arc(cx, cy, ra * S, 0, TAU, true);
            g.fillStyle = base; g.fill();
            if (lift > 0.01) { g.fillStyle = api.alpha(hot, 0.55 * lift); g.fill(); }
            const ya = bot - ra * S - 2 * lift, yb = bot - rb * S - 2 * lift;
            g.beginPath(); g.moveTo(tx, ya); g.lineTo(tx + TAU * ra * S, ya); g.lineTo(tx + TAU * rb * S, yb); g.lineTo(tx, yb); g.closePath();
            g.fillStyle = base; g.fill();
            if (lift > 0.01) { g.fillStyle = api.alpha(hot, 0.55 * lift); g.fill(); }
          }
          api.circle(g, [cx, cy], S, ink, null, 1.5);
          g.beginPath(); g.moveTo(tx, bot); g.lineTo(tx + TAU * S, top); g.lineTo(tx, top); g.closePath();
          g.strokeStyle = ink; g.lineWidth = 1.3; g.stroke();
          const an = Math.PI / 6;
          api.line(g, [cx, cy], [cx + S * Math.cos(an), cy + S * Math.sin(an)], ink, 1.4);
          api.label(g, 'R', cx + S * 0.5 * Math.cos(an) - 4, cy + S * 0.5 * Math.sin(an) + 14, ink);
          api.label(g, '2πR', tx + TAU * S / 2, top - 12, ink);
          api.label(g, 'R', tx - 14, (top + bot) / 2, ink);
          let line = '';
          if (hov >= 0) {
            const ra = hov / n, rb = (hov + 1) / n, rm = (ra + rb) / 2;
            line = `${T.ring} ${api.tex('r')} ${T.from} ${num(ra)}${api.tex('R')} ${T.to} ${num(rb)}${api.tex('R')}; ${T.strip} ${api.tex('2\\pi r')} = ${num(TAU * rm)}${api.tex('R')} ${T.long} ${api.tex('dr')} = ${num(1 / n)}${api.tex('R')} ${T.wide}: ${T.area} ${api.tex('2\\pi r\\,dr')} = <b>${num(TAU * rm / n, 4)}</b>${api.tex('R^2')}<br>`;
          }
          readout.innerHTML = line + `${n} ${T.rings}, ${T.all}: ${api.tex('\\tfrac12 \\cdot 2\\pi R \\cdot R = \\pi R^2')} = <b>3.1416</b>${api.tex('R^2')}`;
        }, { height: 380 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of rings', ru: 'Число колец' }, min: 3, max: 40, step: 1, value: n, format: v => String(v), onInput: v => { n = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b60', skip: ['b55'], key: { b60: { en: 'The mean ordinate', ru: 'Средняя ордината' } } },
    {
      type: 'widget',
      figs: ['f60'],
      title: { en: 'Levelling the hills into the hollows', ru: 'Срыть горки в ямки' },
      caption: {
        en: 'The red bumps are where the curve rises above the line, the grey hollows where it falls short. When the bumps would just fill the hollows, the rectangle under the line has the same area as the curve, and the line stands at the mean ordinate: area divided by base. The dashed line marks the quadratic mean, which comes later in the chapter.',
        ru: 'Красные горки — там, где кривая выше прямой, серые ямки — где она ниже. Когда горки как раз заполнили бы ямки, прямоугольник под прямой равен по площади фигуре под кривой, и прямая стоит на высоте средней ординаты: площадь, делённая на основание. Пунктир отмечает квадратичное среднее, о котором речь пойдёт дальше в этой главе.',
      },
      setup(el, api) {
        const FN = {
          par: { y: x => x - x * x, lo: 0, hi: 1, top: 0.25, A: 1 / 6, rms: Math.sqrt(1 / 30), eq: 'y = x - x^2' },
          sin: { y: x => Math.sin(x), lo: 0, hi: Math.PI, top: 1, A: 2, rms: Math.SQRT1_2, eq: 'y = \\sin x' },
          lin: { y: x => x, lo: 0, hi: 1, top: 1, A: 0.5, rms: 1 / Math.sqrt(3), eq: 'y = x' },
        };
        let s = FN.par, h = 0.6 * s.top, showRms = true;
        if (api.print) h = s.A / (s.hi - s.lo);
        const T = api.L({
          en: { hills: 'red bumps', gaps: 'grey hollows', even: 'they balance: the line is at the mean', area: 'area', base: 'base', mean: 'mean ordinate', rms: 'r.m.s.' },
          ru: { hills: 'красные горки', gaps: 'серые ямки', even: 'они уравновешены: прямая на высоте среднего', area: 'площадь', base: 'основание', mean: 'средняя ордината', rms: 'ср. кв.' },
        });
        const f = api.fig(el, (g, W, H, f) => {
          const span = s.hi - s.lo;
          const P = api.plot(f, { x: [s.lo - 0.06 * span, s.hi + 0.1 * span], y: [-0.08 * s.top, 1.25 * s.top], pad: { l: 44, r: 30, t: 14, b: 30 } });
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const N = 160, xs = i => s.lo + span * i / N;
          const trace = (fn, rev) => { for (let j = 0; j <= N; j++) { const i = rev ? N - j : j, x = xs(i); if (j === 0 && !rev) g.moveTo(P.X(x), P.Y(fn(x))); else g.lineTo(P.X(x), P.Y(fn(x))); } };
          const free = P.inside(f.ptr) && !f.dragging && !f.nearHandle;
          let zone = null;
          if (free) { const px = P.iX(f.ptr.x), py = P.iY(f.ptr.y); if (px >= s.lo && px <= s.hi) { const yv = s.y(px); if (py > h && py < yv) zone = 'hill'; else if (py < h && py > yv && py > 0) zone = 'gap'; } }
          const lh = f.anim('hill', zone === 'hill' ? 1 : 0), lg = f.anim('gap', zone === 'gap' ? 1 : 0);
          g.beginPath(); g.moveTo(P.X(s.lo), P.Y(0)); trace(s.y, false); g.lineTo(P.X(s.hi), P.Y(0)); g.closePath();
          g.fillStyle = api.alpha(blue, 0.12); g.fill();
          g.beginPath(); trace(x => Math.max(s.y(x), h), false); trace(() => h, true); g.closePath();
          g.fillStyle = api.alpha(hot, 0.32 + 0.25 * lh); g.fill();
          g.beginPath(); trace(() => h, false); trace(x => Math.max(0, Math.min(s.y(x), h)), true); g.closePath();
          g.fillStyle = api.alpha(mute, 0.24 + 0.2 * lg); g.fill();
          P.curve(g, s.y, blue, 2.3, s.lo, s.hi);
          P.grid(g, { xl: 'x', yl: 'y' });
          api.line(g, [P.X(s.lo), P.Y(0)], [P.X(s.lo), P.Y(h)], api.alpha(hot, 0.6), 1, [4, 3]);
          api.line(g, [P.X(s.hi), P.Y(0)], [P.X(s.hi), P.Y(h)], api.alpha(hot, 0.6), 1, [4, 3]);
          api.line(g, [P.X(s.lo), P.Y(h)], [P.X(s.hi), P.Y(h)], hot, 2.2);
          if (showRms) {
            api.line(g, [P.X(s.lo), P.Y(s.rms)], [P.X(s.hi), P.Y(s.rms)], ink, 1.2, [6, 4]);
            api.text(g, T.rms, P.X(s.hi) + 6, P.Y(s.rms), mute, 'left', 11.5, 500);
          }
          if (free && zone === null) {
            const px = Math.max(s.lo, Math.min(s.hi, P.iX(f.ptr.x))), yv = s.y(px);
            const a = f.anim('ghost', 1);
            g.globalAlpha = 0.7 * a;
            api.line(g, [P.X(px), P.Y(0)], [P.X(px), P.Y(yv)], mute, 1);
            api.circle(g, [P.X(px), P.Y(yv)], 3.5, null, mute);
            g.globalAlpha = 1;
            api.text(g, `y = ${num(yv)}`, P.X(px), P.Y(yv) - 14, mute, 'center', 12);
          } else f.anim('ghost', 0);
          const K = [P.X(s.hi), P.Y(h)];
          const hot1 = f.anim('k', f.dragging || (!f.dragging && api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0);
          api.knob(g, K, hot, hot1);
          f.P = P; f.K = K;
          let hills = 0, gaps = 0;
          const M = 600, d = span / M;
          for (let i = 0; i < M; i++) { const yv = s.y(s.lo + (i + 0.5) * d); if (yv > h) hills += (yv - h) * d; else gaps += (h - yv) * d; }
          const even = Math.abs(hills - gaps) < 0.012 * s.A;
          readout.innerHTML = `${api.tex(s.eq)}: &nbsp; ${T.hills} = ${num(hills, 4)}, &nbsp; ${T.gaps} = ${num(gaps, 4)}${even ? ` — <b>${T.even}</b>` : ''}<br>${T.area} ${num(s.A, 4)} ÷ ${T.base} ${num(span, 4)} = ${T.mean} <b>${num(s.A / span, 4)}</b> &nbsp; ${T.rms} ${num(s.rms, 4)}`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { h = Math.max(0, Math.min(1.15 * s.top, f.P.iY(py))); } }] : [], { radius: 24 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Curve', ru: 'Кривая' }, options: [['par', '$x - x^2$'], ['sin', '$\\sin x$'], ['lin', '$x$']], value: 'par', onChange: v => { s = FN[v]; h = 0.6 * s.top; f.redraw(); } });
        c.button({ label: { en: 'Put the line at the mean', ru: 'Поставить прямую на среднее' }, onClick: () => { h = s.A / (s.hi - s.lo); f.redraw(); } });
        c.check({ label: { en: 'Quadratic mean', ru: 'Квадратичное среднее' }, value: showRms, onChange: v => { showRms = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'maxord',
      q: { en: 'Thompson\'s “pretty and simple exercise”: how high is the tallest ordinate of $y = x - x^2$?', ru: '«Милое и простое упражнение» Томпсона: какова высота наибольшей ординаты кривой $y = x - x^2$?' },
      answer: 0.25,
      hint: { en: 'Set $\\dfrac{dy}{dx} = 1 - 2x = 0$.', ru: 'Приравняйте $\\dfrac{dy}{dx} = 1 - 2x$ нулю.' },
      explain: { en: 'At $x = \\tfrac12$, $y = \\tfrac12 - \\tfrac14 = \\tfrac14$: one and a half times the mean ordinate $\\tfrac16$.', ru: 'При $x = \\tfrac12$ получаем $y = \\tfrac12 - \\tfrac14 = \\tfrac14$ — в полтора раза больше средней ординаты $\\tfrac16$.' },
    },
    { type: 'orig', to: 'b78', skip: ['b75'], tips: {
      b63: { tex: "\\begin{align*} 2\\pi \\int^{x=6}_{x=0} y\\, dx &amp;= 2\\pi \\int^{x=6}_{x=0} (x^2-5)\\, dx = 2\\pi \\left[\\frac{x^3}{3} - 5x\\right]^6_0 \\\\ &amp;= 6.28 × 42=263.76. \\end{align*}", html: {
        en: 'Putting in the limits: at $x = 6$ the bracket is $\\frac{216}{3} - 30 = 72 - 30 = 42$; at $x = 0$ it is $0$. And $2\\pi$ is about $6.28$.',
        ru: 'Подставляем пределы: при $x = 6$ скобка равна $\\frac{216}{3} - 30 = 72 - 30 = 42$, при $x = 0$ она равна $0$. А $2\\pi$ — это примерно $6.28$.',
      } },
      b70: { tex: 'r=a(1+\\cos \\theta)', html: {
        en: 'In the working below: $(1+\\cos\\theta)^2 = 1 + 2\\cos\\theta + \\cos^2\\theta$, and $\\cos^2\\theta$ is integrated by the dodge of Chapter XVIII: $\\int \\cos^2\\theta\\, d\\theta = \\frac{\\theta}{2} + \\frac{\\sin 2\\theta}{4}$. At $\\theta = \\frac{\\pi}{2}$ the bracket is $\\frac{\\pi}{2} + 2 + \\frac{\\pi}{4} + 0 = \\frac{3\\pi + 8}{4}$, at $\\theta = 0$ it is $0$, and $\\frac{a^2}{2} \\cdot \\frac{3\\pi + 8}{4} = \\frac{a^2(3\\pi + 8)}{8}$.',
        ru: 'В выкладке ниже $(1+\\cos\\theta)^2 = 1 + 2\\cos\\theta + \\cos^2\\theta$, а $\\cos^2\\theta$ интегрируется уловкой из главы XVIII: $\\int \\cos^2\\theta\\, d\\theta = \\frac{\\theta}{2} + \\frac{\\sin 2\\theta}{4}$. При $\\theta = \\frac{\\pi}{2}$ скобка равна $\\frac{\\pi}{2} + 2 + \\frac{\\pi}{4} + 0 = \\frac{3\\pi + 8}{4}$, при $\\theta = 0$ — нулю, и $\\frac{a^2}{2} \\cdot \\frac{3\\pi + 8}{4} = \\frac{a^2(3\\pi + 8)}{8}$.',
      } },
    }, notes: { b63: {
      en: 'This belt formula treats each belt as if it were $dx$ wide, but where the curve slopes the belt is wider, about $dx\\sqrt{1 + (dy/dx)^2}$. Also, between $x = 0$ and $x = \\sqrt5$ the curve is below the axis, so $y$ is negative there and the formula subtracts that part. The true surface area is $2\\pi\\int |y|\\sqrt{1 + (dy/dx)^2}\\,dx$, which here is much larger than $263.76$.',
      ru: 'Эта формула считает каждый пояс шириной $dx$, но там, где кривая наклонна, пояс шире — примерно $dx\\sqrt{1 + (dy/dx)^2}$. Кроме того, между $x = 0$ и $x = \\sqrt5$ кривая лежит ниже оси, $y$ там отрицательна, и формула эту часть вычитает. Истинная площадь поверхности равна $2\\pi\\int |y|\\sqrt{1 + (dy/dx)^2}\\,dx$, и здесь она гораздо больше $263.76$.',
    } } },
    {
      type: 'widget',
      figs: ['f62'],
      title: { en: 'A solid sliced into discs', ru: 'Тело, нарезанное на диски' },
      caption: {
        en: 'Spin a curve about the axis of $x$ and it sweeps out a solid. Slice the solid across: each slice is a disc of radius $y$ and thickness $dx$, so its volume is $\\pi y^2\\,dx$. Add up the discs and, as they get thinner, the sum closes in on $\\int \\pi y^2\\,dx$. Point at a disc to see its size. The three solids are Thompson\'s sphere, his $y^2 = 6x$ and the cone of exercise (6).',
        ru: 'Поверните кривую вокруг оси $x$ — она опишет тело. Нарежьте его поперёк: каждый ломтик — диск радиусом $y$ и толщиной $dx$, так что его объём $\\pi y^2\\,dx$. Сложите диски, и чем они тоньше, тем ближе сумма к $\\int \\pi y^2\\,dx$. Наведите на диск, чтобы увидеть его размер. Три тела — это шар Томпсона, его $y^2 = 6x$ и конус из упражнения (6).',
      },
      setup(el, api) {
        const SH = {
          sphere: { y: x => Math.sqrt(Math.max(0, 4 - x * x)), lo: -2, hi: 2, V: 32 * Math.PI / 3, eq: 'y^2 = 4 - x^2', vt: '\\tfrac43 \\pi \\cdot 2^3' },
          para: { y: x => Math.sqrt(6 * Math.max(0, x)), lo: 0, hi: 4, V: 48 * Math.PI, eq: 'y^2 = 6x', vt: '48\\pi' },
          cone: { y: x => x / 2, lo: 0, hi: 4, V: 16 * Math.PI / 3, eq: 'y = \\tfrac{x}{2}', vt: '\\tfrac13 \\pi \\cdot 2^2 \\cdot 4' },
        };
        let s = SH.sphere, n = 8;
        const T = api.L({
          en: { disc: 'disc at', radius: 'radius', discs: 'discs', sum: 'sum', exact: 'exact' },
          ru: { disc: 'диск при', radius: 'радиус', discs: 'дисков', sum: 'сумма', exact: 'точно' },
        });
        const f = api.fig(el, (g, W, H, f) => {
          let ym = 0;
          for (let i = 0; i <= 40; i++) ym = Math.max(ym, s.y(s.lo + (s.hi - s.lo) * i / 40));
          const P = fitPlot(api, f, [Math.min(0, s.lo) - 0.5, s.hi + 0.8], [-ym * 1.2, ym * 1.2], { l: 34, r: 18, t: 14, b: 28 });
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink'), card = api.css('--card');
          P.grid(g, { xl: 'x', yl: 'y' });
          const dx = (s.hi - s.lo) / n;
          let hov = -1;
          if (P.inside(f.ptr) && !f.dragging) {
            const k = Math.floor((P.iX(f.ptr.x) - s.lo) / dx);
            if (k >= 0 && k < n && Math.abs(P.iY(f.ptr.y)) <= s.y(s.lo + (k + 0.5) * dx) + 0.05) hov = k;
          }
          let sum = 0, line = '';
          for (let k = 0; k < n; k++) {
            const xa = s.lo + k * dx, xm = xa + dx / 2, r = s.y(xm), lift = f.anim('d' + k, hov === k ? 1 : 0);
            sum += Math.PI * r * r * dx;
            const X0 = P.X(xa), X1 = P.X(xa + dx), Yt = P.Y(r) - 3 * lift, Yb = P.Y(-r) - 3 * lift, ry = (Yb - Yt) / 2, cy = (Yt + Yb) / 2;
            const rx = Math.max(1, Math.min(ry * 0.3, 26));
            g.fillStyle = card; g.fillRect(X0, Yt, X1 - X0, Yb - Yt);
            g.fillStyle = api.alpha(blue, 0.18); g.fillRect(X0, Yt, X1 - X0, Yb - Yt);
            if (lift > 0.01) { g.fillStyle = api.alpha(hot, 0.4 * lift); g.fillRect(X0, Yt, X1 - X0, Yb - Yt); }
            g.strokeStyle = api.alpha(blue, 0.7); g.lineWidth = 1; g.strokeRect(X0, Yt, X1 - X0, Yb - Yt);
            g.beginPath(); g.ellipse(X1, cy, rx, Math.max(0.5, ry), 0, 0, 2 * Math.PI);
            g.fillStyle = card; g.fill();
            g.fillStyle = api.alpha(lift > 0.5 ? hot : blue, 0.3 + 0.2 * lift); g.fill();
            g.strokeStyle = api.alpha(blue, 0.8); g.stroke();
            if (hov === k) line = `${T.disc} ${api.tex('x = ' + num(xm, 2))}, ${T.radius} ${api.tex('y = ' + num(r))}: ${api.tex('\\pi y^2\\,dx')} = <b>${num(Math.PI * r * r * dx)}</b><br>`;
          }
          P.curve(g, s.y, ink, 1.6, s.lo, s.hi);
          P.curve(g, x => -s.y(x), ink, 1.6, s.lo, s.hi);
          readout.innerHTML = line + `${api.tex(s.eq)}, ${n} ${T.discs}: ${T.sum} ${api.tex('\\pi y^2\\,dx')} = <b>${num(sum)}</b> &nbsp; ${T.exact} ${api.tex('\\int \\pi y^2\\,dx = ' + s.vt)} = <b>${num(s.V)}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.seg({ label: { en: 'Solid', ru: 'Тело' }, options: [['sphere', { en: 'Sphere', ru: 'Шар' }], ['para', '$y^2 = 6x$'], ['cone', { en: 'Cone', ru: 'Конус' }]], value: 'sphere', onChange: v => { s = SH[v]; f.redraw(); } });
        c.slider({ label: { en: 'Number of discs', ru: 'Число дисков' }, min: 2, max: 60, step: 1, value: n, format: v => String(v), onInput: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'build', id: 'plug',
      q: { en: 'A wooden plug is turned on a lathe so that its outline is $y = 1 + \\dfrac{x}{2}$ centimetres, spun about the axis of $x$ from $x = 0$ to $x = 4$. Build the expression for its volume in cubic centimetres.', ru: 'Деревянную пробку выточили на токарном станке так, что её контур — это $y = 1 + \\dfrac{x}{2}$ сантиметров, повёрнутый вокруг оси $x$ от $x = 0$ до $x = 4$. Соберите выражение для её объёма в кубических сантиметрах.' },
      answer: '52pi/3',
      keys: ['π'],
      printAnswer: '$\\dfrac{52\\pi}{3} \\approx 54.5$',
      hint: { en: 'Each slice is a disc of radius $y$ and thickness $dx$, volume $\\pi y^2\\,dx$. Integrate $\\pi\\left(1 + \\tfrac{x}{2}\\right)^2$ from $0$ to $4$; writing $u = 1 + \\tfrac{x}{2}$ helps.', ru: 'Каждый ломтик — диск радиусом $y$ и толщиной $dx$, объёмом $\\pi y^2\\,dx$. Проинтегрируйте $\\pi\\left(1 + \\tfrac{x}{2}\\right)^2$ от $0$ до $4$; помогает обозначение $u = 1 + \\tfrac{x}{2}$.' },
      explain: { en: '$\\pi\\left[\\tfrac23\\left(1 + \\tfrac{x}{2}\\right)^3\\right]_0^4 = \\tfrac{2\\pi}{3}(27 - 1) = \\tfrac{52\\pi}{3} \\approx 54.5$ cubic centimetres. The plug is a cone with its tip cut off.', ru: '$\\pi\\left[\\tfrac23\\left(1 + \\tfrac{x}{2}\\right)^3\\right]_0^4 = \\tfrac{2\\pi}{3}(27 - 1) = \\tfrac{52\\pi}{3} \\approx 54.5$ кубических сантиметра. Пробка — это конус со срезанной верхушкой.' },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'check', id: 'mains',
      q: { en: 'The voltage of household mains swings as $v = 325 \\sin \\omega t$ volts. What is its quadratic mean (r.m.s. value)?', ru: 'Напряжение в бытовой сети колеблется как $v = 325 \\sin \\omega t$ вольт. Каково его квадратичное среднее (действующее значение)?' },
      answer: '325/sqrt(2)',
      check: REL,
      hint: { en: 'Over a whole swing the mean of $\\sin^2$ is $\\tfrac12$, so the mean of $v^2$ is $\\tfrac12 \\cdot 325^2$.', ru: 'За полное колебание среднее от $\\sin^2$ равно $\\tfrac12$, значит, среднее от $v^2$ равно $\\tfrac12 \\cdot 325^2$.' },
      explain: { en: '$\\dfrac{325}{\\sqrt 2} \\approx 230$ volts: the number written on European sockets. As exercise (11) below shows, the quadratic mean of a sine is its peak divided by $\\sqrt2$. The arithmetic mean over a whole swing is $0$.', ru: '$\\dfrac{325}{\\sqrt 2} \\approx 230$ вольт — то самое число, что пишут на европейских розетках. Как показывает упражнение (11) ниже, квадратичное среднее синусоиды равно её амплитуде, делённой на $\\sqrt2$. Арифметическое же среднее за полное колебание равно $0$.' },
    },
    {
      type: 'exercises', set: 'XVIII',
      items: {
        1: { answer: '60', check: REL, placeholder: AREA, hint: { en: '$\\left[\\tfrac{x^3}{3} + \\tfrac{x^2}{2} - 5x\\right]_0^6$. Type the area; the mean ordinate is the area divided by $6$.', ru: '$\\left[\\tfrac{x^3}{3} + \\tfrac{x^2}{2} - 5x\\right]_0^6$. Введите площадь; средняя ордината — это площадь, делённая на $6$.' } },
        2: { answer: '4/3 a^(5/2)', hint: { en: 'The integral of $2a\\sqrt x = 2a x^{1/2}$ is $\\tfrac{4a}{3} x^{3/2}$.', ru: 'Интеграл от $2a\\sqrt x = 2a x^{1/2}$ равен $\\tfrac{4a}{3} x^{3/2}$.' } },
        3: { answer: '2', check: REL, placeholder: AREA, hint: { en: 'The positive part runs from $0$ to $\\pi$, and the integral of $\\sin x$ is $-\\cos x$. Type the area; the mean ordinate is the area divided by $\\pi$.', ru: 'Положительная часть идёт от $0$ до $\\pi$, а интеграл от $\\sin x$ равен $-\\cos x$. Введите площадь; средняя ордината — это площадь, делённая на $\\pi$.' } },
        4: { answer: 'pi/2', check: REL, placeholder: AREA, hint: { en: 'Write $\\sin^2 x = \\tfrac12(1 - \\cos 2x)$ and integrate from $0$ to $\\pi$.', ru: 'Запишите $\\sin^2 x = \\tfrac12(1 - \\cos 2x)$ и проинтегрируйте от $0$ до $\\pi$.' } },
        5: { answer: '4/7', check: REL, hint: { en: 'The two branches differ by $2x^{5/2}$; integrate that from $0$ to $1$. Type the area between the branches.', ru: 'Ветви отличаются на $2x^{5/2}$; проинтегрируйте это от $0$ до $1$. Введите площадь между ветвями.' } },
        6: { answer: 'pi r^2 h/3', hint: { en: 'Spin the line $y = \\dfrac{r}{h}x$ about the axis of $x$, from $0$ to $h$. Each slice is $\\pi y^2\\,dx$.', ru: 'Поверните прямую $y = \\dfrac{r}{h}x$ вокруг оси $x$ от $0$ до $h$. Каждый ломтик равен $\\pi y^2\\,dx$.' } },
        7: { answer: '1.25', check: REL, hint: { en: 'The integral of $\\log_\\epsilon x$ is $x\\log_\\epsilon x - x$, and $x\\log_\\epsilon x$ goes to $0$ as $x$ goes to $0$.', ru: 'Интеграл от $\\log_\\epsilon x$ равен $x\\log_\\epsilon x - x$, а $x\\log_\\epsilon x$ стремится к $0$, когда $x$ стремится к $0$.' } },
        8: { answer: '76pi/3', check: REL, hint: { en: 'Volume $= \\int_0^4 \\pi(1 + x^2)\\,dx$. Done exactly it comes to $79.6$; Thompson\'s $79.4$ is a slip.', ru: 'Объём $= \\int_0^4 \\pi(1 + x^2)\\,dx$. Точно получается $79.6$; у Томпсона $79.4$ — описка.' } },
        9: { answer: 'pi^2/2', check: REL, hint: { en: 'Take one arch, from $0$ to $\\pi$: volume $= \\int_0^\\pi \\pi \\sin^2 x\\,dx$. Type the volume.', ru: 'Возьмите одну арку, от $0$ до $\\pi$: объём $= \\int_0^\\pi \\pi \\sin^2 x\\,dx$. Введите объём.' } },
        10: { answer: 'a ln(a)', placeholder: AREA, hint: { en: 'The curve is $y = \\dfrac{a}{x}$. Type the area; the mean ordinate is the area divided by $a - 1$.', ru: 'Кривая — это $y = \\dfrac{a}{x}$. Введите площадь; средняя ордината — это площадь, делённая на $a - 1$.' } },
        11: { answer: '2/pi', check: REL, placeholder: { en: 'arithmetical mean', ru: 'арифметическое среднее' }, hint: { en: 'One arch has area $2$ on a base of $\\pi$. The form-factor is then $\\dfrac{\\sqrt2/2}{2/\\pi}$.', ru: 'Площадь одной арки $2$ на основании $\\pi$. Коэффициент формы тогда равен $\\dfrac{\\sqrt2/2}{2/\\pi}$.' } },
        12: { answer: '9.5', check: REL, placeholder: { en: 'arithmetical mean', ru: 'арифметическое среднее' }, hint: { en: 'Arithmetical mean $= \\dfrac13 \\int_0^3 (x^2 + 3x + 2)\\,dx$. For the quadratic mean, square the function first.', ru: 'Арифметическое среднее $= \\dfrac13 \\int_0^3 (x^2 + 3x + 2)\\,dx$. Для квадратичного среднего сначала возведите функцию в квадрат.' } },
        14: { answer: '3.42/0.21 (e^1.68 - e^0.42)', check: REL, placeholder: AREA, hint: { en: 'The integral of $\\epsilon^{0.21x}$ is $\\dfrac{\\epsilon^{0.21x}}{0.21}$. Type the area; the mean ordinate is the area divided by $6$.', ru: 'Интеграл от $\\epsilon^{0.21x}$ равен $\\dfrac{\\epsilon^{0.21x}}{0.21}$. Введите площадь; средняя ордината — это площадь, делённая на $6$.' } },
        16: { answer: '1250pi/9', check: REL, hint: { en: '$y^2 = \\dfrac{x^3(10 - x)}{36}$, and the curve meets the axis at $x = 0$ and $x = 10$. Volume $= \\int_0^{10} \\pi y^2\\,dx$.', ru: '$y^2 = \\dfrac{x^3(10 - x)}{36}$, а ось кривая пересекает при $x = 0$ и $x = 10$. Объём $= \\int_0^{10} \\pi y^2\\,dx$.' } },
      },
    },
    {
      type: 'quiz',
      q: { en: 'A positive quantity keeps changing. Which is larger, its quadratic mean or its arithmetical mean?', ru: 'Положительная величина всё время меняется. Что больше — её квадратичное среднее или арифметическое?' },
      options: [
        { text: { en: 'The quadratic mean', ru: 'Квадратичное среднее' }, why: '' },
        { text: { en: 'The arithmetical mean', ru: 'Арифметическое среднее' }, why: { en: 'Look at Thompson\'s form-factors, $1.155$ and $1.11$: both are above $1$.', ru: 'Посмотрите на коэффициенты формы у Томпсона, $1.155$ и $1.11$: оба больше $1$.' } },
        { text: { en: 'They are always equal', ru: 'Они всегда равны' }, why: { en: 'Only for a quantity that never changes.', ru: 'Только для величины, которая не меняется.' } },
      ],
      answer: 0,
      explain: { en: 'Squaring gives the large values more weight than the small ones, so the root of the mean square comes out above the plain mean. Their ratio is the form-factor.', ru: 'Возведение в квадрат придаёт большим значениям больший вес, чем малым, поэтому корень из среднего квадрата выходит больше простого среднего. Их отношение и есть коэффициент формы.' },
    },
  ],
});
}
