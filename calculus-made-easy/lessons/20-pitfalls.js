{
Course.glossary({
  'integration by parts': { term: { ru: 'интегрирование по частям' }, en: 'The rule $\\int u\\,dv = uv - \\int v\\,du$. It trades one integral for another that is, with luck, easier. It comes from the product rule $d(uv) = u\\,dv + v\\,du$.', ru: 'Правило $\\int u\\,dv = uv - \\int v\\,du$. Оно меняет один интеграл на другой, если повезёт — более простой. Получается из правила произведения $d(uv) = u\\,dv + v\\,du$.' },
  'differential equation': { term: { ru: 'дифференциальное уравнение' }, en: 'An equation that contains differential coefficients, such as $\\dfrac{dy}{dx} = -ky$. Solving it means finding $y$ itself as a function of $x$.', ru: 'Уравнение, в которое входят дифференциальные коэффициенты, например $\\dfrac{dy}{dx} = -ky$. Решить его — значит найти сам $y$ как функцию от $x$.' },
  'formulæ of reduction': { term: { ru: 'формулы приведения' }, en: 'Formulas that express an integral such as $\\int \\sin^n x\\,dx$ through a simpler one of the same kind, $\\int \\sin^{n-2} x\\,dx$, so that repeating them brings it down to one you know. Now usually called <b>reduction formulas</b>.', ru: 'Формулы, выражающие интеграл вроде $\\int \\sin^n x\\,dx$ через более простой интеграл того же рода, $\\int \\sin^{n-2} x\\,dx$, так что, повторяя их, приходят к известному. Иначе их называют <b>рекуррентными формулами</b>.' },
});
Course.autoterm([
  [{ en: /Integration by Parts/, ru: /Интегрирование по частям/u }, 'integration by parts'],
  [{ en: /differential equation/, ru: /дифференциальн\p{L}* уравнени\p{L}*/u }, 'differential equation'],
  [{ en: /Formulæ of Reduction/, ru: /Формулы приведения/u }, 'formulæ of reduction'],
]);

const NOC = '… + C';

Course.lesson({
  id: 'ch20', num: 20, label: 'XX', chapter: '20', minutes: 35,
  part: { en: 'Integrating', ru: 'Интегрирование' },
  title: { en: 'Dodges, Pitfalls, and Triumphs', ru: 'Уловки, ловушки и триумфы' },
  summary: { en: 'Integration by parts, substitution and partial fractions: three dodges for licking an integral into shape. And what a differential equation is.', ru: 'Интегрирование по частям, подстановка и простейшие дроби — три уловки, чтобы обтесать интеграл. И что такое дифференциальное уравнение.' },
  blocks: [
    { type: 'orig', to: 'b2', key: { b2: { en: 'Integration by parts', ru: 'Интегрирование по частям' } }, notes: { b2: {
      en: 'Today the formula is usually written $\\int u\\,dv = uv - \\int v\\,du$. Thompson calls the second quantity $x$ here; from Example 2 on he too writes it $v$.',
      ru: 'Сейчас формулу обычно пишут как $\\int u\\,dv = uv - \\int v\\,du$. Здесь Томпсон называет вторую величину $x$, а начиная с примера 2 и он пишет $v$.',
    } } },
    {
      type: 'widget',
      colors: false,
      title: { en: 'Integration by parts as two areas', ru: 'Интегрирование по частям как две площади' },
      caption: { en: 'The blue curve is $u$ plotted against $x$. The blue area under it is $\\int u\\,dx$; the red area between it and the $u$ axis is $\\int x\\,du$. Together they fill the big rectangle $ux$ at the right end, less the small dashed one at the left end. So knowing one area gives the other.', ru: 'Синяя кривая — это $u$ в зависимости от $x$. Синяя площадь под ней — $\\int u\\,dx$; красная площадь между кривой и осью $u$ — $\\int x\\,du$. Вместе они заполняют большой прямоугольник $ux$ у правого конца за вычетом маленького пунктирного у левого. Значит, зная одну площадь, знаешь и другую.' },
      setup(el, api) {
        let a = 0.8, b = 2.6;
        const u = x => 0.25 * x * x + 0.3;
        const Iudx = (p, q) => 0.25 * (q * q * q - p * p * p) / 3 + 0.3 * (q - p);
        const Ixdu = (p, q) => (q * q * q - p * p * p) / 6;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 3.3], y: [0, 3.2], pad: { l: 40, r: 16, t: 16, b: 30 } });
          const ua = u(a), ub = u(b);
          const inBlue = f.ptr.in && P.iX(f.ptr.x) > a && P.iX(f.ptr.x) < b && P.iY(f.ptr.y) > 0 && P.iY(f.ptr.y) < u(P.iX(f.ptr.x));
          const inRed = f.ptr.in && P.iY(f.ptr.y) > ua && P.iY(f.ptr.y) < ub && P.iX(f.ptr.x) > 0 && u(P.iX(f.ptr.x)) > P.iY(f.ptr.y);
          const hb = f.anim('b', inBlue && !f.dragging ? 1 : 0), hr = f.anim('r', inRed && !f.dragging ? 1 : 0);
          const N = 60, pts = [];
          for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N; pts.push([P.X(x), P.Y(u(x))]); }
          g.beginPath(); g.moveTo(P.X(a), P.Y(0)); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(P.X(b), P.Y(0)); g.closePath();
          g.fillStyle = api.alpha(api.css('--accent'), 0.16 + 0.16 * hb); g.fill();
          g.beginPath(); g.moveTo(P.X(0), P.Y(ua)); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(P.X(0), P.Y(ub)); g.closePath();
          g.fillStyle = api.alpha(api.css('--hot'), 0.16 + 0.16 * hr); g.fill();
          g.strokeStyle = api.alpha(api.css('--ink'), 0.5); g.lineWidth = 1; g.setLineDash([5, 4]);
          g.strokeRect(P.X(0), P.Y(ua), P.X(a) - P.X(0), P.Y(0) - P.Y(ua));
          g.setLineDash([]);
          api.line(g, [P.X(b), P.Y(0)], [P.X(b), P.Y(ub)], api.alpha(api.css('--ink'), 0.6), 1);
          api.line(g, [P.X(0), P.Y(ub)], [P.X(b), P.Y(ub)], api.alpha(api.css('--ink'), 0.6), 1);
          P.grid(g, { dx: 1, dy: 1, xl: 'x', yl: 'u' });
          P.curve(g, u, api.css('--accent'), 2.3, 0, 3.3);
          const mx = (a + b) / 2;
          api.text(g, '∫ u dx', P.X(mx), P.Y(u(mx) / 2), api.css('--accent'), 'center', 13 + hb, 600);
          const my = (ua + ub) / 2, xm = Math.sqrt(Math.max(0, (my - 0.3) / 0.25));
          api.text(g, '∫ x du', P.X(xm / 2), P.Y(my), api.css('--hot'), 'center', 13 + hr, 600);
          const KA = [P.X(a), P.Y(ua)], KB = [P.X(b), P.Y(ub)];
          const hotA = f.anim('ka', f.active === 'a' || (!f.dragging && api.near(f.ptr, KA[0], KA[1], 20)) ? 1 : 0);
          const hotB = f.anim('kb', f.active === 'b' || (!f.dragging && api.near(f.ptr, KB[0], KB[1], 20)) ? 1 : 0);
          api.knob(g, KA, api.css('--accent'), hotA);
          api.knob(g, KB, api.css('--hot'), hotB);
          f.P = P; f.KA = KA; f.KB = KB;
          const i1 = Iudx(a, b), i2 = Ixdu(a, b);
          readout.innerHTML = `${api.tex('\\int u\\,dx')} = <b>${i1.toFixed(3)}</b> &nbsp; ${api.tex('\\int x\\,du')} = <b>${i2.toFixed(3)}</b> &nbsp; ${api.L({ en: 'sum', ru: 'сумма' })} = ${(i1 + i2).toFixed(3)} &nbsp;&nbsp; ${api.tex('u_2x_2 - u_1x_1')} = ${b.toFixed(2)}·${ub.toFixed(2)} − ${a.toFixed(2)}·${ua.toFixed(2)} = <b>${(b * ub - a * ua).toFixed(3)}</b>`;
        }, { height: 320 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [
          { x: f.KA[0], y: f.KA[1], set: px => { f.active = 'a'; a = Math.max(0, Math.min(b - 0.2, f.P.iX(px))); } },
          { x: f.KB[0], y: f.KB[1], set: px => { f.active = 'b'; b = Math.max(a + 0.2, Math.min(3.2, f.P.iX(px))); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
      },
    },
    { type: 'orig', to: 'b10', tips: {
      b7: { tex: "\\begin{align*} \\int \\cos^2 \\theta\\, d\\theta &amp;= \\cos \\theta \\sin \\theta+ \\int \\sin^2 \\theta\\, d\\theta \\\\ &amp;= \\frac{2 \\cos\\theta \\sin\\theta}{2} +\\int(1-\\cos^2 \\theta)\\, d\\theta \\\\ &amp;= \\frac{\\sin 2\\theta}{2} + \\int d\\theta - \\int \\cos^2 \\theta\\, d\\theta. \\end{align*}", html: {
        en: 'Two school identities do the work: $\\sin^2\\theta = 1 - \\cos^2\\theta$ (from $\\sin^2\\theta + \\cos^2\\theta = 1$) and $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$. The integral we are after then turns up on both sides, so it can be moved over to the left.',
        ru: 'Всю работу делают два школьных тождества: $\\sin^2\\theta = 1 - \\cos^2\\theta$ (из $\\sin^2\\theta + \\cos^2\\theta = 1$) и $2\\sin\\theta\\cos\\theta = \\sin 2\\theta$. Искомый интеграл тогда оказывается в обеих частях, и его можно перенести влево.',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'Check an integral by differentiating it', ru: 'Проверка интеграла дифференцированием' },
      caption: { en: 'The blue curve is the answer $F$ that integration by parts gave; the grey curve is the thing we integrated, $f$. The slope of the red tangent to $F$ always equals the height of $f$ at the same place. That is how to check any integral: differentiate it back.', ru: 'Синяя кривая — ответ $F$, который дало интегрирование по частям; серая — то, что мы интегрировали, $f$. Наклон красной касательной к $F$ всегда равен высоте $f$ в том же месте. Так можно проверить любой интеграл: продифференцировать его обратно.' },
      setup(el, api) {
        const EX = [
          { k: 1, f: x => x * Math.sin(x), F: x => -x * Math.cos(x) + Math.sin(x), x: [0, 6.5], tf: 'w\\sin w', tF: '-w\\cos w + \\sin w', v: 'w' },
          { k: 2, f: x => x * Math.exp(x), F: x => Math.exp(x) * (x - 1), x: [-3, 1.6], tf: 'x\\epsilon^x', tF: '\\epsilon^x(x-1)', v: 'x' },
          { k: 3, f: x => Math.cos(x) ** 2, F: x => Math.sin(2 * x) / 4 + x / 2, x: [0, 6.5], tf: '\\cos^2\\theta', tF: '\\tfrac{\\sin 2\\theta}{4} + \\tfrac{\\theta}{2}', v: '\\theta' },
          { k: 4, f: x => x * x * Math.sin(x), F: x => -x * x * Math.cos(x) + 2 * x * Math.sin(x) + 2 * Math.cos(x), x: [0, 4.5], tf: 'x^2\\sin x', tF: '-x^2\\cos x + 2x\\sin x + 2\\cos x', v: 'x' },
          { k: 5, f: x => Math.sqrt(Math.max(0, 1 - x * x)), F: x => x * Math.sqrt(Math.max(0, 1 - x * x)) / 2 + Math.asin(Math.max(-1, Math.min(1, x))) / 2, x: [-1, 1], tf: '\\sqrt{1-x^2}', tF: '\\tfrac{x\\sqrt{1-x^2}}{2} + \\tfrac12\\arcsin x', v: 'x' },
        ];
        let ex = EX[0], t = 0.45;
        const f = api.fig(el, (g, W, H, f) => {
          let lo = Infinity, hi = -Infinity;
          for (let i = 0; i <= 100; i++) { const x = ex.x[0] + (ex.x[1] - ex.x[0]) * i / 100; [ex.f(x), ex.F(x)].forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); }); }
          const m = (hi - lo) * 0.08 || 1;
          const P = api.plot(f, { x: ex.x, y: [Math.min(0, lo) - m, hi + m], pad: { l: 42, r: 16, t: 16, b: 30 } });
          P.grid(g, { xl: ex.v === '\\theta' ? 'θ' : ex.v, yl: '' });
          P.clip(g);
          P.curve(g, ex.f, api.css('--mute'), 1.6);
          P.curve(g, ex.F, api.css('--accent'), 2.4);
          const x = ex.x[0] + (ex.x[1] - ex.x[0]) * t;
          const h = 1e-5, sl = (ex.F(x + h) - ex.F(x - h)) / (2 * h), y = ex.F(x), fy = ex.f(x);
          const span = (ex.x[1] - ex.x[0]) * 0.18;
          api.line(g, [P.X(x - span), P.Y(y - span * sl)], [P.X(x + span), P.Y(y + span * sl)], api.css('--hot'), 2);
          api.line(g, [P.X(x), P.Y(0)], [P.X(x), P.Y(fy)], api.css('--hot'), 2.4, [4, 3]);
          api.circle(g, [P.X(x), P.Y(fy)], 4, null, api.css('--hot'));
          g.restore();
          api.text(g, 'F', P.X(ex.x[1]) - 6, P.Y(ex.F(ex.x[1])) - 12, api.css('--accent'), 'right', 13, 600);
          api.text(g, 'f', P.X(ex.x[1]) - 6, P.Y(ex.f(ex.x[1])) + 12, api.css('--mute'), 'right', 13, 600);
          const K = [P.X(x), P.Y(y)];
          const hot = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          f.P = P; f.K = K;
          readout.innerHTML = `${api.tex('F = ' + ex.tF)} &nbsp; ${api.tex(ex.v + ' = ' + x.toFixed(2))}: &nbsp; ${api.L({ en: 'slope of $F$', ru: 'наклон $F$' }).replace(/\$([^$]+)\$/g, (s, q) => api.tex(q))} = <b>${sl.toFixed(3)}</b> &nbsp; ${api.tex('f = ' + ex.tf)} = <b>${fy.toFixed(3)}</b>`;
        }, { height: 320 });
        const readout = api.readout(el);
        const setX = px => { if (f.P) t = Math.max(0, Math.min(1, (f.P.iX(px) - ex.x[0]) / (ex.x[1] - ex.x[0]))); };
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: setX }] : [], { onEmpty: setX });
        const c = api.controls(el);
        c.seg({ label: api.L({ en: 'Example', ru: 'Пример' }), options: EX.map(e => [e.k, String(e.k)]), value: 1, onChange: v => { ex = EX[v - 1]; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b13' },
    {
      type: 'widget',
      colors: false,
      title: { en: 'Why the answer to Example 5 has two parts', ru: 'Почему в ответе примера 5 две части' },
      caption: { en: 'The curve $y = \\sqrt{1-x^2}$ is a quarter of a circle of radius $1$, so $\\int_0^x \\sqrt{1-x^2}\\,dx$ is the area under the arc from $0$ to $x$. It is a triangle with sides $x$ and $\\sqrt{1-x^2}$, area $\\tfrac{x\\sqrt{1-x^2}}{2}$ (blue), plus a slice of the circle with angle $\\arcsin x$, area $\\tfrac12\\arcsin x$ (red).', ru: 'Кривая $y = \\sqrt{1-x^2}$ — четверть окружности радиуса $1$, поэтому $\\int_0^x \\sqrt{1-x^2}\\,dx$ — площадь под дугой от $0$ до $x$. Она состоит из треугольника со сторонами $x$ и $\\sqrt{1-x^2}$ площадью $\\tfrac{x\\sqrt{1-x^2}}{2}$ (синий) и сектора круга с углом $\\arcsin x$ площадью $\\tfrac12\\arcsin x$ (красный).' },
      setup(el, api) {
        let X = 0.6;
        const f = api.fig(el, (g, W, H, f) => {
          const pad = { l: 40, r: 18, t: 16, b: 30 };
          const Wp = W - pad.l - pad.r, Hp = H - pad.t - pad.b;
          let xr = [-0.12, 1.2], yr = [-0.12, 1.15];
          const unit = Math.min(Wp / (xr[1] - xr[0]), Hp / (yr[1] - yr[0]));
          xr = [xr[0], xr[0] + Wp / unit]; yr = [yr[0], yr[0] + Hp / unit];
          const P = api.plot(f, { x: xr, y: yr, pad });
          const Y = Math.sqrt(1 - X * X), th = Math.asin(X);
          const O = [P.X(0), P.Y(0)], R = P.X(1) - P.X(0);
          const inTri = (() => { if (!f.ptr.in) return false; const x = P.iX(f.ptr.x), y = P.iY(f.ptr.y); return x > 0 && x < X && y > 0 && y < x * Y / X; })();
          const inSec = (() => { if (!f.ptr.in) return false; const x = P.iX(f.ptr.x), y = P.iY(f.ptr.y); return x > 0 && y > 0 && x * x + y * y < 1 && Math.atan2(x, y) < th; })();
          const ht = f.anim('t', inTri && !f.dragging ? 1 : 0), hs = f.anim('s', inSec && !f.dragging ? 1 : 0);
          g.beginPath(); g.moveTo(O[0], O[1]); g.lineTo(P.X(X), P.Y(0)); g.lineTo(P.X(X), P.Y(Y)); g.closePath();
          g.fillStyle = api.alpha(api.css('--accent'), 0.18 + 0.18 * ht); g.fill();
          g.beginPath(); g.moveTo(O[0], O[1]); g.arc(O[0], O[1], R, -Math.PI / 2, -Math.PI / 2 + th); g.closePath();
          g.fillStyle = api.alpha(api.css('--hot'), 0.18 + 0.18 * hs); g.fill();
          api.line(g, O, [P.X(X), P.Y(Y)], api.alpha(api.css('--ink'), 0.6), 1);
          api.line(g, [P.X(X), P.Y(0)], [P.X(X), P.Y(Y)], api.alpha(api.css('--ink'), 0.6), 1);
          g.beginPath(); g.arc(O[0], O[1], Math.min(34, R * 0.3), -Math.PI / 2, -Math.PI / 2 + th);
          g.strokeStyle = api.css('--hot'); g.lineWidth = 1.5; g.stroke();
          P.grid(g, { dx: 0.5, dy: 0.5, xl: 'x', yl: 'y' });
          g.beginPath(); g.arc(O[0], O[1], R, -Math.PI / 2, 0); g.strokeStyle = api.css('--accent'); g.lineWidth = 2.3; g.stroke();
          if (th > 0.25) api.text(g, 'arcsin x', O[0] + Math.min(34, R * 0.3) * Math.sin(th / 2) + 6, O[1] - Math.min(34, R * 0.3) * Math.cos(th / 2) - 12, api.css('--hot'), 'left', 12, 600);
          const K = [P.X(X), P.Y(Y)];
          const hot = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, K, api.css('--hot'), hot);
          f.P = P; f.K = K;
          const tri = X * Y / 2, sec = th / 2;
          readout.innerHTML = `${api.tex('x = ' + X.toFixed(2))}: &nbsp; ${api.L({ en: 'triangle', ru: 'треугольник' })} ${api.tex('\\tfrac{x\\sqrt{1-x^2}}{2}')} = <b>${tri.toFixed(4)}</b> &nbsp; ${api.L({ en: 'slice', ru: 'сектор' })} ${api.tex('\\tfrac12\\arcsin x')} = <b>${sec.toFixed(4)}</b> &nbsp; ${api.L({ en: 'area under the arc', ru: 'площадь под дугой' })} = <b>${(tri + sec).toFixed(4)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        const setX = (px, py) => { if (!f.P) return; const x = f.P.iX(px), y = f.P.iY(py); X = Math.max(0, Math.min(1, Math.sin(Math.atan2(Math.max(0, x), Math.max(0, y))))); };
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: setX }] : [], { radius: 24 });
      },
    },
    { type: 'orig', to: 'b15' },
    {
      type: 'check', id: 'quarter',
      q: { en: 'Use Example 5 to find the area under the circle $y = \\sqrt{1-x^2}$ from $x = 0$ to $x = \\tfrac12$. (The figure above shows it as a triangle and a slice.)', ru: 'С помощью примера 5 найдите площадь под окружностью $y = \\sqrt{1-x^2}$ от $x = 0$ до $x = \\tfrac12$. (На рисунке выше она показана как треугольник и сектор.)' },
      answer: Math.sqrt(3) / 8 + Math.PI / 12,
      printAnswer: '$\\dfrac{\\sqrt3}{8} + \\dfrac{\\pi}{12} \\approx 0.478$',
      hint: { en: 'At $x = \\tfrac12$: $\\sqrt{1 - x^2} = \\tfrac{\\sqrt3}{2}$ and $\\arcsin \\tfrac12 = \\tfrac{\\pi}{6}$. At $x = 0$ both parts are $0$.', ru: 'При $x = \\tfrac12$: $\\sqrt{1 - x^2} = \\tfrac{\\sqrt3}{2}$ и $\\arcsin \\tfrac12 = \\tfrac{\\pi}{6}$. При $x = 0$ обе части равны $0$.' },
      explain: { en: 'Triangle $\\tfrac{\\sqrt3}{8} \\approx 0.217$, slice $\\tfrac{\\pi}{12} \\approx 0.262$; together about $0.478$.', ru: 'Треугольник $\\tfrac{\\sqrt3}{8} \\approx 0.217$, сектор $\\tfrac{\\pi}{12} \\approx 0.262$; вместе около $0.478$.' },
    },
    {
      type: 'check', id: 'lnx',
      q: { en: 'Find $\\int \\log_\\epsilon x\\,dx$ by Thompson\'s formula, taking $u = \\log_\\epsilon x$. (Type $\\log_\\epsilon x$ as <code>ln x</code>.)', ru: 'Найдите $\\int \\log_\\epsilon x\\,dx$ по формуле Томпсона, взяв $u = \\log_\\epsilon x$. (Набирайте $\\log_\\epsilon x$ как <code>ln x</code>.)' },
      answer: 'x ln x - x + C',
      placeholder: NOC,
      hint: { en: 'With $u = \\log_\\epsilon x$ we have $du = \\dfrac{dx}{x}$, so $\\int x\\,du = \\int dx$.', ru: 'При $u = \\log_\\epsilon x$ имеем $du = \\dfrac{dx}{x}$, так что $\\int x\\,du = \\int dx$.' },
      explain: { en: '$\\int \\log_\\epsilon x\\,dx = x\\log_\\epsilon x - \\int x\\cdot\\dfrac{dx}{x} = x(\\log_\\epsilon x - 1) + C$. It is in the table at the end of the book.', ru: '$\\int \\log_\\epsilon x\\,dx = x\\log_\\epsilon x - \\int x\\cdot\\dfrac{dx}{x} = x(\\log_\\epsilon x - 1) + C$. Этот интеграл есть в таблице в конце книги.' },
    },
    {
      type: 'quiz',
      q: { en: 'To find $\\int x\\epsilon^x\\,dx$ by parts, which choice of $u$ and $dv$ makes the leftover integral easier?', ru: 'Чтобы найти $\\int x\\epsilon^x\\,dx$ по частям, при каком выборе $u$ и $dv$ оставшийся интеграл становится проще?' },
      options: [
        { text: '$u = x,\\; dv = \\epsilon^x\\,dx$', why: '' },
        { text: '$u = \\epsilon^x,\\; dv = x\\,dx$', why: { en: 'Then $v = \\tfrac12 x^2$ and the leftover is $\\int \\tfrac12 x^2\\epsilon^x\\,dx$: worse than before.', ru: 'Тогда $v = \\tfrac12 x^2$, и остаётся $\\int \\tfrac12 x^2\\epsilon^x\\,dx$ — хуже, чем было.' } },
        { text: '$u = x\\epsilon^x,\\; dv = dx$', why: { en: 'Then the leftover is $\\int x\\,d(x\\epsilon^x)$, which contains $x^2\\epsilon^x$: no help.', ru: 'Тогда остаётся $\\int x\\,d(x\\epsilon^x)$, в котором есть $x^2\\epsilon^x$, — никакой пользы.' } },
      ],
      answer: 0,
      explain: { en: 'Differentiating $x$ makes it simpler ($du = dx$) and integrating $\\epsilon^x$ leaves it unchanged, so what is left is just $\\int \\epsilon^x\\,dx$. Pick as $u$ the factor that differentiation simplifies.', ru: 'Дифференцирование упрощает $x$ ($du = dx$), а интегрирование не меняет $\\epsilon^x$, так что остаётся всего лишь $\\int \\epsilon^x\\,dx$. В качестве $u$ берите множитель, который упрощается при дифференцировании.' },
    },
    { type: 'orig', to: 'b23', tips: {
      b18: { tex: "\\[ \\int \\frac{dx}{\\epsilon^x+\\epsilon^{-x}} = \\int \\frac{du}{\\epsilon^x(\\epsilon^x+\\epsilon^{-x})} = \\int \\frac{du}{u\\left(u + \\dfrac{1}{u}\\right)} = \\int \\frac{du}{u^2+1}. \\]", html: {
        en: 'Since $dx = \\frac{du}{\\epsilon^x}$, the bottom gains a factor $\\epsilon^x$. With $\\epsilon^x = u$ and $\\epsilon^{-x} = \\frac{1}{\\epsilon^x} = \\frac{1}{u}$ it multiplies out to \\[ u\\Bigl(u + \\frac{1}{u}\\Bigr) = u^2 + 1. \\]',
        ru: 'Раз $dx = \\frac{du}{\\epsilon^x}$, в знаменателе появляется множитель $\\epsilon^x$. При $\\epsilon^x = u$ и $\\epsilon^{-x} = \\frac{1}{\\epsilon^x} = \\frac{1}{u}$ он раскрывается так: \\[ u\\Bigl(u + \\frac{1}{u}\\Bigr) = u^2 + 1. \\]',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'Substitution moves the strips but keeps their areas', ru: 'Подстановка двигает полосы, но сохраняет их площади' },
      caption: {
        en: 'Above, the integral as Thompson is given it, in $x$; below, the same integral after the substitution, in $u$. Each grey line takes a point $x$ to its $u$. Every strip above has a partner below between the same two lines. In Example 1, $u = 3 + x$, so the strips only slide along by $3$. In Example 2, $u = \\epsilon^x$: where $\\epsilon^x$ is large the strips are stretched wide, and the curve below is lower by exactly the same factor, since $du = \\epsilon^x\\,dx$. Each strip keeps its area, and so the two totals are equal. Point at a strip to see its partner.',
        ru: 'Вверху — интеграл в том виде, в каком он дан у Томпсона, по $x$; внизу — тот же интеграл после подстановки, по $u$. Каждая серая линия ведёт точку $x$ к её $u$. У каждой полосы вверху есть пара внизу — между теми же двумя линиями. В примере 1 $u = 3 + x$, так что полосы лишь сдвигаются на $3$. В примере 2 $u = \\epsilon^x$: где $\\epsilon^x$ велико, полосы растянуты вширь, а кривая внизу ниже ровно во столько же раз, ведь $du = \\epsilon^x\\,dx$. Каждая полоса сохраняет площадь, поэтому и суммы равны. Наведите на полосу, чтобы увидеть её пару.',
      },
      setup(el, api) {
        const EX = {
          shift: { f: x => Math.sqrt(Math.max(0, 3 + x)), g: x => 3 + x,fu: u => Math.sqrt(Math.max(0, u)), F: u => 2 / 3 * Math.pow(u, 1.5), yr: 2.5, a: -2, b: 1, lo: -3, hi: 1.8, tx: '\\sqrt{3+x}', tu: '\\sqrt{u}', sub: 'u = 3 + x,\\ du = dx' },
          stretch: { f: x => 1 / (Math.exp(x) + Math.exp(-x)), g: Math.exp,fu: u => 1 / (1 + u * u), F: Math.atan, yr: 1.08, a: -1, b: 1.2, lo: -3.2, hi: 1.6, tx: '\\dfrac{1}{\\epsilon^x+\\epsilon^{-x}}', tu: '\\dfrac{1}{1+u^2}', sub: 'u = \\epsilon^x,\\ du = \\epsilon^x\\,dx' },
        };
        const XR = [-3.2, 1.8], UR = [0, 5];
        let e = EX.stretch, xa = e.a, xb = e.b, n = 8;
        const T = api.L({
          en: { strips: 'strips', sum: 'sum', exact: 'exact', strip: 'this strip', partner: 'its partner' },
          ru: { strips: 'полосок', sum: 'сумма', exact: 'точно', strip: 'эта полоса', partner: 'её пара' },
        });
        const num = (v, d = 3) => String(+v.toFixed(d)).replace('-', '−');
        const f = api.fig(el, (g, W, H, f) => {
          const padL = 36, padR = 18, top = 10, gap = 84, bottom = 24;
          const ph = (H - top - gap - bottom) / 2, t2 = top + ph + gap, b1 = top + ph, b2 = t2 + ph;
          const pw = W - padL - padR;
          const X = x => padL + (x - XR[0]) / 5 * pw, iX = px => XR[0] + (px - padL) / pw * 5;
          const U = u => padL + (u - UR[0]) / 5 * pw, iU = px => UR[0] + (px - padL) / pw * 5;
          const Y1 = y => b1 - y / e.yr * ph, Y2 = y => b2 - y / e.yr * ph;
          const blue = api.css('--accent'), hot = api.css('--hot'), ink = api.css('--ink'), mute = api.css('--mute');
          const p = f.ptr, free = p.in && !f.dragging && !f.nearHandle;
          const dx = (xb - xa) / n, xs = Array.from({ length: n + 1 }, (_, k) => xa + k * dx);
          let hov = -1;
          if (free && p.y >= top && p.y <= b1) { const k = Math.floor((iX(p.x) - xa) / dx); if (k >= 0 && k < n) hov = k; }
          if (free && p.y >= t2 && p.y <= b2) { const u = iU(p.x); for (let k = 0; k < n; k++) if (u >= e.g(xs[k]) && u < e.g(xs[k + 1])) hov = k; }
          [[b1, X, XR, 'x', top], [b2, U, UR, 'u', t2]].forEach(([by, M, R, name, t0]) => {
            api.arrow(g, [padL - 4, by], [W - padR + 8, by], ink, 1);
            for (let v = Math.ceil(R[0]); v <= R[1]; v++) { api.line(g, [M(v), by], [M(v), by + 4], ink, 1); api.text(g, String(v).replace('-', '−'), M(v), by + 13, mute, 'center', 10.5, 400); }
            if (R[0] <= 0) api.line(g, [M(0), by], [M(0), t0], api.alpha(ink, 0.5), 1);
            api.label(g, name, W - padR + 2, by - 12, ink);
          });
          let s1 = 0, s2 = 0, line = '';
          for (let k = 0; k < n; k++) {
            const m = (xs[k] + xs[k + 1]) / 2, h1 = e.f(m), u0 = e.g(xs[k]), u1 = e.g(xs[k + 1]), h2 = e.fu(e.g(m));
            s1 += h1 * dx; s2 += h2 * (u1 - u0);
            const lift = f.anim('s' + k, hov === k ? 1 : 0), al = k % 2 ? 0.26 : 0.16;
            [[X(xs[k]), X(xs[k + 1]), Y1(h1), b1], [U(u0), U(u1), Y2(h2), b2]].forEach(([L, R, Tp, B]) => {
              g.fillStyle = api.alpha(blue, al); g.fillRect(L, Tp - 2 * lift, R - L, B - Tp + 2 * lift);
              if (lift > 0.01) { g.fillStyle = api.alpha(hot, 0.4 * lift); g.fillRect(L, Tp - 2 * lift, R - L, B - Tp + 2 * lift); }
            });
            if (hov === k) line = `${T.strip}: ${num(h1)} × ${num(dx)} = <b>${num(h1 * dx)}</b> &nbsp; ${T.partner}: ${num(h2)} × ${num(u1 - u0)} = <b>${num(h2 * (u1 - u0))}</b><br>`;
          }
          xs.forEach((x, k) => {
            const on = hov >= 0 && (k === hov || k === hov + 1);
            api.line(g, [X(x), b1 + 18], [U(e.g(x)), t2 - 2], on ? hot : api.alpha(mute, 0.55), on ? 1.6 : 1);
          });
          g.save(); g.beginPath(); g.rect(padL, top - 4, pw, ph + 4); g.clip();
          g.strokeStyle = blue; g.lineWidth = 2.3; g.lineJoin = 'round'; g.beginPath();
          for (let i = 0; i <= 200; i++) { const x = Math.max(e.lo, XR[0] + 5 * i / 200); if (i) g.lineTo(X(x), Y1(e.f(x))); else g.moveTo(X(x), Y1(e.f(x))); }
          g.stroke();
          g.restore();
          g.save(); g.beginPath(); g.rect(padL, t2 - 4, pw, ph + 4); g.clip();
          g.strokeStyle = blue; g.lineWidth = 2.3; g.beginPath();
          for (let i = 0; i <= 200; i++) { const u = UR[0] + 5 * i / 200; if (i) g.lineTo(U(u), Y2(e.fu(u))); else g.moveTo(U(u), Y2(e.fu(u))); }
          g.stroke(); g.restore();
          const Ka = [X(xa), Y1(e.f(xa))], Kb = [X(xb), Y1(e.f(xb))];
          api.knob(g, Ka, blue, f.anim('ka', f.active === 1 || (!f.dragging && api.near(p, Ka[0], Ka[1], 20)) ? 1 : 0));
          api.knob(g, Kb, blue, f.anim('kb', f.active === 2 || (!f.dragging && api.near(p, Kb[0], Kb[1], 20)) ? 1 : 0));
          f.Ka = Ka; f.Kb = Kb; f.iX = iX;
          const ua = e.g(xa), ub = e.g(xb), ex = e.F(ub) - e.F(ua);
          readout.innerHTML = line + `${api.tex(e.sub)}, &nbsp; ${n} ${T.strips}<br>${api.tex('\\int_{' + num(xa, 2) + '}^{' + num(xb, 2) + '} ' + e.tx + '\\,dx')} &nbsp; ${T.sum} <b>${num(s1)}</b><br>${api.tex('\\int_{' + num(ua, 2) + '}^{' + num(ub, 2) + '} ' + e.tu + '\\,du')} &nbsp; ${T.sum} <b>${num(s2)}</b> &nbsp; ${T.exact} ${num(ex)}`;
        }, { height: 440 });
        const readout = api.readout(el);
        api.drag(f, () => f.Ka ? [
          { x: f.Ka[0], y: f.Ka[1], set: px => { f.active = 1; xa = Math.max(e.lo, Math.min(xb - 0.3, f.iX(px))); } },
          { x: f.Kb[0], y: f.Kb[1], set: px => { f.active = 2; xb = Math.max(xa + 0.3, Math.min(e.hi, f.iX(px))); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        c.seg({ label: '', options: [['shift', { en: 'Example 1: $u = 3 + x$', ru: 'Пример 1: $u = 3 + x$' }], ['stretch', { en: 'Example 2: $u = \\epsilon^x$', ru: 'Пример 2: $u = \\epsilon^x$' }]], value: 'stretch', onChange: v => { e = EX[v]; xa = e.a; xb = e.b; f.redraw(); } });
        c.slider({ label: { en: 'Number of strips', ru: 'Число полосок' }, min: 2, max: 5, step: 1, value: 3, format: v => String(Math.pow(2, v)), onInput: v => { n = Math.pow(2, v); f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'dose',
      q: { en: 'After a tablet is swallowed, the amount of a drug in the blood is $c = 5t\\epsilon^{-t}$ milligrams per litre, $t$ hours later. Doctors measure the total exposure as the area under this curve. Find $\\int_0^4 5t\\epsilon^{-t}\\,dt$.', ru: 'После того как проглочена таблетка, содержание лекарства в крови через $t$ часов равно $c = 5t\\epsilon^{-t}$ миллиграммов на литр. Врачи измеряют общее воздействие площадью под этой кривой. Найдите $\\int_0^4 5t\\epsilon^{-t}\\,dt$.' },
      answer: 5 - 25 * Math.exp(-4),
      printAnswer: '$5 - 25\\epsilon^{-4} \\approx 4.54$',
      hint: { en: 'By parts with $u = t$, $dv = \\epsilon^{-t}\\,dt$: $\\int t\\epsilon^{-t}\\,dt = -t\\epsilon^{-t} - \\epsilon^{-t}$. Put in $t = 4$ and $t = 0$ and subtract.', ru: 'По частям с $u = t$, $dv = \\epsilon^{-t}\\,dt$: $\\int t\\epsilon^{-t}\\,dt = -t\\epsilon^{-t} - \\epsilon^{-t}$. Подставьте $t = 4$ и $t = 0$ и вычтите.' },
      explain: { en: '$5\\left[-(t+1)\\epsilon^{-t}\\right]_0^4 = 5(1 - 5\\epsilon^{-4}) \\approx 4.54$ milligram-hours per litre.', ru: '$5\\left[-(t+1)\\epsilon^{-t}\\right]_0^4 = 5(1 - 5\\epsilon^{-4}) \\approx 4.54$ миллиграмм-часа на литр.' },
    },
    { type: 'orig', to: 'b28', notes: { b27: {
      en: '$\\sqrt{-2}$ is an imaginary number, so this form needs logarithms of complex numbers. For real $x$ use the $\\arctan$ form found above; the two differ only by a constant.',
      ru: '$\\sqrt{-2}$ — мнимое число, так что для этой формы нужны логарифмы комплексных чисел. Для вещественных $x$ пользуйтесь найденной выше формой с $\\arctan$; эти две формы отличаются лишь постоянной.',
    } } },
    {
      type: 'quiz',
      q: { en: 'The rule $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ works for almost every $n$. What goes wrong when $n = -1$?', ru: 'Правило $\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1} + C$ работает почти при любом $n$. Что ломается при $n = -1$?' },
      options: [
        { text: { en: 'It gives $\\dfrac{x^0}{0}$: a division by zero', ru: 'Получается $\\dfrac{x^0}{0}$ — деление на нуль' }, why: '' },
        { text: { en: 'It gives $0$, and the integral of $x^{-1}$ really is $0$', ru: 'Получается $0$, и интеграл от $x^{-1}$ действительно равен $0$' }, why: { en: 'The area under $\\dfrac1x$ is clearly not zero.', ru: 'Площадь под $\\dfrac1x$ явно не равна нулю.' } },
        { text: { en: 'Nothing: it gives $x^0 = 1$', ru: 'Ничего: получается $x^0 = 1$' }, why: { en: 'The differential coefficient of $1$ is $0$, not $x^{-1}$.', ru: 'Дифференциальный коэффициент от $1$ равен $0$, а не $x^{-1}$.' } },
      ],
      answer: 0,
      explain: { en: 'A factor equal to zero in the denominator: exactly the pitfall Thompson means. The way round it is $\\int x^{-1}\\,dx = \\log_\\epsilon x + C$.', ru: 'Множитель, равный нулю, в знаменателе — именно та ловушка, о которой говорит Томпсон. Обойти её позволяет $\\int x^{-1}\\,dx = \\log_\\epsilon x + C$.' },
    },
    { type: 'orig', to: 'end', tips: {
      b32: { tex: "\\begin{align*} \\frac{1}{a^2-x^2} &amp;= \\frac{1}{2a(a+x)} + \\frac{1}{2a(a-x)}, \\\\ dy &amp;= \\frac {dx}{2a(a+x)}+ \\frac{dx}{2a(a-x)}, \\\\ y &amp;= \\frac{1}{2a} \\left( \\int \\frac{dx}{a+x} + \\int \\frac{dx}{a-x} \\right) \\\\ &amp;= \\frac{1}{2a} \\left(\\log_\\epsilon (a+x) - \\log_\\epsilon (a-x) \\right) \\\\ &amp;= \\frac{1}{2a} \\log_\\epsilon \\frac{a+x}{a-x} + C. \\end{align*}", html: {
        en: 'Check the split by putting it back over one denominator: \\[ \\frac{(a-x) + (a+x)}{2a(a+x)(a-x)} = \\frac{2a}{2a(a^2-x^2)} = \\frac{1}{a^2-x^2}. \\] Mind the sign: $\\int \\frac{dx}{a-x} = -\\log_\\epsilon(a-x)$, because differentiating $\\log_\\epsilon(a-x)$ gives $\\frac{-1}{a-x}$. Last, $\\log_\\epsilon p - \\log_\\epsilon q = \\log_\\epsilon \\frac{p}{q}$.',
        ru: 'Проверим разложение, снова приведя его к общему знаменателю: \\[ \\frac{(a-x) + (a+x)}{2a(a+x)(a-x)} = \\frac{2a}{2a(a^2-x^2)} = \\frac{1}{a^2-x^2}. \\] Следите за знаком: $\\int \\frac{dx}{a-x} = -\\log_\\epsilon(a-x)$, потому что производная $\\log_\\epsilon(a-x)$ равна $\\frac{-1}{a-x}$. И наконец, $\\log_\\epsilon p - \\log_\\epsilon q = \\log_\\epsilon \\frac{p}{q}$.',
      } },
    } },
    {
      type: 'exercises', set: 'XIX',
      items: {
        1: { answer: 'x sqrt(a^2-x^2)/2 + a^2/2 arcsin(x/a) + C', placeholder: NOC, check: { range: { x: [0.1, 1], a: [1.2, 2.5] } }, hint: { en: 'Do it as in Example 5, or put $x = a\\,s$ and use Example 5 directly.', ru: 'Действуйте как в примере 5 или положите $x = a\\,s$ и воспользуйтесь примером 5 напрямую.' } },
        2: { answer: 'x^2/2 (ln x - 1/2) + C', placeholder: NOC, hint: { en: 'By parts with $u = \\log_\\epsilon x$, $dv = x\\,dx$.', ru: 'По частям с $u = \\log_\\epsilon x$, $dv = x\\,dx$.' } },
        3: { answer: 'x^(a+1)/(a+1) (ln x - 1/(a+1)) + C', placeholder: NOC, hint: { en: 'As in (2), with $dv = x^a\\,dx$, $v = \\dfrac{x^{a+1}}{a+1}$.', ru: 'Как в (2), с $dv = x^a\\,dx$, $v = \\dfrac{x^{a+1}}{a+1}$.' } },
        4: { answer: 'sin(e^x) + C', placeholder: NOC, hint: { en: 'Substitute $u = \\epsilon^x$, $du = \\epsilon^x\\,dx$.', ru: 'Подставьте $u = \\epsilon^x$, $du = \\epsilon^x\\,dx$.' } },
        5: { answer: 'sin(ln x) + C', placeholder: NOC, hint: { en: 'Substitute $u = \\log_\\epsilon x$, $du = \\dfrac{dx}{x}$.', ru: 'Подставьте $u = \\log_\\epsilon x$, $du = \\dfrac{dx}{x}$.' } },
        6: { answer: 'e^x (x^2 - 2x + 2) + C', placeholder: NOC, hint: { en: 'By parts twice, as in Example 4, using Example 2 for the second step.', ru: 'Дважды по частям, как в примере 4; на втором шаге пригодится пример 2.' } },
        7: { answer: '(ln x)^(a+1)/(a+1) + C', placeholder: NOC, check: { range: { x: [1.2, 3] } }, hint: { en: 'Substitute $u = \\log_\\epsilon x$: it becomes $\\int u^a\\,du$.', ru: 'Подставьте $u = \\log_\\epsilon x$ — получится $\\int u^a\\,du$.' } },
        8: { answer: 'ln(ln x) + C', placeholder: NOC, check: { range: { x: [1.5, 4] } }, hint: { en: 'Substitute $u = \\log_\\epsilon x$: it becomes $\\int \\dfrac{du}{u}$.', ru: 'Подставьте $u = \\log_\\epsilon x$ — получится $\\int \\dfrac{du}{u}$.' } },
        9: { answer: '2 ln(x-1) + 3 ln(x+2) + C', placeholder: NOC, check: { range: { x: [1.5, 4] } }, hint: { en: '$x^2 + x - 2 = (x-1)(x+2)$; split into partial fractions.', ru: '$x^2 + x - 2 = (x-1)(x+2)$; разложите на простейшие дроби.' } },
        10: { answer: '1/2 ln(x-1) + 1/5 ln(x-2) + 3/10 ln(x+3) + C', placeholder: NOC, check: { range: { x: [2.5, 5] } }, hint: { en: '$x^3 - 7x + 6 = (x-1)(x-2)(x+3)$.', ru: '$x^3 - 7x + 6 = (x-1)(x-2)(x+3)$.' } },
        11: { answer: 'b/(2a) ln((x-a)/(x+a)) + C', placeholder: NOC, check: { range: { x: [3, 5], a: [0.5, 2] } }, hint: { en: '$\\dfrac{1}{x^2-a^2} = \\dfrac{1}{2a}\\left(\\dfrac{1}{x-a} - \\dfrac{1}{x+a}\\right)$.', ru: '$\\dfrac{1}{x^2-a^2} = \\dfrac{1}{2a}\\left(\\dfrac{1}{x-a} - \\dfrac{1}{x+a}\\right)$.' } },
        12: { answer: 'ln((x^2-1)/(x^2+1)) + C', placeholder: NOC, check: { range: { x: [1.2, 3] } }, hint: { en: '$\\dfrac{4x}{x^4-1} = \\dfrac{2x}{x^2-1} - \\dfrac{2x}{x^2+1}$.', ru: '$\\dfrac{4x}{x^4-1} = \\dfrac{2x}{x^2-1} - \\dfrac{2x}{x^2+1}$.' } },
        13: { answer: '1/4 ln((1+x)/(1-x)) + 1/2 arctan(x) + C', placeholder: NOC, check: { range: { x: [0.1, 0.9] } }, hint: { en: '$\\dfrac{1}{1-x^4} = \\dfrac12\\left(\\dfrac{1}{1-x^2} + \\dfrac{1}{1+x^2}\\right)$.', ru: '$\\dfrac{1}{1-x^4} = \\dfrac12\\left(\\dfrac{1}{1-x^2} + \\dfrac{1}{1+x^2}\\right)$.' } },
        14: { answer: '1/sqrt(a) ln((sqrt(a) - sqrt(a-b x^2))/(x sqrt(a))) + C', placeholder: NOC, check: { range: { x: [0.2, 1], a: [2, 3], b: [0.5, 1] } } },
      },
    },
  ],
});
}
