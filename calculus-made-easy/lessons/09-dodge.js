{
Course.glossary({
  'dodge': { term: { ru: 'уловка' }, en: 'Thompson\'s name for the trick of this chapter: put $u$ for the awkward inside part, then $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\times \\dfrac{du}{dx}$. Today it is called the <b>chain rule</b>.', ru: 'Так Томпсон называет приём этой главы: обозначить неудобную внутреннюю часть через $u$, а затем $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\times \\dfrac{du}{dx}$. Сейчас его называют <b>правилом дифференцирования сложной функции</b> (цепным правилом).' },
});
Course.autoterm([
  [{ en: /\bdodge\b/i, ru: /уловк\p{L}*/iu }, 'dodge'],
]);

const dodgeFmt = v => {
  const a = Math.abs(v);
  const s = a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : a >= 0.01 ? v.toFixed(2) : v.toPrecision(2);
  return s.replace('-', '−');
};

Course.lesson({
  id: 'ch9', num: 9, label: 'IX', chapter: '09', minutes: 30,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'Introducing a Useful Dodge', ru: 'Одна полезная уловка' },
  summary: { en: 'Call the awkward inside part $u$. Then $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\times \\dfrac{du}{dx}$: two easy rates, multiplied.', ru: 'Назовите неудобную внутреннюю часть $u$. Тогда $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\times \\dfrac{du}{dx}$: две простые скорости, перемноженные.' },
  blocks: [
    { type: 'orig', to: 'b4', key: { b3: { en: 'The dodge', ru: 'Уловка' } } },
    {
      type: 'widget',
      title: { en: 'Two stretches in a row', ru: 'Два растяжения подряд' },
      caption: { en: 'Three number lines, all drawn to the same scale. A little step $dx$ on the $x$ line makes $u = x^2 + a^2$ move by $du$, and that makes $y = u^{3/2}$ move by $dy$. Each step is the one above it stretched: first by $\\dfrac{du}{dx}$, then by $\\dfrac{dy}{du}$. So the whole stretch from $dx$ to $dy$ is the product. Move $x$, change $a$, and point at a gap between two lines to see its stretch.', ru: 'Три числовые прямые, все в одном масштабе. Маленький шаг $dx$ по прямой $x$ сдвигает $u = x^2 + a^2$ на $du$, а это сдвигает $y = u^{3/2}$ на $dy$. Каждый шаг — это шаг над ним, растянутый: сначала в $\\dfrac{du}{dx}$ раз, затем в $\\dfrac{dy}{du}$ раз. Значит, всё растяжение от $dx$ до $dy$ равно произведению. Двигайте $x$, меняйте $a$ и наведите на промежуток между двумя прямыми, чтобы увидеть его растяжение.' },
      setup(el, api) {
        let x = 1, a = 1, dx = 0.05;
        const U = t => t * t + a * a, Y = t => Math.pow(U(t), 1.5);
        const f = api.fig(el, (g, W, H, f) => {
          const u = U(x), y = Y(x), du = U(x + dx) - u, dy = Y(x + dx) - y;
          const rows = [{ n: 'x', d: 'dx', v: x, s: dx }, { n: 'u', d: 'du', v: u, s: du }, { n: 'y', d: 'dy', v: y, s: dy }];
          const L = 54, R = W - 16, top = 34, gap = (H - top - 34) / 2;
          const X0 = L + 18, k = 0.78 * (R - X0) / Math.max(dx, du, dy);
          const ink = api.css('--ink'), mute = api.css('--mute'), hot = api.css('--dx'), acc = api.css('--accent');
          const rowY = i => top + i * gap;
          let hov = -1;
          if (f.ptr.in) for (let i = 0; i < 2; i++) if (f.ptr.y > rowY(i) + 8 && f.ptr.y < rowY(i + 1) - 8) hov = i;
          for (let i = 0; i < 2; i++) {
            const y0 = rowY(i) + 6, y1 = rowY(i + 1) - 6;
            const a0 = X0 + rows[i].s * k, a1 = X0 + rows[i + 1].s * k;
            const lift = f.anim('gap' + i, hov === i ? 1 : 0);
            g.beginPath(); g.moveTo(X0, y0); g.lineTo(a0, y0); g.lineTo(a1, y1); g.lineTo(X0, y1); g.closePath();
            g.fillStyle = api.alpha(acc, 0.07 + 0.1 * lift); g.fill();
            api.line(g, [a0, y0], [a1, y1], api.alpha(acc, 0.5 + 0.4 * lift), 1.2, [4, 3]);
            const ratio = rows[i + 1].s / rows[i].s;
            const tx = Math.min(R - 4, Math.max(a0, a1) + 12);
            api.text(g, `× ${dodgeFmt(ratio)}`, tx, (y0 + y1) / 2, lift > 0.5 ? ink : acc, tx > R - 60 ? 'right' : 'left', 13 + lift, 600);
            if (lift > 0.01) {
              g.globalAlpha = lift;
              api.text(g, i === 0 ? `du/dx = 2x = ${dodgeFmt(2 * x)}` : `dy/du = 1.5·√u = ${dodgeFmt(1.5 * Math.sqrt(u))}`, X0 + 6, (y0 + y1) / 2, ink, 'left', 12.5, 500);
              g.globalAlpha = 1;
            }
          }
          rows.forEach((r, i) => {
            const yy = rowY(i);
            api.arrow(g, [L - 6, yy], [R, yy], ink, 1);
            api.label(g, r.n, 18, yy, i === 0 ? api.css('--x') : i === 2 ? api.css('--y') : ink, 'center', 17);
            const end = X0 + r.s * k;
            g.strokeStyle = hot; g.lineWidth = 5; g.lineCap = 'round';
            g.beginPath(); g.moveTo(X0, yy); g.lineTo(Math.max(X0 + 1, end), yy); g.stroke(); g.lineCap = 'butt';
            api.line(g, [X0, yy - 7], [X0, yy + 7], ink, 1.4);
            api.text(g, dodgeFmt(r.v), X0, yy + 17, mute, 'center', 11.5, 400);
            api.label(g, r.d, (X0 + Math.max(X0 + 10, end)) / 2, yy - 15, hot, 'center', 14);
          });
          readout.innerHTML = `${api.tex('\\dfrac{du}{dx} = 2x = ' + dodgeFmt(2 * x).replace('−', '-'))}, &nbsp; ${api.tex('\\dfrac{dy}{du} = \\tfrac{3}{2}\\sqrt{u} = ' + dodgeFmt(1.5 * Math.sqrt(u)))} &nbsp;&nbsp; ${api.tex('\\dfrac{dy}{dx} = ' + dodgeFmt(2 * x) + ' \\times ' + dodgeFmt(1.5 * Math.sqrt(u)) + ' = ' + dodgeFmt(3 * x * Math.sqrt(u)))} &nbsp; <span class="mute">(${api.L({ en: 'from the bars', ru: 'по полосам' })}: ${dodgeFmt(dy / dx)})</span>`;
        }, { height: 280 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: '$x$', min: 0.2, max: 2, step: 0.01, value: x, onInput: v => { x = v; f.redraw(); } });
        c.slider({ label: '$a$', min: 0, max: 2, step: 0.05, value: a, onInput: v => { a = v; f.redraw(); } });
        c.slider({ label: '$dx$', min: 0.5, max: 3, step: 0.01, value: -Math.log10(dx), format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { dx = Math.pow(10, -v); f.redraw(); } });
      },
    },
    {
      type: 'build', id: 'chain5',
      q: { en: 'Use the dodge on $y = (3x + 1)^5$. Put $u = 3x + 1$, find $\\dfrac{dy}{du}$ and $\\dfrac{du}{dx}$, and build $\\dfrac{dy}{dx}$.', ru: 'Примените уловку к $y = (3x + 1)^5$. Положите $u = 3x + 1$, найдите $\\dfrac{dy}{du}$ и $\\dfrac{du}{dx}$ и соберите $\\dfrac{dy}{dx}$.' },
      answer: '15(3x+1)^4',
      keys: ['pow', '(', ')', '+', '-', '*', 'left', 'right', 'back'],
      printAnswer: '$15(3x+1)^4$',
      hint: { en: '$\\dfrac{dy}{du} = 5u^4$ and $\\dfrac{du}{dx} = 3$.', ru: '$\\dfrac{dy}{du} = 5u^4$, а $\\dfrac{du}{dx} = 3$.' },
      explain: { en: '$5u^4 \\times 3 = 15(3x+1)^4$. Multiplying out the fifth power first would give the same thing after a lot more work.', ru: '$5u^4 \\times 3 = 15(3x+1)^4$. Если сначала раскрыть пятую степень, получится то же самое, только работы куда больше.' },
    },
    { type: 'orig', to: 'b13' },
    {
      type: 'widget',
      title: { en: 'The tangent the dodge predicts', ru: 'Касательная, которую предсказывает уловка' },
      caption: { en: 'The red line is drawn with the slope the dodge gives, $\\dfrac{dy}{du} \\times \\dfrac{du}{dx}$, worked out from the two easy pieces. Wherever you put the point, the line just touches the curve.', ru: 'Красная прямая проведена с наклоном, который даёт уловка, $\\dfrac{dy}{du} \\times \\dfrac{du}{dx}$, вычисленным из двух простых частей. Куда ни поставьте точку, прямая лишь касается кривой.' },
      setup(el, api) {
        const curves = {
          intro: { x: [-2, 2], y: [-0.5, 12], u: t => t * t + 1, y_: u => Math.pow(u, 1.5), dydu: u => 1.5 * Math.sqrt(u), dudx: t => 2 * t,
            tex: ['y = (x^2+1)^{3/2}', 'u = x^2 + 1', '\\tfrac{3}{2}\\sqrt{u}', '2x'], x0: 1 },
          root: { x: [-0.9, 4], y: [-0.3, 2.6], u: t => 1 + t, y_: u => Math.sqrt(u), dydu: u => 0.5 / Math.sqrt(u), dudx: () => 1,
            tex: ['y = \\sqrt{1+x}', 'u = 1 + x', '\\dfrac{1}{2\\sqrt{u}}', '1'], x0: 0.5 },
          bell: { x: [-3, 3], y: [-0.15, 1.25], u: t => 1 + t * t, y_: u => 1 / Math.sqrt(u), dydu: u => -0.5 * Math.pow(u, -1.5), dudx: t => 2 * t,
            tex: ['y = \\dfrac{1}{\\sqrt{1+x^2}}', 'u = 1 + x^2', '-\\tfrac{1}{2}u^{-3/2}', '2x'], x0: 1 },
        };
        let key = 'intro', x0 = curves.intro.x0;
        const f = api.fig(el, (g, W, H, f) => {
          const C = curves[key];
          const P = api.plot(f, { x: C.x, y: C.y, pad: { l: 40, r: 16, t: 16, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, t => C.y_(C.u(t)), api.css('--accent'), 2.3);
          const u = C.u(x0), y0 = C.y_(u), m = C.dydu(u) * C.dudx(x0);
          const span = (C.x[1] - C.x[0]) * 0.35;
          const hot = f.anim('k', f.dragging || (!f.dragging && api.near(f.ptr, P.X(x0), P.Y(y0), 22)) ? 1 : 0);
          api.line(g, [P.X(x0 - span), P.Y(y0 - span * m)], [P.X(x0 + span), P.Y(y0 + span * m)], api.css('--hot'), 1.8 + 0.6 * hot);
          g.restore();
          api.knob(g, [P.X(x0), P.Y(y0)], api.css('--x'), hot);
          f.P = P; f.K = [P.X(x0), P.Y(y0)];
          readout.innerHTML = `${api.tex(C.tex[0])}: &nbsp; ${api.tex(C.tex[1])}, &nbsp; ${api.tex('\\dfrac{dy}{du} = ' + C.tex[2])}, &nbsp; ${api.tex('\\dfrac{du}{dx} = ' + C.tex[3])}<br>${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + x0.toFixed(2))}: &nbsp; ${api.tex('\\dfrac{dy}{dx} = ' + dodgeFmt(C.dydu(u)).replace('−', '-') + ' \\times ' + dodgeFmt(C.dudx(x0)).replace('−', '-') + ' = ' + dodgeFmt(m).replace('−', '-'))}`;
        }, { height: 300 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { const C = curves[key]; x0 = Math.max(C.x[0] + 0.05, Math.min(C.x[1] - 0.05, f.P.iX(px))); } }] : [], { radius: 24, onEmpty: px => { const C = curves[key]; if (f.P) x0 = Math.max(C.x[0] + 0.05, Math.min(C.x[1] - 0.05, f.P.iX(px))); } });
        const ico = d => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="${d}"/></svg>`;
        api.toggle(f, {
          options: [
            ['intro', ico('M2 3 Q9 22 16 3'), { en: '(x² + 1)^(3/2)', ru: '(x² + 1)^(3/2)' }],
            ['root', ico('M2 15 Q4 6 16 4'), { en: '√(1 + x)', ru: '√(1 + x)' }],
            ['bell', ico('M1 15 Q6 15 9 4 Q12 15 17 15'), { en: '1/√(1 + x²)', ru: '1/√(1 + x²)' }],
          ],
          value: key, onChange: v => { key = v; x0 = curves[v].x0; f.redraw(); },
        });
      },
    },
    { type: 'orig', to: 'b35', tips: {
      b18: { tex: { en: '\\begin{align*} \\frac{dy}{dx} &amp;= - \\frac{(1 + x)^{\\frac{1}{2}}}{2(1 + x)\\sqrt{1-x}} - \\frac{(1 - x)^{\\frac{1}{2}}}{2(1 + x)\\sqrt{1+x}} \\\\ &amp;= - \\frac{1}{2\\sqrt{1+x}\\sqrt{1-x}} - \\frac{\\sqrt{1-x}}{2 \\sqrt{(1+x)^3}};\\\\ \\text{or } \\frac{dy}{dx} &amp;= - \\frac{1}{(1+x)\\sqrt{1-x^2}}. \\end{align*}', ru: '\\begin{align*} \\frac{dy}{dx} &amp;= - \\frac{(1 + x)^{\\frac{1}{2}}}{2(1 + x)\\sqrt{1-x}} - \\frac{(1 - x)^{\\frac{1}{2}}}{2(1 + x)\\sqrt{1+x}} \\\\ &amp;= - \\frac{1}{2\\sqrt{1+x}\\sqrt{1-x}} - \\frac{\\sqrt{1-x}}{2 \\sqrt{(1+x)^3}};\\\\ \\text{или } \\frac{dy}{dx} &amp;= - \\frac{1}{(1+x)\\sqrt{1-x^2}}. \\end{align*}' }, html: { en: 'Since $\\frac{(1+x)^{\\frac{1}{2}}}{1+x} = \\frac{1}{\\sqrt{1+x}}$, the first line becomes the second. For the last step, bring both fractions to the denominator $2(1+x)\\sqrt{1+x}\\sqrt{1-x}$: multiply the first top and bottom by $1+x$, the second by $\\sqrt{1-x}$. \\[ -\\frac{(1+x) + (1-x)}{2(1+x)\\sqrt{1+x}\\sqrt{1-x}} = -\\frac{2}{2(1+x)\\sqrt{1-x^2}}, \\] because $\\sqrt{1+x}\\sqrt{1-x} = \\sqrt{(1+x)(1-x)} = \\sqrt{1-x^2}$.', ru: 'Так как $\\frac{(1+x)^{\\frac{1}{2}}}{1+x} = \\frac{1}{\\sqrt{1+x}}$, первая строка превращается во вторую. Для последнего шага приведём обе дроби к знаменателю $2(1+x)\\sqrt{1+x}\\sqrt{1-x}$: первую умножим сверху и снизу на $1+x$, вторую на $\\sqrt{1-x}$. \\[ -\\frac{(1+x) + (1-x)}{2(1+x)\\sqrt{1+x}\\sqrt{1-x}} = -\\frac{2}{2(1+x)\\sqrt{1-x^2}}, \\] потому что $\\sqrt{1+x}\\sqrt{1-x} = \\sqrt{(1+x)(1-x)} = \\sqrt{1-x^2}$.' } },
      b21: { tex: '\\[ \\frac{dy}{dx} = \\frac{3\\sqrt{x}}{2\\sqrt{1+x^2}} - \\frac{\\sqrt{x^5}}{\\sqrt{(1+x^2)^3}} = \\frac{\\sqrt{x}(3+x^2)}{2\\sqrt{(1+x^2)^3}}. \\]', html: { en: 'Bring both fractions to the denominator $2\\sqrt{(1+x^2)^3}$: multiply the first one top and bottom by $1+x^2$, the second by $2$, and write $\\sqrt{x^5} = x^2\\sqrt{x}$. \\[ \\frac{3\\sqrt{x}\\,(1+x^2) - 2x^2\\sqrt{x}}{2\\sqrt{(1+x^2)^3}} = \\frac{\\sqrt{x}\\,(3 + 3x^2 - 2x^2)}{2\\sqrt{(1+x^2)^3}} \\]', ru: 'Приведём обе дроби к знаменателю $2\\sqrt{(1+x^2)^3}$: первую умножим сверху и снизу на $1+x^2$, вторую на $2$, а $\\sqrt{x^5}$ запишем как $x^2\\sqrt{x}$. \\[ \\frac{3\\sqrt{x}\\,(1+x^2) - 2x^2\\sqrt{x}}{2\\sqrt{(1+x^2)^3}} = \\frac{\\sqrt{x}\\,(3 + 3x^2 - 2x^2)}{2\\sqrt{(1+x^2)^3}} \\]' } },
      b26: { tex: '\\begin{align*} y &amp;= \\frac{(a^2+x^2)^{\\frac{1}{2}} (a^2-x^2)^{\\frac{1}{3}}} {(a^2-x^2)^{\\frac{1}{2}} (a^2+x^2)^{\\frac{1}{3}}} = (a^2+x^2)^{\\frac{1}{6}} (a^2-x^2)^{-\\frac{1}{6}}. \\\\ \\frac{dy}{dx} &amp;= (a^2+x^2)^{\\frac{1}{6}} \\frac{d\\bigl[(a^2-x^2)^{-\\frac{1}{6}}\\bigr]}{dx} + \\frac{d\\bigl[(a^2+x^2)^{\\frac{1}{6}}\\bigr]}{(a^2-x^2)^{\\frac{1}{6}}\\, dx}. \\end{align*}', html: { en: 'A square root is the power $\\frac{1}{2}$, a cube root the power $\\frac{1}{3}$. Dividing powers of the same thing subtracts the indices: \\begin{align*} \\frac{(a^2+x^2)^{\\frac{1}{2}}}{(a^2+x^2)^{\\frac{1}{3}}} &= (a^2+x^2)^{\\frac{1}{2} - \\frac{1}{3}} = (a^2+x^2)^{\\frac{1}{6}} \\\\ \\frac{(a^2-x^2)^{\\frac{1}{3}}}{(a^2-x^2)^{\\frac{1}{2}}} &= (a^2-x^2)^{\\frac{1}{3} - \\frac{1}{2}} = (a^2-x^2)^{-\\frac{1}{6}} \\end{align*} The second line is then the product rule.', ru: 'Квадратный корень — это степень $\\frac{1}{2}$, кубический — степень $\\frac{1}{3}$. При делении степеней одного и того же основания показатели вычитаются: \\begin{align*} \\frac{(a^2+x^2)^{\\frac{1}{2}}}{(a^2+x^2)^{\\frac{1}{3}}} &= (a^2+x^2)^{\\frac{1}{2} - \\frac{1}{3}} = (a^2+x^2)^{\\frac{1}{6}} \\\\ \\frac{(a^2-x^2)^{\\frac{1}{3}}}{(a^2-x^2)^{\\frac{1}{2}}} &= (a^2-x^2)^{\\frac{1}{3} - \\frac{1}{2}} = (a^2-x^2)^{-\\frac{1}{6}} \\end{align*} Вторая строка — это уже правило для произведения.' } },
      b33: { tex: '\\[ \\frac{dy}{dx} = \\frac{x(a-2x)}{2b\\sqrt{(a-x)x}} + \\frac{\\sqrt{(a-x)x}}{b} = \\frac{x(3a-4x)}{2b\\sqrt{(a-x)x}}. \\]', html: { en: 'To add the fractions, multiply the second one top and bottom by $2\\sqrt{(a-x)x}$; since $\\sqrt{w} × \\sqrt{w} = w$, its top becomes $2(a-x)x$. Then \\[ x(a-2x) + 2x(a-x) = ax - 2x^2 + 2ax - 2x^2 = x(3a-4x). \\]', ru: 'Чтобы сложить дроби, умножим вторую сверху и снизу на $2\\sqrt{(a-x)x}$; так как $\\sqrt{w} × \\sqrt{w} = w$, её числитель станет $2(a-x)x$. Тогда \\[ x(a-2x) + 2x(a-x) = ax - 2x^2 + 2ax - 2x^2 = x(3a-4x). \\]' } },
    } },
    {
      type: 'exercises', set: 'VI',
      items: {
        1: { answer: 'x/sqrt(x^2+1)', hint: { en: 'Put $u = x^2 + 1$; then $y = u^{1/2}$.', ru: 'Положите $u = x^2 + 1$; тогда $y = u^{1/2}$.' } },
        2: { answer: 'x/sqrt(x^2+a^2)' },
        3: { answer: '-1/(2sqrt((a+x)^3))', hint: { en: '$y = (a+x)^{-1/2}$, and $\\dfrac{du}{dx} = 1$.', ru: '$y = (a+x)^{-1/2}$, а $\\dfrac{du}{dx} = 1$.' } },
        4: { answer: 'a x/sqrt((a-x^2)^3)', hint: { en: '$y = a\\,u^{-1/2}$ with $u = a - x^2$, so $\\dfrac{du}{dx} = -2x$.', ru: '$y = a\\,u^{-1/2}$, где $u = a - x^2$, так что $\\dfrac{du}{dx} = -2x$.' } },
        5: { answer: '(2a^2-x^2)/(x^3 sqrt(x^2-a^2))', check: { range: { a: [0.2, 0.9], x: [1, 2.5] } }, hint: { en: 'Write $y = (x^2-a^2)^{1/2}\\,x^{-2}$ and use the product rule; the dodge does the first factor.', ru: 'Запишите $y = (x^2-a^2)^{1/2}\\,x^{-2}$ и дифференцируйте как произведение; первый множитель берёт уловка.' } },
        6: { answer: '3/2 x^2 (8/9 x (x^3+a) - (x^4+a)) / ((x^4+a)^(2/3) (x^3+a)^(3/2))', hint: { en: 'Write $y = (x^4+a)^{1/3}(x^3+a)^{-1/2}$ and differentiate as a product.', ru: 'Запишите $y = (x^4+a)^{1/3}(x^3+a)^{-1/2}$ и дифференцируйте как произведение.' } },
        7: { answer: '2a(x-a)/(x+a)^3' },
        8: { answer: '5/2 y^3', placeholder: { en: 'd(y⁵)/d(y²) = …', ru: 'd(y⁵)/d(y²) = …' }, hint: { en: 'Divide $\\dfrac{d(y^5)}{dy}$ by $\\dfrac{d(y^2)}{dy}$, as in example (9).', ru: 'Разделите $\\dfrac{d(y^5)}{dy}$ на $\\dfrac{d(y^2)}{dy}$, как в примере (9).' } },
        9: { answer: '1/((1-θ)sqrt(1-θ^2))', check: { range: { 'θ': [0, 0.9] } }, placeholder: { en: 'dy/dθ = …', ru: 'dy/dθ = …' }, hint: { en: 'The fraction is $\\sqrt{\\dfrac{1+\\theta}{1-\\theta}}$, like example (5) turned upside down.', ru: 'Дробь равна $\\sqrt{\\dfrac{1+\\theta}{1-\\theta}}$ — это пример (5), перевёрнутый вверх ногами.' } },
      },
    },
    {
      type: 'check', id: 'balloon',
      q: { en: 'A round balloon is being blown up so that its radius, in centimetres, is $r = 2 + 0.5t$ after $t$ seconds. Its volume is $V = \\tfrac{4}{3}\\pi r^3$. How fast is the volume growing, in cubic centimetres per second, at $t = 2$?', ru: 'Круглый воздушный шар надувают так, что через $t$ секунд его радиус в сантиметрах равен $r = 2 + 0.5t$. Его объём $V = \\tfrac{4}{3}\\pi r^3$. С какой скоростью растёт объём, в кубических сантиметрах в секунду, при $t = 2$?' },
      answer: '18pi',
      check: { tol: 1e-3 },
      placeholder: { en: 'dV/dt = …', ru: 'dV/dt = …' },
      hint: { en: '$\\dfrac{dV}{dt} = \\dfrac{dV}{dr} \\times \\dfrac{dr}{dt}$. At $t = 2$ the radius is $3$.', ru: '$\\dfrac{dV}{dt} = \\dfrac{dV}{dr} \\times \\dfrac{dr}{dt}$. При $t = 2$ радиус равен $3$.' },
      explain: { en: '$\\dfrac{dV}{dr} = 4\\pi r^2 = 36\\pi$ and $\\dfrac{dr}{dt} = 0.5$, so $\\dfrac{dV}{dt} = 18\\pi \\approx 56.5$ cm³ per second.', ru: '$\\dfrac{dV}{dr} = 4\\pi r^2 = 36\\pi$, а $\\dfrac{dr}{dt} = 0.5$, так что $\\dfrac{dV}{dt} = 18\\pi \\approx 56.5$ см³ в секунду.' },
    },
    { type: 'orig', to: 'b64' },
    {
      type: 'exercises', set: 'VII',
      items: {
        1: { answer: '-3x^2(3+3x^3)/(27(1/2 x^3+1/4 x^6)^3)', placeholder: { en: 'dw/dx = …', ru: 'dw/dx = …' }, hint: { en: 'As $x$ grows, $v$ grows and $w = 1/v^2$ falls, so the answer is negative. The printed answer has lost its minus sign.', ru: 'С ростом $x$ растёт $v$, а $w = 1/v^2$ убывает, так что ответ отрицательный. В напечатанном ответе потерялся знак минус.' } },
        2: { answer: '-12x/(sqrt(1+sqrt(2)+3x^2)(sqrt(3)+4sqrt(1+sqrt(2)+3x^2))^2)', placeholder: { en: 'dv/dx = …', ru: 'dv/dx = …' }, hint: { en: '$\\dfrac{dv}{dx} = \\dfrac{dv}{dz} \\times \\dfrac{dz}{dy} \\times \\dfrac{dy}{dx}$, with $\\dfrac{dy}{dx} = 6x$.', ru: '$\\dfrac{dv}{dx} = \\dfrac{dv}{dz} \\times \\dfrac{dz}{dy} \\times \\dfrac{dy}{dx}$, где $\\dfrac{dy}{dx} = 6x$.' } },
        3: { answer: '-x^2(sqrt(3)+x^3)/sqrt((1+(1+x^3/sqrt(3))^2)^3)', placeholder: { en: 'du/dx = …', ru: 'du/dx = …' } },
      },
    },
    {
      type: 'quiz',
      q: { en: 'Let $y = u^3$ and $u = 2x + 1$. What is $\\dfrac{dy}{dx}$ at $x = 0$?', ru: 'Пусть $y = u^3$ и $u = 2x + 1$. Чему равно $\\dfrac{dy}{dx}$ при $x = 0$?' },
      options: [
        { text: '$6$', why: '' },
        { text: '$3$', why: { en: 'That is $\\dfrac{dy}{du} = 3u^2$ alone. It still has to be multiplied by $\\dfrac{du}{dx} = 2$.', ru: 'Это одно лишь $\\dfrac{dy}{du} = 3u^2$. Его ещё надо умножить на $\\dfrac{du}{dx} = 2$.' } },
        { text: '$2$', why: { en: 'That is $\\dfrac{du}{dx}$ alone; the outer power has been forgotten.', ru: 'Это одно лишь $\\dfrac{du}{dx}$; внешнюю степень забыли.' } },
        { text: '$5$', why: { en: 'The two rates are multiplied, not added.', ru: 'Две скорости перемножаются, а не складываются.' } },
      ],
      answer: 0,
      explain: { en: 'At $x = 0$, $u = 1$, so $\\dfrac{dy}{du} = 3$ and $\\dfrac{du}{dx} = 2$: $\\dfrac{dy}{dx} = 3 \\times 2 = 6$.', ru: 'При $x = 0$ имеем $u = 1$, так что $\\dfrac{dy}{du} = 3$ и $\\dfrac{du}{dx} = 2$: $\\dfrac{dy}{dx} = 3 \\times 2 = 6$.' },
    },
  ],
});
}
