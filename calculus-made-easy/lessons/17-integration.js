{
Course.glossary({
  'whitworth\'s measuring machine': { term: { ru: 'измерительная машина Уитворта' }, en: 'A measuring machine built in the 1850s by the engineer Joseph Whitworth. It could detect a difference in length of about a millionth of an inch.', ru: 'Измерительная машина, построенная в 1850-х годах инженером Джозефом Уитвортом. Она улавливала разницу в длине около миллионной доли дюйма.' },
  'integral': { term: { ru: 'интеграл' }, en: 'The whole got by adding up all the little bits: $\\int dy = y$. Thompson reads the long $S$ as “the sum of”.', ru: 'Целое, полученное сложением всех маленьких кусочков: $\\int dy = y$. Томпсон читает вытянутую $S$ как «сумма».' },
});
Course.autoterm([
  [{ en: /Whitworth's measuring machine/, ru: /измерительн\p{L}* машин\p{L}* Уитворта/u }, 'whitworth\'s measuring machine'],
]);

const fracTex = k => k === 0 ? '1' : `\\tfrac{1}{${Math.pow(2, k)}}`;

Course.lesson({
  id: 'ch17', num: 17, label: 'XVII', chapter: '17', minutes: 25,
  part: { en: 'Integrating', ru: 'Интегрирование' },
  title: { en: 'Integration', ru: 'Интегрирование' },
  summary: { en: 'The long $S$ means “the sum of”. Add up enough little bits and you get the whole; knowing only the slope, you get the curve, all but its starting height $C$.', ru: 'Вытянутая $S$ означает «сумма». Сложите достаточно маленьких кусочков — и получите целое; зная только наклон, получите кривую, всю, кроме начальной высоты $C$.' },
  blocks: [
    { type: 'orig', to: 'b6' },
    {
      type: 'widget', figs: ['f46'],
      title: { en: 'Halving, piece after piece', ru: 'Половинка за половинкой' },
      caption: { en: 'The top line is $2$ inches long. Add pieces of $1$, $\\frac12$, $\\frac14$, … The red dashed gap is what is still wanting: always exactly as long as the last piece. The lower line magnifies the end of the upper one, and it looks the same at every step. Point at a piece to see its size.', ru: 'Верхняя линия длиной $2$ дюйма. Добавляйте куски $1$, $\\frac12$, $\\frac14$, … Красный пунктирный промежуток — то, чего ещё недостаёт: он всегда ровно такой же длины, как последний кусок. Нижняя линия — увеличенный конец верхней, и на каждом шаге она выглядит одинаково. Наведите на кусок, чтобы увидеть его размер.' },
      setup(el, api) {
        let n = 4;
        const f = api.fig(el, (g, W, H, f) => {
          const L0 = 18, R0 = W - 18, bh = 24;
          const m = Math.pow(2, 1 - n);
          const za = Math.max(0, 2 - 4 * m);
          const rows = [{ y: 34, a: 0, b: 2 }, { y: 128, a: za, b: 2 }];
          let hov = -1;
          rows.forEach(r => {
            const X = v => L0 + (v - r.a) / (r.b - r.a) * (R0 - L0);
            for (let k = 0; k < n; k++) {
              const s = 2 - Math.pow(2, 1 - k), e = s + Math.pow(2, -k);
              if (e <= r.a) continue;
              if (api.inRect(f.ptr, X(Math.max(s, r.a)), r.y - 4, X(e) - X(Math.max(s, r.a)), bh + 8)) hov = k;
            }
            if (api.inRect(f.ptr, X(2 - m), r.y - 4, X(2) - X(2 - m), bh + 8)) hov = n;
          });
          const X0 = v => L0 + v / 2 * (R0 - L0);
          if (n > 2) {
            g.strokeStyle = api.alpha(api.css('--mute'), 0.5); g.lineWidth = 1; g.setLineDash([3, 3]);
            g.beginPath(); g.moveTo(X0(za), rows[0].y + bh + 4); g.lineTo(L0, rows[1].y - 6); g.moveTo(X0(2), rows[0].y + bh + 4); g.lineTo(R0, rows[1].y - 6); g.stroke(); g.setLineDash([]);
            api.text(g, api.L({ en: `magnified ×${Math.pow(2, n - 2)}`, ru: `увеличено в ${Math.pow(2, n - 2)} раз` }), W / 2, rows[1].y - 18, api.css('--mute'), 'center', 11.5, 400);
          }
          rows.forEach(r => {
            const X = v => L0 + (v - r.a) / (r.b - r.a) * (R0 - L0);
            for (let k = 0; k < n; k++) {
              const s = 2 - Math.pow(2, 1 - k), e = s + Math.pow(2, -k);
              if (e <= r.a) continue;
              const xa = X(Math.max(s, r.a)), xb = X(e);
              const lift = f.anim('k' + k, hov === k ? 1 : 0);
              g.fillStyle = api.alpha(api.css('--accent'), (k % 2 ? 0.3 : 0.55) + 0.3 * lift);
              g.fillRect(xa, r.y - 3 * lift, xb - xa, bh);
              g.strokeStyle = api.css('--accent'); g.lineWidth = 1; g.strokeRect(xa + 0.5, r.y - 3 * lift + 0.5, xb - xa - 1, bh - 1);
              if (xb - xa > 30) api.text(g, k === 0 ? '1' : `1/${Math.pow(2, k)}`, (xa + xb) / 2, r.y + bh + 13, api.css('--mute'), 'center', 11.5, 500);
            }
            const ga = X(2 - m), gb = X(2);
            const lift = f.anim('gap', hov === n ? 1 : 0);
            g.fillStyle = api.alpha(api.css('--hot'), 0.1 + 0.15 * lift);
            g.fillRect(ga, r.y - 3 * lift, gb - ga, bh);
            g.strokeStyle = api.css('--hot'); g.lineWidth = 1.6; g.setLineDash([4, 3]);
            g.strokeRect(ga + 0.8, r.y - 3 * lift + 0.8, gb - ga - 1.6, bh - 1.6); g.setLineDash([]);
            if (gb - ga > 30) api.text(g, `1/${Math.pow(2, n - 1)}`, (ga + gb) / 2, r.y + bh + 13, api.css('--hot'), 'center', 11.5, 600);
          });
          const sum = 2 - m;
          const mm = m * 25.4;
          const size = mm >= 1 ? `${+mm.toFixed(1)} mm` : mm >= 0.001 ? `${+(mm * 1000).toPrecision(2)} µm` : `${+(mm * 1e6).toPrecision(2)} nm`;
          const sizeRu = size.replace('mm', 'мм').replace('µm', 'мкм').replace('nm', 'нм');
          const piece = hov >= 0 && hov < n ? api.L({ en: `this piece: ${api.tex(fracTex(hov))} inch<br>`, ru: `этот кусок: ${api.tex(fracTex(hov))} дюйма<br>` }) : hov === n ? api.L({ en: `still wanting: ${api.tex(fracTex(n - 1))} inch, the same as the last piece<br>`, ru: `ещё недостаёт: ${api.tex(fracTex(n - 1))} дюйма — столько же, сколько последний кусок<br>` }) : '';
          readout.innerHTML = piece + api.L({
            en: `${n} ${n === 1 ? 'piece' : 'pieces'}: total <b>${+sum.toFixed(7)}</b> inches, still wanting <b>${+m.toPrecision(4)}</b> inch (${size})`,
            ru: `кусков: ${n}; всего <b>${+sum.toFixed(7)}</b> дюйма, ещё недостаёт <b>${+m.toPrecision(4)}</b> дюйма (${sizeRu})`,
          });
        }, { height: 190 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of pieces', ru: 'Число кусков' }, min: 1, max: 20, step: 1, value: n, format: v => String(v), onInput: v => { n = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'wanting7',
      q: { en: 'You have put together $1 + \\frac12 + \\frac14 + \\frac18 + \\frac1{16} + \\frac1{32} + \\frac1{64}$ inches. How much is still wanting to make up the $2$ inches?', ru: 'Вы сложили $1 + \\frac12 + \\frac14 + \\frac18 + \\frac1{16} + \\frac1{32} + \\frac1{64}$ дюйма. Сколько ещё недостаёт до $2$ дюймов?' },
      answer: 1 / 64,
      placeholder: { en: 'e.g. 1/8', ru: 'например, 1/8' },
      hint: { en: 'Thompson: the remainder is always equal to the last term added.', ru: 'У Томпсона: остаток всегда равен последнему добавленному члену.' },
      explain: { en: 'The last piece was $\\frac1{64}$, so $\\frac1{64}$ is wanting: the total is $1\\frac{63}{64}$.', ru: 'Последний кусок был $\\frac1{64}$, значит, недостаёт $\\frac1{64}$: всего $1\\frac{63}{64}$.' },
    },
    { type: 'orig', to: 'b19', skip: ['b7', 'b11', 'b17'], key: { b19: { en: 'The added constant', ru: 'Прибавленная постоянная' } } },
    {
      type: 'widget', figs: ['f47', 'f48'],
      title: { en: 'A line rebuilt from its slope', ru: 'Прямая, восстановленная по наклону' },
      caption: { en: 'Little triangles, each with the same slope $\\dfrac{dy}{dx} = a$, are put end to end. They always make a straight line of slope $a$, but the slope says nothing about where to start; the red point on the $y$ axis is that height $C$. The grey dashed line is the same line started at $O$. Point at a triangle to see its $dx$ and $dy$.', ru: 'Маленькие треугольники, у каждого одинаковый наклон $\\dfrac{dy}{dx} = a$, приставлены друг к другу. Они всегда складываются в прямую с наклоном $a$, но наклон ничего не говорит о том, откуда начать; красная точка на оси $y$ — это и есть высота $C$. Серая пунктирная прямая — та же прямая, начатая в $O$. Наведите на треугольник, чтобы увидеть его $dx$ и $dy$.' },
      setup(el, api) {
        let a = 0.5, C = 2, n = 10;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 10.8], y: [0, 12.5], pad: { l: 40, r: 16, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          api.line(g, [P.X(0), P.Y(0)], [P.X(10), P.Y(10 * a)], api.css('--mute'), 1.4, [6, 4]);
          const h = 10 / n;
          let hov = -1;
          for (let k = 0; k < n; k++) {
            const x0 = k * h, y0 = a * x0 + C;
            if (!f.dragging && api.inRect(f.ptr, P.X(x0), P.Y(y0 + a * h) - 6, P.X(x0 + h) - P.X(x0), P.Y(y0) - P.Y(y0 + a * h) + 12)) hov = k;
          }
          api.line(g, [P.X(0), P.Y(C)], [P.X(10), P.Y(10 * a + C)], api.css('--accent'), 2.3);
          for (let k = 0; k < n; k++) {
            const x0 = k * h, y0 = a * x0 + C, x1 = x0 + h, y1 = y0 + a * h;
            const lift = f.anim('t' + k, hov === k ? 1 : 0);
            if (lift > 0.01) {
              g.fillStyle = api.alpha(api.css('--hot'), 0.18 * lift);
              g.beginPath(); g.moveTo(P.X(x0), P.Y(y0)); g.lineTo(P.X(x1), P.Y(y0)); g.lineTo(P.X(x1), P.Y(y1)); g.closePath(); g.fill();
            }
            api.line(g, [P.X(x0), P.Y(y0)], [P.X(x1), P.Y(y0)], api.css('--dx'), 1.6 + lift);
            api.line(g, [P.X(x1), P.Y(y0)], [P.X(x1), P.Y(y1)], api.css('--dy'), 1.6 + lift);
            if (hov === k) {
              api.label(g, 'dx', (P.X(x0) + P.X(x1)) / 2, P.Y(y0) + 13, api.css('--dx'), 'center', 14);
              api.label(g, 'dy', P.X(x1) + 14, (P.Y(y0) + P.Y(y1)) / 2, api.css('--dy'), 'center', 14);
            }
          }
          g.restore();
          api.line(g, [P.X(0), P.Y(0)], [P.X(0), P.Y(C)], api.css('--hot'), 3);
          if (C > 0.6) api.label(g, 'C', P.X(0) + 13, (P.Y(0) + P.Y(C)) / 2, api.css('--hot'), 'center', 15);
          const K = [P.X(0), P.Y(C)];
          api.knob(g, K, api.css('--hot'), f.anim('kn', f.dragging || (api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0));
          f.P = P; f.K = K;
          const tri = hov >= 0 ? api.L({ en: `this triangle: ${api.tex('dx = ' + +h.toFixed(2))}, ${api.tex('dy = ' + +(a * h).toFixed(3))}<br>`, ru: `этот треугольничек: ${api.tex('dx = ' + +h.toFixed(2))}, ${api.tex('dy = ' + +(a * h).toFixed(3))}<br>` }) : '';
          readout.innerHTML = tri + `${api.tex(`y = ${+a.toFixed(2)}x + ${+C.toFixed(2)}`)} &nbsp; ${api.L({ en: 'every triangle', ru: 'у каждого треугольника' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${+a.toFixed(2)}</b>, &nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = 0')}: ${api.tex('y = C')} = <b>${+C.toFixed(2)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { C = Math.round(Math.max(0, Math.min(4, f.P.iY(py))) * 20) / 20; } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: { en: 'Slope $a$', ru: 'Наклон $a$' }, min: 0, max: 0.8, step: 0.05, value: a, format: v => (+v).toFixed(2), onInput: v => { a = v; f.redraw(); } });
        c.seg({ label: { en: 'Triangles', ru: 'Треугольнички' }, options: [[5, '5'], [10, '10'], [20, '20']], value: n, onChange: v => { n = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b23' },
    {
      type: 'widget', figs: ['f49', 'f50', 'f51'],
      title: { en: 'A curve rebuilt from its slopes', ru: 'Кривая, восстановленная по наклонам' },
      caption: { en: 'Each triangle has the slope $\\dfrac{dy}{dx} = \\tfrac15 x$ taken at the middle of its base, and the black pieces are fitted corner to corner. Take more, smaller pieces and they hug the blue curve $y = \\tfrac1{10}x^2 + C$ ever closer; their corners lie exactly on it. The red point is the starting height $C$. Point at a triangle to see its slope.', ru: 'У каждого треугольника наклон $\\dfrac{dy}{dx} = \\tfrac15 x$ взят в середине его основания, а чёрные кусочки приставлены угол к углу. Берите больше кусочков помельче — и они всё теснее прилегают к синей кривой $y = \\tfrac1{10}x^2 + C$; их углы лежат точно на ней. Красная точка — начальная высота $C$. Наведите на треугольник, чтобы увидеть его наклон.' },
      setup(el, api) {
        let n = 5, C = 0.5, smooth = true;
        const Y = x => x * x / 10 + C;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 5.7], y: [0, 4.5], pad: { l: 40, r: 18, t: 16, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.clip(g);
          const h = 5 / n;
          let hov = -1;
          for (let k = 0; k < n; k++) {
            const xa = k * h, xb = xa + h;
            if (!f.dragging && api.inRect(f.ptr, P.X(xa), P.Y(Y(xb)) - 6, P.X(xb) - P.X(xa), P.Y(Y(xa)) - P.Y(Y(xb)) + 12)) hov = k;
          }
          api.line(g, [P.X(0), P.Y(C)], [P.X(5), P.Y(C)], api.css('--mute'), 1, [5, 4]);
          api.line(g, [P.X(5), P.Y(0)], [P.X(5), P.Y(Y(5))], api.css('--mute'), 1, [5, 4]);
          const sm = f.anim('smooth', smooth ? 1 : 0);
          if (sm > 0.01) { g.globalAlpha = sm; P.curve(g, Y, api.css('--accent'), 2.3, 0, 5.6); g.globalAlpha = 1; }
          for (let k = 0; k < n; k++) {
            const xa = k * h, xb = xa + h, mid = (xa + xb) / 2, ya = Y(xa), yb = Y(xb);
            const lift = f.anim('p' + k, hov === k ? 1 : 0);
            if (lift > 0.01) {
              g.fillStyle = api.alpha(api.css('--hot'), 0.18 * lift);
              g.beginPath(); g.moveTo(P.X(xa), P.Y(ya)); g.lineTo(P.X(xb), P.Y(ya)); g.lineTo(P.X(xb), P.Y(yb)); g.closePath(); g.fill();
              g.globalAlpha = lift;
              api.line(g, [P.X(mid), P.Y(0)], [P.X(mid), P.Y(ya)], api.css('--mute'), 1, [3, 3]);
              g.globalAlpha = 1;
            }
            api.line(g, [P.X(xa), P.Y(ya)], [P.X(xb), P.Y(ya)], api.css('--dx'), n > 10 ? 1.2 : 1.6);
            api.line(g, [P.X(xb), P.Y(ya)], [P.X(xb), P.Y(yb)], api.css('--dy'), n > 10 ? 1.2 : 1.6);
            api.line(g, [P.X(xa), P.Y(ya)], [P.X(xb), P.Y(yb)], api.css('--ink'), 1.8);
          }
          g.restore();
          api.label(g, 'P', P.X(5) + 10, P.Y(Y(5)) - 10, api.css('--ink'), 'center', 15);
          api.line(g, [P.X(0), P.Y(0)], [P.X(0), P.Y(C)], api.css('--hot'), 3);
          if (C > 0.3) api.label(g, 'C', P.X(0) + 13, (P.Y(0) + P.Y(C)) / 2, api.css('--hot'), 'center', 15);
          const K = [P.X(0), P.Y(C)];
          api.knob(g, K, api.css('--hot'), f.anim('kn', f.dragging || api.near(f.ptr, K[0], K[1], 20) ? 1 : 0));
          f.P = P; f.K = K;
          let piece = '';
          if (hov >= 0) {
            const mid = (hov + 0.5) * h;
            piece = api.L({ en: `this piece: middle of its base at ${api.tex('x = ' + +mid.toFixed(2))}, slope ${api.tex('\\tfrac15 x')} = <b>${+(mid / 5).toFixed(3)}</b>, ${api.tex('dy')} = <b>${+(mid / 5 * h).toFixed(4)}</b><br>`, ru: `этот кусочек: середина основания при ${api.tex('x = ' + +mid.toFixed(2))}, наклон ${api.tex('\\tfrac15 x')} = <b>${+(mid / 5).toFixed(3)}</b>, ${api.tex('dy')} = <b>${+(mid / 5 * h).toFixed(4)}</b><br>` });
          }
          readout.innerHTML = piece + api.L({
            en: `${n} pieces: at ${api.tex('P')}, ${api.tex('y = C + \\int dy')} = ${+C.toFixed(2)} + 2.5 = <b>${+(C + 2.5).toFixed(2)}</b> &nbsp; largest gap between pieces and curve: <b>${+(h * h / 40).toFixed(4)}</b>`,
            ru: `кусочков: ${n}; в точке ${api.tex('P')} ${api.tex('y = C + \\int dy')} = ${+C.toFixed(2)} + 2.5 = <b>${+(C + 2.5).toFixed(2)}</b> &nbsp; наибольший зазор между кусочками и кривой: <b>${+(h * h / 40).toFixed(4)}</b>`,
          });
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { C = Math.round(Math.max(0, Math.min(1.5, f.P.iY(py))) * 20) / 20; } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Pieces', ru: 'Кусочки' }, options: [[5, '5'], [10, '10'], [25, '25']], value: n, onChange: v => { n = v; f.redraw(); } });
        const ico = body => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
        api.toggle(f, {
          options: [
            [true, ico('<path d="M2 15 C7 15 11 11 16 3"/>'), { en: 'Show the curve', ru: 'Показать кривую' }],
            [false, ico('<path d="M2 15 L7 13.5 L11 10 L16 3"/>'), { en: 'Pieces only', ru: 'Только кусочки' }],
          ],
          value: true, onChange: v => { smooth = v; f.redraw(); },
        });
      },
    },
    { type: 'orig', to: 'end', skip: ['b24', 'b25', 'b29'], key: { b27: { en: 'The sum of all the bits', ru: 'Сумма всех кусочков' } } },
    {
      type: 'check', id: 'through3',
      q: { en: 'The slope of a curve is $\\dfrac{dy}{dx} = \\tfrac15 x$, and the curve starts at height $3$ when $x = 0$. How high is it at $x = 10$?', ru: 'Наклон кривой равен $\\dfrac{dy}{dx} = \\tfrac15 x$, и при $x = 0$ кривая начинается на высоте $3$. Какова её высота при $x = 10$?' },
      answer: 13,
      hint: { en: 'The curve is $y = \\tfrac1{10}x^2 + C$, and the starting height is $C$.', ru: 'Кривая — это $y = \\tfrac1{10}x^2 + C$, а начальная высота и есть $C$.' },
      explain: { en: '$C = 3$, so $y = \\tfrac1{10}\\times 100 + 3 = 13$.', ru: '$C = 3$, поэтому $y = \\tfrac1{10}\\times 100 + 3 = 13$.' },
    },
    {
      type: 'build', id: 'slopehalf',
      q: { en: 'A curve has the slope $\\dfrac{dy}{dx} = \\tfrac12 x$ and passes through the point $x = 0$, $y = 1$. Build its equation $y = \\ldots$', ru: 'Наклон кривой равен $\\dfrac{dy}{dx} = \\tfrac12 x$, и она проходит через точку $x = 0$, $y = 1$. Соберите её уравнение $y = \\ldots$' },
      answer: 'x^2/4 + 1',
      printAnswer: '$y = \\tfrac14 x^2 + 1$',
      hint: { en: 'Thompson\'s reasoning: if $x$ were constant you would get $\\tfrac12 x \\cdot x$; but $x$ grows from $0$, so take half of that. Then add the starting height.', ru: 'Рассуждение Томпсона: будь $x$ постоянным, получилось бы $\\tfrac12 x \\cdot x$; но $x$ растёт от $0$, поэтому возьмите половину. Затем прибавьте начальную высоту.' },
      explain: { en: '$y = \\tfrac14 x^2 + C$, and $y = 1$ at $x = 0$ gives $C = 1$.', ru: '$y = \\tfrac14 x^2 + C$, а условие $y = 1$ при $x = 0$ даёт $C = 1$.' },
    },
    {
      type: 'check', id: 'cyclist',
      q: { en: 'A cyclist passes a lamp post and keeps speeding up: $t$ seconds later her speed is $\\tfrac{3}{5}t$ metres per second. At the start she was already $5$ metres past the post. How far past the post is she after $10$ seconds?', ru: 'Велосипедистка проезжает фонарный столб и всё разгоняется: через $t$ секунд её скорость равна $\\tfrac{3}{5}t$ метра в секунду. В начале отсчёта она была уже в $5$ метрах за столбом. Как далеко за столбом она будет через $10$ секунд?' },
      answer: 35,
      placeholder: { en: 'metres', ru: 'метры' },
      hint: { en: 'The speed is the slope $\\dfrac{ds}{dt}$ of the distance $s$. It grows from $0$ to $6$, so its average over the $10$ seconds is half of $6$.', ru: 'Скорость — это наклон $\\dfrac{ds}{dt}$ пути $s$. Она растёт от $0$ до $6$, так что в среднем за $10$ секунд она вдвое меньше $6$.' },
      explain: { en: '$s = \\tfrac{3}{10}t^2 + 5$. At $t = 10$: $30 + 5 = 35$ metres. The $5$ metres is the constant $C$: the speed alone could not tell you where she started.', ru: '$s = \\tfrac{3}{10}t^2 + 5$. При $t = 10$: $30 + 5 = 35$ метров. Эти $5$ метров — постоянная $C$: по одной скорости нельзя узнать, откуда она стартовала.' },
    },
    {
      type: 'quiz',
      q: { en: 'Why is $\\int \\tfrac15 x\\,dx$ not simply $\\tfrac15 x \\int dx = \\tfrac15 x^2$?', ru: 'Почему $\\int \\tfrac15 x\\,dx$ не равно просто $\\tfrac15 x \\int dx = \\tfrac15 x^2$?' },
      options: [
        { text: { en: 'Because $x$ is not constant: it grows from $0$, so on average it is only $\\tfrac12 x$', ru: 'Потому что $x$ не постоянен: он растёт от $0$, так что в среднем он равен лишь $\\tfrac12 x$' }, why: '' },
        { text: { en: 'Because we forgot the constant $C$', ru: 'Потому что мы забыли постоянную $C$' }, why: { en: 'The $C$ has to be added too, but it does not turn $\\tfrac15 x^2$ into $\\tfrac1{10}x^2$.', ru: '$C$ тоже нужно прибавить, но она не превращает $\\tfrac15 x^2$ в $\\tfrac1{10}x^2$.' } },
        { text: { en: 'Because $dx$ is infinitely small, so $\\int dx = 0$', ru: 'Потому что $dx$ бесконечно мало, и $\\int dx = 0$' }, why: { en: 'All the $dx$\'s together make up the whole of $x$: $\\int dx = x$.', ru: 'Все $dx$ вместе составляют весь $x$: $\\int dx = x$.' } },
      ],
      answer: 0,
      explain: { en: 'The early bits $\\tfrac15 x\\,dx$ are taken where $x$ is small, the late ones where it is large. Averaging, $x$ counts as $\\tfrac12 x$, so the sum is $\\tfrac1{10}x^2$.', ru: 'Ранние кусочки $\\tfrac15 x\\,dx$ берутся там, где $x$ мал, поздние — где он велик. В среднем $x$ считается за $\\tfrac12 x$, поэтому сумма равна $\\tfrac1{10}x^2$.' },
    },
    {
      type: 'exercises', set: 'XVI',
      items: {
        1: { answer: '4/3', hint: { en: 'Each term is half the one before, so the whole is twice the first term.', ru: 'Каждый член вдвое меньше предыдущего, поэтому сумма вдвое больше первого члена.' } },
        2: { answer: '1-1/2+1/3-1/4+1/5-1/6+1/7-1/8', check: { tol: 1.5e-4 }, placeholder: { en: 'sum of 8 terms', ru: 'сумма 8 членов' } },
        3: { answer: 'ln(1.3)', check: { tol: 1e-4 }, hint: { en: 'Put $x = 0.3$ and add terms until they no longer change the fourth decimal place. Thompson\'s $\\log_\\epsilon$ is the natural logarithm, today written $\\ln$.', ru: 'Подставьте $x = 0.3$ и складывайте члены, пока они не перестанут менять четвёртый знак после точки. $\\log_\\epsilon$ у Томпсона — натуральный логарифм, сегодня его пишут $\\ln$.' } },
        4: { answer: 'x^2/8 + C', placeholder: { en: '(a) y = … + C', ru: '(a) y = … + C' }, hint: { en: 'Type the answer to (a). For (b), ask which $y$ has the slope $\\cos x$.', ru: 'Введите ответ к (a). Для (b) подумайте, у какого $y$ наклон равен $\\cos x$.' } },
        5: { answer: 'x^2 + 3x + C', placeholder: 'y = … + C', hint: { en: 'Treat the two parts of the slope separately: $2x$ gives one curve, the constant $3$ a straight line.', ru: 'Разберите две части наклона по отдельности: $2x$ даёт одну кривую, постоянная $3$ — прямую.' } },
      },
    },
  ],
});
}
