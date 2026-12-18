{
Course.glossary({
  'poor-rate': { term: { ru: 'налог в пользу бедных' }, en: 'A local tax in Britain, collected per pound of a house\'s value, that paid for help to the poor. A <i>rate</i> in this sense is a tax.', ru: 'Местный налог в Британии, который брали со стоимости дома (столько-то пенсов с фунта) и тратили на помощь бедным. По-английски такой налог тоже называется <i>rate</i>.' },
  'bang went saxpence': { term: { ru: 'плакали шесть пенсов' }, en: 'The punch line of an old cartoon joke about a thrifty Scot: he had been in London only a short while when “bang went saxpence”, sixpence (half a shilling) gone.', ru: 'Концовка старого анекдота-карикатуры о бережливом шотландце: не успел он приехать в Лондон, как «бац — и плакали шесть пенсов» (полшиллинга).' },
  'fluxion': { term: { ru: 'флюксия' }, en: 'Newton\'s name for the rate at which a “flowing” quantity changes, written with a dot: $\\dot{x}$. It is the derivative with respect to time.', ru: 'Так Ньютон называл скорость изменения «текущей» величины и обозначал её точкой: $\\dot{x}$. Это производная по времени.' },
});
Course.autoterm([
  [{ en: /poor-rate/i, ru: /налог\p{L}* в пользу бедных/u }, 'poor-rate'],
  [{ en: /bang went saxpence/i, ru: /плакали шесть пенсов/u }, 'bang went saxpence'],
  [{ en: /fluxion/i, ru: /флюкси\p{L}*/iu }, 'fluxion'],
]);

const fmt2 = (n, d = 2) => (Math.abs(n) < 0.5 * Math.pow(10, -d) ? '0' : (+n.toFixed(d)).toString()).replace('-', '−');
const nice = r => { const m = Math.pow(10, Math.floor(Math.log10(r))); return [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= r); };

Course.lesson({
  id: 'ch8', num: 8, label: 'VIII', chapter: '08', minutes: 25,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'When Time Varies', ru: 'Когда меняется время' },
  summary: { en: 'Velocity is $\\dfrac{dy}{dt}$, acceleration is $\\dfrac{d^2y}{dt^2}$: the time-distance equation and its two derived functions tell the whole story of a motion.', ru: 'Скорость — это $\\dfrac{dy}{dt}$, ускорение — $\\dfrac{d^2y}{dt^2}$: уравнение «время — расстояние» и две его производные рассказывают о движении всё.' },
  blocks: [
    { type: 'orig', to: 'b9', notes: { b2: { en: 'Thompson\'s units: a yard is $0.9144$ m, a mile $1.609$ km, a foot (used in the examples below) $0.3048$ m. So $10$ yards per second is about $33$ km/h.', ru: 'Единицы Томпсона: ярд — $0.9144$ м, миля — $1.609$ км, фут (он встретится в примерах ниже) — $0.3048$ м. Так что $10$ ярдов в секунду — это около $33$ км/ч.' } } },
    {
      type: 'widget',
      title: { en: 'Average speed and speed at an instant', ru: 'Средняя скорость и скорость в данный миг' },
      caption: { en: 'A train runs the $200$ miles from London to Liverpool in $4$ hours, slow at the start and the end, fastest downhill. Top: distance $y$ against time $t$. The black line joins the blue point at $t$ to the red one at $t + dt$; its slope is the average speed over $dt$, also drawn below as the red bar on the speed curve. Shrink $dt$ and the average becomes the speed at that instant, $\\dfrac{dy}{dt}$. The grey dashed lines are the whole-trip average, $50$ miles an hour.', ru: 'Поезд проходит $200$ миль от Лондона до Ливерпуля за $4$ часа: медленно в начале и в конце, быстрее всего под уклон. Вверху — расстояние $y$ в зависимости от времени $t$. Чёрная прямая соединяет синюю точку при $t$ с красной при $t + dt$; её наклон — средняя скорость за $dt$, она же внизу — красная полоса на кривой скорости. Уменьшайте $dt$ — и средняя скорость станет скоростью в данный миг, $\\dfrac{dy}{dt}$. Серые пунктиры — средняя скорость за весь путь, $50$ миль в час.' },
      setup(el, api) {
        const ss = (a, b, t) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
        const shape = t => ss(0, 0.35, t) * (1 - ss(3.6, 4, t)) * (1 + 0.24 * Math.exp(-(((t - 2.6) / 0.25) ** 2)) - 0.12 * Math.exp(-(((t - 1.3) / 0.3) ** 2)));
        const N = 1600, ys = [0];
        for (let i = 1; i <= N; i++) ys.push(ys[i - 1] + (shape(4 * (i - 1) / N) + shape(4 * i / N)) / 2 * 4 / N);
        const K = 200 / ys[N];
        const vOf = t => K * shape(t);
        const yOf = t => { const u = Math.max(0, Math.min(N, t / 4 * N)), i = Math.min(N - 1, Math.floor(u)); return K * (ys[i] + (ys[i + 1] - ys[i]) * (u - i)); };
        let vmax = 0; for (let i = 0; i <= 400; i++) vmax = Math.max(vmax, vOf(i / 100));
        let t0 = 1.6, dt = 0.5;
        const MPH = api.L({ en: 'mph', ru: 'миль/ч' });
        const f = api.fig(el, (g, W, H, f) => {
          const split = Math.round(H * 0.56);
          const P = api.plot({ W, H }, { x: [0, 4], y: [0, 215], pad: { l: 44, r: 16, t: 14, b: H - split + 18 } });
          const Q = api.plot({ W, H }, { x: [0, 4], y: [0, Math.ceil(vmax * 1.15 / 10) * 10], pad: { l: 44, r: 16, t: split + 14, b: 30 } });
          const ink = api.css('--ink'), mute = api.css('--mute'), blue = api.css('--accent'), hot = api.css('--hot');
          P.grid(g, { dx: 1, dy: 50, xl: 't', yl: 'y' });
          Q.grid(g, { dx: 1, dy: 20, xl: 't', yl: 'v' });
          const t1 = t0 + dt, y0 = yOf(t0), y1 = yOf(t1), avg = (y1 - y0) / dt, inst = vOf(t0);
          P.clip(g);
          api.line(g, [P.X(0), P.Y(0)], [P.X(4), P.Y(200)], api.alpha(mute, 0.8), 1.2, [5, 4]);
          P.curve(g, yOf, blue, 2.3);
          const ext = 4;
          api.line(g, [P.X(t0 - ext), P.Y(y0 - ext * avg)], [P.X(t0 + ext), P.Y(y0 + ext * avg)], ink, 1.5);
          api.line(g, [P.X(t0), P.Y(y0)], [P.X(t1), P.Y(y0)], hot, 2.2);
          api.line(g, [P.X(t1), P.Y(y0)], [P.X(t1), P.Y(y1)], hot, 2.2);
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const ht = Math.max(0, Math.min(4, P.iX(f.ptr.x))), hy = yOf(ht), hv = vOf(ht);
            const a = f.anim('ghost', 1);
            g.globalAlpha = 0.7 * a;
            api.line(g, [P.X(ht - 0.3), P.Y(hy - 0.3 * hv)], [P.X(ht + 0.3), P.Y(hy + 0.3 * hv)], mute, 1.6);
            api.circle(g, [P.X(ht), P.Y(hy)], 4, null, mute);
            g.globalAlpha = 1;
            api.text(g, `${hv.toFixed(0)} ${MPH}`, P.X(ht), P.Y(hy) - 16, mute, 'center', 12);
          } else f.anim('ghost', 0);
          g.restore();
          Q.clip(g);
          api.line(g, [Q.X(0), Q.Y(50)], [Q.X(4), Q.Y(50)], api.alpha(mute, 0.8), 1.2, [5, 4]);
          g.fillStyle = api.alpha(hot, 0.12); g.fillRect(Q.X(t0), Q.Y(avg), Q.X(t1) - Q.X(t0), Q.Y(0) - Q.Y(avg));
          Q.curve(g, vOf, blue, 2.3);
          api.line(g, [Q.X(t0), Q.Y(avg)], [Math.max(Q.X(t1), Q.X(t0) + 2), Q.Y(avg)], hot, 3);
          api.circle(g, [Q.X(t0), Q.Y(inst)], 4, null, blue);
          g.restore();
          const K0 = [P.X(t0), P.Y(y0)], K1 = [P.X(t1), P.Y(y1)];
          const h0 = f.anim('k0', f.active === 't' || (!f.dragging && api.near(f.ptr, K0[0], K0[1], 20)) ? 1 : 0);
          const h1 = f.anim('k1', f.active === 'dt' || (!f.dragging && api.near(f.ptr, K1[0], K1[1], 20)) ? 1 : 0);
          api.knob(g, K1, hot, h1);
          api.knob(g, K0, blue, h0);
          f.P = P; f.K0 = K0; f.K1 = K1;
          readout.innerHTML = api.L({
            en: `${api.tex('t = ' + t0.toFixed(2))} h, ${api.tex('dt = ' + +dt.toPrecision(2))} h: &nbsp; average over ${api.tex('dt')} = <b>${avg.toFixed(2)}</b> ${MPH} &nbsp;&nbsp; speed at that instant ${api.tex('\\dfrac{dy}{dt}')} = <b>${inst.toFixed(2)}</b> ${MPH}`,
            ru: `${api.tex('t = ' + t0.toFixed(2))} ч, ${api.tex('dt = ' + +dt.toPrecision(2))} ч: &nbsp; средняя за ${api.tex('dt')} = <b>${avg.toFixed(2)}</b> ${MPH} &nbsp;&nbsp; скорость в этот миг ${api.tex('\\dfrac{dy}{dt}')} = <b>${inst.toFixed(2)}</b> ${MPH}`,
          });
        }, { height: 420 });
        const readout = api.readout(el);
        let sl;
        const clampT = () => { t0 = Math.max(0, Math.min(4 - dt, t0)); };
        api.drag(f, () => f.P ? [
          { x: f.K0[0], y: f.K0[1], set: px => { f.active = 't'; t0 = f.P.iX(px); clampT(); } },
          { x: f.K1[0], y: f.K1[1], set: px => { f.active = 'dt'; dt = Math.max(0.001, Math.min(4 - t0, f.P.iX(px) - t0)); sl.set(Math.log10(2 / dt)); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        sl = c.slider({ label: '$dt$', min: 0, max: 3.3, step: 0.01, value: Math.log10(2 / dt), format: v => `${+(2 * Math.pow(10, -v)).toPrecision(2)} ${api.L({ en: 'h', ru: 'ч' })}`, onInput: v => { dt = 2 * Math.pow(10, -v); clampT(); f.redraw(); } });
      },
    },
    {
      type: 'orig', to: 'b18',
      key: { b10: { en: 'Acceleration', ru: 'Ускорение' }, b12: { en: 'Force', ru: 'Сила' } },
      notes: { b16: { en: 'Newton\'s dots did not die out: physicists and engineers still write $\\dot{x}$ and $\\ddot{x}$ for rates with respect to time, just as Thompson suggests.', ru: 'Точки Ньютона не вымерли: физики и инженеры до сих пор пишут $\\dot{x}$ и $\\ddot{x}$ для производных по времени — ровно так, как предлагает Томпсон.' } },
    },
    { type: 'orig', to: 'b40', tips: {
      b22: { tex: 't^2 = 448', html: { en: 'Take $10.4$ from both sides, then divide by $0.2$: \\begin{align*} 0.2t^2 &= 100 - 10.4 = 89.6 \\\\ t^2 &= 89.6 / 0.2 = 448 \\\\ t &= \\sqrt{448} = 21.17 \\end{align*}', ru: 'Вычтем $10.4$ из обеих частей и разделим на $0.2$: \\begin{align*} 0.2t^2 &= 100 - 10.4 = 89.6 \\\\ t^2 &= 89.6 / 0.2 = 448 \\\\ t &= \\sqrt{448} = 21.17 \\end{align*}' } },
      b27: { tex: 't = 14.95', html: { en: 'Take $100$ from both sides and multiply by $5$ to clear the $0.2$: $t^2 + 15t - 448 = 0$. The usual formula for a quadratic gives \\[ t = \\frac{-15 ± \\sqrt{15^2 + 4 × 448}}{2} = \\frac{-15 ± 44.91}{2}, \\] that is $14.95$ or $-29.95$. Only the positive one fits here.', ru: 'Вычтем $100$ из обеих частей и умножим на $5$, чтобы избавиться от $0.2$: $t^2 + 15t - 448 = 0$. Обычная формула корней квадратного уравнения даёт \\[ t = \\frac{-15 ± \\sqrt{15^2 + 4 × 448}}{2} = \\frac{-15 ± 44.91}{2}, \\] то есть $14.95$ или $-29.95$. Здесь подходит только положительный корень.' } },
    } },
    {
      type: 'widget',
      title: { en: 'Thompson\'s five bodies', ru: 'Пять тел Томпсона' },
      caption: { en: 'On the track at the top the body moves along its line, with the point $O$ marked; the red arrow is its velocity. Below are the distance $x$, the velocity $v = \\dot{x}$ and the acceleration $a = \\ddot{x}$ against time. The red tangent on each curve has the slope given by the red dot on the curve below. Pick an example and watch where $v$ crosses zero: there the body stops and turns back.', ru: 'Вверху — путь, по которому движется тело, с отмеченной точкой $O$; красная стрелка — его скорость. Ниже — расстояние $x$, скорость $v = \\dot{x}$ и ускорение $a = \\ddot{x}$ в зависимости от времени. Наклон красной касательной на каждой кривой равен высоте красной точки на кривой под ней. Выберите пример и следите, где $v$ пересекает ноль: там тело останавливается и поворачивает назад.' },
      setup(el, api) {
        const exs = {
          1: { x: t => 0.2 * t * t + 10.4, v: t => 0.4 * t, a: () => 0.4, t: [0, 12], t0: 5, tex: 'x = 0.2t^2 + 10.4' },
          2: { x: t => 0.2 * t * t + 3 * t + 10.4, v: t => 0.4 * t + 3, a: () => 0.4, t: [-7.5, 10], t0: -2.5, tex: 'x = 0.2t^2 + 3t + 10.4' },
          3: { x: t => 0.2 * t * t - 3 * t + 10.4, v: t => 0.4 * t - 3, a: () => 0.4, t: [0, 20], t0: 7.5, tex: 'x = 0.2t^2 - 3t + 10.4' },
          4: { x: t => 0.2 * t ** 3 - 3 * t * t + 10.4, v: t => 0.6 * t * t - 6 * t, a: t => 1.2 * t - 6, t: [0, 16], t0: 2, tex: 'x = 0.2t^3 - 3t^2 + 10.4' },
          5: { x: t => 0.2 * t ** 3 - 3 * t + 10.4, v: t => 0.6 * t * t - 3, a: t => 1.2 * t, t: [0, 6], t0: 1, tex: 'x = 0.2t^3 - 3t + 10.4' },
        };
        let e = exs[1], t0 = e.t0, R, XR;
        const prep = () => {
          R = ['x', 'v', 'a'].map(k => {
            let lo = 0, hi = 0;
            for (let i = 0; i <= 200; i++) { const v = e[k](e.t[0] + (e.t[1] - e.t[0]) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); }
            if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
            const m = (hi - lo) * 0.12;
            return [lo - m, hi + m];
          });
          XR = [Math.min(0, R[0][0]), R[0][1]];
        };
        prep();
        const f = api.fig(el, (g, W, H, f) => {
          const padL = 34, padR = 16, trackH = 62, gap = 10, bottom = 24;
          const ph = (H - trackH - bottom - gap * 3) / 3;
          const T = t => padL + (t - e.t[0]) / (e.t[1] - e.t[0]) * (W - padL - padR);
          const iT = px => e.t[0] + (px - padL) / (W - padL - padR) * (e.t[1] - e.t[0]);
          const ink = api.css('--ink'), mute = api.css('--mute'), blue = api.css('--accent'), hot = api.css('--hot');
          const inPlot = f.ptr.in && f.ptr.y > trackH && f.ptr.x >= padL && f.ptr.x <= W - padR && !f.dragging && !f.nearHandle;
          const ht = inPlot ? Math.max(e.t[0], Math.min(e.t[1], iT(f.ptr.x))) : t0;
          const tx = x => padL + (x - XR[0]) / (XR[1] - XR[0]) * (W - padL - padR);
          const ty = 30;
          api.line(g, [padL - 6, ty], [W - padR + 6, ty], ink, 1.2);
          const st = nice((XR[1] - XR[0]) / 6);
          g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
          for (let x = Math.ceil(XR[0] / st) * st; x <= XR[1] + 1e-9; x += st) { g.moveTo(tx(x), ty); g.lineTo(tx(x), ty + 4); }
          g.stroke();
          for (let x = Math.ceil(XR[0] / st) * st; x <= XR[1] + 1e-9; x += st) if (Math.abs(x) > 1e-9) api.text(g, fmt2(x, 1), tx(x), ty + 15, mute, 'center', 11, 400);
          api.line(g, [tx(0), ty - 8], [tx(0), ty + 8], ink, 1.6);
          api.label(g, 'O', tx(0), ty + 16, ink, 'center', 14);
          const bx = tx(e.x(ht)), vv = e.v(ht);
          let vmax = 0; for (let i = 0; i <= 100; i++) vmax = Math.max(vmax, Math.abs(e.v(e.t[0] + (e.t[1] - e.t[0]) * i / 100)));
          const alen = vmax ? vv / vmax * 60 : 0;
          if (Math.abs(alen) > 3) api.arrow(g, [bx, ty - 14], [bx + alen, ty - 14], hot, 2);
          api.circle(g, [bx, ty], 7, api.css('--bg'), blue, 2);
          const panels = R.map((r, i) => { const p0 = trackH + gap + i * (ph + gap); return { p0, Y: y => p0 + (1 - (y - r[0]) / (r[1] - r[0])) * ph }; });
          const fns = [e.x, e.v, e.a], names = ['x', 'v', 'a'];
          panels.forEach((p, i) => {
            const ay = p.Y(0);
            api.arrow(g, [padL - 4, ay], [W - padR + 8, ay], ink, 1);
            if (e.t[0] < 0) api.line(g, [T(0), p.p0], [T(0), p.p0 + ph], api.alpha(ink, 0.5), 1);
            const ts = nice((e.t[1] - e.t[0]) / 8);
            g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
            for (let t = Math.ceil(e.t[0] / ts) * ts; t <= e.t[1] + 1e-9; t += ts) { g.moveTo(T(t), ay); g.lineTo(T(t), ay + 4); }
            g.stroke();
            if (i === 2) for (let t = Math.ceil(e.t[0] / ts) * ts; t <= e.t[1] + 1e-9; t += ts) api.text(g, fmt2(t, 1), T(t), H - 10, mute, 'center', 11.5, 400);
            const hov = f.ptr.in && f.ptr.y >= p.p0 && f.ptr.y <= p.p0 + ph;
            const lift = f.anim('p' + i, hov ? 1 : 0);
            api.label(g, names[i], 12, p.p0 + ph / 2, hov ? ink : mute, 'center', 15 + lift);
            g.save(); g.beginPath(); g.rect(padL, p.p0 - 2, W - padL - padR, ph + 4); g.clip();
            g.strokeStyle = blue; g.lineWidth = 2 + 0.6 * lift; g.lineJoin = 'round'; g.beginPath();
            const Nn = Math.max(80, Math.round(W));
            for (let k = 0; k <= Nn; k++) { const t = e.t[0] + (e.t[1] - e.t[0]) * k / Nn, y = p.Y(fns[i](t)); if (k) g.lineTo(T(t), y); else g.moveTo(T(t), y); }
            g.stroke();
            const yv = fns[i](ht);
            if (i < 2) {
              const sl = fns[i + 1](ht), w = (e.t[1] - e.t[0]) * 0.12;
              api.line(g, [T(ht - w), p.Y(yv - w * sl)], [T(ht + w), p.Y(yv + w * sl)], hot, 1.8);
            }
            g.restore();
            if (i > 0) api.circle(g, [T(ht), p.Y(yv)], 4.5, null, hot);
          });
          api.line(g, [T(ht), trackH + gap], [T(ht), H - bottom], api.alpha(mute, 0.5), 1, [3, 4]);
          const Kp = [T(t0), panels[0].Y(e.x(t0))];
          const kh = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, Kp, blue, kh);
          f.Kp = Kp; f.iT = iT;
          const rest = Math.abs(vv) < 0.02;
          readout.innerHTML = `${api.tex(e.tex)}<br>${api.tex('t = ' + fmt2(ht))} ${api.L({ en: 's', ru: 'с' })}: &nbsp; ${api.tex('x')} = <b>${fmt2(e.x(ht))}</b> ${api.L({ en: 'ft', ru: 'фут' })}, &nbsp; ${api.tex('v')} = <b>${fmt2(vv)}</b> ${api.L({ en: 'ft/s', ru: 'фут/с' })}, &nbsp; ${api.tex('a')} = <b>${fmt2(e.a(ht))}</b> ${api.L({ en: 'ft/s²', ru: 'фут/с²' })}${rest ? ' &nbsp; ' + api.L({ en: '<b>at rest</b>', ru: '<b>стоит на месте</b>' }) : ''}`;
        }, { height: 440 });
        const readout = api.readout(el);
        const setT = px => { t0 = Math.max(e.t[0], Math.min(e.t[1], f.iT(px))); };
        api.drag(f, () => f.Kp ? [{ x: f.Kp[0], y: f.Kp[1], set: px => setT(px) }] : [], { radius: 22, onEmpty: px => { if (f.iT) setT(px); } });
        const c = api.controls(el);
        c.seg({ label: { en: 'Example', ru: 'Пример' }, options: [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], value: 1, onChange: v => { e = exs[v]; t0 = e.t0; prep(); f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'brake',
      q: { en: 'A car brakes so that the distance it covers after the brakes go on is $s = 24t - 1.5t^2$ metres, $t$ in seconds. How far does it go before it stops?', ru: 'Автомобиль тормозит так, что путь, пройденный после нажатия на тормоз, равен $s = 24t - 1.5t^2$ метров, $t$ — в секундах. Какой путь он пройдёт до остановки?' },
      answer: 96,
      placeholder: { en: 'metres', ru: 'метров' },
      hint: { en: 'It stops when $v = \\dot{s} = 24 - 3t$ is zero. Find that $t$, then put it into $s$.', ru: 'Он останавливается, когда $v = \\dot{s} = 24 - 3t$ равно нулю. Найдите это $t$ и подставьте в $s$.' },
      explain: { en: '$v = 0$ at $t = 8$ s, and $s = 24 \\times 8 - 1.5 \\times 64 = 96$ m. The deceleration is $\\ddot{s} = -3$ m/s² all the way.', ru: '$v = 0$ при $t = 8$ с, и $s = 24 \\times 8 - 1.5 \\times 64 = 96$ м. Замедление всё время равно $\\ddot{s} = -3$ м/с².' },
    },
    {
      type: 'check', id: 'firstrest',
      q: { en: 'A point moves along a line so that $s = t^3 - 9t^2 + 24t$ (metres, seconds). At what time does it first come to rest?', ru: 'Точка движется по прямой так, что $s = t^3 - 9t^2 + 24t$ (метры, секунды). В какой момент она впервые останавливается?' },
      answer: 2,
      placeholder: { en: 'seconds', ru: 'секунд' },
      hint: { en: '$v = 3t^2 - 18t + 24 = 3(t^2 - 6t + 8)$. When is that zero?', ru: '$v = 3t^2 - 18t + 24 = 3(t^2 - 6t + 8)$. Когда это равно нулю?' },
      explain: { en: '$3(t - 2)(t - 4) = 0$: it stops at $t = 2$ s, and again at $t = 4$ s.', ru: '$3(t - 2)(t - 4) = 0$: точка останавливается при $t = 2$ с и ещё раз при $t = 4$ с.' },
    },
    {
      type: 'quiz',
      q: { en: 'The same point, $s = t^3 - 9t^2 + 24t$. What is it doing between $t = 2$ and $t = 4$?', ru: 'Та же точка, $s = t^3 - 9t^2 + 24t$. Что она делает между $t = 2$ и $t = 4$?' },
      options: [
        { text: { en: 'Moving backwards', ru: 'Движется назад' }, why: '' },
        { text: { en: 'Standing still', ru: 'Стоит на месте' }, why: { en: 'It is at rest only at the two instants $t = 2$ and $t = 4$.', ru: 'Она покоится только в два мгновения: $t = 2$ и $t = 4$.' } },
        { text: { en: 'Moving forwards, more slowly', ru: 'Движется вперёд, но медленнее' }, why: { en: 'Try $t = 3$: $v = 27 - 54 + 24 = -3$, which is negative.', ru: 'Возьмите $t = 3$: $v = 27 - 54 + 24 = -3$ — отрицательно.' } },
      ],
      answer: 0,
      explain: { en: 'Between the two stops $v = 3(t-2)(t-4)$ is negative, so $s$ is getting smaller: the point goes back from $s = 20$ to $s = 16$.', ru: 'Между двумя остановками $v = 3(t-2)(t-4)$ отрицательна, так что $s$ уменьшается: точка отходит назад от $s = 20$ до $s = 16$.' },
    },
    { type: 'orig', to: 'b49', notes: { b49: { en: 'A slip in the original: the condition is $0 = 2 - 0.3t^2$ (a square, not a cube), which gives $t = \\sqrt{2/0.3} = 2.58$ s, as printed.', ru: 'Опечатка в оригинале: условие — $0 = 2 - 0.3t^2$ (квадрат, а не куб), отсюда $t = \\sqrt{2/0.3} = 2.58$ с, как и напечатано.' } } },
    {
      type: 'widget',
      title: { en: 'The wheel that turns back', ru: 'Колесо, которое поворачивает назад' },
      caption: { en: 'Example (6): $\\theta = 3 + 2t - 0.1t^3$. The red spoke has turned through $\\theta$ from the dashed start line; the blue arc shows the angular velocity $\\omega = \\dot\\theta$, its length and direction. On the graph the slope of the red tangent is $\\omega$. Move $t$: the wheel slows down, passes one revolution (the dashed level $2\\pi$) at $2.11$ s, stops at $2.58$ s and turns back through one revolution at $3.03$ s.', ru: 'Пример (6): $\\theta = 3 + 2t - 0.1t^3$. Красная спица повернулась на угол $\\theta$ от пунктирной начальной линии; синяя дуга показывает угловую скорость $\\omega = \\dot\\theta$ — её величину и направление. На графике наклон красной касательной равен $\\omega$. Меняйте $t$: колесо замедляется, проходит один оборот (пунктирный уровень $2\\pi$) за $2.11$ с, останавливается при $2.58$ с и при $3.03$ с проходит этот оборот обратно.' },
      setup(el, api) {
        const th = t => 3 + 2 * t - 0.1 * t ** 3, om = t => 2 - 0.3 * t * t, al = t => -0.6 * t;
        let t0 = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W >= 540;
          const wheelW = wide ? Math.min(W * 0.38, H - 20) : W;
          const wheelH = wide ? H : 150;
          const r = Math.min(wheelW, wheelH) / 2 - 22;
          const C = [wide ? wheelW / 2 + 6 : W / 2, wide ? H / 2 : wheelH / 2 + 2];
          const P = api.plot({ W, H }, { x: [0, 4.5], y: [0, 7.5], pad: wide ? { l: wheelW + 44, r: 16, t: 14, b: 30 } : { l: 40, r: 16, t: wheelH + 12, b: 30 } });
          const ink = api.css('--ink'), mute = api.css('--mute'), blue = api.css('--accent'), hot = api.css('--hot');
          const ang = th(t0), w = om(t0);
          const hovW = f.ptr.in && Math.hypot(f.ptr.x - C[0], f.ptr.y - C[1]) < r + 14;
          const lw = f.anim('w', hovW ? 1 : 0);
          api.line(g, C, [C[0] + r + 14, C[1]], mute, 1.2, [4, 4]);
          g.strokeStyle = api.alpha(hot, 0.5 + 0.3 * lw); g.lineWidth = 2; g.beginPath();
          const turns = ang / (2 * Math.PI), part = ang - 2 * Math.PI * Math.floor(turns);
          g.arc(C[0], C[1], r * 0.32, 0, -part, true); g.stroke();
          api.circle(g, C, r, ink, api.alpha(blue, 0.06 + 0.05 * lw), 2.2);
          for (let k = 0; k < 6; k++) {
            const a = -ang + k * Math.PI / 3;
            api.line(g, C, [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)], k ? api.alpha(ink, 0.45) : hot, k ? 1.4 : 3);
          }
          api.circle(g, C, 4, null, ink);
          if (Math.abs(w) > 0.02) {
            const R2 = r + 9, a0 = -ang, span = -w * 0.7;
            g.strokeStyle = blue; g.lineWidth = 2.2; g.beginPath();
            g.arc(C[0], C[1], R2, a0, a0 + span, span < 0); g.stroke();
            const ae = a0 + span, dir = span < 0 ? -1 : 1;
            const pe = [C[0] + R2 * Math.cos(ae), C[1] + R2 * Math.sin(ae)];
            const tn = [-Math.sin(ae) * dir, Math.cos(ae) * dir];
            api.arrow(g, [pe[0] - tn[0] * 6, pe[1] - tn[1] * 6], [pe[0] + tn[0] * 2, pe[1] + tn[1] * 2], blue, 2);
          }
          P.grid(g, { dx: 1, dy: 2, xl: 't', yl: 'θ' });
          P.clip(g);
          api.line(g, [P.X(0), P.Y(2 * Math.PI)], [P.X(4.5), P.Y(2 * Math.PI)], mute, 1.2, [5, 4]);
          P.curve(g, th, blue, 2.3);
          [2.11, 3.03].forEach(t => api.circle(g, [P.X(t), P.Y(2 * Math.PI)], 3.5, mute, api.css('--bg'), 1.5));
          const y0 = ang, ext = 0.7;
          api.line(g, [P.X(t0 - ext), P.Y(y0 - ext * w)], [P.X(t0 + ext), P.Y(y0 + ext * w)], hot, 1.8);
          g.restore();
          api.text(g, '2π', P.X(4.5) - 2, P.Y(2 * Math.PI) - 10, mute, 'right', 11.5, 400);
          const K = [P.X(t0), P.Y(y0)];
          const kh = f.anim('k', f.dragging || (!f.dragging && api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0);
          api.knob(g, K, blue, kh);
          f.P = P; f.K = K;
          const state = Math.abs(w) < 0.02 ? api.L({ en: 'at rest', ru: 'стоит' }) : w > 0 ? api.L({ en: 'turning forwards', ru: 'вращается вперёд' }) : api.L({ en: 'turning backwards', ru: 'вращается назад' });
          readout.innerHTML = `${api.tex('t = ' + t0.toFixed(2))} ${api.L({ en: 's', ru: 'с' })}: &nbsp; ${api.tex('\\theta')} = <b>${ang.toFixed(2)}</b> ${api.L({ en: 'rad', ru: 'рад' })} = ${(turns).toFixed(3)} ${api.L({ en: 'rev', ru: 'об.' })}, &nbsp; ${api.tex('\\omega')} = <b>${fmt2(w)}</b> ${api.L({ en: 'rad/s', ru: 'рад/с' })}, &nbsp; ${api.tex('\\alpha')} = <b>${fmt2(al(t0))}</b> ${api.L({ en: 'rad/s²', ru: 'рад/с²' })} &nbsp; (${state})`;
        }, { height: 380 });
        const readout = api.readout(el);
        let sl;
        const setT = px => { t0 = Math.max(0, Math.min(4.5, f.P.iX(px))); sl.set(t0); };
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => setT(px) }] : [], { radius: 22 });
        const c = api.controls(el);
        sl = c.slider({ label: '$t$', min: 0, max: 4.5, step: 0.01, value: t0, format: v => `${v.toFixed(2)} ${api.L({ en: 's', ru: 'с' })}`, onInput: v => { t0 = v; f.redraw(); } });
        c.button({ label: { en: 'At rest: $t = 2.58$', ru: 'Остановка: $t = 2.58$' }, onClick: () => { t0 = Math.sqrt(2 / 0.3); sl.set(t0); f.redraw(); } });
      },
    },
    {
      type: 'exercises', set: 'V',
      items: {
        1: { answer: '2b + 12c t^2', placeholder: 'd²y/dt² = …', hint: { en: 'Type $\\dfrac{d^2y}{dt^2}$. The first step gives $\\dfrac{dy}{dt} = 2bt + 4ct^3$.', ru: 'Введите $\\dfrac{d^2y}{dt^2}$. Первый шаг даёт $\\dfrac{dy}{dt} = 2bt + 4ct^3$.' } },
        2: { answer: '32t', placeholder: 'v = …', hint: { en: 'Type the velocity at any time $t$; then put in $t = 2$, $4.6$ and $0.01$ to get Thompson\'s numbers.', ru: 'Введите скорость в любой момент $t$; потом подставьте $t = 2$, $4.6$ и $0.01$ — получатся числа Томпсона.' } },
        3: { answer: 'a - g t', placeholder: 'ẋ = …', hint: { en: 'Type $\\dot{x}$. Thompson\'s printed answer has lost its dot: it should read $\\dot{x} = a - gt$.', ru: 'Введите $\\dot{x}$. В напечатанном ответе Томпсона потерялась точка: должно быть $\\dot{x} = a - gt$.' } },
        4: { answer: 45.1, check: { tol: 0.002, rel: true }, placeholder: { en: 'feet per second', ru: 'футов в секунду' } },
        5: { answer: 12.4, check: { tol: 0.002, rel: true }, placeholder: 'ft/s²' },
        6: { answer: 11.2, check: { tol: 0.002, rel: true }, placeholder: 'ω = …', hint: { en: 'Find the angular velocity $\\omega = \\dot\\theta$ when $t = 1\\frac12$ s.', ru: 'Найдите угловую скорость $\\omega = \\dot\\theta$ при $t = 1\\frac12$ с.' } },
        7: { answer: '20.4t^2 - 10.8', placeholder: 'v = …', hint: { en: 'Type the velocity at any time; then the acceleration is its derivative.', ru: 'Введите скорость в любой момент; ускорение — её производная.' } },
        8: { answer: '1/(30 (t-125)^(2/3))', check: { range: { t: [130, 600] } }, placeholder: 'v = …', hint: { en: 'Type the velocity. $\\sqrt[3]{t - 125} = (t-125)^{1/3}$.', ru: 'Введите скорость. $\\sqrt[3]{t - 125} = (t-125)^{1/3}$.' } },
        9: { answer: '0.8 - 8t/(4+t^2)^2', placeholder: 'v = …', hint: { en: 'Type the velocity. $\\dfrac{4}{4+t^2} = 4(4+t^2)^{-1}$.', ru: 'Введите скорость. $\\dfrac{4}{4+t^2} = 4(4+t^2)^{-1}$.' } },
        10: { answer: '2', placeholder: 'n = …', hint: { en: 'Type the $n$ that doubles the velocity. $v = nt^{n-1}$, so $\\dfrac{v_{10}}{v_5} = 2^{n-1}$.', ru: 'Введите $n$, при котором скорость удваивается. $v = nt^{n-1}$, так что $\\dfrac{v_{10}}{v_5} = 2^{n-1}$.' } },
      },
    },
    {
      type: 'check', id: 'stonetop',
      q: { en: 'A stone is thrown straight up; its height is $h = 20t - 4.9t^2$ metres after $t$ seconds. When does it reach the top?', ru: 'Камень брошен вертикально вверх; через $t$ секунд его высота равна $h = 20t - 4.9t^2$ метров. Когда он достигнет верхней точки?' },
      answer: 20 / 9.8,
      placeholder: { en: 'seconds', ru: 'секунд' },
      hint: { en: 'At the top it is neither rising nor falling: $\\dot{h} = 0$.', ru: 'В верхней точке камень не поднимается и не падает: $\\dot{h} = 0$.' },
      explain: { en: '$\\dot{h} = 20 - 9.8t = 0$ at $t \\approx 2.04$ s; the height there is about $20.4$ m.', ru: '$\\dot{h} = 20 - 9.8t = 0$ при $t \\approx 2.04$ с; высота там около $20.4$ м.' },
    },
    {
      type: 'quiz',
      q: { en: 'The same stone, at the very top of its flight. Which is zero there?', ru: 'Тот же камень в самой верхней точке полёта. Что там равно нулю?' },
      options: [
        { text: { en: 'Only the velocity $\\dot{h}$', ru: 'Только скорость $\\dot{h}$' }, why: '' },
        { text: { en: 'Both the velocity and the acceleration', ru: 'И скорость, и ускорение' }, why: { en: '$\\ddot{h} = -9.8$ at every moment. If it were zero at the top, the stone would hang there.', ru: '$\\ddot{h} = -9.8$ в любой момент. Будь оно нулём в верхней точке, камень бы там и завис.' } },
        { text: { en: 'Only the acceleration $\\ddot{h}$', ru: 'Только ускорение $\\ddot{h}$' }, why: { en: 'The acceleration never changes here; it is the velocity that passes through zero.', ru: 'Ускорение здесь вообще не меняется; через ноль проходит скорость.' } },
      ],
      answer: 0,
      explain: { en: 'The velocity changes from up to down and is zero for an instant; the acceleration stays $-9.8$ m/s² all the time, as in Thompson\'s examples with constant $a$.', ru: 'Скорость меняется с «вверх» на «вниз» и на миг равна нулю; ускорение всё время равно $-9.8$ м/с², как в примерах Томпсона с постоянным $a$.' },
    },
  ],
});
}
