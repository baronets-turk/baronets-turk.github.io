{
const frac = (n, lang) => n >= 1e6 ? n.toExponential(0).replace('e+', ' × 10^') : n.toLocaleString('en').replace(/,/g, lang === 'ru' ? '\u202f' : ',');

Course.lesson({
  id: 'ch2', num: 2, label: 'II', chapter: '02', minutes: 12,
  part: { en: 'Beginnings', ru: 'Начала' },
  title: { en: 'On Different Degrees of Smallness', ru: 'О разных степенях малости' },
  summary: { en: 'A small part of a small part is so small it can be thrown away. That one idea runs the whole of calculus.', ru: 'Малая часть малой части так мала, что её можно выбросить. На этой одной мысли держится весь анализ.' },
  blocks: [
    { type: 'orig', to: 'b11', pause: true, notes: { b10: { en: 'Thompson\'s “billion” is the old British one, a million millions, $10^{12}$. Today a billion means $10^9$, and $10^{12}$ is a trillion.', ru: '«Биллион» у Томпсона — старый британский, миллион миллионов, $10^{12}$. По-русски $10^{12}$ — это триллион, а биллион (миллиард) сегодня означает $10^9$.' } } },
    {
      type: 'widget',
      title: { en: 'A small part of a small part', ru: 'Малая часть малой части' },
      caption: { en: 'Each row zooms into the red piece of the row above. The thin bar on the right of each row shows that piece at its true size compared with the whole.', ru: 'Каждая строка увеличивает красный кусок строки выше. Тонкая полоса справа показывает этот кусок в настоящем размере по сравнению с целым.' },
      setup(el, api) {
        const presets = {
          time: { f: 1 / 60, names: api.L({ en: ['an hour', 'a minute', 'a second', 'a sixtieth of a second'], ru: ['час', 'минута', 'секунда', 'шестидесятая доля секунды'] }) },
          pc: { f: 1 / 100, names: api.L({ en: ['the whole', '1 per cent', '1 per cent of 1 per cent', '1 per cent of that'], ru: ['целое', '1 процент', '1 процент от 1 процента', '1 процент от этого'] }) },
          k: { f: 1 / 1000, names: api.L({ en: ['£1000', '£1', 'a farthing, nearly', 'a thousandth of that'], ru: ['£1000', '£1', 'почти фартинг', 'тысячная доля от него'] }) },
        };
        const orange = api.L({ en: 'red', ru: 'красное' });
        const ofWhole = api.L({ en: 'of the whole', ru: 'от целого' });
        const orders = api.L({ en: ['first order', 'second order', 'third order'], ru: ['первый порядок', 'второй порядок', 'третий порядок'] });
        let p = presets.time;
        const f = api.fig(el, (g, W, H, f) => {
          const rows = 3, top = 18, gap = (H - top - 10) / rows;
          const dpr = Math.min(devicePixelRatio || 1, 2), odd = Math.round(dpr) % 2 ? 0.5 : 0;
          const snap = v => (Math.round(v * dpr - odd) + odd) / dpr;
          const x0 = snap(18), wBar = snap(18 + Math.max(160, W - 18 - 190)) - x0, bh = 26, pw = snap(x0 + Math.max(2, wBar * p.f)) - x0;
          const tx0 = x0 + wBar + 22;
          const lifts = [], ys = [];
          for (let r = 0; r < rows; r++) {
            const y = top + r * gap;
            const hov = api.inRect(f.ptr, x0, y + 16, wBar, bh + 4) || api.inRect(f.ptr, tx0, y + 16, W - tx0 - 14, bh + 4);
            lifts[r] = f.anim('r' + r, hov ? 1 : 0);
            ys[r] = snap(y + 18 - 2 * lifts[r]);
          }
          for (let r = 0; r < rows - 1; r++) {
            const a = ys[r] + bh, b = ys[r + 1], h = b - a;
            const xr = x0 + pw - 0.5, xe = x0 + wBar, xm = (xr + xe) / 2, ry = h / 2;
            const side = () => { g.ellipse(xm, a, xm - xr, ry, 0, Math.PI, Math.PI / 2, true); g.ellipse(xm, b, xe - xm, ry, 0, -Math.PI / 2, 0); };
            const funnel = () => { g.beginPath(); g.moveTo(x0, a); g.lineTo(xr, a); side(); g.lineTo(x0, b); g.closePath(); };
            funnel(); g.fillStyle = api.alpha(api.css('--dx'), 0.07 + 0.05 * Math.max(lifts[r], lifts[r + 1])); g.fill();
            g.strokeStyle = api.alpha(api.css('--dx'), 0.55); g.lineWidth = 1;
            g.beginPath(); g.moveTo(x0, a); g.lineTo(x0, b);
            g.moveTo(xr, a); side(); g.stroke();
          }
          for (let r = 0; r < rows; r++) {
            const lift = lifts[r], yb = ys[r], yy = yb - 18, hov = lift > 0.5;
            g.fillStyle = api.css('--bg'); g.fillRect(x0, yb, wBar, bh);
            g.fillStyle = api.alpha(api.css('--x'), 0.18 + 0.08 * lift);
            g.fillRect(x0, yb, wBar, bh);
            g.fillStyle = api.alpha(api.css('--dx'), 0.75 + 0.25 * lift);
            g.fillRect(x0, yb, pw, bh);
            g.strokeStyle = api.css('--ink'); g.lineWidth = 1; g.strokeRect(x0, yb, wBar, bh);
            g.font = '600 13px -apple-system, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
            g.fillStyle = api.css('--ink'); g.fillText(p.names[r], x0 + pw + 10, yb + bh / 2);
            const nameEnd = x0 + pw + 10 + g.measureText(p.names[r]).width;
            if (r < rows - 1) {
              g.font = '500 12.5px -apple-system, "Segoe UI", system-ui, sans-serif'; g.textAlign = 'right';
              const s = `${orange}: ${p.names[r + 1]}`;
              if (x0 + wBar - 10 - g.measureText(s).width > nameEnd + 16) { g.fillStyle = api.css('--dx'); g.fillText(s, x0 + wBar - 10, yb + bh / 2); }
            }
            const order = r + 1, part = Math.pow(p.f, order);
            const tx = tx0, tw = W - tx - 14;
            g.fillStyle = api.alpha(api.css('--x'), 0.18); g.fillRect(tx, yy + 18, tw, bh);
            g.fillStyle = api.css('--dx'); g.fillRect(tx, yy + 18, Math.max(tw * part, 0), bh);
            g.strokeStyle = api.css('--line'); g.lineWidth = 1; g.strokeRect(tx, yy + 18, tw, bh);
            api.text(g, `1/${frac(Math.round(1 / part), api.lang)} ${ofWhole}`, tx + tw / 2, yy + 18 + bh + 12, hov ? api.css('--ink') : api.css('--mute'), 'center', 12, hov ? 600 : 400);
            api.text(g, orders[r], tx, yy + 8, api.css('--mute'), 'left', 12, 400);
          }
        }, { height: 270 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Call this fraction small', ru: 'Считать малой долю' }, options: [['time', '1/60'], ['pc', '1/100'], ['k', '1/1000']], value: 'time', onChange: v => { p = presets[v]; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b15', tips: { b15: [{
      text: { en: 'The second term', ru: 'Вторым членом' },
      html: { en: 'A term is one of the pieces being added. Count them from the left: \\[\\underbrace{x^2}_{\\text{first}} + \\underbrace{2x·dx}_{\\text{second}} + \\underbrace{(dx)^2}_{\\text{third}}\\] The second term is $2x·dx$, the two strips in the picture. It holds $dx$ once, so it is a quantity of the first order.', ru: 'Член — одно из складываемых слагаемых. Считаем слева: \\[\\underbrace{x^2}_{\\text{первый}} + \\underbrace{2x·dx}_{\\text{второй}} + \\underbrace{(dx)^2}_{\\text{третий}}\\] Второй член — $2x·dx$, две полосы на рисунке. В нём $dx$ стоит один раз, поэтому это величина первого порядка.' },
    }, {
      text: { en: 'the third term', ru: 'третий член' },
      html: { en: '\\[\\underbrace{x^2}_{\\text{first}} + \\underbrace{2x·dx}_{\\text{second}} + \\underbrace{(dx)^2}_{\\text{third}}\\] The third term is $(dx)^2$, the small square in the corner. It holds $dx$ times $dx$, so it is of the second order of smallness.', ru: '\\[\\underbrace{x^2}_{\\text{первый}} + \\underbrace{2x·dx}_{\\text{второй}} + \\underbrace{(dx)^2}_{\\text{третий}}\\] Третий член — $(dx)^2$, малый квадрат в углу. В нём $dx$ умножено на $dx$, поэтому это второй порядок малости.' },
    }, { tex: 'x^2 + 2x · dx + (dx)^2', html: { en: 'Where the square comes from: multiply each term of the first bracket by each term of the second. \\begin{align*} (x + dx)^2 &= (x + dx)(x + dx) \\\\ &= x·x + x·dx + dx·x + dx·dx \\\\ &= x^2 + 2x·dx + (dx)^2 \\end{align*}', ru: 'Откуда этот квадрат: умножим каждое слагаемое первой скобки на каждое слагаемое второй. \\begin{align*} (x + dx)^2 &= (x + dx)(x + dx) \\\\ &= x·x + x·dx + dx·x + dx·dx \\\\ &= x^2 + 2x·dx + (dx)^2 \\end{align*}' } }] } },
    {
      type: 'widget',
      figs: ['f1', 'f2', 'f3'],
      title: { en: 'The square that grows by $dx$ each way', ru: 'Квадрат, который растёт на $dx$ в каждую сторону' },
      caption: { en: 'The square $x^2$ grows by two strips of $x \\cdot dx$ and one corner of $(dx)^2$. Make $dx$ smaller and the strips shrink like $dx$, but the corner shrinks like $dx$ times $dx$. Point at a piece to see its area.', ru: 'Квадрат $x^2$ прирастает двумя полосами $x \\cdot dx$ и одним малым квадратом $(dx)^2$. Уменьшайте $dx$: полосы уменьшаются как $dx$, а малый квадрат — как $dx$, умноженное на $dx$. Наведите на кусок, чтобы увидеть его площадь.' },
      setup(el, api) {
        let r = 1 / 5;
        const T = api.L({ en: { of: 'of', strips: 'strips', corner: 'corner', mag: 'corner, magnified', none: 'the square has not grown yet' }, ru: { of: 'от', strips: 'полосы', corner: 'малый квадрат', mag: 'малый квадрат, увеличение', none: 'квадрат ещё не вырос' } });
        const f = api.fig(el, (g, W, H, f) => {
          const wide = W > 560;
          const side = Math.min(wide ? W * 0.55 : W - 60, H - 50);
          const x = side / (1 + r), d = x * r;
          const LR = Math.min(90, H / 2 - 20), LG = 80;
          const ox = Math.max(30, f.left(wide ? side + LG + 2 * LR : side)), oy = 24 + d;
          const pieces = [
            { k: 'sq', b: [ox, oy, x, x], dir: [-1, 1], col: '--x', a: 0.13, da: 0.12 },
            { k: 'top', b: [ox, oy - d, x, d], dir: [-1, -1], col: '--dx', a: 0.45, da: 0.4 },
            { k: 'right', b: [ox + x, oy, d, x], dir: [1, 1], col: '--dx', a: 0.45, da: 0.4 },
            { k: 'corner', b: [ox + x, oy - d, d, d], dir: [1, -1], col: '--mute', a: 0.7, da: 0.3 },
          ];
          const inside = (p, b, pad) => p[0] >= b[0] - pad && p[0] <= b[0] + b[2] + pad && p[1] >= b[1] - pad && p[1] <= b[1] + b[3] + pad;
          const pick = (p, pad) => { for (const k of ['corner', 'top', 'right', 'sq']) if (inside(p, pieces.find(q => q.k === k).b, pad)) return k; return null; };
          const lens = wide ? (() => {
            const cx = ox + side + LG + LR, cy = H / 2, R = Math.min(LR, (W - ox - side - LG) / 2 - 4);
            const z = Math.max(1, Math.min(60, 46 / Math.max(d, 0.01)));
            const wx = ox + x + d / 2, wy = oy - d / 2;
            return { cx, cy, R, z, wx, wy, toWorld: p => [wx + (p[0] - cx) / z, wy + (p[1] - cy) / z] };
          })() : null;
          let which = null;
          if (f.ptr.in) {
            const p = [f.ptr.x, f.ptr.y];
            if (lens && Math.hypot(p[0] - lens.cx, p[1] - lens.cy) <= lens.R) which = pick(lens.toWorld(p), 0);
            else which = pick(p, 0);
          }
          const lift = {};
          pieces.forEach(q => { lift[q.k] = f.anim(q.k, which === q.k ? 1 : 0); });
          const S = 4;
          const drawPieces = (px, lw) => {
            pieces.forEach(q => {
              const l = lift[q.k], [bx, by, bw, bh] = q.b;
              const X = bx + q.dir[0] * S * l * px, Y = by + q.dir[1] * S * l * px;
              g.fillStyle = api.css('--card'); g.fillRect(X, Y, bw, bh);
              g.fillStyle = api.alpha(api.css(q.col), q.a + q.da * l); g.fillRect(X, Y, bw, bh);
              g.strokeStyle = api.css('--ink'); g.lineWidth = lw; g.strokeRect(X, Y, bw, bh);
            });
          };
          drawPieces(1, 1.3);
          const off = (k, i) => pieces.find(q => q.k === k).dir[i] * S * lift[k];
          api.label(g, 'x²', ox + x / 2 + off('sq', 0), oy + x / 2 + off('sq', 1), api.css('--x'), 'center', 22);
          api.span(g, [ox, oy + x], [ox + x, oy + x], api.css('--mute'), 'x', 8);
          api.span(g, [ox, oy + x], [ox, oy], api.css('--mute'), 'x', 8, -1);
          if (d > 10) { api.label(g, 'x·dx', ox + x / 2 + off('top', 0), oy - d / 2 + off('top', 1), api.css('--ink'), 'center', 14); }
          if (r > 0) api.span(g, [ox + x, oy + x], [ox + x + d, oy + x], api.css('--dx'), 'dx', 8);
          const area = { sq: ['x^2', 1], top: ['x \\cdot dx', r], right: ['x \\cdot dx', r], corner: ['(dx)^2', r * r] };
          const info = which ? area[which] : null;
          if (lens && r > 0) {
            const { cx, cy, R, z, wx, wy } = lens;
            g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = api.css('--card'); g.fill(); g.clip();
            g.translate(cx, cy); g.scale(z, z); g.translate(-wx, -wy);
            drawPieces(1 / z, 1.3 / z);
            g.restore();
            const lh = f.anim('lens', which ? 1 : 0);
            api.circle(g, [cx, cy], R, api.alpha(api.css('--y'), 0.25 + 0.35 * lh), null, 1.5);
            api.text(g, `${T.mag} × ${Math.round(z)}`, cx, cy + R + 14, api.css('--mute'), 'center', 12);
            api.circle(g, [wx, wy], Math.max(6, d * 0.9), api.alpha(api.css('--y'), 0.6), null, 1);
          }
          if (r === 0) { readout.innerHTML = `${api.tex('dx = 0')}: ${T.none}`; return; }
          readout.innerHTML = (info ? `${api.tex(info[0])} &nbsp;=&nbsp; <b>${info[1] < 0.001 ? info[1].toExponential(2) : +info[1].toFixed(5)}</b> ${T.of} ${api.tex('x^2')}<br>` : '') +
            `${api.tex('dx = \\tfrac{1}{' + Math.round(1 / r) + '}\\,x')}: &nbsp; ${T.strips} ${api.tex('2x\\cdot dx')} = ${+(2 * r).toFixed(5)} ${T.of} ${api.tex('x^2')}, &nbsp; ${T.corner} ${api.tex('(dx)^2')} = 1/${frac(Math.round(1 / (r * r)), api.lang)} ${T.of} ${api.tex('x^2')}`;
        }, { height: 340 });
        const readout = api.readout(el);
        const c = api.controls(el);
        const ZERO = 3.15, toS = v => v === 0 ? 3.3 : Math.log10(1 / v), fromS = s => s >= ZERO ? 0 : 1 / Math.pow(10, s);
        const FIG = { 1: 0, 2: 1 / 5, 3: 1 / 100 };
        const sync = () => { const n = r === 0 ? 1 : r > 1 / 30 ? 2 : 3; api.showFig(n); sg.set(FIG[n] === r ? n : 0); };
        const go = n => { r = FIG[n]; sl.set(toS(r)); sync(); f.redraw(); };
        const sl = c.slider({ label: { en: '$dx$ as a fraction of $x$', ru: '$dx$ как доля $x$' }, min: toS(1 / 2), max: 3.3, step: 0.01, value: toS(r), format: v => fromS(v) === 0 ? '0' : `1/${Math.round(1 / fromS(v))}`, onInput: v => { r = fromS(v); sync(); f.redraw(); } });
        const sg = c.seg({ options: [[1, { en: 'Figure 1: 0', ru: 'Рис. 1: 0' }], [2, { en: 'Figure 2: 1/5', ru: 'Рис. 2: 1/5' }], [3, { en: 'Figure 3: 1/100', ru: 'Рис. 3: 1/100' }]], value: 2, onChange: go });
        api.onFig(go);
        sync();
      },
    },
    { type: 'orig', to: 'b18', skip: ['b16', 'b17'] },
    {
      type: 'check', id: 'corner50',
      q: { en: 'Take $dx$ to be $\\frac{1}{50}$ of $x$. What fraction of $x^2$ is the corner $(dx)^2$?', ru: 'Пусть $dx$ равно $\\frac{1}{50}$ от $x$. Какую долю $x^2$ составляет малый квадрат $(dx)^2$?' },
      answer: 1 / 2500,
      placeholder: { en: 'e.g. 1/300', ru: 'например, 1/300' },
      hint: { en: 'The corner is $dx$ times $dx$: $\\frac{1}{50}$ of $\\frac{1}{50}$.', ru: 'Малый квадрат — это $dx$, умноженное на $dx$: $\\frac{1}{50}$ от $\\frac{1}{50}$.' },
      explain: { en: 'The corner is $\\frac{1}{2500}$ of $x^2$, while the two strips are $\\frac{2}{50}$, a hundred times bigger.', ru: 'Малый квадрат составляет $\\frac{1}{2500}$ от $x^2$, а две полосы — $\\frac{2}{50}$, в сто раз больше.' },
    },
    {
      type: 'check', id: 'exact101',
      q: { en: 'Let $x = 100$ and $dx = 1$. By how much does $x^2$ grow, exactly? That is, what is $101^2 - 100^2$?', ru: 'Пусть $x = 100$ и $dx = 1$. На сколько в точности вырастет $x^2$? То есть чему равно $101^2 - 100^2$?' },
      answer: 201,
      hint: { en: 'It is the two strips, $2x \\cdot dx$, plus the corner, $(dx)^2$.', ru: 'Это две полосы, $2x \\cdot dx$, плюс малый квадрат, $(dx)^2$.' },
      explain: { en: 'The strips give $200$ and the corner gives $1$. Next to $10\\,000$, that $1$ hardly matters.', ru: 'Полосы дают $200$, а малый квадрат — $1$. Рядом с $10\\,000$ эта единица почти ничего не значит.' },
    },
    { type: 'orig', to: 'end', skip: ['b19'] },
    {
      type: 'quiz',
      q: { en: 'The square $x^2$ grows to $(x + dx)^2 = x^2 + 2x\\cdot dx + (dx)^2$. When $dx$ is very small, which part may we throw away?', ru: 'Квадрат $x^2$ вырастает до $(x + dx)^2 = x^2 + 2x\\cdot dx + (dx)^2$. Какую часть можно выбросить, когда $dx$ очень мало?' },
      options: [
        { text: { en: '$(dx)^2$, the corner', ru: '$(dx)^2$, малый квадрат' }, why: '' },
        { text: { en: '$2x \\cdot dx$, the two strips', ru: '$2x \\cdot dx$, две полосы' }, why: { en: 'The strips are small of the first order. They are exactly the growth we want to measure.', ru: 'Полосы малы первого порядка. Это и есть тот прирост, который мы хотим измерить.' } },
        { text: { en: 'Both, since both are small', ru: 'И то и другое — ведь оба малы' }, why: { en: 'Throw away the strips too and nothing is left of the growth. Only the second-order part may go.', ru: 'Выбросьте и полосы — от прироста ничего не останется. Уйти может только часть второго порядка.' } },
      ],
      answer: 0,
      explain: { en: 'The corner is a small part of a small part: if $dx$ is $\\frac{1}{1000}$ of $x$, the corner is only $\\frac{1}{1\\,000\\,000}$ of $x^2$.', ru: 'Малый квадрат — малая часть малой части: если $dx$ составляет $\\frac{1}{1000}$ от $x$, то малый квадрат — всего $\\frac{1}{1\\,000\\,000}$ от $x^2$.' },
    },
  ],
});
}
