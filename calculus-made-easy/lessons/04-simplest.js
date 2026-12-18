{
const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
const supNum = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || c).join('');

Course.lesson({
  id: 'ch4', num: 4, label: 'IV', chapter: '04', minutes: 25,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'Simplest Cases', ru: 'Простейшие случаи' },
  summary: { en: 'Grow $x$ by $dx$, throw away the tiny bits, and the rule appears: $x^n$ becomes $nx^{n-1}$.', ru: 'Дайте $x$ подрасти на $dx$, отбросьте величины второго порядка — и появится правило: $x^n$ превращается в $nx^{n-1}$.' },
  blocks: [
    { type: 'orig', to: 'b14' },
    {
      type: 'widget',
      title: { en: 'Thompson\'s numbers, with $dx$ as small as you like', ru: 'Числа Томпсона при сколь угодно малом $dx$' },
      caption: { en: 'For $y = x^2$ the exact growth is $dy = 2x\\cdot dx + (dx)^2$. The red digits are the $(dx)^2$ part that Thompson throws away. As $dx$ shrinks, it vanishes and $\\dfrac{dy}{dx}$ settles on $2x$.', ru: 'Для $y = x^2$ точное приращение равно $dy = 2x\\cdot dx + (dx)^2$. Красные цифры — это часть $(dx)^2$, которую Томпсон отбрасывает. Чем меньше $dx$, тем быстрее она исчезает, и $\\dfrac{dy}{dx}$ останавливается на $2x$.' },
      setup(el, api) {
        let x = 100;
        const box = api.h('div', 'num-table');
        el.append(box);
        const fmt = (v, d) => v.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/,/g, api.lang === 'ru' ? '\u202f' : ',');
        const paint = () => {
          const rows = [1, 0.1, 0.01, 0.001].map(dx => {
            const d = Math.max(0, Math.round(-Math.log10(dx)) * 2 + (x % 1 ? 2 : 0));
            const big = (x + dx) * (x + dx), main = x * x + 2 * x * dx;
            const full = fmt(big, d), head = fmt(main, d);
            let k = 0; while (k < full.length && full[k] === head[k]) k++;
            return `<tr><td>${api.tex('dx = ' + dx)}</td><td class="mono">${full.slice(0, k)}<span class="tiny">${full.slice(k)}</span></td><td class="mono">${fmt(big - x * x, d)}</td><td class="mono"><b>${fmt((big - x * x) / dx, Math.max(0, d - 1))}</b></td></tr>`;
          }).join('');
          box.innerHTML = `<table><thead><tr><th></th><th>${api.tex('(x+dx)^2')}</th><th>${api.tex('dy')}</th><th>${api.tex('\\dfrac{dy}{dx}')}</th></tr></thead><tbody>${rows}</tbody></table><div class="num-foot">${api.tex('2x = ' + 2 * x)}</div>`;
        };
        paint();
        const c = api.controls(el);
        c.seg({ label: '$x$', options: [[100, '100'], [7, '7'], [0.5, '0.5']], value: 100, onChange: v => { x = v; paint(); } });
      },
    },
    { type: 'orig', to: 'b19', tips: { b19: { tex: '\\[ y + dy = x^3 + 3x^2 · dx + 3x(dx)^2+(dx)^3. \\]', html: { en: 'Where the cube comes from: multiply the square by one more $(x + dx)$. \\begin{align*} (x + dx)^3 &= \\bigl(x^2 + 2x·dx + (dx)^2\\bigr)(x + dx) \\\\ &= x^3 + 2x^2·dx + x(dx)^2 \\\\ &\\quad + x^2·dx + 2x(dx)^2 + (dx)^3 \\\\ &= x^3 + 3x^2·dx + 3x(dx)^2 + (dx)^3 \\end{align*}', ru: 'Откуда этот куб: умножим квадрат на ещё одну скобку $(x + dx)$. \\begin{align*} (x + dx)^3 &= \\bigl(x^2 + 2x·dx + (dx)^2\\bigr)(x + dx) \\\\ &= x^3 + 2x^2·dx + x(dx)^2 \\\\ &\\quad + x^2·dx + 2x(dx)^2 + (dx)^3 \\\\ &= x^3 + 3x^2·dx + 3x(dx)^2 + (dx)^3 \\end{align*}' } } } },
    {
      type: 'widget',
      colors: false,
      title: { en: 'The cube that grows by $dx$ each way', ru: 'Куб, растущий на $dx$ во все стороны' },
      caption: { en: 'The cube $x^3$ grows by three slabs $x^2\\cdot dx$ (red), three rods $x\\,(dx)^2$ (grey) and one tiny cube $(dx)^3$ (black). Pull the pieces apart, and point at one to see its size. Make $dx$ small and only the slabs are left worth counting.', ru: 'Куб $x^3$ прирастает тремя пластинами $x^2\\cdot dx$ (красные), тремя брусками $x\\,(dx)^2$ (серые) и одним маленьким кубом $(dx)^3$ (чёрный). Раздвиньте части и наведите на любую, чтобы увидеть её размер. Сделайте $dx$ маленьким — и считать стоит только пластины.' },
      setup(el, api) {
        let r = 0.25, apart = 0;
        let apartT = 0.6;
        const f = api.fig(el, (g, W, H, f) => {
          apart = f.anim('apart', apartT);
          const c30 = Math.cos(Math.PI / 6), s30 = 0.5;
          const ext = 1 + 0.4 + 0.35 * 0.6;
          const S = Math.min((H - 30) / (2 * ext), (W - 40) / (2 * ext * c30));
          const ox = f.left(2 * ext * c30 * S) + ext * c30 * S, oy = H / 2;
          const P = (x, y, z) => [ox + (x - y) * c30 * S, oy + (x + y) * s30 * S - z * S];
          const d = r;
          const gap = apart * 0.35;
          const boxes = [
            { k: 'cube', b: [0, 0, 0, 1, 1, 1], col: '--x', a: 0.22 },
            { k: 'slab', b: [1, 0, 0, d, 1, 1], col: '--dx', a: 0.55, dir: [1, 0, 0] },
            { k: 'slab', b: [0, 1, 0, 1, d, 1], col: '--dx', a: 0.55, dir: [0, 1, 0] },
            { k: 'slab', b: [0, 0, 1, 1, 1, d], col: '--dx', a: 0.55, dir: [0, 0, 1] },
            { k: 'rod', b: [1, 1, 0, d, d, 1], col: '--mute', a: 0.6, dir: [1, 1, 0] },
            { k: 'rod', b: [1, 0, 1, d, 1, d], col: '--mute', a: 0.6, dir: [1, 0, 1] },
            { k: 'rod', b: [0, 1, 1, 1, d, d], col: '--mute', a: 0.6, dir: [0, 1, 1] },
            { k: 'tiny', b: [1, 1, 1, d, d, d], col: '--ink', a: 0.85, dir: [1, 1, 1] },
          ];
          const faces = bx => {
            const [x0, y0, z0, w, l, h] = bx;
            const x1 = x0 + w, y1 = y0 + l, z1 = z0 + h;
            return [
              [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)],
              [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)],
              [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
            ];
          };
          const inPoly = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < (xj - xi) * (pt[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
          const placed = boxes.map((bx, i) => {
            const dir = bx.dir || [0, 0, 0];
            const b = bx.b.slice();
            b[0] += dir[0] * gap; b[1] += dir[1] * gap; b[2] += dir[2] * gap;
            return { ...bx, i, b, fs: faces(b), depth: b[0] + b[1] + b[2] };
          });
          let hov = -1;
          if (f.ptr.in) for (const p of [...placed].sort((a, b) => b.depth - a.depth)) { if (p.fs.some(fc => inPoly([f.ptr.x, f.ptr.y], fc))) { hov = p.i; break; } }
          const hovKind = hov >= 0 ? placed[hov].k : null;
          placed.sort((a, b) => a.depth - b.depth).forEach(p => {
            const lift = f.anim('h' + p.i, hovKind === p.k ? 1 : 0);
            const col = api.css(p.col);
            const shades = [1, 0.78, 0.6];
            p.fs.forEach((fc, j) => {
              g.beginPath(); fc.forEach((pt, q) => q ? g.lineTo(pt[0], pt[1] - 3 * lift) : g.moveTo(pt[0], pt[1] - 3 * lift)); g.closePath();
              g.fillStyle = api.css('--card'); g.fill();
              g.fillStyle = api.alpha(col, Math.min(1, (p.a + 0.25 * lift) * shades[j] + 0.08));
              g.fill();
              g.strokeStyle = api.alpha(api.css('--ink'), 0.55); g.lineWidth = 1; g.stroke();
            });
          });
          const ink = api.css('--ink'), red = api.css('--dx'), o = 1 + gap, e = o + d, big = d * S > 14;
          api.span(g, P(0, e, 0), P(0, e, 1), ink, 'x', 12, -1);
          api.span(g, P(0, e, o), P(0, e, e), red, big ? 'dx' : null, 12, -1);
          api.span(g, P(e, 0, 0), P(e, 1, 0), ink, 'x', 12, -1);
          api.span(g, P(e, o, 0), P(e, e, 0), red, big ? 'dx' : null, 12, -1);
          const info = { cube: ['x^3', 1, 1], slab: ['x^2\\cdot dx', r, 3], rod: ['x\\,(dx)^2', r * r, 3], tiny: ['(dx)^3', r * r * r, 1] };
          const v = n => n < 0.001 ? n.toExponential(2) : +n.toFixed(5);
          const many = hovKind && info[hovKind][2] > 1;
          readout.innerHTML = (hovKind ? api.L({
            en: `${many ? 'each ' : ''}${api.tex(info[hovKind][0])} = <b>${v(info[hovKind][1])}</b> of ${api.tex('x^3')}${many ? `, ${info[hovKind][2]} of them` : ''}<br>`,
            ru: `${many ? 'каждая часть ' : ''}${api.tex(info[hovKind][0])} = <b>${v(info[hovKind][1])}</b> от ${api.tex('x^3')}${many ? `, всего их ${info[hovKind][2]}` : ''}<br>`,
          }) : '') + api.L({
            en: `slabs ${api.tex('3x^2\\cdot dx')} = ${v(3 * r)}, &nbsp; rods ${api.tex('3x(dx)^2')} = ${v(3 * r * r)}, &nbsp; tiny cube ${api.tex('(dx)^3')} = ${v(r * r * r)} &nbsp;(of ${api.tex('x^3')})`,
            ru: `пластины ${api.tex('3x^2\\cdot dx')} = ${v(3 * r)}, &nbsp; бруски ${api.tex('3x(dx)^2')} = ${v(3 * r * r)}, &nbsp; малый куб ${api.tex('(dx)^3')} = ${v(r * r * r)} &nbsp;(от ${api.tex('x^3')})`,
          });
        }, { height: 380 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: '$dx$ compared with $x$', ru: '$dx$ по сравнению с $x$' }, min: 0.02, max: 0.4, step: 0.01, value: r, format: v => `${Math.round(v * 100)}%`, onInput: v => { r = v; f.redraw(); } });
        const grid = gap => { const s = (16 - gap) / 2, b = 1 + s + gap; return [[1, 1], [b, 1], [1, b], [b, b]].map(([x, y]) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1.5"/>`).join(''); };
        const ico = body => `<svg viewBox="0 0 18 18" fill="currentColor">${body}</svg>`;
        api.toggle(f, {
          options: [
            [0.6, ico(grid(3.5)), { en: 'Pull apart', ru: 'Раздвинуть' }],
            [0, ico(grid(1.2)), { en: 'Put together', ru: 'Сдвинуть' }],
          ],
          value: 0.6, onChange: v => { apartT = v; f.redraw(); },
        });
      },
    },
    {
      type: 'check', id: 'cube10',
      q: { en: 'Let $y = x^3$ with $x = 10$ and $dx = 0.1$. Throw away the small quantities of the second and third orders. What is $dy$?', ru: 'Пусть $y = x^3$, $x = 10$ и $dx = 0.1$. Отбросьте малые величины второго и третьего порядка. Чему равно $dy$?' },
      answer: 30,
      hint: { en: 'What is left is $dy = 3x^2\\cdot dx$.', ru: 'Остаётся $dy = 3x^2\\cdot dx$.' },
      explain: { en: '$3 \\times 100 \\times 0.1 = 30$. The exact growth is $10.1^3 - 1000 = 30.301$; the $0.301$ is the rods and the tiny cube.', ru: '$3 \\times 100 \\times 0.1 = 30$. Точное приращение равно $10.1^3 - 1000 = 30.301$; эти $0.301$ — бруски и маленький куб.' },
    },
    { type: 'orig', to: 'b34', pause: true, key: { b32: { en: 'The rule', ru: 'Правило' } }, tips: { b23: { tex: '\\begin{align*} y + dy &amp;= x^4 + 4x^3\\, dx + 6x^2(dx)^2 + 4x(dx)^3+(dx)^4. \\\\ \\end{align*}', html: { en: 'Multiply the cube by one more $(x + dx)$, or use the pattern in the numbers in front of the terms: for the square $1, 2, 1$; for the cube $1, 3, 3, 1$; for the fourth power $1, 4, 6, 4, 1$. Each number is the sum of the two above it (Pascal\'s triangle): $1 + 3 = 4$, $3 + 3 = 6$.', ru: 'Умножьте куб на ещё одну скобку $(x + dx)$ или воспользуйтесь закономерностью в числах перед членами: у квадрата $1, 2, 1$, у куба $1, 3, 3, 1$, у четвёртой степени $1, 4, 6, 4, 1$. Каждое число — сумма двух чисел над ним (треугольник Паскаля): $1 + 3 = 4$, $3 + 3 = 6$.' } } } },
    {
      type: 'widget',
      title: { en: '$(x + dx)^n$, term by term', ru: '$(x + dx)^n$ по членам' },
      caption: { en: 'Each bar is one term of the growth $dy = (x+dx)^n - x^n$ multiplied out, as its share of the whole $dy$, here with $x = 1$. Shrink $dx$: the terms after the first melt away, and almost all of the growth comes from one term, $n x^{n-1}\\,dx$.', ru: 'Каждая полоса — один член приращения $dy = (x+dx)^n - x^n$ в раскрытом виде, как доля всего $dy$, здесь при $x = 1$. Уменьшайте $dx$: члены после первого тают, и почти всё приращение даёт один член, $n x^{n-1}\\,dx$.' },
      setup(el, api) {
        let n = 4, r = 0.1;
        const f = api.fig(el, (g, W, H, f) => {
          const rows = n, top = 14, rowH = (H - top - 26) / rows;
          const lx = 120, rx = W - 70;
          const dy = Math.pow(1 + r, n) - 1;
          const toX = v => lx + v / dy * (rx - lx);
          api.line(g, [lx, H - 22], [rx, H - 22], api.css('--ink'), 1);
          for (const p of [0, 0.5, 1]) {
            const X = lx + p * (rx - lx);
            api.line(g, [X, H - 22], [X, H - 17], api.css('--ink'), 1);
            api.text(g, `${p * 100}%`, X, H - 6, api.css('--mute'), 'center', 11, 400);
          }
          for (let k = 1; k <= n; k++) {
            const y = top + (k - 1) * rowH;
            const coef = choose(n, k), v = coef * Math.pow(r, k);
            const bh = Math.min(22, rowH * 0.62);
            const w = toX(v) - lx;
            const pct = v / dy * 100;
            const hov = api.inRect(f.ptr, lx - 100, y + (rowH - bh) / 2 - 2, 100 + Math.max(w, 8), bh + 4);
            const lift = f.anim('k' + k, hov ? 1 : 0);
            const col = k === 0 ? api.css('--x') : k === 1 ? api.css('--dx') : api.css('--mute');
            g.fillStyle = api.alpha(col, (k >= 2 ? 0.55 : 0.75) + 0.25 * lift);
            g.fillRect(lx, y + (rowH - bh) / 2 - 2 * lift, Math.max(0, w), bh);
            const label = (coef === 1 ? '' : coef) + (n - k > 0 ? 'x' + (n - k > 1 ? supNum(n - k) : '') : '') + (k > 0 ? (k === 1 ? '·dx' : `(dx)${supNum(k)}`) : '');
            api.text(g, label || '1', lx - 10, y + rowH / 2, hov ? api.css('--ink') : col, 'right', 13.5, 600);
            api.text(g, hov ? (v < 1e-4 ? v.toExponential(2) : String(+v.toFixed(6))) : pct >= 0.1 ? `${+pct.toFixed(1)}%` : '< 0.1%', lx + Math.max(0, w) + 8, y + rowH / 2, hov ? api.css('--ink') : api.css('--mute'), 'left', 12.5, 500);
          }
          const exact = (Math.pow(1 + r, n) - 1) / r;
          readout.innerHTML = `${api.L({ en: 'exact', ru: 'точно' })} ${api.tex('\\dfrac{dy}{dx} = \\dfrac{(1+dx)^{' + n + '} - 1}{dx}')} = <b>${exact.toFixed(6)}</b> &nbsp; ${api.L({ en: 'rule', ru: 'правило' })} ${api.tex('nx^{n-1}')} = <b>${n}</b>`;
        }, { height: 300 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.seg({ label: '$n$', options: [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], value: n, onChange: v => { n = v; f.redraw(); } });
        c.slider({ label: '$dx$', min: 0, max: 3, step: 0.01, value: 1, format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { r = Math.pow(10, -v); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b40', tips: {
      b36: { tex: '\\begin{align*} y+dy &amp;= (x+dx)^{-2} \\\\ &amp;= x^{-2} \\left(1 + \\frac{dx}{x}\\right)^{-2}. \\end{align*}', html: { en: 'Take $x$ out of the bracket: $x + dx = x\\left(1 + \\frac{dx}{x}\\right)$, and the power of a product is the product of the powers. The binomial theorem then gives $(1 + h)^{-2} = 1 - 2h + 3h^2 - \\dots$ with $h = \\frac{dx}{x}$, and multiplying by $x^{-2}$ turns the second term into \\[x^{-2} · \\frac{2\\,dx}{x} = 2x^{-3}\\,dx.\\]', ru: 'Вынесем $x$ за скобку: $x + dx = x\\left(1 + \\frac{dx}{x}\\right)$, а степень произведения равна произведению степеней. Дальше бином Ньютона даёт $(1 + h)^{-2} = 1 - 2h + 3h^2 - \\dots$ при $h = \\frac{dx}{x}$, и после умножения на $x^{-2}$ второй член становится \\[x^{-2} · \\frac{2\\,dx}{x} = 2x^{-3}\\,dx.\\]' } },
      b39: { tex: '\\[ dy = \\frac{1}{2} \\frac{dx}{\\sqrt{x}} = \\frac{1}{2} x^{-\\frac{1}{2}} · dx, \\]', html: { en: 'The binomial theorem with the power $\\frac{1}{2}$ gives $(1 + h)^{\\frac{1}{2}} = 1 + \\frac{1}{2}h - \\frac{1}{8}h^2 + \\dots$ with $h = \\frac{dx}{x}$. Multiplied by $x^{\\frac{1}{2}}$, the second term is $\\sqrt{x} · \\frac{1}{2}\\frac{dx}{x} = \\frac{1}{2}\\frac{dx}{\\sqrt{x}}$, because $\\frac{\\sqrt{x}}{x} = \\frac{1}{\\sqrt{x}} = x^{-\\frac{1}{2}}$.', ru: 'Бином Ньютона со степенью $\\frac{1}{2}$ даёт $(1 + h)^{\\frac{1}{2}} = 1 + \\frac{1}{2}h - \\frac{1}{8}h^2 + \\dots$ при $h = \\frac{dx}{x}$. После умножения на $x^{\\frac{1}{2}}$ второй член равен $\\sqrt{x} · \\frac{1}{2}\\frac{dx}{x} = \\frac{1}{2}\\frac{dx}{\\sqrt{x}}$, ведь $\\frac{\\sqrt{x}}{x} = \\frac{1}{\\sqrt{x}} = x^{-\\frac{1}{2}}$.' } },
    } },
    {
      type: 'widget',
      title: { en: 'The rule on a graph', ru: 'Правило на графике' },
      caption: { en: 'The solid black line joins the point at $x$ to the point at $x + dx$ on the curve $y = x^n$. Its slope is $\\dfrac{dy}{dx}$ for that $dx$. Shrink $dx$ and the black line turns into the dashed tangent, whose slope is $nx^{n-1}$, also for negative and fractional $n$. Point anywhere on the curve to see the slope there.', ru: 'Сплошная чёрная прямая соединяет на кривой $y = x^n$ точку при $x$ с точкой при $x + dx$. Её наклон и есть $\\dfrac{dy}{dx}$ для этого $dx$. Уменьшайте $dx$ — и чёрная прямая превращается в пунктирную касательную с наклоном $nx^{n-1}$, в том числе при отрицательных и дробных $n$. Наведите на любое место кривой, чтобы увидеть наклон там.' },
      setup(el, api) {
        let n = 2, x0 = 1, dxs = 0.5;
        const pw = (x, p) => Math.pow(x, p);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 2.6], y: [-0.4, 5], pad: { l: 40, r: 14, t: 14, b: 30 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          P.curve(g, x => pw(x, n), api.css('--accent'), 2.3, 0.01, 2.6);
          const y0 = pw(x0, n), x1 = x0 + dxs, y1 = pw(x1, n), sec = (y1 - y0) / dxs, tan = n * pw(x0, n - 1);
          const ext = 3;
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * tan)], [P.X(x0 + ext), P.Y(y0 + ext * tan)], api.css('--mute'), 1.5, [6, 4]);
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * sec)], [P.X(x0 + ext), P.Y(y0 + ext * sec)], api.css('--ink'), 1.6);
          api.line(g, [P.X(x0), P.Y(y0)], [P.X(x1), P.Y(y0)], api.css('--dx'), 2.4);
          api.line(g, [P.X(x1), P.Y(y0)], [P.X(x1), P.Y(y1)], api.css('--dy'), 2.4);
          if (dxs > 0.12) {
            api.label(g, 'dx', (P.X(x0) + P.X(x1)) / 2, P.Y(y0) + 14, api.css('--dx'), 'center', 14);
            api.label(g, 'dy', P.X(x1) + 16, (P.Y(y0) + P.Y(y1)) / 2, api.css('--dy'), 'center', 14);
          }
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const hx = Math.max(0.05, P.iX(f.ptr.x)), hy = pw(hx, n), ht = n * pw(hx, n - 1);
            const a = f.anim('ghost', 1);
            g.globalAlpha = 0.65 * a;
            api.line(g, [P.X(hx - 0.35), P.Y(hy - 0.35 * ht)], [P.X(hx + 0.35), P.Y(hy + 0.35 * ht)], api.css('--mute'), 1.6);
            api.circle(g, [P.X(hx), P.Y(hy)], 4, null, api.css('--mute'));
            g.globalAlpha = 1;
            api.text(g, `${api.L({ en: 'slope', ru: 'наклон' })} ${ht.toFixed(2)}`, P.X(hx), P.Y(hy) - 16, api.css('--mute'), 'center', 12);
          } else f.anim('ghost', 0);
          g.restore();
          const K0 = [P.X(x0), P.Y(y0)], K1 = [P.X(x1), P.Y(y1)];
          const hot0 = f.anim('k0', f.active === 'x' || (!f.dragging && api.near(f.ptr, K0[0], K0[1], 20)) ? 1 : 0);
          const hot1 = f.anim('k1', f.active === 'dx' || (!f.dragging && api.near(f.ptr, K1[0], K1[1], 20)) ? 1 : 0);
          api.knob(g, K1, api.css('--dx'), hot1);
          api.knob(g, K0, api.css('--x'), hot0);
          f.P = P; f.K0 = K0; f.K1 = K1;
          readout.innerHTML = `${api.tex('y = x^{' + n + '}')} ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + x0.toFixed(2))}, ${api.tex('dx = ' + +dxs.toPrecision(2))}: &nbsp; ${api.L({ en: 'slope of the black line', ru: 'наклон чёрной прямой' })} ${api.tex('\\dfrac{dy}{dx}')} = <b>${sec.toFixed(4)}</b> &nbsp;&nbsp; ${api.L({ en: 'rule', ru: 'правило' })} ${api.tex('nx^{n-1}')} = <b>${tan.toFixed(4)}</b>`;
        }, { height: 340 });
        const readout = api.readout(el);
        let sl;
        api.drag(f, () => f.P ? [
          { x: f.K0[0], y: f.K0[1], set: px => { f.active = 'x'; x0 = Math.max(0.15, Math.min(2.2, f.P.iX(px))); } },
          { x: f.K1[0], y: f.K1[1], set: px => { f.active = 'dx'; dxs = Math.max(0.001, Math.min(1, f.P.iX(px) - x0)); sl.set(-Math.log10(dxs)); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
        const c = api.controls(el);
        c.slider({ label: { en: 'Power $n$', ru: 'Степень $n$' }, min: -2, max: 4, step: 0.5, value: n, format: v => v === 0.5 ? '½' : v === -0.5 ? '−½' : String(v).replace('-', '−'), onInput: v => { n = v; f.redraw(); } });
        sl = c.slider({ label: '$dx$', min: 0, max: 3, step: 0.01, value: -Math.log10(dxs), format: v => `${+Math.pow(10, -v).toPrecision(2)}`, onInput: v => { dxs = Math.pow(10, -v); f.redraw(); } });
      },
    },
    {
      type: 'exercises', set: 'I',
      items: {
        1: { answer: '13x^12' },
        2: { answer: '-3/2 x^(-5/2)' },
        3: { answer: '2a x^(2a-1)' },
        4: { answer: '2.4 t^1.4', placeholder: 'du/dt = …' },
        5: { answer: '1/3 u^(-2/3)', placeholder: 'dz/du = …', hint: { en: 'Write the root as a power first: $\\sqrt[3]{u} = u^{1/3}$.', ru: 'Сначала запишите корень как степень: $\\sqrt[3]{u} = u^{1/3}$.' } },
        6: { answer: '-5/3 x^(-8/3)', hint: '$\\sqrt[3]{x^{-5}} = x^{-5/3}$.' },
        7: { answer: '-8/5 x^(-13/5)', hint: '$\\sqrt[5]{\\dfrac{1}{x^8}} = x^{-8/5}$.' },
        8: { answer: '2a x^(a-1)', hint: { en: 'The $2$ is a constant multiplier: it simply stays in front.', ru: '$2$ — постоянный множитель: он просто остаётся впереди.' } },
        9: { answer: '3/q x^((3-q)/q)', hint: '$\\sqrt[q]{x^3} = x^{3/q}$.' },
        10: { answer: '-m/n x^(-(m+n)/n)', hint: '$\\sqrt[n]{\\dfrac{1}{x^m}} = x^{-m/n}$.' },
      },
    },
    {
      type: 'quiz',
      q: { en: 'Thompson found the rule from $(x + dx)^n$. Which term of that expansion gives $\\dfrac{dy}{dx} = nx^{n-1}$?', ru: 'Томпсон вывел правило из $(x + dx)^n$. Какой член этого разложения даёт $\\dfrac{dy}{dx} = nx^{n-1}$?' },
      options: [
        { text: { en: '$nx^{n-1}\\,dx$, the second term', ru: '$nx^{n-1}\\,dx$, второй член' }, why: '' },
        { text: { en: '$x^n$, the first term', ru: '$x^n$, первый член' }, why: { en: 'That is the original $y$; it is subtracted away.', ru: 'Это исходный $y$; его вычитают.' } },
        { text: { en: 'All the terms with $(dx)^2$ and higher', ru: 'Все члены с $(dx)^2$ и выше' }, why: { en: 'Those are the small quantities of higher orders that are thrown away.', ru: 'Это малые величины высших порядков, их как раз отбрасывают.' } },
      ],
      answer: 0,
      explain: { en: 'Subtract $y = x^n$, drop the higher powers of $dx$, and only $dy = nx^{n-1}\\,dx$ is left. Divide by $dx$.', ru: 'Вычтите $y = x^n$, отбросьте высшие степени $dx$ — останется только $dy = nx^{n-1}\\,dx$. Разделите на $dx$.' },
    },
  ],
});
}
