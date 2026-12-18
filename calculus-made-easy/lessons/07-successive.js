{
Course.glossary({
  'derived function': { term: { ru: 'производная функция' }, en: 'Thompson\'s name for $f\'(x)$, the function you get by differentiating $f(x)$. Today it is simply called the <b>derivative</b>; $f\'\'(x)$ is the second derivative.', ru: 'Так Томпсон называет $f\'(x)$ — функцию, которая получается дифференцированием $f(x)$. Сейчас её называют просто <b>производной</b>; $f\'\'(x)$ — вторая производная.' },
});
Course.autoterm([
  [{ en: /derived function/i, ru: /производн\p{L}* функци\p{L}*/iu }, 'derived function'],
]);

const halfTex = v => {
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  const k = Math.round(v * 2);
  return `${k < 0 ? '-' : ''}\\tfrac{${Math.abs(k)}}{2}`;
};
const expTex = p => Math.abs(p % 1) > 1e-9 ? Math.round(p * 2) + '/2' : String(p);
const gcd =(a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };

Course.lesson({
  id: 'ch7', num: 7, label: 'VII', chapter: '07', minutes: 15,
  part: { en: 'Differentiating', ru: 'Дифференцирование' },
  title: { en: 'Successive Differentiation', ru: 'Последовательное дифференцирование' },
  summary: { en: 'Differentiate the result again, and again: $f\'(x)$, $f\'\'(x)$, $\\dfrac{d^2y}{dx^2}$, until a whole power runs down to nothing.', ru: 'Продифференцируйте результат ещё раз, и ещё: $f\'(x)$, $f\'\'(x)$, $\\dfrac{d^2y}{dx^2}$ — пока целая степень не сойдёт на нет.' },
  blocks: [
    { type: 'orig', to: 'b6' },
    {
      type: 'orig', to: 'b7',
      key: { b7: { en: 'Again and again', ru: 'Снова и снова' } },
      notes: { b7: { en: 'After three primes the marks get hard to count, so today one writes $f^{(4)}(x)$, $f^{(5)}(x)$, … for the fourth, fifth, … derivative.', ru: 'После трёх штрихов их трудно сосчитать, поэтому сейчас четвёртую, пятую и т. д. производные пишут как $f^{(4)}(x)$, $f^{(5)}(x)$, …' } },
    },
    {
      type: 'widget',
      title: { en: 'The ladder of $x^n$', ru: 'Лестница $x^n$' },
      caption: { en: 'Each row differentiates the row above: the power comes down as a multiplier and drops by one. For a whole positive $n$ the multiplier hits $0$ after $n$ steps and the ladder ends, as Thompson\'s $x^5$ does. Try a negative or fractional $n$: the multipliers never reach $0$, and the ladder goes on for ever.', ru: 'Каждая строка — производная предыдущей: степень спускается множителем и уменьшается на единицу. При целом положительном $n$ множитель через $n$ шагов становится $0$, и лестница кончается, как у $x^5$ Томпсона. Попробуйте отрицательное или дробное $n$: множители никогда не дойдут до $0$, и лестница не кончится никогда.' },
      setup(el, api) {
        let n = 5;
        const box = api.h('div', 'num-table');
        el.append(box);
        const readout = api.readout(el);
        const primes = k => k === 0 ? 'f(x)' : k <= 3 ? `f${"'".repeat(k)}(x)` : `f^{(${k})}(x)`;
        const paint = () => {
          let num = 1, den = 1, dead = false;
          const rows = [];
          for (let k = 0; k <= 6; k++) {
            if (k > 0) {
              const factor = n - (k - 1);
              if (Math.abs(factor) < 1e-9) dead = true;
              num *= Math.round(factor * 2); den *= 2;
              const g = gcd(num, den); num /= g; den /= g;
            }
            const factors = [];
            for (let i = 0; i < k; i++) factors.push(halfTex(n - i));
            const p = n - k;
            const coef = den === 1 ? String(num) : `${num < 0 ? '-' : ''}\\tfrac{${Math.abs(num)}}{${den}}`;
            const xp = Math.abs(p) < 1e-9 ? '' : Math.abs(p - 1) < 1e-9 ? 'x' : `x^{${expTex(p)}}`;
            let res;
            if (dead) res = '0';
            else if (!xp) res = coef;
            else res = (coef === '1' ? '' : coef === '-1' ? '-' : coef) + xp;
            const prod = k === 0 ? '' : dead ? '' : factors.map(s => s.startsWith('-') ? `(${s})` : s).join(' \\times ');
            rows.push(`<tr style="${dead ? 'opacity:.45' : ''}"><td>${api.tex(primes(k))}</td><td>${prod ? api.tex(prod) : ''}</td><td><b>${api.tex(res)}</b></td></tr>`);
          }
          box.innerHTML = `<table><thead><tr><th></th><th>${api.L({ en: 'multipliers so far', ru: 'накопленные множители' })}</th><th>${api.L({ en: 'result', ru: 'результат' })}</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
          const whole = n >= 0 && Math.abs(n - Math.round(n)) < 1e-9;
          readout.innerHTML = whole
            ? api.L({ en: `${api.tex('x^{' + n + '}')}: differentiate ${n + 1} times and you get <b>0</b>.`, ru: `${api.tex('x^{' + n + '}')}: продифференцируйте ${n + 1} раз — и получите <b>0</b>.` })
            : api.L({ en: `${api.tex('x^{' + expTex(n) + '}')}: no multiplier is ever ${api.tex('0')}, so the ladder <b>never ends</b>.`, ru: `${api.tex('x^{' + expTex(n) + '}')}: ни один множитель не равен ${api.tex('0')}, поэтому лестница <b>не кончается никогда</b>.` });
        };
        paint();
        const c = api.controls(el);
        c.slider({ label: { en: 'Power $n$', ru: 'Степень $n$' }, min: -2, max: 6, step: 0.5, value: n, format: v => v % 1 ? (v < 0 ? '−' : '') + (Math.floor(Math.abs(v)) || '') + '½' : String(v).replace('-', '−'), onInput: v => { n = v; paint(); } });
      },
    },
    {
      type: 'check', id: 'x7zero',
      q: { en: 'Start with $y = x^7$ and keep differentiating. How many differentiations does it take to reach $0$?', ru: 'Начните с $y = x^7$ и дифференцируйте снова и снова. Сколько дифференцирований нужно, чтобы дойти до $0$?' },
      answer: 8,
      hint: { en: 'Thompson\'s $x^5$ became the constant $120$ after five steps, and $0$ after six.', ru: '$x^5$ Томпсона через пять шагов стал постоянной $120$, а через шесть — нулём.' },
      explain: { en: 'Seven differentiations give the constant $7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 5040$; the eighth gives $0$.', ru: 'Семь дифференцирований дают постоянную $7 \\times 6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 5040$; восьмое даёт $0$.' },
    },
    { type: 'orig', to: 'b8', key: { b8: { en: 'Two ways to write it', ru: 'Две записи' } } },
    { type: 'orig', to: 'b9', tips: { b9: { tex: "\\begin{align*} \\phi'(x) &amp;= \\frac{dy}{dx} = 3\\bigl[x × 2x + (x^2 - 4) × 1\\bigr] = 3(3x^2 - 4), \\\\ \\phi''(x) &amp;= \\frac{d^2y}{dx^2} = 3 × 6x = 18x, \\\\ \\phi'''(x) &amp;= \\frac{d^3y}{dx^3} = 18, \\\\ \\phi''''(x) &amp;= \\frac{d^4y}{dx^4} = 0. \\end{align*}", html: { en: 'The first line keeps the constant $3$ aside and uses the product rule on $x$ and $x^2 - 4$: each times the differential coefficient of the other. Then $x × 2x + x^2 - 4 = 3x^2 - 4$. Multiplying out first gives the same: $3x^3 - 12x$ differentiates to $9x^2 - 12$.', ru: 'В первой строке постоянная $3$ отложена в сторону, а к $x$ и $x^2 - 4$ применено правило для произведения: каждый множитель умножаем на дифференциальный коэффициент другого. Затем $x × 2x + x^2 - 4 = 3x^2 - 4$. Если сначала раскрыть скобки, выйдет то же: из $3x^3 - 12x$ получается $9x^2 - 12$.' } } } },
    {
      type: 'widget',
      title: { en: 'Each graph is the slope of the one above', ru: 'Каждый график — наклон графика над ним' },
      caption: { en: 'Thompson\'s examples drawn one under another: $f$, then $f\'$, $f\'\'$ and $f\'\'\'$. The red tangent on each curve has a slope equal to the height of the red dot on the curve below. Where a curve is at its top or bottom, the one below crosses zero.', ru: 'Примеры Томпсона, нарисованные один под другим: $f$, затем $f\'$, $f\'\'$ и $f\'\'\'$. Наклон красной касательной на каждой кривой равен высоте красной точки на кривой под ней. Где кривая достигает вершины или дна, кривая под ней пересекает ноль.' },
      setup(el, api) {
        const sets = {
          p5: { x: [-1.5, 1.5], x0: 0.9, fs: [x => x ** 5, x => 5 * x ** 4, x => 20 * x ** 3, x => 60 * x * x], tex: ['x^5', '5x^4', '20x^3', '60x^2'] },
          poly: { x: [-1.2, 0.8], x0: -0.5, fs: [x => 7 * x ** 4 + 3.5 * x ** 3 - 0.5 * x * x + x - 2, x => 28 * x ** 3 + 10.5 * x * x - x + 1, x => 84 * x * x + 21 * x - 1, x => 168 * x + 21], tex: ['7x^4 + 3.5x^3 - \\tfrac12 x^2 + x - 2', '28x^3 + 10.5x^2 - x + 1', '84x^2 + 21x - 1', '168x + 21'] },
          phi: { x: [-2.6, 2.6], x0: 1.6, fs: [x => 3 * x * (x * x - 4), x => 9 * x * x - 12, x => 18 * x, () => 18], tex: ['3x(x^2 - 4)', '9x^2 - 12', '18x', '18'] },
        };
        const names = ['f', "f′", "f″", "f‴"];
        let s = sets.p5, x0 = s.x0;
        const ranges = () => s.fs.map(fn => {
          let lo = 0, hi = 0;
          for (let i = 0; i <= 200; i++) { const v = fn(s.x[0] + (s.x[1] - s.x[0]) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); }
          if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
          const m = (hi - lo) * 0.12;
          return [lo - m, hi + m];
        });
        let R = ranges();
        const f = api.fig(el, (g, W, H, f) => {
          const padL = 38, padR = 16, top = 8, gap = 10, bottom = 24;
          const ph = (H - top - bottom - gap * 3) / 4;
          const X = x => padL + (x - s.x[0]) / (s.x[1] - s.x[0]) * (W - padL - padR);
          const iX = px => s.x[0] + (px - padL) / (W - padL - padR) * (s.x[1] - s.x[0]);
          const panels = R.map((r, i) => {
            const t0 = top + i * (ph + gap);
            return { t0, Y: y => t0 + (1 - (y - r[0]) / (r[1] - r[0])) * ph };
          });
          const inPlot = f.ptr.in && f.ptr.x >= padL && f.ptr.x <= W - padR && !f.dragging && !f.nearHandle;
          const hx = inPlot ? Math.max(s.x[0], Math.min(s.x[1], iX(f.ptr.x))) : x0;
          const ink = api.css('--ink'), mute = api.css('--mute'), blue = api.css('--accent'), hot = api.css('--hot');
          panels.forEach((p, i) => {
            const ay = p.Y(0);
            api.arrow(g, [padL - 4, ay], [W - padR + 8, ay], ink, 1);
            const ax = X(0);
            api.line(g, [ax, p.t0], [ax, p.t0 + ph], api.alpha(ink, 0.5), 1);
            g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
            for (let x = Math.ceil(s.x[0]); x <= s.x[1] + 1e-9; x += 0.5) { g.moveTo(X(x), ay); g.lineTo(X(x), ay + (Number.isInteger(x) ? 4 : 2.5)); }
            g.stroke();
            if (i === 3) for (let x = Math.ceil(s.x[0]); x <= s.x[1] + 1e-9; x++) if (x) api.text(g, String(x).replace('-', '−'), X(x), H - 10, mute, 'center', 11.5, 400);
            const hov = f.ptr.in && f.ptr.y >= p.t0 && f.ptr.y <= p.t0 + ph;
            const lift = f.anim('p' + i, hov ? 1 : 0);
            api.label(g, names[i], 14, p.t0 + ph / 2, hov ? ink : mute, 'center', 15 + lift);
            g.save(); g.beginPath(); g.rect(padL, p.t0 - 2, W - padL - padR, ph + 4); g.clip();
            g.strokeStyle = blue; g.lineWidth = 2 + 0.6 * lift; g.lineJoin = 'round'; g.beginPath();
            const N = Math.max(80, Math.round(W));
            for (let k = 0; k <= N; k++) { const x = s.x[0] + (s.x[1] - s.x[0]) * k / N, y = p.Y(s.fs[i](x)); if (k) g.lineTo(X(x), y); else g.moveTo(X(x), y); }
            g.stroke();
            const yv = s.fs[i](hx);
            if (i < 3) {
              const sl = s.fs[i + 1](hx), w = (s.x[1] - s.x[0]) * 0.14;
              api.line(g, [X(hx - w), p.Y(yv - w * sl)], [X(hx + w), p.Y(yv + w * sl)], hot, 1.8);
            }
            g.restore();
            if (i > 0) api.circle(g, [X(hx), p.Y(yv)], 4.5, null, hot);
          });
          api.line(g, [X(hx), top], [X(hx), H - bottom], api.alpha(mute, 0.5), 1, [3, 4]);
          const K = [X(x0), panels[0].Y(s.fs[0](x0))];
          const kh = f.anim('k', f.dragging || (!inPlot && api.near(f.ptr, K[0], K[1], 20)) || f.nearHandle ? 1 : 0);
          api.knob(g, K, blue, kh);
          f.K = K; f.iX = iX;
          const v = s.fs.map(fn => fn(hx));
          const fmt = n => (Math.abs(n) < 5e-3 ? '0' : (+n.toFixed(2)).toString()).replace('-', '−');
          readout.innerHTML = `${api.tex('x = ' + hx.toFixed(2))}: &nbsp; ${api.tex('f')} = ${fmt(v[0])}, &nbsp; ${api.tex("f'")} = ${fmt(v[1])}, &nbsp; ${api.tex("f''")} = ${fmt(v[2])}, &nbsp; ${api.tex("f'''")} = ${fmt(v[3])}<br>${api.tex('f(x) = ' + s.tex[0])}, &nbsp; ${api.tex("f'''(x) = " + s.tex[3])}`;
        }, { height: 420 });
        const readout = api.readout(el);
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: px => { x0 = Math.max(s.x[0], Math.min(s.x[1], f.iX(px))); } }] : [], { radius: 22, onEmpty: px => { if (f.iX) x0 = Math.max(s.x[0], Math.min(s.x[1], f.iX(px))); } });
        const c = api.controls(el);
        c.seg({ label: '$f(x)$', options: [['p5', '$x^5$'], ['poly', '$7x^4 + \\dots$'], ['phi', '$3x(x^2-4)$']], value: 'p5', onChange: v => { s = sets[v]; x0 = s.x0; R = ranges(); f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'd2poly',
      q: { en: 'Let $f(x) = 2x^4 - 5x^3 + x$. Find the second derived function $f\'\'(x)$.', ru: 'Пусть $f(x) = 2x^4 - 5x^3 + x$. Найдите вторую производную функцию $f\'\'(x)$.' },
      answer: '24x^2 - 30x',
      placeholder: "f''(x) = …",
      hint: { en: 'First $f\'(x) = 8x^3 - 15x^2 + 1$. Now differentiate that.', ru: 'Сначала $f\'(x) = 8x^3 - 15x^2 + 1$. Теперь продифференцируйте это.' },
      explain: { en: 'The lone $x$ became the constant $1$ at the first step and vanished at the second.', ru: 'Одинокий $x$ на первом шаге стал постоянной $1$, а на втором исчез.' },
    },
    {
      type: 'check', id: 'd2root',
      q: { en: 'A power that never runs out: let $y = \\sqrt{x}$. Find $\\dfrac{d^2y}{dx^2}$.', ru: 'Степень, которая не кончается: пусть $y = \\sqrt{x}$. Найдите $\\dfrac{d^2y}{dx^2}$.' },
      answer: '-1/4 x^(-3/2)',
      placeholder: 'd²y/dx² = …',
      hint: { en: 'Write $\\sqrt{x} = x^{1/2}$. Once: $\\tfrac12 x^{-1/2}$. Then once more.', ru: 'Запишите $\\sqrt{x} = x^{1/2}$. Один раз: $\\tfrac12 x^{-1/2}$. Потом ещё раз.' },
      explain: { en: '$\\tfrac12 \\times (-\\tfrac12)\\, x^{-3/2} = -\\dfrac{1}{4\\sqrt{x^3}}$. Differentiate again and you get $\\tfrac38 x^{-5/2}$, and so on for ever.', ru: '$\\tfrac12 \\times (-\\tfrac12)\\, x^{-3/2} = -\\dfrac{1}{4\\sqrt{x^3}}$. Продифференцируйте ещё — получится $\\tfrac38 x^{-5/2}$, и так без конца.' },
    },
    {
      type: 'exercises', set: 'IV',
      items: {
        1: { answer: '24', placeholder: 'd²y/dx² = …', hint: { en: 'Type the second differential coefficient. The first is $17 + 24x$.', ru: 'Введите второй дифференциальный коэффициент. Первый равен $17 + 24x$.' } },
        2: { answer: '2a(a+1)/(x+a)^3', placeholder: 'd²y/dx² = …', hint: { en: 'Type $\\dfrac{d^2y}{dx^2}$. The first step, by the rule for a quotient, gives $\\dfrac{x^2 + 2ax - a}{(x+a)^2}$; differentiate that as a quotient again and simplify.', ru: 'Введите $\\dfrac{d^2y}{dx^2}$. Первый шаг по правилу для частного даёт $\\dfrac{x^2 + 2ax - a}{(x+a)^2}$; продифференцируйте это снова как частное и упростите.' } },
        3: { answer: '1 + x + x^2/2', placeholder: 'd²y/dx² = …', hint: { en: 'Type $\\dfrac{d^2y}{dx^2}$. Each differentiation knocks off the last term and shifts the others down by one place.', ru: 'Введите $\\dfrac{d^2y}{dx^2}$. Каждое дифференцирование отбрасывает последний член и сдвигает остальные на одно место.' } },
      },
    },
    {
      type: 'quiz',
      q: { en: 'What does $\\dfrac{d^2y}{dx^2}$ mean?', ru: 'Что означает $\\dfrac{d^2y}{dx^2}$?' },
      options: [
        { text: { en: '$\\dfrac{dy}{dx}$ differentiated once more with respect to $x$', ru: '$\\dfrac{dy}{dx}$, продифференцированное по $x$ ещё раз' }, why: '' },
        { text: { en: 'The square of $\\dfrac{dy}{dx}$', ru: 'Квадрат $\\dfrac{dy}{dx}$' }, why: { en: 'For $y = x^2$ the square of $\\dfrac{dy}{dx}$ is $4x^2$, but $\\dfrac{d^2y}{dx^2} = 2$.', ru: 'Для $y = x^2$ квадрат $\\dfrac{dy}{dx}$ равен $4x^2$, а $\\dfrac{d^2y}{dx^2} = 2$.' } },
        { text: { en: '$y$ multiplied by two and then differentiated', ru: '$y$, умноженный на два и затем продифференцированный' }, why: { en: 'The little $2$ counts differentiations; it does not multiply anything.', ru: 'Маленькая $2$ считает дифференцирования, она ничего не умножает.' } },
      ],
      answer: 0,
      explain: { en: 'It is short for $\\dfrac{d\\left(\\frac{dy}{dx}\\right)}{dx}$, the same thing as $f\'\'(x)$.', ru: 'Это сокращение для $\\dfrac{d\\left(\\frac{dy}{dx}\\right)}{dx}$, то же самое, что $f\'\'(x)$.' },
    },
    {
      type: 'quiz',
      q: { en: 'Which of these can you differentiate again and again without ever reaching $0$?', ru: 'Какую из этих функций можно дифференцировать снова и снова, так и не дойдя до $0$?' },
      options: [
        { text: '$y = x^{3/2}$', why: '' },
        { text: '$y = 7x^4 + 3.5x^3$', why: { en: 'Every whole power runs down: this one is $0$ after five differentiations.', ru: 'Любая целая степень сходит на нет: эта функция становится $0$ после пяти дифференцирований.' } },
        { text: '$y = 3x(x^2 - 4)$', why: { en: 'Multiply it out: $3x^3 - 12x$. Four differentiations give $0$.', ru: 'Раскройте скобки: $3x^3 - 12x$. Четыре дифференцирования дают $0$.' } },
      ],
      answer: 0,
      explain: { en: 'The multipliers are $\\tfrac32, \\tfrac12, -\\tfrac12, -\\tfrac32, \\dots$; none of them is $0$, so the ladder never ends.', ru: 'Множители равны $\\tfrac32, \\tfrac12, -\\tfrac12, -\\tfrac32, \\dots$; ни один из них не равен $0$, так что лестница не кончается.' },
    },
  ],
});
}
