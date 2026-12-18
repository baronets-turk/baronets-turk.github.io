{
Course.glossary({
  'radian': { term: { ru: 'радиан' }, en: 'The natural unit of angle: the angle whose arc on a circle is as long as the radius. A whole turn is $2\\pi$ radians, or $360°$, so one radian is about $57.3°$. The rules of this chapter hold only for angles in radians.', ru: 'Естественная единица угла: угол, дуга которого равна радиусу. Полный оборот — это $2\\pi$ радиан, или $360°$, так что радиан равен примерно $57.3°$. Правила этой главы верны только для углов в радианах.' },
  'simple harmonic motion': { term: { ru: 'простое гармоническое движение' }, en: 'Motion like the shadow of a point going steadily round a circle: the position goes as $\\sin 2\\pi nt$. A weight bobbing on a spring and a pendulum with small swings move this way.', ru: 'Движение, подобное тени точки, равномерно бегущей по кругу: положение меняется как $\\sin 2\\pi nt$. Так движутся груз, качающийся на пружине, и маятник при малых размахах.' },
});
Course.autoterm([
  [{ en: /\bradians\b/, ru: /радиан(?!\p{L})/u }, 'radian'],
  [{ en: /simple harmonic motion/i, ru: /прост\p{L}* гармоническ\p{L}* движени\p{L}*/iu }, 'simple harmonic motion'],
]);

const DEG = Math.PI / 180;

Course.lesson({
  id: 'ch15', num: 15, label: 'XV', chapter: '15', minutes: 25,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'How to deal with Sines and Cosines', ru: 'Как обращаться с синусами и косинусами' },
  summary: {
    en: 'The slope of $\\sin\\theta$ is $\\cos\\theta$, the slope of $\\cos\\theta$ is $-\\sin\\theta$, and differentiated twice a sine comes back as minus itself.',
    ru: 'Наклон $\\sin\\theta$ равен $\\cos\\theta$, наклон $\\cos\\theta$ равен $-\\sin\\theta$, а продифференцированный дважды синус возвращается как минус он сам.',
  },
  blocks: [
    { type: 'orig', to: 'b4', skip: ['b3'] },
    {
      type: 'widget',
      figs: ['f43'],
      title: { en: 'The sine grows by $dy$ when the angle grows by $d\\theta$', ru: 'Синус прирастает на $dy$, когда угол прирастает на $d\\theta$' },
      caption: {
        en: 'The circle has radius $1$, so the blue height $y$ is $\\sin\\theta$. The red arc is $d\\theta$. The sine grows by the red $dy$. The lens on the right magnifies the tip: the little triangle there has the arc $d\\theta$ for its long side and the same shape as the big triangle turned on its side, so $dy = \\cos\\theta\\cdot d\\theta$. Shrink $d\\theta$ and $\\dfrac{dy}{d\\theta}$ settles on $\\cos\\theta$.',
        ru: 'Радиус круга равен $1$, поэтому синяя высота $y$ — это $\\sin\\theta$. Красная дуга — это $d\\theta$. Синус прирастает на красное $dy$. Лупа справа увеличивает кончик: маленький треугольник там имеет длинной стороной дугу $d\\theta$ и ту же форму, что большой треугольник, повёрнутый набок, поэтому $dy = \\cos\\theta\\cdot d\\theta$. Уменьшайте $d\\theta$ — и $\\dfrac{dy}{d\\theta}$ останавливается на $\\cos\\theta$.',
      },
      setup(el, api) {
        let th = 0.7, dth = 0.3;
        const TAU = 2 * Math.PI;
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W > 560;
          const R = Math.min(H / 2 - 28, (wide ? W * 0.56 : W) / 2 - 34);
          const cx = wide ? W * 0.28 + 6 : W / 2, cy = H / 2;
          const ink = api.css('--ink'), hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute');
          const at = (a, r = R) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
          const t1 = th + dth, A = at(th), B = at(t1), C = [B[0], A[1]];
          api.line(g, [cx - R - 12, cy], [cx + R + 16, cy], ink, 1);
          g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
          api.line(g, [cx, cy], A, ink, 1.3);
          api.line(g, [cx, cy], B, ink, 1.3);
          g.strokeStyle = mute; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, 26, -th, 0); g.stroke();
          const hy = f.ptr.in && !f.dragging && Math.abs(f.ptr.x - A[0]) < 8 && (f.ptr.y - cy) * (f.ptr.y - A[1]) <= 0;
          const ly = f.anim('y', hy ? 1 : 0);
          api.line(g, [B[0], cy], C, mute, 1, [4, 3]);
          api.line(g, A, C, mute, 1, [4, 3]);
          api.line(g, [A[0], cy], A, acc, 2.2 + ly);
          g.strokeStyle = hot; g.lineWidth = 3.5; g.beginPath(); g.arc(cx, cy, R, -t1, -th); g.stroke();
          api.line(g, C, B, hot, 3);
          api.label(g, 'θ', ...at(th / 2, 40), ink);
          api.label(g, 'O', cx - 10, cy + 13, ink);
          api.label(g, 'y', A[0] + (Math.cos(th) >= 0 ? -10 : 10), (cy + A[1]) / 2, acc, Math.cos(th) >= 0 ? 'right' : 'left');
          if (dth * R > 14) api.label(g, 'dθ', ...at(th + dth / 2, R + 18), hot);
          if (Math.abs(B[1] - A[1]) > 12) api.label(g, 'dy', B[0] + (Math.cos(t1) >= 0 ? 10 : -10), (A[1] + B[1]) / 2, hot, Math.cos(t1) >= 0 ? 'left' : 'right');
          if (wide) {
            const ix = W * 0.77, iy = cy, ri = Math.min(H / 2 - 18, W * 0.2);
            const lift = f.anim('lens', api.near(f.ptr, ix, iy, ri) ? 1 : 0);
            const rr = ri + 3 * lift;
            const Z = 1.25 * ri / dth, mid = th + dth / 2, mu = Math.cos(mid), mv = Math.sin(mid);
            const Lp = (u, v) => [ix + (u - mu) * Z, iy - (v - mv) * Z];
            g.save();
            g.beginPath(); g.arc(ix, iy, rr, 0, TAU); g.fillStyle = api.css('--card'); g.fill(); g.clip();
            api.line(g, Lp(0, 0), Lp(Math.cos(th) * 1.5, Math.sin(th) * 1.5), api.alpha(ink, 0.5), 1);
            api.line(g, Lp(0, 0), Lp(Math.cos(t1) * 1.5, Math.sin(t1) * 1.5), api.alpha(ink, 0.5), 1);
            const a0 = Lp(Math.cos(th), Math.sin(th)), b0 = Lp(Math.cos(t1), Math.sin(t1)), c0 = [b0[0], a0[1]];
            api.line(g, a0, c0, mute, 1.2, [5, 4]);
            api.line(g, [a0[0], a0[1]], [a0[0], iy + rr], acc, 2.2);
            g.strokeStyle = hot; g.lineWidth = 3; g.beginPath();
            for (let i = 0; i <= 40; i++) { const a = th + dth * i / 40, p = Lp(Math.cos(a), Math.sin(a)); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
            g.stroke();
            api.line(g, c0, b0, hot, 3);
            const nx = Math.cos(mid), ny = -Math.sin(mid);
            api.label(g, 'dθ', (a0[0] + b0[0]) / 2 + nx * 18, (a0[1] + b0[1]) / 2 + ny * 18, hot);
            api.label(g, 'dy', c0[0] + (Math.cos(t1) >= 0 ? 16 : -16), (c0[1] + b0[1]) / 2, hot);
            g.restore();
            api.circle(g, [ix, iy], rr, api.alpha(hot, 0.5 + 0.3 * lift), null, 1.5 + lift);
            api.text(g, `× ${Math.round(Z / R)}`, ix, iy + rr - 14, mute, 'center', 12);
            api.text(g, `dy ≈ cos θ · dθ`, ix, iy - rr + 16, ink, 'center', 13, 600);
          }
          api.knob(g, B, hot, f.anim('kb', f.active === 'b' || (!f.dragging && api.near(f.ptr, B[0], B[1], 20)) ? 1 : 0));
          api.knob(g, A, acc, f.anim('ka', f.active === 'a' || (!f.dragging && api.near(f.ptr, A[0], A[1], 20)) ? 1 : 0));
          f.c = { cx, cy, A, B };
          const dy = Math.sin(t1) - Math.sin(th);
          readout.innerHTML = `${api.tex('\\theta = ' + (th / DEG).toFixed(1) + '°')}, &nbsp; ${api.tex('d\\theta = ' + dth.toFixed(3))}: &nbsp; ${api.tex('dy = ' + dy.toFixed(4))}, &nbsp; ${api.tex('\\dfrac{dy}{d\\theta} = ')} <b>${(dy / dth).toFixed(4)}</b> &nbsp;&nbsp; ${api.tex('\\cos\\theta = ')} <b>${Math.cos(th).toFixed(4)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        let sl;
        const ang = (px, py) => Math.atan2(f.c.cy - py, px - f.c.cx);
        api.drag(f, () => f.c ? [
          { x: f.c.B[0], y: f.c.B[1], set: (px, py) => { f.active = 'b'; let d = ang(px, py) - th; while (d <= -Math.PI) d += TAU; while (d > Math.PI) d -= TAU; dth = Math.max(0.01, Math.min(0.6, d)); sl.set(dth); } },
          { x: f.c.A[0], y: f.c.A[1], set: (px, py) => { f.active = 'a'; th = (ang(px, py) + TAU) % TAU; } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        sl = c.slider({ label: '$d\\theta$', min: 0.01, max: 0.6, step: 0.01, value: dth, format: v => (+v).toFixed(2), onInput: v => { dth = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b10', skip: ['b9', 'b10'], key: { b7: { en: 'The sine', ru: 'Синус' } }, notes: { b8: {
      en: 'The rule $\\dfrac{d(\\sin\\theta)}{d\\theta} = \\cos\\theta$ holds only when $\\theta$ is measured in [[radian|radians]]: the step “$\\sin\\frac{1}{2}d\\theta$ is the same as $\\frac{1}{2}d\\theta$” needs it. The figures mark degrees only to make them easy to read.',
      ru: 'Правило $\\dfrac{d(\\sin\\theta)}{d\\theta} = \\cos\\theta$ верно, только если $\\theta$ измеряется в [[radian|радианах]]: без этого не работает шаг «$\\sin\\frac{1}{2}d\\theta$ — то же, что $\\frac{1}{2}d\\theta$». Градусы на рисунках — только для удобства чтения.',
    } } },
    {
      type: 'widget',
      figs: ['f44', 'f45'],
      title: { en: 'The slope of one curve drawn as another', ru: 'Наклон одной кривой, нарисованный как другая кривая' },
      caption: {
        en: 'The red line is the tangent at the blue point; its slope is the red bar on the lower graph. As the point runs along, the bar traces out the lower graph: the slope of $\\sin\\theta$ is $\\cos\\theta$, Thompson\'s Figures 44 and 45. Choose $\\cos\\theta$ or $\\tan\\theta$ below to see the other two rules. Angles are marked in degrees, but slopes are per radian.',
        ru: 'Красная прямая — касательная в синей точке; её наклон — красный столбик на нижнем графике. Пока точка бежит вдоль кривой, столбик прочерчивает нижний график: наклон $\\sin\\theta$ равен $\\cos\\theta$, это рис. 44 и 45 Томпсона. Выберите ниже $\\cos\\theta$ или $\\tan\\theta$, чтобы увидеть два других правила. Углы отмечены в градусах, но наклоны — на радиан.',
      },
      setup(el, api) {
        let fn = 'sin', d = 60;
        const F = {
          sin: { y: Math.sin, s: Math.cos, yr: [-1.3, 1.3], sr: [-1.3, 1.3], dy: 0.5, ds: 0.5, ts: '\\cos\\theta' },
          cos: { y: Math.cos, s: t => -Math.sin(t), yr: [-1.3, 1.3], sr: [-1.3, 1.3], dy: 0.5, ds: 0.5, ts: '-\\sin\\theta' },
          tan: { y: Math.tan, s: t => 1 / (Math.cos(t) * Math.cos(t)), yr: [-4, 4], sr: [-1, 9.5], dy: 2, ds: 2, ts: '\\sec^2\\theta' },
        };
        const fix = v => {
          v = Math.max(0, Math.min(360, v));
          if (fn === 'tan') for (const p of [90, 270]) if (Math.abs(v - p) < 20) v = v < p ? p - 20 : p + 20;
          return v;
        };
        const f = api.fig(el, (g, W, H, f) => {
          const m = F[fn], half = H / 2;
          const ink = api.css('--ink'), hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute');
          const PT = api.plot(f, { x: [0, 360], y: m.yr, pad: { l: 46, r: 22, t: 14, b: half + 6 } });
          const PB = api.plot(f, { x: [0, 360], y: m.sr, pad: { l: 46, r: 22, t: half + 18, b: 28 } });
          PT.grid(g, { dx: 90, dy: m.dy, xl: 'θ', yl: 'y' });
          PB.grid(g, { dx: 90, dy: m.ds, xl: 'θ', yl: 'dy/dθ' });
          const hov = !f.dragging && !f.nearHandle && f.ptr.in && f.ptr.x >= PT.pad.l && f.ptr.x <= PT.pad.l + PT.W;
          const gd = hov ? fix(PT.iX(f.ptr.x)) : null;
          const gh = f.anim('ghost', hov ? 1 : 0);
          const yv = m.y(d * DEG), sv = m.s(d * DEG), k = sv * DEG;
          PT.clip(g);
          PT.curve(g, t => m.y(t * DEG), acc, 2.4);
          if (gd !== null && gh > 0.01) {
            const gy = m.y(gd * DEG), gk = m.s(gd * DEG) * DEG;
            g.globalAlpha = 0.6 * gh;
            api.line(g, [PT.X(gd - 35), PT.Y(gy - 35 * gk)], [PT.X(gd + 35), PT.Y(gy + 35 * gk)], mute, 1.5);
            api.circle(g, [PT.X(gd), PT.Y(gy)], 3.5, null, mute);
            g.globalAlpha = 1;
          }
          api.line(g, [PT.X(d - 50), PT.Y(yv - 50 * k)], [PT.X(d + 50), PT.Y(yv + 50 * k)], hot, 2);
          g.restore();
          PB.clip(g);
          PB.curve(g, t => m.s(t * DEG), api.alpha(acc, 0.3), 2, 0, 360);
          PB.curve(g, t => m.s(t * DEG), acc, 2.4, 0, d);
          if (gd !== null && gh > 0.01) {
            g.globalAlpha = 0.6 * gh;
            api.circle(g, [PB.X(gd), PB.Y(m.s(gd * DEG))], 3.5, null, mute);
            g.globalAlpha = 1;
          }
          g.restore();
          api.line(g, [PT.X(d), PT.Y(yv)], [PB.X(d), PB.Y(sv)], api.alpha(mute, 0.7), 1, [3, 4]);
          api.line(g, [PB.X(d), PB.Y(0)], [PB.X(d), PB.Y(sv)], hot, 3.5);
          api.circle(g, [PB.X(d), PB.Y(sv)], 4.5, api.css('--bg'), hot, 1.5);
          api.knob(g, [PT.X(d), PT.Y(yv)], acc, f.anim('k', f.dragging || f.nearHandle ? 1 : 0));
          f.PT = PT; f.yv = yv;
          readout.innerHTML = `${api.tex('\\theta = ' + d.toFixed(0) + '° = ' + (d * DEG).toFixed(3))} ${api.L({ en: 'rad', ru: 'рад' })}: &nbsp; ${api.tex('y = ' + yv.toFixed(3))}, &nbsp; ${api.L({ en: 'slope of the red tangent', ru: 'наклон красной касательной' })} <b>${sv.toFixed(3)}</b> = ${api.tex(m.ts)}`;
        }, { height: 420 });
        const readout = api.readout(el);
        api.drag(f, () => f.PT ? [{ x: f.PT.X(d), y: f.PT.Y(f.yv), set: px => { d = fix(f.PT.iX(px)); } }] : [], { radius: 22, onEmpty: x => { if (f.PT && x >= f.PT.pad.l && x <= f.PT.pad.l + f.PT.W) d = fix(f.PT.iX(x)); } });
        const c = api.controls(el);
        c.seg({ options: [['sin', '$\\sin\\theta$'], ['cos', '$\\cos\\theta$'], ['tan', '$\\tan\\theta$']], value: fn, onChange: v => { fn = v; d = fix(d); f.redraw(); } });
      },
    },
    {
      type: 'build', id: 'deg60',
      q: {
        en: 'Suppose you measured $\\theta$ in degrees instead. How fast does $\\sin\\theta$ grow <i>per degree</i> at $\\theta = 60°$? Build the expression; the book does the arithmetic.',
        ru: 'Пусть вы измеряете $\\theta$ в градусах. Как быстро растёт $\\sin\\theta$ <i>на градус</i> при $\\theta = 60°$? Соберите выражение — считать будет книга.',
      },
      answer: 'cos(pi/3) pi/180',
      printAnswer: '$\\cos 60° \\times \\dfrac{\\pi}{180} \\approx 0.00873$',
      hint: { en: 'One degree is $\\dfrac{\\pi}{180}$ radian, so per degree the slope is $\\cos\\theta \\times \\dfrac{\\pi}{180}$. Write $60°$ as $\\dfrac{\\pi}{3}$ inside the cosine.', ru: 'Один градус — это $\\dfrac{\\pi}{180}$ радиана, поэтому на градус наклон равен $\\cos\\theta \\times \\dfrac{\\pi}{180}$. Внутри косинуса запишите $60°$ как $\\dfrac{\\pi}{3}$.' },
      explain: { en: 'About $0.0087$. In degrees a stray $\\dfrac{\\pi}{180}$ would follow every formula around; in radians it disappears. That is why calculus measures angles in radians.', ru: 'Около $0.0087$. В градусах лишний множитель $\\dfrac{\\pi}{180}$ преследовал бы каждую формулу, а в радианах он исчезает. Поэтому в анализе углы измеряют в радианах.' },
    },
    {
      type: 'quiz',
      q: { en: 'Where is the curve $y = \\sin\\theta$ steepest?', ru: 'Где кривая $y = \\sin\\theta$ круче всего?' },
      options: [
        { text: { en: 'Where it crosses the axis, at $0°$ and $180°$', ru: 'Там, где она пересекает ось, при $0°$ и $180°$' }, why: '' },
        { text: { en: 'At its top and bottom, $90°$ and $270°$', ru: 'На вершине и в самом низу, при $90°$ и $270°$' }, why: { en: 'There the curve is flat for a moment: $\\cos 90° = 0$.', ru: 'Там кривая на мгновение горизонтальна: $\\cos 90° = 0$.' } },
        { text: { en: 'It is equally steep everywhere', ru: 'Она везде одинаково крута' }, why: { en: 'Only a straight line is. Drag the point in the figure and watch the red bar.', ru: 'Так бывает только у прямой. Потяните точку на рисунке и следите за красным столбиком.' } },
      ],
      answer: 0,
      explain: { en: 'The slope is $\\cos\\theta$, largest ($\\pm 1$) where the sine itself is zero. The sine changes fastest as it passes through zero and slowest at its peaks.', ru: 'Наклон равен $\\cos\\theta$ и наибольший ($\\pm 1$) там, где сам синус равен нулю. Синус меняется быстрее всего, проходя через ноль, и медленнее всего на вершинах.' },
    },
    { type: 'orig', to: 'b22', key: { b14: { en: 'The cosine', ru: 'Косинус' } }, tips: {
      b14: { tex: "\\begin{align*} &amp;\\frac{dy}{d\\theta} = -\\sin \\theta. \\end{align*}", html: {
        en: 'Why $\\cos\\bigl(\\frac{\\pi}{2} - \\theta\\bigr) = \\sin\\theta$: in a right-angled triangle the two other angles add up to $\\frac{\\pi}{2}$, that is $90°$. The side opposite one of them is the side next to the other, so the cosine of one angle is the sine of the other.',
        ru: 'Почему $\\cos\\bigl(\\frac{\\pi}{2} - \\theta\\bigr) = \\sin\\theta$: в прямоугольном треугольнике два других угла в сумме дают $\\frac{\\pi}{2}$, то есть $90°$. Катет, противолежащий одному из них, прилежит к другому, поэтому косинус одного угла равен синусу другого.',
      } },
      b15: { tex: {
        en: "\\begin{align*} \\tan(\\theta + d\\theta) &amp;= \\frac{\\tan\\theta + \\tan d\\theta} {1 - \\tan\\theta·\\tan d\\theta}; \\\\ \\text{whence}\\; dy &amp;= \\frac{\\tan\\theta + \\tan d\\theta} {1-\\tan\\theta·\\tan d\\theta} - \\tan\\theta \\\\ &amp;= \\frac{(1 + \\tan^2\\theta)\\tan d\\theta} {1-\\tan\\theta·\\tan d\\theta}. \\end{align*}",
        ru: "\\begin{align*} \\tan(\\theta + d\\theta) &amp;= \\frac{\\tan\\theta + \\tan d\\theta} {1 - \\tan\\theta·\\tan d\\theta}; \\\\ \\text{откуда}\\; dy &amp;= \\frac{\\tan\\theta + \\tan d\\theta} {1-\\tan\\theta·\\tan d\\theta} - \\tan\\theta \\\\ &amp;= \\frac{(1 + \\tan^2\\theta)\\tan d\\theta} {1-\\tan\\theta·\\tan d\\theta}. \\end{align*}",
      }, html: {
        en: 'How the last line is reached: put $\\tan\\theta$ over the same denominator and subtract. \\begin{align*} dy &= \\frac{\\tan\\theta + \\tan d\\theta - \\tan\\theta\\,(1 - \\tan\\theta\\tan d\\theta)}{1 - \\tan\\theta\\tan d\\theta} \\\\ &= \\frac{\\tan d\\theta + \\tan^2\\theta\\tan d\\theta}{1 - \\tan\\theta\\tan d\\theta} \\\\ &= \\frac{(1 + \\tan^2\\theta)\\tan d\\theta}{1 - \\tan\\theta\\tan d\\theta}. \\end{align*}',
        ru: 'Как получается последняя строка: приведите $\\tan\\theta$ к тому же знаменателю и вычтите. \\begin{align*} dy &= \\frac{\\tan\\theta + \\tan d\\theta - \\tan\\theta\\,(1 - \\tan\\theta\\tan d\\theta)}{1 - \\tan\\theta\\tan d\\theta} \\\\ &= \\frac{\\tan d\\theta + \\tan^2\\theta\\tan d\\theta}{1 - \\tan\\theta\\tan d\\theta} \\\\ &= \\frac{(1 + \\tan^2\\theta)\\tan d\\theta}{1 - \\tan\\theta\\tan d\\theta}. \\end{align*}',
      } },
    }, notes: {
      b16: {
        en: '$\\sec\\theta$, the secant, means $\\dfrac{1}{\\cos\\theta}$, so $\\sec^2\\theta = \\dfrac{1}{\\cos^2\\theta}$. Likewise “cosec” (now often written csc) is $\\dfrac{1}{\\sin\\theta}$, and “cotan” or $\\cot$ is $\\dfrac{1}{\\tan\\theta}$.',
        ru: '$\\sec\\theta$, секанс, означает $\\dfrac{1}{\\cos\\theta}$, так что $\\sec^2\\theta = \\dfrac{1}{\\cos^2\\theta}$. Точно так же «cosec», косеканс, — это $\\dfrac{1}{\\sin\\theta}$, а «cotan», или $\\cot$, котангенс, — это $\\dfrac{1}{\\tan\\theta}$. В русских книгах тангенс и котангенс пишут $\\operatorname{tg}$ и $\\operatorname{ctg}$.',
      },
      b21: {
        en: 'The “artifice” of Chapter IX is what is now called the <b>chain rule</b>.',
        ru: '«Уловку» из главы IX сейчас называют <b>правилом дифференцирования сложной функции</b>, или цепным правилом.',
      },
    } },
    {
      type: 'widget',
      title: { en: 'An angle that grows with time', ru: 'Угол, который растёт со временем' },
      caption: {
        en: 'A point goes round the circle $n$ times a second, so its angle is $\\theta = 2\\pi nt$ and its height is $y = \\sin 2\\pi nt$, drawn against time on the right. The red arrow on the circle and the red tangent on the graph show how fast the height is changing: $\\dfrac{dy}{dt} = 2\\pi n\\cos 2\\pi nt$. Double the frequency and the steepest slope doubles too.',
        ru: 'Точка обегает круг $n$ раз в секунду, поэтому её угол равен $\\theta = 2\\pi nt$, а высота $y = \\sin 2\\pi nt$ — она нарисована справа в зависимости от времени. Красная стрелка на круге и красная касательная на графике показывают, как быстро меняется высота: $\\dfrac{dy}{dt} = 2\\pi n\\cos 2\\pi nt$. Удвойте частоту — и наибольший наклон тоже удвоится.',
      },
      setup(el, api) {
        let n = 1, t = 0.1;
        const TM = 2;
        const f = api.fig(el, (g, W, H, f) => {
          const r = (H - 44) / 3.2, cw = 2 * r + 24;
          const P = api.plot(f, { x: [0, TM], y: [-1.6, 1.6], pad: { l: cw + 30, r: 16, t: 14, b: 30 } });
          P.grid(g, { dx: 0.5, dy: 0.5, xl: 't', yl: 'y' });
          const ink = api.css('--ink'), hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute');
          const cx = r + 10, cy = P.Y(0);
          const th = 2 * Math.PI * n * t, y = Math.sin(th), v = 2 * Math.PI * n * Math.cos(th);
          api.line(g, [cx - r - 8, cy], [cx + r + 8, cy], ink, 1);
          g.strokeStyle = ink; g.lineWidth = 1.4; g.beginPath(); g.arc(cx, cy, r, 0, 2 * Math.PI); g.stroke();
          const Q = [cx + r * Math.cos(th), cy - r * Math.sin(th)], G = [P.X(t), P.Y(y)];
          api.line(g, [cx, cy], Q, ink, 1.2);
          api.line(g, [Q[0], cy], Q, acc, 2.2);
          api.line(g, Q, G, api.alpha(mute, 0.8), 1, [4, 4]);
          const len = 0.3 * r * v / (2 * Math.PI);
          if (Math.abs(len) > 4) api.arrow(g, Q, [Q[0], Q[1] - len], hot, 2);
          api.circle(g, Q, 4, api.css('--bg'), acc, 1.5);
          P.clip(g);
          P.curve(g, x => Math.sin(2 * Math.PI * n * x), acc, 2.4);
          const hl = 0.16 / Math.max(1, n);
          api.line(g, [P.X(t - hl), P.Y(y - v * hl)], [P.X(t + hl), P.Y(y + v * hl)], hot, 2);
          g.restore();
          api.knob(g, G, hot, f.anim('k', f.dragging || f.nearHandle ? 1 : 0));
          f.P = P; f.G = G;
          readout.innerHTML = `${api.tex('t = ' + t.toFixed(3))} ${api.L({ en: 's', ru: 'с' })}, &nbsp; ${api.tex('\\theta = 2\\pi nt = ' + th.toFixed(3))}: &nbsp; ${api.tex('y = ' + y.toFixed(3))}, &nbsp; ${api.tex('\\dfrac{dy}{dt} = 2\\pi n\\cos 2\\pi nt = ')} <b>${v.toFixed(3)}</b> &nbsp; (${api.L({ en: 'at most', ru: 'не больше' })} ${api.tex('2\\pi n = ' + (2 * Math.PI * n).toFixed(3))})`;
        }, { height: 270 });
        const readout = api.readout(el);
        const setT = px => { t = Math.max(0, Math.min(TM, f.P.iX(px))); };
        api.drag(f, () => f.G ? [{ x: f.G[0], y: f.G[1], set: px => setT(px) }] : [], { radius: 22, onEmpty: (x, y) => { if (f.P && f.P.inside({ in: true, x, y })) setT(x); } });
        const c = api.controls(el);
        c.seg({ label: { en: 'Frequency $n$', ru: 'Частота $n$' }, options: [[0.5, '½'], [1, '1'], [2, '2']], value: n, onChange: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'buoy',
      q: {
        en: 'A buoy rides up and down on the waves. Its height above its middle position is $y = 0.8\\sin 2\\pi nt$ metres, and one wave passes every $4$ seconds. What is its greatest upward speed, in metres per second?',
        ru: 'Буй качается вверх и вниз на волнах. Его высота над средним положением равна $y = 0.8\\sin 2\\pi nt$ метра, и каждые $4$ секунды проходит одна волна. Какова наибольшая скорость его подъёма в метрах в секунду?',
      },
      answer: 1.2566,
      hint: { en: 'One wave in $4$ seconds means $n = \\frac{1}{4}$. Then $\\dfrac{dy}{dt} = 0.8 \\times 2\\pi n \\cos 2\\pi nt$, and a cosine is never more than $1$.', ru: 'Одна волна за $4$ секунды — значит, $n = \\frac{1}{4}$. Тогда $\\dfrac{dy}{dt} = 0.8 \\times 2\\pi n \\cos 2\\pi nt$, а косинус никогда не больше $1$.' },
      explain: { en: '$0.8 \\times 2\\pi \\times \\frac{1}{4} = 0.4\\pi \\approx 1.26$ m/s, reached as the buoy passes its middle position.', ru: '$0.8 \\times 2\\pi \\times \\frac{1}{4} = 0.4\\pi \\approx 1.26$ м/с; такую скорость буй имеет, проходя среднее положение.' },
    },
    {
      type: 'check', id: 'wheel',
      q: {
        en: 'A big wheel of radius $10$ m turns steadily, once every $60$ seconds. A seat is $30°$ above the level of the hub and rising. How fast is it rising, in metres per second?',
        ru: 'Колесо обозрения радиусом $10$ м равномерно делает один оборот за $60$ секунд. Кабинка находится на $30°$ выше уровня оси и поднимается. С какой скоростью она поднимается, в метрах в секунду?',
      },
      answer: 0.9069,
      hint: { en: 'The height above the hub is $h = 10\\sin\\theta$, with $\\theta = 2\\pi\\dfrac{t}{60}$. Use $\\dfrac{dh}{dt} = \\dfrac{dh}{d\\theta}\\cdot\\dfrac{d\\theta}{dt}$.', ru: 'Высота над осью равна $h = 10\\sin\\theta$, где $\\theta = 2\\pi\\dfrac{t}{60}$. Воспользуйтесь $\\dfrac{dh}{dt} = \\dfrac{dh}{d\\theta}\\cdot\\dfrac{d\\theta}{dt}$.' },
      explain: { en: '$10\\cos 30° \\times \\dfrac{2\\pi}{60} = 8.66 \\times 0.1047 \\approx 0.91$ m/s. Level with the hub it rises fastest, $1.05$ m/s; at the top it stops rising.', ru: '$10\\cos 30° \\times \\dfrac{2\\pi}{60} = 8.66 \\times 0.1047 \\approx 0.91$ м/с. На уровне оси она поднимается быстрее всего, $1.05$ м/с, а на самом верху перестаёт подниматься.' },
    },
    { type: 'orig', to: 'b27', key: { b27: { en: 'Twice over', ru: 'Дважды' } } },
    {
      type: 'widget',
      title: { en: 'Each differentiation slides the wave a quarter period', ru: 'Каждое дифференцирование сдвигает волну на четверть периода' },
      caption: {
        en: 'The grey dashed curve is $\\sin\\theta$; the blue one is what you get after differentiating it the chosen number of times. Each time, the wave slides $90°$ to the left, since $\\cos\\theta = \\sin(\\theta + 90°)$. Two slides make $180°$, which turns the wave upside down: $-\\sin\\theta$. Four bring it back where it started. Point along the graph to compare the two curves at one angle.',
        ru: 'Серая пунктирная кривая — это $\\sin\\theta$; синяя — то, что получается, если продифференцировать его выбранное число раз. Каждый раз волна сдвигается на $90°$ влево, потому что $\\cos\\theta = \\sin(\\theta + 90°)$. Два сдвига дают $180°$, и волна переворачивается: $-\\sin\\theta$. Четыре возвращают её на место. Ведите указатель по графику, чтобы сравнить обе кривые при одном угле.',
      },
      setup(el, api) {
        let k = 2;
        const names = ['\\sin\\theta', '\\cos\\theta', '-\\sin\\theta', '-\\cos\\theta', '\\sin\\theta'];
        const f = api.fig(el, (g, W, H, f) => {
          const s = f.anim('k', k);
          const P = api.plot(f, { x: [0, 360], y: [-1.35, 1.35], pad: { l: 40, r: 22, t: 14, b: 30 } });
          P.grid(g, { dx: 90, dy: 0.5, xl: 'θ' });
          const hot = api.css('--hot'), acc = api.css('--accent'), mute = api.css('--mute');
          const der = t => Math.sin(t * DEG + s * Math.PI / 2);
          P.clip(g);
          g.setLineDash([6, 4]);
          P.curve(g, t => Math.sin(t * DEG), mute, 1.6);
          g.setLineDash([]);
          P.curve(g, der, acc, 2.6);
          const hov = P.inside(f.ptr) && !api.print;
          const gh = f.anim('h', hov ? 1 : 0);
          let extra = '';
          if (hov) {
            const hx = P.iX(f.ptr.x), a = Math.sin(hx * DEG), b = der(hx);
            g.globalAlpha = 0.4 + 0.6 * gh;
            api.line(g, [P.X(hx), P.Y(a)], [P.X(hx), P.Y(b)], hot, 2);
            api.circle(g, [P.X(hx), P.Y(a)], 4, api.css('--bg'), mute, 1.5);
            api.circle(g, [P.X(hx), P.Y(b)], 4, api.css('--bg'), acc, 1.5);
            g.globalAlpha = 1;
            extra = ` &nbsp;&nbsp; ${api.tex('\\theta = ' + hx.toFixed(0) + '°')}: ${api.tex('\\sin\\theta = ' + a.toFixed(3))}, ${api.L({ en: 'blue', ru: 'синяя' })} ${b.toFixed(3)}`;
          }
          g.restore();
          const lead = k === 0 ? api.tex('\\sin\\theta') : api.tex(`\\dfrac{d${k > 1 ? '^' + k : ''}(\\sin\\theta)}{d\\theta${k > 1 ? '^' + k : ''}}`);
          readout.innerHTML = `${lead} = <b>${api.tex(names[k])}</b>` + extra;
        }, { height: 260 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.seg({ label: { en: 'Times differentiated', ru: 'Сколько раз продифференцировано' }, options: [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], value: k, onChange: v => { k = v; f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'Differentiate $\\sin\\theta$ four times over. What do you get?', ru: 'Продифференцируйте $\\sin\\theta$ четыре раза подряд. Что получится?' },
      options: [
        { text: '$\\sin\\theta$', why: '' },
        { text: '$-\\sin\\theta$', why: { en: 'That is what two differentiations give. Two more change the sign back.', ru: 'Это получается после двух дифференцирований. Ещё два возвращают знак обратно.' } },
        { text: '$\\cos\\theta$', why: { en: 'That comes after one differentiation, or after five.', ru: 'Это получается после одного дифференцирования — или после пяти.' } },
      ],
      answer: 0,
      explain: { en: '$\\sin \\to \\cos \\to -\\sin \\to -\\cos \\to \\sin$: four quarter-period slides make a whole period.', ru: '$\\sin \\to \\cos \\to -\\sin \\to -\\cos \\to \\sin$: четыре сдвига на четверть периода дают целый период.' },
    },
    { type: 'orig', to: 'end', tips: {
      b39: { tex: "\\begin{align*} \\frac{dy}{d\\theta} &amp;= \\frac{-\\sin^2\\theta - \\cos^2 \\theta}{\\sin^2 \\theta}\\\\ &amp;= -(1+\\cot^2 \\theta) = -\\text{cosec}^2 \\theta. \\end{align*}", html: {
        en: 'Differentiate the fraction by the rule for quotients, with $\\cos\\theta$ giving $-\\sin\\theta$ and $\\sin\\theta$ giving $\\cos\\theta$: \\[ \\frac{\\sin\\theta\\,(-\\sin\\theta) - \\cos\\theta \\cdot \\cos\\theta}{\\sin^2\\theta}. \\] Splitting it, $-\\frac{\\sin^2\\theta}{\\sin^2\\theta} - \\frac{\\cos^2\\theta}{\\sin^2\\theta} = -1 - \\cot^2\\theta$. And $1 + \\cot^2\\theta = \\frac{\\sin^2\\theta + \\cos^2\\theta}{\\sin^2\\theta} = \\frac{1}{\\sin^2\\theta} = \\text{cosec}^2\\theta$.',
        ru: 'Дифференцируем дробь по правилу для частного; $\\cos\\theta$ даёт $-\\sin\\theta$, а $\\sin\\theta$ даёт $\\cos\\theta$: \\[ \\frac{\\sin\\theta\\,(-\\sin\\theta) - \\cos\\theta \\cdot \\cos\\theta}{\\sin^2\\theta}. \\] Разбив дробь, получаем $-\\frac{\\sin^2\\theta}{\\sin^2\\theta} - \\frac{\\cos^2\\theta}{\\sin^2\\theta} = -1 - \\cot^2\\theta$. А $1 + \\cot^2\\theta = \\frac{\\sin^2\\theta + \\cos^2\\theta}{\\sin^2\\theta} = \\frac{1}{\\sin^2\\theta} = \\text{cosec}^2\\theta$.',
      } },
    } },
    {
      type: 'exercises', set: 'XIV',
      items: {
        1: { answer: 'A cos(θ - pi/2)', placeholder: 'dy/dθ = …', hint: { en: 'This field checks part (i). The $A$ is a constant multiplier and stays in front.', ru: 'Это поле проверяет часть (i). $A$ — постоянный множитель, он остаётся впереди.' } },
        2: { answer: 'pi/4', check: { tol: 0.002 }, placeholder: 'θ = …', hint: { en: 'By Example (8), $\\dfrac{d(\\sin\\theta\\cos\\theta)}{d\\theta} = \\cos^2\\theta - \\sin^2\\theta$. Give $\\theta$ in radians.', ru: 'По примеру (8), $\\dfrac{d(\\sin\\theta\\cos\\theta)}{d\\theta} = \\cos^2\\theta - \\sin^2\\theta$. Дайте $\\theta$ в радианах.' } },
        3: { answer: '-n sin(2 pi n t)', placeholder: 'dy/dt = …' },
        4: { answer: 'a^x ln(a) cos(a^x)', hint: { en: 'Put $v = a^x$; from Chapter XIV, $\\dfrac{dv}{dx} = a^x\\log_\\epsilon a$.', ru: 'Положите $v = a^x$; из главы XIV, $\\dfrac{dv}{dx} = a^x\\log_\\epsilon a$.' } },
        5: { answer: '-tan(x)', hint: { en: 'Put $v = \\cos x$. Careful: the answer printed in the book is a misprint; it should read $-\\dfrac{\\sin x}{\\cos x} = -\\tan x$.', ru: 'Положите $v = \\cos x$. Осторожно: ответ в книге напечатан с ошибкой; должно быть $-\\dfrac{\\sin x}{\\cos x} = -\\tan x$.' } },
        6: { answer: '18.2 cos(x + 26 pi/180)', check: { tol: 0.001 }, hint: { en: 'Type $26°$ as $\\dfrac{26\\pi}{180}$ radian.', ru: 'Наберите $26°$ как $\\dfrac{26\\pi}{180}$ радиана.' } },
        7: { answer: 50, check: { tol: 0.01, rel: true }, placeholder: { en: 'slope at 75° = …', ru: 'наклон при 75° = …' }, hint: { en: 'The slope is $100\\cos(\\theta - 15°)$, per radian.', ru: 'Наклон равен $100\\cos(\\theta - 15°)$, на радиан.' } },
        8: { answer: '2 sin(θ)(3 cos(θ)^2 - 1)', hint: { en: 'Use the product rule: $\\sin\\theta \\cdot 2\\cos 2\\theta + \\cos\\theta\\cdot\\sin 2\\theta$.', ru: 'Примените правило произведения: $\\sin\\theta \\cdot 2\\cos 2\\theta + \\cos\\theta\\cdot\\sin 2\\theta$.' } },
        9: { answer: 'a m n θ^(n-1) tan(θ^n)^(m-1) sec(θ^n)^2', check: { range: { θ: [0.2, 1], n: [0.5, 1.5] } }, hint: { en: 'Peel it from the outside: $u = \\theta^n$, $v = \\tan u$, $y = a v^m$.', ru: 'Снимайте слои снаружи: $u = \\theta^n$, $v = \\tan u$, $y = a v^m$.' } },
        10: { answer: 'e^x (sin(x)^2 + sin(2x))', hint: { en: 'Product rule; and $\\dfrac{d(\\sin^2 x)}{dx} = 2\\sin x\\cos x = \\sin 2x$.', ru: 'Правило произведения; а $\\dfrac{d(\\sin^2 x)}{dx} = 2\\sin x\\cos x = \\sin 2x$.' } },
        11: { answer: 'a b/(x+b)^2', hint: { en: 'This field checks curve (i), $y = \\dfrac{ax}{x+b}$. The last figure of the die-away chapter draws all three slopes.', ru: 'Это поле проверяет кривую (i), $y = \\dfrac{ax}{x+b}$. Последний рисунок главы о кривой затухания показывает все три наклона.' } },
        12: { answer: 'sec(x) tan(x)', hint: { en: 'This field checks part (i). Write $\\sec x = (\\cos x)^{-1}$.', ru: 'Это поле проверяет часть (i). Запишите $\\sec x = (\\cos x)^{-1}$.' } },
        13: { answer: '4.6 (2θ+3)^1.3 cos((2θ+3)^2.3)', hint: { en: 'The sine is taken of $(2\\theta + 3)^{2.3}$. Put $u = 2\\theta + 3$, $v = u^{2.3}$.', ru: 'Синус берётся от $(2\\theta + 3)^{2.3}$. Положите $u = 2\\theta + 3$, $v = u^{2.3}$.' } },
        14: { answer: '3θ^2 + 3 cos(θ+3) - ln(3)(cos(θ) 3^sin(θ) + 3^θ)', hint: { en: 'Remember $\\dfrac{d(3^u)}{du} = 3^u\\log_\\epsilon 3$. In the printed answer the last term should read $3^\\theta$, not $3\\theta$.', ru: 'Вспомните: $\\dfrac{d(3^u)}{du} = 3^u\\log_\\epsilon 3$. В напечатанном ответе последний член должен быть $3^\\theta$, а не $3\\theta$.' } },
        15: { answer: 0.8603, check: { tol: 0.005, rel: true }, placeholder: 'θ = …', hint: { en: 'Set $\\cos\\theta - \\theta\\sin\\theta = 0$, that is $\\theta = \\cot\\theta$, and find the root by trial. This field checks the positive one, in radians.', ru: 'Приравняйте нулю $\\cos\\theta - \\theta\\sin\\theta$, то есть $\\theta = \\cot\\theta$, и найдите корень подбором. Это поле проверяет положительный корень, в радианах.' } },
      },
    },
  ],
});
}
