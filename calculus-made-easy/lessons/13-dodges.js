{
Course.glossary({
  'proper fraction': { term: { ru: 'правильная дробь' }, en: 'An algebraic fraction whose top has a lower power of $x$ than its bottom, like $\\dfrac{3x+1}{x^2-1}$. Only proper fractions split straight into partial fractions; an improper one is divided out first.', ru: 'Алгебраическая дробь, у которой степень $x$ в числителе меньше, чем в знаменателе, например $\\dfrac{3x+1}{x^2-1}$. На простейшие дроби прямо раскладываются только правильные дроби; у неправильной сначала выделяют целую часть делением.' },
  'inverse function': { term: { ru: 'обратная функция' }, en: 'The same relation solved the other way round: if $y = 3x$, the inverse function is $x = \\dfrac{y}{3}$. Its graph is the original graph mirrored in the line $y = x$.', ru: 'То же соотношение, решённое в обратную сторону: если $y = 3x$, то обратная функция $x = \\dfrac{y}{3}$. Её график — исходный график, отражённый в прямой $y = x$.' },
});
Course.autoterm([
  [{ en: /“proper” algebraic fractions/, ru: /«правильным» алгебраическим дробям/u }, 'proper fraction'],
  [{ en: /inverse function/, ru: /обратн\p{L}* функци\p{L}*/u }, 'inverse function'],
]);

const snapQ = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v * 4) / 4));
const num = v => (Math.abs(v) < 0.005 ? 0 : +v.toFixed(2)).toString().replace('-', '−');

Course.lesson({
  id: 'ch13', num: 13, label: 'XIII', chapter: '13', minutes: 30,
  part: { en: 'Using it', ru: 'Применения' },
  title: { en: 'Other Useful Dodges', ru: 'Другие полезные уловки' },
  summary: {
    en: 'Split a hard fraction into easy ones before differentiating, and when $y$ is awkward, differentiate $x$ by $y$ and turn it upside down.',
    ru: 'Разбейте трудную дробь на лёгкие, прежде чем дифференцировать, а если $y$ неудобен — продифференцируйте $x$ по $y$ и переверните результат.',
  },
  blocks: [
    { type: 'orig', to: 'b7', tips: {
      b3: { tex: '\\dfrac{3x+1}{x^2-1}', html: { en: 'Give both fractions the common denominator $(x+1)(x-1)$, which is $x^2 - 1$: \\[ \\frac{1}{x+1} + \\frac{2}{x-1} = \\frac{(x-1) + 2(x+1)}{(x+1)(x-1)} = \\frac{3x+1}{x^2-1}. \\]', ru: 'Приведём обе дроби к общему знаменателю $(x+1)(x-1)$, а это $x^2 - 1$: \\[ \\frac{1}{x+1} + \\frac{2}{x-1} = \\frac{(x-1) + 2(x+1)}{(x+1)(x-1)} = \\frac{3x+1}{x^2-1}. \\]' } },
    } },
    {
      type: 'widget',
      title: { en: 'Finding $A$ and $B$ by putting $x = \\pm 1$', ru: 'Находим $A$ и $B$, полагая $x = \\pm 1$' },
      caption: {
        en: 'The blue line is $3x + 1$, the red one is $A(x-1) + B(x+1)$. The red point at $x = 1$ changes only $B$ and swings the red line about the point at $x = -1$, where $B(x+1)$ is zero; the point at $x = -1$ changes only $A$. So each point can be set on its own: match both and the lines coincide for every $x$.',
        ru: 'Синяя прямая — это $3x + 1$, красная — $A(x-1) + B(x+1)$. Красная точка при $x = 1$ меняет только $B$ и поворачивает красную прямую вокруг точки при $x = -1$, где $B(x+1)$ равно нулю; точка при $x = -1$ меняет только $A$. Поэтому каждую точку можно поставить отдельно: совместите обе — и прямые совпадут при всех $x$.',
      },
      setup(el, api) {
        let A = -0.5, B = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-2.6, 2.6], y: [-7, 8], pad: { l: 34, r: 14, t: 18, b: 26 } });
          P.grid(g, { xl: 'x', dy: 2 });
          [-1, 1].forEach(x => {
            api.line(g, [P.X(x), P.pad.t], [P.X(x), P.pad.t + P.H], api.css('--mute'), 1, [3, 4]);
            api.text(g, `x = ${x < 0 ? '−1' : '1'}`, P.X(x), P.pad.t + 2, api.css('--mute'), 'center', 11.5, 500);
          });
          const KA = [P.X(-1), P.Y(-2 * A)], KB = [P.X(1), P.Y(2 * B)];
          const hotA = f.anim('a', f.active === 'A' || (!f.dragging && api.near(f.ptr, KA[0], KA[1], 20)) ? 1 : 0);
          const hotB = f.anim('b', f.active === 'B' || (!f.dragging && api.near(f.ptr, KB[0], KB[1], 20)) ? 1 : 0);
          P.clip(g);
          if (hotA > 0.01) P.curve(g, x => A * (x - 1), api.alpha(api.css('--mute'), 0.8 * hotA), 1.4);
          if (hotB > 0.01) P.curve(g, x => B * (x + 1), api.alpha(api.css('--mute'), 0.8 * hotB), 1.4);
          P.curve(g, x => 3 * x + 1, api.css('--accent'), 2.6);
          P.curve(g, x => A * (x - 1) + B * (x + 1), api.css('--hot'), 2);
          g.restore();
          [[-1, -2], [1, 4]].forEach(([x, y]) => api.circle(g, [P.X(x), P.Y(y)], 9, api.alpha(api.css('--accent'), 0.6), null, 1.4));
          api.knob(g, KA, api.css('--hot'), hotA);
          api.knob(g, KB, api.css('--hot'), hotB);
          if (hotA > 0.5) api.text(g, api.L({ en: `here only A counts: −2A = ${num(-2 * A)}`, ru: `здесь важно только A: −2A = ${num(-2 * A)}` }), KA[0] + 14, KA[1] + 18, api.css('--ink'), 'left', 12);
          if (hotB > 0.5) api.text(g, api.L({ en: `here only B counts: 2B = ${num(2 * B)}`, ru: `здесь важно только B: 2B = ${num(2 * B)}` }), KB[0] - 14, KB[1] - 18, api.css('--ink'), 'right', 12);
          f.P = P; f.KA = KA; f.KB = KB;
          const done = A === 1 && B === 2;
          readout.innerHTML = `${api.tex('A = ' + num(A))}, &nbsp;${api.tex('B = ' + num(B))}` + (done
            ? ` &nbsp; ${api.L({ en: 'the lines coincide, so', ru: 'прямые совпали, значит' })} ${api.tex('\\dfrac{3x+1}{x^2-1} = \\dfrac{1}{x+1} + \\dfrac{2}{x-1}')}`
            : ` &nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = 1')}: ${api.tex('3x + 1 = 4')}, ${api.tex('2B = ' + num(2 * B))}; &nbsp;${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = -1')}: ${api.tex('3x + 1 = -2')}, ${api.tex('-2A = ' + num(-2 * A))}`);
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [
          { x: f.KA[0], y: f.KA[1], set: (px, py) => { f.active = 'A'; A = snapQ(-f.P.iY(py) / 2, -3, 3.5); } },
          { x: f.KB[0], y: f.KB[1], set: (px, py) => { f.active = 'B'; B = snapQ(f.P.iY(py) / 2, -3, 3.5); } },
        ] : [], { radius: 22 });
        f.canvas.addEventListener('pointerup', () => { f.active = null; f.redraw(); });
        f.canvas.addEventListener('pointercancel', () => { f.active = null; f.redraw(); });
      },
    },
    { type: 'orig', to: 'b13', tips: {
      b8: { tex: 'x^2 + 4x + 3', html: { en: 'Divide $x^3 + 3x^2 - x - 3$ by $x - 1$, or simply check by multiplying out: \\[ (x-1)(x^2 + 4x + 3) = x^3 + 4x^2 + 3x - x^2 - 4x - 3 = x^3 + 3x^2 - x - 3. \\] And $x^2 + 4x + 3 = (x+1)(x+3)$, since $1 × 3 = 3$ and $1 + 3 = 4$.', ru: 'Разделите $x^3 + 3x^2 - x - 3$ на $x - 1$ или просто проверьте, перемножив: \\[ (x-1)(x^2 + 4x + 3) = x^3 + 4x^2 + 3x - x^2 - 4x - 3 = x^3 + 3x^2 - x - 3. \\] А $x^2 + 4x + 3 = (x+1)(x+3)$, потому что $1 × 3 = 3$ и $1 + 3 = 4$.' } },
    } },
    {
      type: 'widget',
      title: { en: 'The pieces add up to the whole', ru: 'Кусочки складываются в целое' },
      caption: {
        en: 'The blue curve is the given fraction, the grey curves are its partial fractions. The red bars stand one on another at the blue point: their heights are the values of the pieces, and together they reach the blue curve, for every $x$. Point at a grey curve to pick out that piece.',
        ru: 'Синяя кривая — данная дробь, серые — её простейшие дроби. Красные столбики поставлены друг на друга под синей точкой: их высоты — значения кусочков, и вместе они достают ровно до синей кривой, при любом $x$. Наведите на серую кривую, чтобы выделить этот кусочек.',
      },
      setup(el, api) {
        const EX = [
          { whole: '\\dfrac{3x+1}{x^2-1}', poles: [-1, 1], parts: [[x => 1 / (x + 1), '\\dfrac{1}{x+1}'], [x => 2 / (x - 1), '\\dfrac{2}{x-1}']] },
          { whole: '\\dfrac{4x^2+2x-14}{x^3+3x^2-x-3}', poles: [-3, -1, 1], parts: [[x => 3 / (x + 1), '\\dfrac{3}{x+1}'], [x => -1 / (x - 1), '\\dfrac{1}{x-1}'], [x => 2 / (x + 3), '\\dfrac{2}{x+3}']] },
          { whole: '\\dfrac{3x^2-2x+1}{(x+1)^2(x-2)}', poles: [-1, 2], parts: [[x => 2 / (x + 1), '\\dfrac{2}{x+1}'], [x => -2 / ((x + 1) * (x + 1)), '\\dfrac{2}{(x+1)^2}'], [x => 1 / (x - 2), '\\dfrac{1}{x-2}']] },
        ];
        let k = 0, x0 = 2.6;
        const f = api.fig(el, (g, W, H, f) => {
          const ex = EX[k];
          const sum = x => ex.parts.reduce((s, p) => s + p[0](x), 0);
          const P = api.plot(f, { x: [-4.5, 4.5], y: [-6, 6], pad: { l: 34, r: 14, t: 14, b: 26 } });
          P.grid(g, { xl: 'x', yl: 'y' });
          P.clip(g);
          ex.poles.forEach(p => api.line(g, [P.X(p), P.pad.t], [P.X(p), P.pad.t + P.H], api.css('--line'), 1, [3, 4]));
          const X0 = P.X(x0), n = ex.parts.length;
          let acc = 0;
          const segs = ex.parts.map((p, i) => { const a = acc; acc += p[0](x0); return { i, a, b: acc, x: X0 + (i - (n - 1) / 2) * 8 }; });
          let hov = -1;
          if (f.ptr.in && !f.dragging) {
            segs.forEach(s => { const ya = P.Y(s.a), yb = P.Y(s.b); if (Math.abs(f.ptr.x - s.x) < 5 && f.ptr.y >= Math.min(ya, yb) - 3 && f.ptr.y <= Math.max(ya, yb) + 3) hov = s.i; });
            if (hov < 0 && P.inside(f.ptr)) { const px = P.iX(f.ptr.x); ex.parts.forEach((p, i) => { if (hov < 0 && Math.abs(P.Y(p[0](px)) - f.ptr.y) < 7) hov = i; }); }
          }
          ex.parts.forEach((p, i) => {
            const hv = f.anim('p' + i, hov === i ? 1 : 0);
            P.curve(g, p[0], api.css('--mute'), 1.4);
            if (hv > 0.01) P.curve(g, p[0], api.alpha(api.css('--hot'), hv), 1.4 + 1.2 * hv);
          });
          P.curve(g, sum, api.css('--accent'), 2.6);
          segs.forEach((s, i) => {
            const hv = f.anim('p' + i, hov === i ? 1 : 0);
            if (i > 0) api.line(g, [segs[i - 1].x, P.Y(s.a)], [s.x, P.Y(s.a)], api.css('--mute'), 1);
            api.line(g, [s.x, P.Y(s.a)], [s.x, P.Y(s.b)], api.alpha(api.css('--hot'), 0.55 + 0.45 * hv), 4 + hv);
          });
          g.restore();
          const ys = sum(x0), K = [X0, Math.max(P.pad.t, Math.min(P.pad.t + P.H, P.Y(ys)))];
          const hot = f.anim('k', f.dragging || (api.near(f.ptr, K[0], K[1], 20)) ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          f.P = P; f.K = K;
          const terms = ex.parts.map((p, i) => (i && p[0](10) >= 0 ? ' + ' : i ? ' - ' : (p[0](10) < 0 ? '-' : '')) + p[1]).join('');
          const vals = segs.map((s, i) => { const v = s.b - s.a; return (i ? (v < 0 ? ' − ' : ' + ') : (v < 0 ? '−' : '')) + Math.abs(v).toFixed(3); }).join('');
          readout.innerHTML = `${api.tex(ex.whole + ' = ' + terms)}<br>${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + x0.toFixed(2))}: &nbsp;${vals} = <b>${ys.toFixed(3).replace('-', '−')}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => {
          let v = Math.max(-4.3, Math.min(4.3, f.P.iX(px)));
          EX[k].poles.forEach(p => { if (Math.abs(v - p) < 0.12) v = p + (v < p ? -0.12 : 0.12); });
          x0 = v;
        } }] : [], { radius: 24 });
        const c = api.controls(el);
        c.seg({ label: { en: 'Fraction', ru: 'Дробь' }, options: [[0, { en: 'two pieces', ru: 'два кусочка' }], [1, { en: 'three pieces', ru: 'три кусочка' }], [2, { en: 'a squared factor', ru: 'квадрат множителя' }]], value: 0, onChange: v => { k = v; x0 = 2.6; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'pf-a',
      q: { en: 'Split $\\dfrac{2x + 8}{(x+1)(x+3)} = \\dfrac{A}{x+1} + \\dfrac{B}{x+3}$. What is $A$?', ru: 'Разложите $\\dfrac{2x + 8}{(x+1)(x+3)} = \\dfrac{A}{x+1} + \\dfrac{B}{x+3}$. Чему равно $A$?' },
      answer: 3,
      hint: { en: 'Clear the denominators: $2x + 8 = A(x+3) + B(x+1)$. Which value of $x$ makes the $B$ term vanish?', ru: 'Избавьтесь от знаменателей: $2x + 8 = A(x+3) + B(x+1)$. При каком $x$ пропадает член с $B$?' },
      explain: { en: 'Put $x = -1$: $6 = 2A$, so $A = 3$. Putting $x = -3$ gives $2 = -2B$, so $B = -1$: the fraction is $\\dfrac{3}{x+1} - \\dfrac{1}{x+3}$.', ru: 'Положите $x = -1$: $6 = 2A$, значит $A = 3$. При $x = -3$ получится $2 = -2B$, то есть $B = -1$: дробь равна $\\dfrac{3}{x+1} - \\dfrac{1}{x+3}$.' },
    },
    { type: 'orig', to: 'b25', key: { b19: { en: 'Equal coefficients', ru: 'Равные коэффициенты' } }, tips: {
      b23: { tex: '-2x= A+B(x+1)', html: { en: 'With $C = 1$, move $(x+1)^2$ to the left: \\[ 3x^2 - 2x + 1 - (x^2 + 2x + 1) = 2x^2 - 4x = 2x(x-2). \\] The right side is $A(x-2) + B(x+1)(x-2)$; divide both by $x - 2$: $2x = A + B(x+1)$. (The original prints $-2x$ here, a slip; the next line has $2x$.) At $x = -1$ this gives $A = -2$.', ru: 'При $C = 1$ перенесём $(x+1)^2$ влево: \\[ 3x^2 - 2x + 1 - (x^2 + 2x + 1) = 2x^2 - 4x = 2x(x-2). \\] Справа стоит $A(x-2) + B(x+1)(x-2)$; разделим обе части на $x - 2$: $2x = A + B(x+1)$. (В оригинале здесь напечатано $-2x$ — опечатка; строкой ниже стоит $2x$.) При $x = -1$ получаем $A = -2$.' } },
    } },
    {
      type: 'quiz',
      q: { en: 'Which partial fractions must you allow for in $\\dfrac{5x+1}{(x^2+2)(x-3)^2}$?', ru: 'Какие простейшие дроби надо допустить для $\\dfrac{5x+1}{(x^2+2)(x-3)^2}$?' },
      options: [
        { text: '$\\dfrac{Ax+B}{x^2+2} + \\dfrac{C}{x-3} + \\dfrac{D}{(x-3)^2}$', why: '' },
        { text: '$\\dfrac{A}{x^2+2} + \\dfrac{B}{(x-3)^2}$', why: { en: 'Two things are missing: the factor $x^2+2$ needs a numerator $Ax+B$, and the squared factor needs both $x-3$ and $(x-3)^2$ underneath.', ru: 'Не хватает двух вещей: множителю $x^2+2$ нужен числитель $Ax+B$, а квадрату множителя — и $x-3$, и $(x-3)^2$ в знаменателе.' } },
        { text: '$\\dfrac{Ax+B}{x^2+2} + \\dfrac{Cx+D}{(x-3)^2}$', why: { en: 'Under $(x-3)^2$ one plain number is enough, but you also need a fraction over $x-3$ itself (Case III).', ru: 'Над $(x-3)^2$ хватит одного числа, но нужна ещё дробь со знаменателем $x-3$ (случай III).' } },
      ],
      answer: 0,
      explain: { en: 'A factor with $x^2$ gets $Ax + B$ on top (Case II); a squared factor gets one fraction for each power, each with a plain number on top (Case III). That makes four unknowns, and the numerator after clearing has four coefficients to match.', ru: 'Множитель с $x^2$ получает сверху $Ax + B$ (случай II); квадрат множителя даёт по дроби на каждую степень, с простым числом сверху (случай III). Всего четыре неизвестных — и как раз четыре коэффициента, которые надо сравнить.' },
    },
    { type: 'orig', to: 'b35', tips: {
      b34: { tex: '\\begin{align*} \\frac{dy}{dx} &amp;= -\\frac{(6x^2+7x-3) × 4 + (5 - 4x)(12x + 7)}{(6x^2 + 7x - 3)^2}\\\\ &amp;= \\frac{24x^2 - 60x - 23}{(6x^2 + 7x - 3)^2}. \\end{align*}', html: { en: 'Open the brackets in the top: \\begin{align*} (6x^2+7x-3) × 4 &= 24x^2 + 28x - 12 \\\\ (5-4x)(12x+7) &= 60x + 35 - 48x^2 - 28x = -48x^2 + 32x + 35 \\end{align*} Their sum is $-24x^2 + 60x + 23$, and the minus sign in front turns it into $24x^2 - 60x - 23$.', ru: 'Раскроем скобки в числителе: \\begin{align*} (6x^2+7x-3) × 4 &= 24x^2 + 28x - 12 \\\\ (5-4x)(12x+7) &= 60x + 35 - 48x^2 - 28x = -48x^2 + 32x + 35 \\end{align*} Их сумма $-24x^2 + 60x + 23$, а минус перед дробью превращает её в $24x^2 - 60x - 23$.' } },
    } },
    {
      type: 'build', id: 'pf-diff',
      q: { en: 'First split $y = \\dfrac{x+5}{(x-1)(x+2)}$ into partial fractions, then differentiate each piece. What is $\\dfrac{dy}{dx}$?', ru: 'Сначала разложите $y = \\dfrac{x+5}{(x-1)(x+2)}$ на простейшие дроби, затем продифференцируйте каждую. Чему равно $\\dfrac{dy}{dx}$?' },
      answer: '-2/(x-1)^2 + 1/(x+2)^2',
      placeholder: 'dy/dx = …',
      hint: { en: 'Putting $x = 1$ and then $x = -2$ into $x + 5 = A(x+2) + B(x-1)$ gives $A = 2$, $B = -1$. And $\\dfrac{d}{dx}\\dfrac{1}{x-1} = -\\dfrac{1}{(x-1)^2}$.', ru: 'Подставив в $x + 5 = A(x+2) + B(x-1)$ сначала $x = 1$, а потом $x = -2$, получим $A = 2$, $B = -1$. А $\\dfrac{d}{dx}\\dfrac{1}{x-1} = -\\dfrac{1}{(x-1)^2}$.' },
      explain: { en: '$y = \\dfrac{2}{x-1} - \\dfrac{1}{x+2}$, so $\\dfrac{dy}{dx} = -\\dfrac{2}{(x-1)^2} + \\dfrac{1}{(x+2)^2}$, with no quotient rule needed.', ru: '$y = \\dfrac{2}{x-1} - \\dfrac{1}{x+2}$, поэтому $\\dfrac{dy}{dx} = -\\dfrac{2}{(x-1)^2} + \\dfrac{1}{(x+2)^2}$, и правило для частного не понадобилось.' },
    },
    {
      type: 'exercises', set: 'XI',
      items: {
        1: { answer: '2/(x-3) + 1/(x+4)' },
        2: { answer: '1/(x-1) + 2/(x-2)' },
        3: { answer: '2/(x-3) + 1/(x+4)', hint: { en: 'Factor the bottom first: $x^2 + x - 12 = (x-3)(x+4)$.', ru: 'Сначала разложите знаменатель: $x^2 + x - 12 = (x-3)(x+4)$.' } },
        4: { answer: '5/(x-4) - 4/(x-3)', hint: '$x^2 - 7x + 12 = (x-3)(x-4)$.' },
        5: { answer: '19/(13(2x+3)) - 22/(13(3x-2))', hint: { en: 'Put $x = -\\tfrac{3}{2}$ and $x = \\tfrac{2}{3}$ into $x - 8 = A(3x-2) + B(2x+3)$.', ru: 'Подставьте $x = -\\tfrac{3}{2}$ и $x = \\tfrac{2}{3}$ в $x - 8 = A(3x-2) + B(2x+3)$.' } },
        6: { answer: '2/(x-2) + 4/(x-3) - 5/(x-4)' },
        7: { answer: '1/(6(x-1)) + 11/(15(x+2)) + 1/(10(x-3))' },
        8: { answer: '7/(9(3x+1)) + 71/(63(3x-2)) - 5/(7(2x+1))' },
        9: { answer: '1/(3(x-1)) + (2x+1)/(3(x^2+x+1))', hint: { en: '$x^3 - 1 = (x-1)(x^2+x+1)$, and the second factor needs $Ax + B$ on top.', ru: '$x^3 - 1 = (x-1)(x^2+x+1)$, и над вторым множителем нужно $Ax + B$.' } },
        10: { answer: 'x + 2/(3(x+1)) + (1-2x)/(3(x^2-x+1))', hint: { en: 'The fraction is not proper: divide first, $x^4 + 1 = x(x^3+1) - x + 1$. Then $x^3 + 1 = (x+1)(x^2-x+1)$.', ru: 'Дробь неправильная: сначала разделите, $x^4 + 1 = x(x^3+1) - x + 1$. Затем $x^3 + 1 = (x+1)(x^2-x+1)$.' } },
        11: { answer: '3/(x+1) + (2x+1)/(x^2+x+1)' },
        12: { answer: '1/(x-1) - 1/(x-2) + 2/(x-2)^2' },
        13: { answer: '1/(4(x-1)) - 1/(4(x+1)) + 1/(2(x+1)^2)', hint: { en: '$(x^2-1)(x+1) = (x-1)(x+1)^2$: the factor $x+1$ appears squared.', ru: '$(x^2-1)(x+1) = (x-1)(x+1)^2$: множитель $x+1$ стоит в квадрате.' } },
        14: { answer: '4/(9(x-1)) - 4/(9(x+2)) - 1/(3(x+2)^2)' },
        15: { answer: '1/(x+2) - (x-1)/(x^2+x+1) - 1/(x^2+x+1)^2' },
        16: { answer: '5/(x+4) - 32/(x+4)^2 + 36/(x+4)^3', hint: { en: 'Only one factor: put $x + 4 = z$, as in the quick method.', ru: 'Множитель всего один: положите $x + 4 = z$, как в быстром способе.' } },
        17: { answer: '7/(9(3x-2)^2) + 55/(9(3x-2)^3) + 73/(9(3x-2)^4)', hint: { en: 'Put $3x - 2 = z$, so $x = \\dfrac{z+2}{3}$.', ru: 'Положите $3x - 2 = z$, тогда $x = \\dfrac{z+2}{3}$.' } },
        18: { answer: '1/(6(x-2)) + 1/(3(x-2)^2) - x/(6(x^2+2x+4))', hint: '$x^3 - 8 = (x-2)(x^2+2x+4)$.' },
      },
    },
    { type: 'orig', to: 'b86', pause: true, key: { b79: { en: 'The inverse rule', ru: 'Правило для обратной функции' } }, notes: { b85: { en: 'A misprint: this should read $\\dfrac{dy}{d\\theta}$, and the root is a cube root, $\\dfrac{dy}{d\\theta} = -\\dfrac{1}{3\\sqrt[3]{(\\theta+5)^4}}$, the upside-down of $\\dfrac{d\\theta}{dy}$ above.', ru: 'Опечатка: здесь должно стоять $\\dfrac{dy}{d\\theta}$, а корень кубический: $\\dfrac{dy}{d\\theta} = -\\dfrac{1}{3\\sqrt[3]{(\\theta+5)^4}}$, то есть перевёрнутое $\\dfrac{d\\theta}{dy}$ выше.' } } },
    {
      type: 'widget',
      title: { en: 'The mirror swaps $dx$ and $dy$', ru: 'Зеркало меняет местами $dx$ и $dy$' },
      caption: {
        en: 'The blue curve is $y = f(x)$; the paler one is its inverse, the same curve mirrored in the dashed line $y = x$. The little triangle at the blue point has sides $dx$ and $dy$; in the mirror the two sides change places, so the slope there is $\\dfrac{dx}{dy}$, the upside-down of $\\dfrac{dy}{dx}$.',
        ru: 'Синяя кривая — $y = f(x)$; бледная — обратная функция, та же кривая, отражённая в пунктирной прямой $y = x$. У маленького треугольника при синей точке стороны $dx$ и $dy$; в зеркале эти стороны меняются местами, так что наклон там равен $\\dfrac{dx}{dy}$ — перевёрнутому $\\dfrac{dy}{dx}$.',
      },
      setup(el, api) {
        const FN = [
          { f: x => 3 * x, d: x => 3, tex: 'y = 3x', inv: 'x = \\dfrac{y}{3}', max: 0.95 },
          { f: x => 4 * x * x, d: x => 8 * x, tex: 'y = 4x^2', inv: 'x = \\dfrac{\\sqrt{y}}{2}', max: 0.85 },
          { f: x => x * x * x, d: x => 3 * x * x, tex: 'y = x^3', inv: 'x = \\sqrt[3]{y}', max: 1.42 },
        ];
        let k = 1, x0 = 0.5;
        const f = api.fig(el, (g, W, H, f) => {
          const fn = FN[k];
          const side = Math.min(W - 56, H - 44), l = f.left(side) + 8;
          const P = api.plot(f, { x: [0, 3], y: [0, 3], pad: { l, r: W - l - side, t: 14, b: H - 14 - side } });
          P.grid(g, { xl: 'x', yl: 'y', dx: 1, dy: 1 });
          P.clip(g);
          api.line(g, [P.X(0), P.Y(0)], [P.X(3), P.Y(3)], api.css('--mute'), 1, [5, 4]);
          const pts = [];
          for (let i = 0; i <= 200; i++) { const x = 3 * i / 200; pts.push([x, fn.f(x)]); }
          const path = (swap, color, w) => {
            g.strokeStyle = color; g.lineWidth = w; g.beginPath();
            pts.forEach(([x, y], i) => { const a = swap ? [P.X(y), P.Y(x)] : [P.X(x), P.Y(y)]; if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); });
            g.stroke();
          };
          path(true, api.alpha(api.css('--accent'), 0.4), 2.2);
          path(false, api.css('--accent'), 2.6);
          const y0 = fn.f(x0), s = fn.d(x0);
          const dxv = Math.min(0.45, 0.6 / Math.max(1, s)), dyv = s * dxv;
          const hovA = api.inRect(f.ptr, P.X(x0) - 6, P.Y(y0 + dyv) - 6, P.X(x0 + dxv) - P.X(x0) + 12, P.Y(y0) - P.Y(y0 + dyv) + 12);
          const hovB = api.inRect(f.ptr, P.X(y0) - 6, P.Y(x0 + dxv) - 6, P.X(y0 + dyv) - P.X(y0) + 12, P.Y(x0) - P.Y(x0 + dxv) + 12);
          const lift = f.anim('tri', hovA || hovB ? 1 : 0);
          const tri = (a, b, c) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath(); g.fillStyle = api.alpha(api.css('--hot'), 0.1 + 0.15 * lift); g.fill(); };
          const A1 = [P.X(x0), P.Y(y0)], B1 = [P.X(x0 + dxv), P.Y(y0)], C1 = [P.X(x0 + dxv), P.Y(y0 + dyv)];
          const A2 = [P.X(y0), P.Y(x0)], B2 = [P.X(y0 + dyv), P.Y(x0)], C2 = [P.X(y0 + dyv), P.Y(x0 + dxv)];
          tri(A1, B1, C1); tri(A2, B2, C2);
          const ext = 0.5;
          api.line(g, [P.X(x0 - ext), P.Y(y0 - ext * s)], [P.X(x0 + ext), P.Y(y0 + ext * s)], api.css('--ink'), 1.3);
          api.line(g, [P.X(y0 - ext * s), P.Y(x0 - ext)], [P.X(y0 + ext * s), P.Y(x0 + ext)], api.alpha(api.css('--ink'), 0.6), 1.3);
          const lw = 2.4 + lift;
          api.line(g, A1, B1, api.css('--dx'), lw); api.line(g, B1, C1, api.css('--dy'), lw);
          api.line(g, A2, B2, api.css('--dy'), lw); api.line(g, B2, C2, api.css('--dx'), lw);
          api.label(g, 'dx', (A1[0] + B1[0]) / 2, A1[1] + 13, api.css('--dx'), 'center', 14);
          api.label(g, 'dy', B1[0] + 15, (B1[1] + C1[1]) / 2, api.css('--dy'), 'center', 14);
          api.label(g, 'dy', (A2[0] + B2[0]) / 2, A2[1] + 13, api.css('--dy'), 'center', 14);
          api.label(g, 'dx', B2[0] + 15, (B2[1] + C2[1]) / 2, api.css('--dx'), 'center', 14);
          g.restore();
          api.circle(g, A2, 4.5, null, api.alpha(api.css('--accent'), 0.6));
          const hot = f.anim('k', f.dragging || api.near(f.ptr, A1[0], A1[1], 20) ? 1 : 0);
          api.knob(g, A1, api.css('--accent'), hot);
          f.P = P; f.K = A1;
          readout.innerHTML = `${api.tex(fn.tex)}, ${api.L({ en: 'inverse', ru: 'обратная' })} ${api.tex(fn.inv)} &nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = ' + x0.toFixed(2))}: &nbsp;${api.tex('\\dfrac{dy}{dx}')} = <b>${s.toFixed(3)}</b>, &nbsp;${api.tex('\\dfrac{dx}{dy}')} = <b>${(1 / s).toFixed(3)}</b>, &nbsp;${api.L({ en: 'product', ru: 'произведение' })} <b>1</b>`;
        }, { height: 360 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(0.12, Math.min(FN[k].max, f.P.iX(px))); } }] : [], { radius: 24 });
        const c = api.controls(el);
        c.seg({ label: '$y$', options: [[0, '$3x$'], [1, '$4x^2$'], [2, '$x^3$']], value: k, onChange: v => { k = v; x0 = Math.min(x0, FN[v].max); f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'build', id: 'inv-cbrt',
      q: { en: 'Let $y = \\sqrt[3]{x}$. Its inverse is $x = y^3$, which is easy to differentiate. Use it to find $\\dfrac{dy}{dx}$, written in terms of $x$.', ru: 'Пусть $y = \\sqrt[3]{x}$. Обратная функция $x = y^3$ дифференцируется легко. С её помощью найдите $\\dfrac{dy}{dx}$, выраженное через $x$.' },
      answer: '1/(3x^(2/3))',
      placeholder: 'dy/dx = …',
      hint: { en: '$\\dfrac{dx}{dy} = 3y^2$, so $\\dfrac{dy}{dx} = \\dfrac{1}{3y^2}$. Now put $y = x^{1/3}$.', ru: '$\\dfrac{dx}{dy} = 3y^2$, поэтому $\\dfrac{dy}{dx} = \\dfrac{1}{3y^2}$. Теперь подставьте $y = x^{1/3}$.' },
      explain: { en: '$\\dfrac{dy}{dx} = \\dfrac{1}{3x^{2/3}} = \\tfrac{1}{3}x^{-2/3}$, just what the power rule gives for $x^{1/3}$.', ru: '$\\dfrac{dy}{dx} = \\dfrac{1}{3x^{2/3}} = \\tfrac{1}{3}x^{-2/3}$ — ровно то, что даёт правило степени для $x^{1/3}$.' },
    },
    {
      type: 'check', id: 'inv-slope',
      q: { en: 'The curve $y = x^3 + 2x - 1$ passes through the point $x = 1$, $y = 2$. Solving it for $x$ would be hard, yet we can still ask: at $y = 2$, how fast does $x$ change with $y$? Find $\\dfrac{dx}{dy}$ there.', ru: 'Кривая $y = x^3 + 2x - 1$ проходит через точку $x = 1$, $y = 2$. Выразить из неё $x$ было бы трудно, но спросить всё равно можно: как быстро меняется $x$ вместе с $y$ при $y = 2$? Найдите там $\\dfrac{dx}{dy}$.' },
      answer: 0.2,
      hint: { en: 'Find $\\dfrac{dy}{dx}$ at $x = 1$ and turn it upside down.', ru: 'Найдите $\\dfrac{dy}{dx}$ при $x = 1$ и переверните.' },
      explain: { en: '$\\dfrac{dy}{dx} = 3x^2 + 2 = 5$ at $x = 1$, so $\\dfrac{dx}{dy} = \\dfrac{1}{5} = 0.2$, without ever solving the cubic.', ru: '$\\dfrac{dy}{dx} = 3x^2 + 2 = 5$ при $x = 1$, поэтому $\\dfrac{dx}{dy} = \\dfrac{1}{5} = 0.2$, и решать кубическое уравнение не пришлось.' },
    },
    {
      type: 'quiz',
      q: { en: 'At a point of a curve the slope $\\dfrac{dy}{dx}$ is $4$. What is the slope of the inverse function\'s curve at the mirrored point?', ru: 'В некоторой точке кривой наклон $\\dfrac{dy}{dx}$ равен $4$. Каков наклон кривой обратной функции в отражённой точке?' },
      options: [
        { text: '$\\dfrac{1}{4}$', why: '' },
        { text: '$-4$', why: { en: 'Mirroring in $y = x$ swaps rise and run; it does not change the sign.', ru: 'Отражение в $y = x$ меняет местами подъём и шаг, но знак не меняет.' } },
        { text: '$4$', why: { en: 'A steep curve becomes a gentle one in the mirror.', ru: 'В зеркале крутая кривая становится пологой.' } },
        { text: '$-\\dfrac{1}{4}$', why: { en: 'That is the slope of a line at right angles; the mirror only swaps $dx$ and $dy$.', ru: 'Это наклон перпендикулярной прямой; зеркало лишь меняет местами $dx$ и $dy$.' } },
      ],
      answer: 0,
      explain: { en: 'The mirror swaps $dx$ and $dy$, so the slope turns upside down: $\\dfrac{dx}{dy} = \\dfrac{1}{4}$.', ru: 'Зеркало меняет местами $dx$ и $dy$, поэтому наклон переворачивается: $\\dfrac{dx}{dy} = \\dfrac{1}{4}$.' },
    },
  ],
});
}
