{
Course.lesson({
  id: 'ch3', num: 3, label: 'III', chapter: '03', minutes: 15,
  part: { en: 'Beginnings', ru: 'Начала' },
  title: { en: 'On Relative Growings', ru: 'Об относительных приращениях' },
  summary: {
    en: 'When $x$ grows by $dx$, $y$ grows by $dy$. The whole hunt of calculus is for the ratio $\\dfrac{dy}{dx}$.',
    ru: 'Когда $x$ вырастает на $dx$, $y$ вырастает на $dy$. Вся охота анализа — за отношением $\\dfrac{dy}{dx}$.',
  },
  blocks: [
    { type: 'orig', to: 'b7', skip: ['b5'], tips: { b7: { tex: '\\[ \\frac{dy}{dx} = \\frac{1}{1.73}. \\]', html: { en: 'Why $1.73$: in a right-angled triangle with a $30°$ angle, the side opposite that angle is half the long side. Take the long side $2$ and the height $1$; then the base is $\\sqrt{2^2 - 1^2} = \\sqrt{3} = 1.73$. So $\\dfrac{y}{x} = \\dfrac{1}{1.73}$, and $\\dfrac{dy}{dx}$ is the same.', ru: 'Откуда $1.73$: в прямоугольном треугольнике с углом $30°$ катет против этого угла равен половине гипотенузы. Возьмём гипотенузу $2$ и высоту $1$; тогда основание равно $\\sqrt{2^2 - 1^2} = \\sqrt{3} = 1.73$. Значит, $\\dfrac{y}{x} = \\dfrac{1}{1.73}$, и $\\dfrac{dy}{dx}$ такое же.' } } } },
    {
      type: 'widget',
      figs: ['f4'],
      title: { en: 'A triangle that keeps its shape', ru: 'Треугольник, который не меняет формы' },
      caption: {
        en: 'The little triangle with sides $dx$ and $dy$ always has the same shape as the big one, so $\\dfrac{dy}{dx} = \\dfrac{y}{x}$ wherever you are and whatever $dx$ you take. Change the angle to get another ratio.',
        ru: 'Маленький треугольник со сторонами $dx$ и $dy$ всегда той же формы, что и большой, поэтому $\\dfrac{dy}{dx} = \\dfrac{y}{x}$, где бы вы ни были и какое бы $dx$ ни взяли. Измените угол — получится другое отношение.',
      },
      setup(el, api) {
        let X = 0.7, ang = 30, dxr = 0.16;
        const DMAX = 0.4;
        const f = api.fig(el, (g, W, H, f) => {
          const oy = H - 34, tn = Math.tan(ang * Math.PI / 180);
          const scale = Math.min((W - 90) / (1 + DMAX), (oy - 24) / tn / (1 + DMAX));
          const ox = Math.max(30, f.left(scale * 0.7 * 1.16 + 30));
          const x = X * scale, y = x * tn, d = x * dxr, dy = d * tn;
          const A = [ox, oy], B = [ox + x, oy], C = [ox + x, oy - y], B2 = [ox + x + d, oy], C2 = [ox + x + d, oy - y - dy];
          const hovSmall = api.inRect(f.ptr, C[0] - 4, C2[1] - 4, d + 8, dy + 8);
          const ls = f.anim('s', hovSmall ? 1 : 0);
          g.fillStyle = api.alpha(api.css('--x'), 0.1); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.lineTo(...C); g.closePath(); g.fill();
          g.fillStyle = api.alpha(api.css('--dx'), 0.18 + 0.25 * ls); g.beginPath(); g.moveTo(...C); g.lineTo(C[0] + d, C[1]); g.lineTo(...C2); g.closePath(); g.fill();
          api.line(g, A, B2, api.css('--ink'), 1.8); api.line(g, A, C2, api.css('--ink'), 1.8);
          api.line(g, B, C, api.css('--y'), 2); api.line(g, B2, C2, api.css('--ink'), 1.4);
          api.line(g, C, [C[0] + d, C[1]], api.css('--mute'), 1, [4, 3]);
          api.line(g, [C[0] + d, C[1]], C2, api.css('--dy'), 2.6 + ls);
          api.line(g, B, B2, api.css('--dx'), 2.6 + ls);
          g.strokeStyle = api.css('--mute'); g.lineWidth = 1; g.beginPath(); g.arc(ox, oy, 46, -ang * Math.PI / 180, 0); g.stroke();
          api.text(g, `${ang}°`, ox + 56, oy - 12, api.css('--mute'), 'left', 12.5);
          api.label(g, 'x', ox + x / 2, oy + 16, api.css('--x'));
          api.label(g, 'y', B[0] - 12, oy - y / 2, api.css('--y'));
          api.label(g, 'dx', B[0] + d / 2, oy + 16, api.css('--dx'));
          api.label(g, 'dy', C2[0] + 18, C2[1] + dy / 2, api.css('--dy'));
          const hotX = f.anim('kx', f.active === 'x' || (!f.dragging && api.near(f.ptr, C[0], C[1], 20)) ? 1 : 0);
          const hotD = f.anim('kd', f.active === 'dx' || (!f.dragging && api.near(f.ptr, C2[0], C2[1], 20)) ? 1 : 0);
          api.knob(g, C, api.css('--x'), hotX);
          api.knob(g, C2, api.css('--dx'), hotD);
          f.C = C; f.C2 = C2; f.x = x; f.scale = scale; f.ox = ox;
          readout.innerHTML = `${api.tex('\\dfrac{y}{x}')} = ${(y / x).toFixed(3)} &nbsp;&nbsp; ${api.tex('\\dfrac{dy}{dx}')} = ${(dy / d).toFixed(3)}` + (ang === 30 ? ` &nbsp;= ${api.tex('\\dfrac{1}{1.73}')}` : '');
        }, { height: 300, aspect: '5 / 3' });
        const readout = api.readout(el);
        api.drag(f, () => f.C ? [
          { x: f.C2[0], y: f.C2[1], set: px => { f.active = 'dx'; dxr = Math.max(0.03, Math.min(DMAX, (px - f.C[0]) / f.x)); } },
          { x: f.C[0], y: f.C[1], set: px => { f.active = 'x'; X = Math.max(0.15, Math.min(1, (px - f.ox) / f.scale)); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        c.slider({ label: api.L({ en: 'Angle', ru: 'Угол' }), min: 10, max: 55, step: 1, value: ang, format: v => `${v}°`, onInput: v => { ang = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b8' },
    {
      type: 'widget',
      figs: ['f5'],
      title: { en: 'The ladder against the wall', ru: 'Лестница у стены' },
      caption: {
        en: 'The ladder is $181$&nbsp;inches long. Each time its foot $A$ moves out from the wall by $dx = 1$ inch, the top $B$ comes down by $dy$. Near the wall the top hardly moves; far out it drops fast. The small graph shows height against distance.',
        ru: 'Длина лестницы $181$&nbsp;дюйм. Каждый раз, когда её нижний конец $A$ отъезжает от стены на $dx = 1$ дюйм, верх $B$ опускается на $dy$. У стены верх почти не движется, а вдали падает быстро. Маленький график показывает высоту в зависимости от расстояния.',
      },
      setup(el, api) {
        const Lg = 181;
        let x = 19;
        const yOf = x => Math.sqrt(Math.max(0, Lg * Lg - x * x));
        const IN = api.L({ en: 'in', ru: 'дюйм.' });
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W > 600;
          const sceneW = wide ? W * 0.56 : W;
          const wx = 96, gy = H - 58, ink = api.css('--ink'), mute = api.css('--mute');
          const s = Math.min((sceneW - wx - 24) / Lg, (gy - 24) / Lg);
          g.strokeStyle = api.alpha(mute, 0.55); g.lineWidth = 1; g.beginPath();
          for (let yy = 22; yy < gy; yy += 9) { g.moveTo(wx, yy); g.lineTo(wx - 8, yy + 8); }
          for (let xx = wx + 4; xx < sceneW - 10; xx += 9) { g.moveTo(xx, gy); g.lineTo(xx - 8, gy + 8); }
          g.stroke();
          api.line(g, [wx, 14], [wx, gy], ink, 1.2);
          api.line(g, [wx, gy], [sceneW - 10, gy], ink, 1.2);
          const y = yOf(x), y2 = yOf(x + 1), dy = y - y2;
          const A = [wx + x * s, gy], B = [wx, gy - y * s];
          const A2 = [wx + (x + 1) * s, gy], B2 = [wx, gy - y2 * s];
          const hovL = f.ptr.in && api.segDist([f.ptr.x, f.ptr.y], A, B) < 9 && !api.near(f.ptr, A[0], A[1], 14);
          const ll = f.anim('l', hovL ? 1 : 0);
          const len = Math.hypot(A[0] - B[0], A[1] - B[1]), ux = (B[0] - A[0]) / len, uy = (B[1] - A[1]) / len;
          const th = Math.max(5, 4 * s), nx = -uy * th, ny = ux * th;
          const at = (t, k) => [A[0] + (B[0] - A[0]) * t + nx * k, A[1] + (B[1] - A[1]) * t + ny * k];
          const A1 = at(0, 1), B1 = at(1, 1);
          g.beginPath(); g.moveTo(...A); g.lineTo(...A1); g.lineTo(...B1); g.lineTo(...B); g.closePath();
          g.fillStyle = api.alpha(ink, 0.1 + 0.06 * ll); g.fill();
          g.strokeStyle = ink; g.lineWidth = 1.4 + 0.4 * ll; g.lineJoin = 'round'; g.stroke();
          for (let i = 1; i * 12 < Lg - 4; i++) api.circle(g, at(i * 12 / Lg, 0.5), Math.max(1.6, th * 0.26), ink, api.css('--bg'), 1.1);
          api.line(g, B2, B, api.css('--dy'), 3);
          api.line(g, A, A2, api.css('--dx'), 3);
          api.label(g, 'A', A[0], gy + 14, ink);
          api.label(g, 'B', wx - 18, B[1], ink);
          const mx = api.span(g, [wx, gy], A, api.css('--x'), null, 32).m;
          api.text(g, `x = ${x.toFixed(0)} ${IN}`, Math.max(mx[0], wx + 44), mx[1] + 13, api.css('--x'), 'center', 12);
          const my = api.span(g, [wx, gy], B, api.css('--y'), null, 30, -1).m;
          api.text(g, `y = ${y.toFixed(1)}`, my[0] - 6, my[1], api.css('--y'), 'right', 12);
          const ml = api.span(g, A1, B1, ink, null, 18).m;
          api.text(g, `181 ${IN}`, ml[0] + 6, ml[1], ink, 'left', 12, hovL ? 600 : 500);
          const hot = f.anim('k', f.nearHandle || f.dragging ? 1 : 0);
          api.knob(g, A, api.css('--dx'), hot);
          if (wide) {
            const P = api.plot({ W: W, H }, { x: [0, 181], y: [0, 190], pad: { l: sceneW + 40, r: 16, t: 20, b: 34 } });
            P.grid(g, { dx: 60, dy: 60, xl: 'x', yl: 'y' });
            P.curve(g, yOf, api.css('--y'), 2.2, 0, 181);
            api.circle(g, [P.X(x), P.Y(y)], 5, api.css('--card'), api.css('--y'), 2);
            const sl = -x / Math.max(y, 1e-6);
            const k = (P.Y(0) - P.Y(1)) / (P.X(1) - P.X(0)), tl = 26 / Math.hypot(1, sl * k);
            api.line(g, [P.X(x - tl), P.Y(y - sl * tl)], [P.X(x + tl), P.Y(y + sl * tl)], api.css('--dy'), 1.8);
            if (P.inside(f.ptr) && !f.dragging) {
              const hx = Math.max(0, Math.min(180, P.iX(f.ptr.x)));
              api.circle(g, [P.X(hx), P.Y(yOf(hx))], 4, null, api.alpha(api.css('--mute'), 0.7));
              api.text(g, `x = ${hx.toFixed(0)}, y = ${yOf(hx).toFixed(1)}`, P.X(hx), P.Y(yOf(hx)) - 14, api.css('--mute'), 'center', 12);
            }
          }
          f.A = A; f.s = s; f.wx = wx;
          const ratio = (-dy).toFixed(2).replace('-', '−');
          readout.innerHTML = api.L({
            en: `<span class="nw">${api.tex('x')} = ${x.toFixed(0)} in,</span> &nbsp; <span class="nw">${api.tex('y')} = ${y.toFixed(2)} in.</span> &nbsp; Pull the foot out <span class="nw">${api.tex('dx = 1')} in:</span> the top comes down <span class="nw">${api.tex('dy')} = <b>${dy.toFixed(2)}</b> in,</span> &nbsp; <span class="nw">${api.tex('\\dfrac{dy}{dx}')} = ${ratio}</span>`,
            ru: `<span class="nw">${api.tex('x')} = ${x.toFixed(0)} дюйм.,</span> &nbsp; <span class="nw">${api.tex('y')} = ${y.toFixed(2)} дюйм.</span> &nbsp; Отодвиньте низ на <span class="nw">${api.tex('dx = 1')} дюйм:</span> верх опустится на <span class="nw">${api.tex('dy')} = <b>${dy.toFixed(2)}</b> дюйм.,</span> &nbsp; <span class="nw">${api.tex('\\dfrac{dy}{dx}')} = ${ratio}</span>`,
          });
        }, { height: 340 });
        const readout = api.readout(el);
        api.drag(f, () => f.A ? [{ x: f.A[0], y: f.A[1], set: px => { x = Math.round(Math.max(0, Math.min(179, (px - f.wx) / f.s))); } }] : []);
        const c = api.controls(el);
        c.button({ label: api.L({ en: 'Thompson\'s position: 19 inches', ru: 'Положение Томпсона: 19 дюймов' }), onClick: () => { x = 19; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b13', skip: ['b9'] },
    {
      type: 'build', id: 'ladder100',
      q: {
        en: 'Same ladder, $181$ inches long, but now its foot is $100$ inches from the wall. Pull the foot out $1$ inch more. How far does the top come down? Build the expression; the book does the arithmetic.',
        ru: 'Та же лестница длиной $181$ дюйм, но теперь её низ стоит в $100$ дюймах от стены. Отодвиньте его ещё на $1$ дюйм. На сколько опустится верх? Соберите выражение — считать будет книга.',
      },
      answer: 'sqrt(181^2-100^2) - sqrt(181^2-101^2)',
      printAnswer: '$\\sqrt{181^2 - 100^2} - \\sqrt{181^2 - 101^2} \\approx 0.67$',
      hint: {
        en: 'The height is $\\sqrt{181^2 - x^2}$. Work it out for $x = 100$ and for $x = 101$, and subtract.',
        ru: 'Высота равна $\\sqrt{181^2 - x^2}$. Вычислите её при $x = 100$ и при $x = 101$ и вычтите.',
      },
      explain: {
        en: 'About $0.67$ inch, six times as much as at $19$ inches. The same $dx$ gives a different $dy$ depending on where you are.',
        ru: 'Около $0.67$ дюйма — вшестеро больше, чем при $19$ дюймах. Одно и то же $dx$ даёт разное $dy$ в зависимости от того, где вы находитесь.',
      },
    },
    { type: 'orig', to: 'b19', tips: { b18: { tex: 'y = \\dfrac{x^2 + 10}{2}', html: { en: 'Solve for $y$: add $7$ to both sides, then divide by $2$. \\begin{align*} x^2 + 3 &= 2y - 7 \\\\ x^2 + 10 &= 2y \\\\ y &= \\dfrac{x^2 + 10}{2} \\end{align*}', ru: 'Выразим $y$: прибавим $7$ к обеим частям, а потом разделим на $2$. \\begin{align*} x^2 + 3 &= 2y - 7 \\\\ x^2 + 10 &= 2y \\\\ y &= \\dfrac{x^2 + 10}{2} \\end{align*}' } } } },
    { type: 'orig', to: 'end', notes: { b20: {
      en: 'Thompson\'s <i>differential coefficient</i> is what is now called the <b>derivative</b>. Its modern definition is the “limiting case” he describes in the next paragraph: \\[\\frac{dy}{dx} = \\lim_{dx\\to 0}\\frac{y(x+dx) - y(x)}{dx}.\\]',
      ru: '<i>Дифференциальный коэффициент</i> Томпсона сейчас называют <b>производной</b>. Её современное определение — тот самый «предельный случай», который он описывает в следующем абзаце: \\[\\frac{dy}{dx} = \\lim_{dx\\to 0}\\frac{y(x+dx) - y(x)}{dx}.\\]',
    } } },
    {
      type: 'quiz',
      q: {
        en: 'For the ladder, the foot moves out by the same $dx = 1$ inch each time. What happens to $dy$, the drop of the top, as the foot gets further from the wall?',
        ru: 'Низ лестницы каждый раз отодвигается на одно и то же $dx = 1$ дюйм. Что происходит с $dy$, на сколько опускается верх, по мере того как низ уходит дальше от стены?',
      },
      options: [
        { text: { en: 'It gets bigger', ru: 'Становится больше' }, why: '' },
        { text: { en: 'It stays the same', ru: 'Остаётся прежним' }, why: { en: 'That is true for the triangle, whose shape never changes. Try the ladder figure at $19$ inches and at $150$ inches.', ru: 'Так бывает у треугольника, форма которого не меняется. Попробуйте рисунок с лестницей при $19$ дюймах и при $150$.' } },
        { text: { en: 'It gets smaller', ru: 'Становится меньше' }, why: { en: 'Drag the foot out in the figure and watch $dy$ in the readout.', ru: 'Отодвиньте низ лестницы на рисунке и следите за $dy$ в строке под ним.' } },
      ],
      answer: 0,
      explain: {
        en: 'Near the wall the top hardly moves ($0.11$ inch at $19$ inches); far out it drops quickly. So $\\dfrac{dy}{dx}$ depends on where you are.',
        ru: 'У стены верх почти не движется ($0.11$ дюйма при $19$ дюймах), а вдали падает быстро. Значит, $\\dfrac{dy}{dx}$ зависит от того, где вы находитесь.',
      },
    },
    {
      type: 'quiz',
      q: { en: 'Which of these is an explicit function of $x$?', ru: 'Какая из этих записей — явная функция от $x$?' },
      options: [
        { text: '$y = \\dfrac{x^2 + 10}{2}$', why: '' },
        { text: '$x^2 + 3 = 2y - 7$', why: { en: 'This is the same relation, but it is not solved for $y$, so it is implicit.', ru: 'Это та же связь, но она не решена относительно $y$, поэтому она неявная.' } },
        { text: '$x^2 + y^2 = l^2$', why: { en: 'Not solved for either letter: implicit.', ru: 'Не решена ни относительно одной буквы: неявная.' } },
      ],
      answer: 0,
      explain: {
        en: 'It is solved for $y$: put in any $x$ and you get $y$ straight away.',
        ru: 'Она решена относительно $y$: подставьте любое $x$ — и сразу получите $y$.',
      },
    },
  ],
});
}
