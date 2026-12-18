{
Course.glossary({
  'integrating factor': { term: { ru: 'интегрирующий множитель' }, en: 'A factor that turns an expression $M\\,dx + N\\,dy$ which is not an exact differential into one that is. In Example 4 it is $2x$.', ru: 'Множитель, превращающий выражение $M\\,dx + N\\,dy$, которое не является полным дифференциалом, в полный дифференциал. В примере 4 это $2x$.' },
  'exact differential': { term: { ru: 'полный дифференциал' }, en: 'An expression $M\\,dx + N\\,dy$ that is the whole growth $dU$ of some single function $U(x, y)$. The test: $\\dfrac{\\partial M}{\\partial y} = \\dfrac{\\partial N}{\\partial x}$.', ru: 'Выражение $M\\,dx + N\\,dy$, которое есть полное приращение $dU$ какой-то одной функции $U(x, y)$. Проверка: $\\dfrac{\\partial M}{\\partial y} = \\dfrac{\\partial N}{\\partial x}$.' },
  'electromotive force': { term: { ru: 'электродвижущая сила' }, en: 'The old name for the voltage that drives a current round a circuit, measured in volts.', ru: 'Напряжение источника, которое гонит ток по цепи; измеряется в вольтах.' },
  'self-induction': { term: { ru: 'самоиндукция' }, en: 'A coil\'s opposition to any change of the current through it. Its coefficient is now called the <b>inductance</b>, measured in henries.', ru: 'Противодействие катушки любому изменению тока в ней. Её коэффициент называют <b>индуктивностью</b> и измеряют в генри.' },
});
Course.autoterm([
  [{ en: /integrating factor/, ru: /интегрирующ\p{L}* множител\p{L}*/u }, 'integrating factor'],
  [{ en: /exact differential/, ru: /полн\p{L}* дифференциал\p{L}*/u }, 'exact differential'],
  [{ en: /electromotive force/, ru: /электродвижущ\p{L}* сил\p{L}*/u }, 'electromotive force'],
  [{ en: /self-induction/, ru: /самоиндукци\p{L}*/u }, 'self-induction'],
]);

const ico21 = body => `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;

Course.lesson({
  id: 'ch21', num: 21, label: 'XXI', chapter: '21', minutes: 35,
  part: { en: 'Integrating', ru: 'Интегрирование' },
  title: { en: 'Finding some Solutions', ru: 'Находим решения' },
  summary: { en: 'Separate the $dy$ from the $dx$ and integrate: die-away curves, growth to a limit, alternating currents, swinging springs and travelling waves.', ru: 'Разлучите $dy$ и $dx$ и проинтегрируйте: кривые затухания, рост до предела, переменный ток, колебания пружины и бегущие волны.' },
  blocks: [
    { type: 'orig', to: 'b17', key: { b9: { en: 'Die-away solution', ru: 'Решение-затухание' }, b16: { en: 'Growth to a limit', ru: 'Рост до предела' } }, tips: {
      b7: { tex: "\\[ y = C \\epsilon^{-\\frac{a}{b} x}, \\]", html: {
        en: '“Delogarizing” means undoing the logarithm. Move $\\log_\\epsilon C$ to the left: $\\log_\\epsilon y - \\log_\\epsilon C = \\log_\\epsilon \\frac{y}{C} = -\\frac{a}{b}x$. A logarithm to base $\\epsilon$ equal to $-\\frac{a}{b}x$ means $\\frac{y}{C} = \\epsilon^{-\\frac{a}{b}x}$.',
        ru: '«Снять логарифм» значит проделать обратное действие. Перенесём $\\log_\\epsilon C$ влево: $\\log_\\epsilon y - \\log_\\epsilon C = \\log_\\epsilon \\frac{y}{C} = -\\frac{a}{b}x$. А если логарифм по основанию $\\epsilon$ равен $-\\frac{a}{b}x$, то $\\frac{y}{C} = \\epsilon^{-\\frac{a}{b}x}$.',
      } },
      b12: { tex: "\\begin{align*} b\\frac{dy}{dx} &amp;= g -ay; \\\\ \\frac{dy}{dx} &amp;= \\frac{a}{b}\\left(\\frac{g}{a}-y\\right); \\\\ \\frac{dy}{y-\\dfrac{g}{a}} &amp;= -\\frac{a}{b}\\, dx. \\end{align*}", html: {
        en: 'Step by step: divide by $b$ and take $\\frac{a}{b}$ outside, \\[ \\frac{g - ay}{b} = \\frac{a}{b}\\Bigl(\\frac{g}{a} - y\\Bigr); \\] then turn the bracket round, $\\frac{g}{a} - y = -\\bigl(y - \\frac{g}{a}\\bigr)$, divide both sides by $y - \\frac{g}{a}$ and multiply by $dx$.',
        ru: 'По шагам: делим на $b$ и выносим $\\frac{a}{b}$ за скобку, \\[ \\frac{g - ay}{b} = \\frac{a}{b}\\Bigl(\\frac{g}{a} - y\\Bigr); \\] затем переворачиваем скобку, $\\frac{g}{a} - y = -\\bigl(y - \\frac{g}{a}\\bigr)$, делим обе части на $y - \\frac{g}{a}$ и умножаем на $dx$.',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'Every starting value, one law', ru: 'Любое начальное значение, один закон' },
      caption: { en: 'The equation $ay + b\\dfrac{dy}{dx} = g$ fixes the slope at every point: the grey dashes show it. The slope is $\\dfrac{a}{b}\\left(\\dfrac{g}{a} - y\\right)$, so every solution heads for the red line $y = \\dfrac{g}{a}$, faster the further away it is. Set$\\dfrac{g}{a} = 0$ to get the die-away curve of Example 1. Point at the curve to see its slope.', ru: 'Уравнение $ay + b\\dfrac{dy}{dx} = g$ задаёт наклон в каждой точке: его показывают серые чёрточки. Наклон равен $\\dfrac{a}{b}\\left(\\dfrac{g}{a} - y\\right)$, поэтому каждое решение стремится к красной прямой $y = \\dfrac{g}{a}$, и тем быстрее, чем дальше от неё. Поставьте$\\dfrac{g}{a} = 0$ — получится кривая затухания из примера 1. Наведите на кривую, чтобы увидеть её наклон.' },
      setup(el, api) {
        let k = 0.8, L = 2.5, y0 = 0.4;
        const sol = x => L + (y0 - L) * Math.exp(-k * x);
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 6], y: [-0.6, 4.4], pad: { l: 40, r: 16, t: 16, b: 30 } });
          const sx = P.X(1) - P.X(0), sy = P.Y(0) - P.Y(1);
          g.strokeStyle = api.alpha(api.css('--mute'), 0.45); g.lineWidth = 1.2; g.beginPath();
          for (let x = 0.4; x < 6; x += 0.55) for (let y = -0.3; y < 4.3; y += 0.5) {
            const s = k * (L - y), dxp = sx, dyp = -s * sy, n = Math.hypot(dxp, dyp), l = 6;
            g.moveTo(P.X(x) - dxp / n * l, P.Y(y) - dyp / n * l); g.lineTo(P.X(x) + dxp / n * l, P.Y(y) + dyp / n * l);
          }
          g.stroke();
          P.grid(g, { dx: 1, dy: 1, xl: 'x', yl: 'y' });
          api.line(g, [P.X(0), P.Y(L)], [P.X(6), P.Y(L)], api.css('--hot'), 1.5, [6, 4]);
          api.text(g, 'g/a', P.X(6) - 4, P.Y(L) - 11, api.css('--hot'), 'right', 12.5, 600);
          P.clip(g);
          P.curve(g, sol, api.css('--accent'), 2.4);
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const hx = Math.max(0, P.iX(f.ptr.x)), hy = sol(hx), s = k * (L - hy);
            const a = f.anim('ghost', 1);
            g.globalAlpha = a;
            api.line(g, [P.X(hx - 0.6), P.Y(hy - 0.6 * s)], [P.X(hx + 0.6), P.Y(hy + 0.6 * s)], api.css('--hot'), 2);
            api.circle(g, [P.X(hx), P.Y(hy)], 4, null, api.css('--hot'));
            g.globalAlpha = 1;
            api.text(g, `${api.L({ en: 'slope', ru: 'наклон' })} ${s.toFixed(2)}`, P.X(hx), P.Y(hy) + (s > 0 ? 18 : -18), api.css('--hot'), 'center', 12);
          } else f.anim('ghost', 0);
          g.restore();
          const K = [P.X(0), P.Y(y0)];
          const hot = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          api.label(g, 'y₀', K[0] + 16, K[1] - 12, api.css('--accent'), 'left', 14);
          f.P = P; f.K = K;
          readout.innerHTML = `${api.tex(`y = ${L.toFixed(2)} + (${y0.toFixed(2)} - ${L.toFixed(2)})\\,\\epsilon^{-${k.toFixed(2)}x}`)} &nbsp;&nbsp; ${api.L({ en: 'at', ru: 'при' })} ${api.tex('x = 3')}: ${api.tex('y')} = <b>${sol(3).toFixed(3)}</b>`;
        }, { height: 330 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { y0 = Math.max(-0.4, Math.min(4.2, f.P.iY(py))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: '$\\dfrac{a}{b}$', min: 0.2, max: 2, step: 0.05, value: k, format: v => v.toFixed(2), onInput: v => { k = v; f.redraw(); } });
        c.slider({ label: '$\\dfrac{g}{a}$', min: 0, max: 3.5, step: 0.05, value: L, format: v => v.toFixed(2), onInput: v => { L = v; f.redraw(); } });
      },
    },
    {
      type: 'check', id: 'tea',
      q: { en: 'Tea cools at a rate proportional to how much hotter it is than the room: $\\dfrac{dT}{dt} = -k\\,(T - 20)$, which is Example 2 with $y = T$. A cup at $80^\\circ$ has cooled to $50^\\circ$ after $10$ minutes. What is its temperature after $20$ minutes?', ru: 'Чай остывает со скоростью, пропорциональной тому, насколько он горячее комнаты: $\\dfrac{dT}{dt} = -k\\,(T - 20)$, то есть пример 2 с $y = T$. Чашка при $80^\\circ$ остыла до $50^\\circ$ за $10$ минут. Какой будет её температура через $20$ минут?' },
      answer: 35,
      hint: { en: 'The solution is $T = 20 + 60\\,\\epsilon^{-kt}$. The excess over the room halved in $10$ minutes ($60 \\to 30$); it halves again in the next $10$.', ru: 'Решение: $T = 20 + 60\\,\\epsilon^{-kt}$. Превышение над комнатой за $10$ минут уменьшилось вдвое ($60 \\to 30$); за следующие $10$ оно снова уменьшится вдвое.' },
      explain: { en: 'The excess goes $60 \\to 30 \\to 15$, so $T = 20 + 15 = 35^\\circ$. A die-away curve loses the same fraction in each equal step of time.', ru: 'Превышение идёт $60 \\to 30 \\to 15$, так что $T = 20 + 15 = 35^\\circ$. Кривая затухания теряет одну и ту же долю за каждый равный промежуток времени.' },
    },
    {
      type: 'check', id: 'coil',
      q: { en: 'A coil with self-induction $b = 2$ and resistance $a = 4$ is switched on to a steady $g = 12$ volts, so its current obeys $ay + b\\dfrac{dy}{dt} = g$ and starts at $y = 0$. The current rises towards $\\dfrac{g}{a} = 3$ amperes. After how many seconds does it reach half of that?', ru: 'Катушку с самоиндукцией $b = 2$ и сопротивлением $a = 4$ подключили к постоянным $g = 12$ вольтам, так что её ток подчиняется уравнению $ay + b\\dfrac{dy}{dt} = g$ и начинается с $y = 0$. Ток растёт к $\\dfrac{g}{a} = 3$ амперам. Через сколько секунд он достигнет половины этого?' },
      answer: Math.log(2) / 2,
      printAnswer: '$\\tfrac12 \\log_\\epsilon 2 \\approx 0.347$',
      hint: { en: 'By the solution above, $y = 3\\left(1 - \\epsilon^{-2t}\\right)$. Half means $\\epsilon^{-2t} = \\tfrac12$. Type $\\log_\\epsilon$ as <code>ln</code>.', ru: 'По решению выше $y = 3\\left(1 - \\epsilon^{-2t}\\right)$. Половина — значит $\\epsilon^{-2t} = \\tfrac12$. Набирайте $\\log_\\epsilon$ как <code>ln</code>.' },
      explain: { en: '$2t = \\log_\\epsilon 2$, so $t = \\tfrac12\\log_\\epsilon 2 \\approx 0.35$ second.', ru: '$2t = \\log_\\epsilon 2$, так что $t = \\tfrac12\\log_\\epsilon 2 \\approx 0.35$ секунды.' },
    },
    { type: 'orig', to: 'b29', tips: {
      b28: { tex: "\\[ y = g \\frac{\\sin(2 \\pi nt - \\phi)}{\\sqrt{a^2 + 4 \\pi^2 n^2 b^2}}, \\]", html: {
        en: 'Two steps. Draw a right-angled triangle with the side $a$ next to the angle $\\phi$ and the side $2\\pi nb$ opposite it: then $\\tan\\phi = \\frac{2\\pi nb}{a}$, and the long side is $\\sqrt{a^2 + 4\\pi^2n^2b^2}$, which gives $\\sin\\phi$ and $\\cos\\phi$. Dividing the top and bottom of $y$ by that long side brings them in. Then the school formula $\\sin(A - B) = \\sin A\\cos B - \\cos A\\sin B$, with $A = 2\\pi nt$ and $B = \\phi$, folds the top into $\\sin(2\\pi nt - \\phi)$.',
        ru: 'Два шага. Нарисуйте прямоугольный треугольник: катет $a$ прилежит к углу $\\phi$, катет $2\\pi nb$ лежит против него. Тогда $\\tan\\phi = \\frac{2\\pi nb}{a}$, а гипотенуза равна $\\sqrt{a^2 + 4\\pi^2n^2b^2}$; отсюда и $\\sin\\phi$, и $\\cos\\phi$. Разделив числитель и знаменатель $y$ на эту гипотенузу, мы их и вводим. Затем школьная формула $\\sin(A - B) = \\sin A\\cos B - \\cos A\\sin B$ при $A = 2\\pi nt$ и $B = \\phi$ сворачивает числитель в $\\sin(2\\pi nt - \\phi)$.',
      } },
    } },
    {
      type: 'widget',
      title: { en: 'The current lags behind the voltage', ru: 'Ток отстаёт от напряжения' },
      caption: { en: 'Grey: the electromotive force $g\\sin 2\\pi nt$. Blue: the current $y = g\\dfrac{\\sin(2\\pi nt - \\phi)}{\\sqrt{a^2 + 4\\pi^2n^2b^2}}$. More self-induction $b$ makes the current smaller and pushes its peaks later; the red gap is the lag. Switch to “switching on” to see the full solution [A] starting from $y = 0$: the extra term $C\\epsilon^{-\\frac{a}{b}t}$ dies out, as Thompson says, and leaves the steady swing.', ru: 'Серая кривая — электродвижущая сила $g\\sin 2\\pi nt$. Синяя — ток $y = g\\dfrac{\\sin(2\\pi nt - \\phi)}{\\sqrt{a^2 + 4\\pi^2n^2b^2}}$. Чем больше самоиндукция $b$, тем меньше ток и тем позже его пики; красный промежуток — это запаздывание. Включите «включение тока», чтобы увидеть полное решение [A], начинающееся с $y = 0$: лишний член $C\\epsilon^{-\\frac{a}{b}t}$ затухает, как и говорит Томпсон, и остаются установившиеся колебания.' },
      setup(el, api) {
        let a = 1.5, b = 0.25, start = false;
        const gV = 2, n = 1;
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [0, 3], y: [-2.5, 2.5], pad: { l: 40, r: 16, t: 16, b: 30 } });
          const w = 2 * Math.PI * n, Z = Math.sqrt(a * a + w * w * b * b), phi = Math.atan2(w * b, a), I = gV / Z;
          const C = b > 1e-6 ? gV * Math.sin(phi) / Z : 0;
          const emf = t => gV * Math.sin(w * t);
          const cur = t => I * Math.sin(w * t - phi) + (start && b > 1e-6 ? C * Math.exp(-a * t / b) : 0);
          const tp = P.inside(f.ptr) ? P.iX(f.ptr.x) : -1;
          const dE = tp >= 0 ? Math.abs(P.Y(emf(tp)) - f.ptr.y) : 1e9, dI = tp >= 0 ? Math.abs(P.Y(cur(tp)) - f.ptr.y) : 1e9;
          const hE = f.anim('e', dE < 10 && dE <= dI ? 1 : 0), hI = f.anim('i', dI < 10 && dI < dE ? 1 : 0);
          P.grid(g, { dx: 0.5, dy: 1, xl: 't', yl: '' });
          P.curve(g, emf, api.css('--mute'), 1.6 + hE);
          P.curve(g, cur, api.css('--accent'), 2.4 + hI);
          const t1 = 1.25, t2 = t1 + phi / w;
          if (phi > 0.01) {
            api.line(g, [P.X(t1), P.Y(gV)], [P.X(t1), P.Y(0)], api.alpha(api.css('--mute'), 0.8), 1, [3, 3]);
            api.line(g, [P.X(t2), P.Y(I)], [P.X(t2), P.Y(0)], api.alpha(api.css('--accent'), 0.8), 1, [3, 3]);
            api.line(g, [P.X(t1), P.Y(-0.25)], [P.X(t2), P.Y(-0.25)], api.css('--hot'), 3);
            api.text(g, 'φ', (P.X(t1) + P.X(t2)) / 2, P.Y(-0.25) + 14, api.css('--hot'), 'center', 13, 600);
          }
          if (hE > 0.5) api.text(g, api.L({ en: 'voltage', ru: 'напряжение' }), f.ptr.x + 10, f.ptr.y - 14, api.css('--mute'), 'left', 12, 600);
          if (hI > 0.5) api.text(g, api.L({ en: 'current', ru: 'ток' }), f.ptr.x + 10, f.ptr.y - 14, api.css('--accent'), 'left', 12, 600);
          readout.innerHTML = `${api.tex('\\tan\\phi = \\dfrac{2\\pi nb}{a}')}: ${api.tex('\\phi')} = <b>${(phi * 180 / Math.PI).toFixed(1)}°</b> &nbsp; ${api.L({ en: 'current amplitude', ru: 'амплитуда тока' })} ${api.tex('\\dfrac{g}{\\sqrt{a^2 + 4\\pi^2n^2b^2}}')} = <b>${I.toFixed(3)}</b> &nbsp; (${api.tex('g = 2,\\ n = 1')})`;
        }, { height: 300 });
        const readout = api.readout(el);
        const c = api.controls(el);
        c.slider({ label: { en: 'Resistance $a$', ru: 'Сопротивление $a$' }, min: 1, max: 4, step: 0.05, value: a, format: v => v.toFixed(2), onInput: v => { a = v; f.redraw(); } });
        c.slider({ label: { en: 'Self-induction $b$', ru: 'Самоиндукция $b$' }, min: 0, max: 0.6, step: 0.01, value: b, format: v => v.toFixed(2), onInput: v => { b = v; f.redraw(); } });
        api.toggle(f, {
          options: [
            [false, ico21('<path d="M1.5 9 C3.5 2 6 2 8 9 S12.5 16 14.5 9 S16.5 4 17 5"/>'), { en: 'Steady swing', ru: 'Установившиеся колебания' }],
            [true, ico21('<path d="M1.5 15 L1.5 9 C4 9 5 3 8 6 S12 14 14.5 9 S16.5 5 17 6"/>'), { en: 'Switching on', ru: 'Включение тока' }],
          ],
          value: false, onChange: v => { start = v; f.redraw(); },
        });
      },
    },
    {
      type: 'quiz',
      q: { en: 'In the circuit of Example 3, what happens to the lag $\\phi$ if there is no self-induction at all ($b = 0$)?', ru: 'Что происходит с запаздыванием $\\phi$ в цепи примера 3, если самоиндукции нет совсем ($b = 0$)?' },
      options: [
        { text: { en: 'It is zero: the current keeps step with the voltage', ru: 'Оно равно нулю: ток идёт в ногу с напряжением' }, why: '' },
        { text: { en: 'It becomes a quarter of a period', ru: 'Оно становится равным четверти периода' }, why: { en: 'That is the other extreme, when the resistance $a$ is tiny compared with $2\\pi nb$.', ru: 'Это другая крайность — когда сопротивление $a$ ничтожно по сравнению с $2\\pi nb$.' } },
        { text: { en: 'It depends on the resistance $a$', ru: 'Оно зависит от сопротивления $a$' }, why: { en: 'With $b = 0$, $\\tan\\phi = \\dfrac{0}{a} = 0$ whatever $a$ is.', ru: 'При $b = 0$ $\\tan\\phi = \\dfrac{0}{a} = 0$, каково бы ни было $a$.' } },
      ],
      answer: 0,
      explain: { en: '$\\tan\\phi = \\dfrac{2\\pi nb}{a} = 0$, so $\\phi = 0$ and $y = \\dfrac{g}{a}\\sin 2\\pi nt$: plain Ohm\'s law. Set $b$ to $0$ in the figure.', ru: '$\\tan\\phi = \\dfrac{2\\pi nb}{a} = 0$, значит, $\\phi = 0$ и $y = \\dfrac{g}{a}\\sin 2\\pi nt$ — обычный закон Ома. Поставьте $b = 0$ на рисунке.' },
    },
    { type: 'orig', to: 'b36', notes: { b32: {
      en: 'Here $\\dfrac{dM}{dy}$ means differentiating $M$ with respect to $y$ while $x$ is held fixed: the partial coefficient $\\dfrac{\\partial M}{\\partial y}$. The test is now written $\\dfrac{\\partial M}{\\partial y} = \\dfrac{\\partial N}{\\partial x}$.',
      ru: 'Здесь $\\dfrac{dM}{dy}$ означает дифференцирование $M$ по $y$ при неизменном $x$, то есть частный коэффициент $\\dfrac{\\partial M}{\\partial y}$. Сейчас проверку записывают как $\\dfrac{\\partial M}{\\partial y} = \\dfrac{\\partial N}{\\partial x}$.',
    } } },
    {
      type: 'quiz',
      q: { en: 'Which of these is an exact differential?', ru: 'Что из этого — полный дифференциал?' },
      options: [
        { text: '$(2xy + 1)\\,dx + x^2\\,dy$', why: '' },
        { text: '$(1 + 3xy)\\,dx + x^2\\,dy$', why: { en: 'Thompson\'s own example: $\\dfrac{\\partial}{\\partial y}(1 + 3xy) = 3x$ but $\\dfrac{\\partial}{\\partial x}(x^2) = 2x$.', ru: 'Это собственный пример Томпсона: $\\dfrac{\\partial}{\\partial y}(1 + 3xy) = 3x$, а $\\dfrac{\\partial}{\\partial x}(x^2) = 2x$.' } },
        { text: '$y\\,dx - x\\,dy$', why: { en: '$\\dfrac{\\partial y}{\\partial y} = 1$ but $\\dfrac{\\partial(-x)}{\\partial x} = -1$.', ru: '$\\dfrac{\\partial y}{\\partial y} = 1$, а $\\dfrac{\\partial(-x)}{\\partial x} = -1$.' } },
      ],
      answer: 0,
      explain: { en: '$\\dfrac{\\partial}{\\partial y}(2xy + 1) = 2x = \\dfrac{\\partial}{\\partial x}(x^2)$. It is the growth of $U = x^2y + x$.', ru: '$\\dfrac{\\partial}{\\partial y}(2xy + 1) = 2x = \\dfrac{\\partial}{\\partial x}(x^2)$. Это приращение функции $U = x^2y + x$.' },
    },
    { type: 'orig', to: 'b52', tips: {
      b48: { tex: {
        en: "\\[ \\text{Now}\\; \\qquad ( y + \\sqrt{y^2 + c^2} ) × ( -y + \\sqrt{y^2 + c^2} ) = c^2 ; \\\\ \\text{whence}\\; \\qquad -y + \\sqrt{y^2 + c^2} = \\dfrac{c^2}{C} \\epsilon^{-nx}. \\tag*{(2)} \\]",
        ru: "\\[ \\text{Далее}\\; \\qquad ( y + \\sqrt{y^2 + c^2} ) × ( -y + \\sqrt{y^2 + c^2} ) = c^2 ; \\\\ \\text{откуда}\\; \\qquad -y + \\sqrt{y^2 + c^2} = \\dfrac{c^2}{C} \\epsilon^{-nx}. \\tag*{(2)} \\]",
      }, html: {
        en: 'This is the difference of two squares, $(p + q)(q - p) = q^2 - p^2$: \\[ \\bigl(\\sqrt{y^2 + c^2}\\bigr)^2 - y^2 = y^2 + c^2 - y^2 = c^2. \\] So the second bracket is $c^2$ divided by the first, and the first is $C\\epsilon^{nx}$ by (1): $\\frac{c^2}{C\\epsilon^{nx}} = \\frac{c^2}{C}\\epsilon^{-nx}$.',
        ru: 'Это разность квадратов, $(p + q)(q - p) = q^2 - p^2$: \\[ \\bigl(\\sqrt{y^2 + c^2}\\bigr)^2 - y^2 = y^2 + c^2 - y^2 = c^2. \\] Значит, вторая скобка равна $c^2$, делённому на первую, а первая по (1) равна $C\\epsilon^{nx}$: $\\frac{c^2}{C\\epsilon^{nx}} = \\frac{c^2}{C}\\epsilon^{-nx}$.',
      } },
    }, notes: {
      b41: { en: 'Two misprints here: $2x^2y\\dfrac{dy}{dt}$ should read $2n^2y\\dfrac{dy}{dt}$, and the first square root should be $\\dfrac{dy}{dt} = n\\sqrt{C^2 - y^2}$, as the formula after it uses.', ru: 'Здесь две опечатки: вместо $2x^2y\\dfrac{dy}{dt}$ должно быть $2n^2y\\dfrac{dy}{dt}$, а первый корень должен быть $\\dfrac{dy}{dt} = n\\sqrt{C^2 - y^2}$, как и в следующей за ним формуле.' },
      b46: { en: 'As in Example 5, $2x^2y\\dfrac{dy}{dx}$ is a misprint for $2n^2y\\dfrac{dy}{dx}$.', ru: 'Как и в примере 5, $2x^2y\\dfrac{dy}{dx}$ — опечатка, должно быть $2n^2y\\dfrac{dy}{dx}$.' },
      b49: { en: '“Grows logarithmically” should be “grows exponentially”: $\\epsilon^{nx}$ grows faster and faster.', ru: '«Растёт логарифмически» следует читать «растёт экспоненциально»: $\\epsilon^{nx}$ растёт всё быстрее и быстрее.' },
      b51: { en: 'The square root should cover both terms: $n = \\sqrt{\\dfrac{a^2}{4b^2} - \\dfrac{g}{b}}$. When the quantity under it is negative, the exponentials turn into sines and cosines: the figure below shows both cases.', ru: 'Корень должен покрывать оба члена: $n = \\sqrt{\\dfrac{a^2}{4b^2} - \\dfrac{g}{b}}$. Когда подкоренное выражение отрицательно, экспоненты превращаются в синусы и косинусы; на рисунке ниже показаны оба случая.' },
    } },
    {
      type: 'widget',
      title: { en: 'A spring with friction: Examples 5, 6 and 7 in one', ru: 'Пружина с трением: примеры 5, 6 и 7 сразу' },
      caption: { en: 'The solution of $b\\dfrac{d^2y}{dt^2} + a\\dfrac{dy}{dt} + gy = 0$ with $b = 1$, $g = 16$, let go from rest at height $y_0$. With little friction $a$, the quantity $n^2 = \\dfrac{a^2}{4b^2} - \\dfrac{g}{b}$ is negative and $y$ swings like the sine of Example 5, inside the dying envelope $\\epsilon^{-mt}$ (dashed). Make $a$ larger than $8$ and $n^2$ turns positive: two exponentials, as in Example 6, and $y$ creeps back without swinging.', ru: 'Решение уравнения $b\\dfrac{d^2y}{dt^2} + a\\dfrac{dy}{dt} + gy = 0$ при $b = 1$, $g = 16$, когда груз отпускают без толчка с высоты $y_0$. При малом трении $a$ величина $n^2 = \\dfrac{a^2}{4b^2} - \\dfrac{g}{b}$ отрицательна, и $y$ колеблется, как синус из примера 5, внутри затухающей огибающей $\\epsilon^{-mt}$ (пунктир). Сделайте $a$ больше $8$ — и $n^2$ станет положительным: две экспоненты, как в примере 6, и $y$ возвращается ползком, без колебаний.' },
      setup(el, api) {
        let a = 1.5, y0 = 1;
        const gk = 16;
        const make = () => {
          const m = a / 2, d = m * m - gk;
          if (d > 1e-9) { const n = Math.sqrt(d), A = (n + m) / (2 * n), B = (n - m) / (2 * n); return { m, d, y: t => y0 * Math.exp(-m * t) * (A * Math.exp(n * t) + B * Math.exp(-n * t)), R: 0 }; }
          if (d < -1e-9) { const w = Math.sqrt(-d); return { m, d, y: t => y0 * Math.exp(-m * t) * (Math.cos(w * t) + m / w * Math.sin(w * t)), R: y0 * Math.sqrt(1 + m * m / (w * w)) }; }
          return { m, d, y: t => y0 * Math.exp(-m * t) * (1 + m * t), R: 0 };
        };
        const f = api.fig(el, (g, W, H, f) => {
          const s = make();
          const P = api.plot(f, { x: [0, 5], y: [-1.6, 1.6], pad: { l: 40, r: 16, t: 16, b: 30 } });
          P.grid(g, { dx: 1, dy: 0.5, xl: 't', yl: 'y' });
          P.clip(g);
          if (s.R) {
            P.curve(g, t => s.R * Math.exp(-s.m * t), api.alpha(api.css('--mute'), 0.8), 1.2);
            P.curve(g, t => -s.R * Math.exp(-s.m * t), api.alpha(api.css('--mute'), 0.8), 1.2);
          }
          P.curve(g, s.y, api.css('--accent'), 2.4);
          if (P.inside(f.ptr) && !f.dragging && !f.nearHandle) {
            const ht = Math.max(0, P.iX(f.ptr.x)), hy = s.y(ht);
            const al = f.anim('ghost', 1);
            g.globalAlpha = al;
            api.line(g, [P.X(ht), P.Y(0)], [P.X(ht), P.Y(hy)], api.css('--hot'), 2);
            api.circle(g, [P.X(ht), P.Y(hy)], 4, null, api.css('--hot'));
            g.globalAlpha = 1;
            api.text(g, `y = ${hy.toFixed(3)}`, P.X(ht) + 8, P.Y(hy) + (hy >= 0 ? -14 : 14), api.css('--hot'), 'left', 12);
          } else f.anim('ghost', 0);
          g.restore();
          const K = [P.X(0), P.Y(y0)];
          const hot = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, K, api.css('--accent'), hot);
          f.P = P; f.K = K;
          const kind = s.d < -1e-9
            ? api.L({ en: 'negative: it swings (Example 5 kind)', ru: 'отрицательно: колебания (как в примере 5)' })
            : s.d > 1e-9 ? api.L({ en: 'positive: two exponentials, no swing (Example 6 kind)', ru: 'положительно: две экспоненты, без колебаний (как в примере 6)' })
            : api.L({ en: 'zero: the fastest return without a swing', ru: 'нуль: самое быстрое возвращение без колебаний' });
          readout.innerHTML = `${api.tex('m = \\dfrac{a}{2b}')} = ${s.m.toFixed(2)} &nbsp; ${api.tex('n^2 = m^2 - \\dfrac{g}{b}')} = <b>${s.d.toFixed(2)}</b> &nbsp; ${kind}`;
        }, { height: 300 });
        const readout = api.readout(el);
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: (px, py) => { y0 = Math.max(-1.4, Math.min(1.4, f.P.iY(py))); } }] : [], { radius: 22 });
        const c = api.controls(el);
        c.slider({ label: { en: 'Friction $a$', ru: 'Трение $a$' }, min: 0, max: 14, step: 0.1, value: a, format: v => v.toFixed(1), onInput: v => { a = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'b56' },
    {
      type: 'widget',
      title: { en: 'A wave that keeps its shape: $y = f(x - at)$', ru: 'Волна, сохраняющая форму: $y = f(x - at)$' },
      caption: { en: 'The dashed curve is the wave at $t = 0$; the blue one is the same shape at time $t$, moved along by $at$. The height that was at $x_0$ (red point) turns up at $x_0 + at$.', ru: 'Пунктирная кривая — волна при $t = 0$; синяя — та же форма в момент $t$, сдвинутая на $at$. Высота, которая была в точке $x_0$ (красная точка), оказывается в точке $x_0 + at$.' },
      setup(el, api) {
        let t = 2, sp = 1;
        const x0 = -0.25;
        const shape = s => Math.exp(-3 * s * s) + 0.5 * Math.exp(-6 * (s - 0.7) * (s - 0.7));
        const f = api.fig(el, (g, W, H, f) => {
          const P = api.plot(f, { x: [-1.2, 7.5], y: [-0.3, 1.7], pad: { l: 40, r: 16, t: 16, b: 30 } });
          P.grid(g, { dx: 1, dy: 0.5, xl: 'x', yl: 'y' });
          g.setLineDash([5, 4]);
          P.curve(g, shape, api.alpha(api.css('--mute'), 0.9), 1.4);
          g.setLineDash([]);
          const hov = P.inside(f.ptr) && Math.abs(P.Y(shape(P.iX(f.ptr.x) - sp * t)) - f.ptr.y) < 12 && !f.dragging;
          const hw = f.anim('w', hov ? 1 : 0);
          P.curve(g, x => shape(x - sp * t), api.css('--accent'), 2.4 + hw);
          const y0 = shape(x0), x1 = x0 + sp * t;
          api.circle(g, [P.X(x0), P.Y(y0)], 4, api.css('--hot'), api.css('--bg'), 1.6);
          if (sp * t > 0.15) api.arrow(g, [P.X(x0) + 6, P.Y(y0)], [P.X(x1) - 10, P.Y(y0)], api.alpha(api.css('--hot'), 0.8), 1.5);
          if (sp * t > 0.6) api.label(g, 'at', (P.X(x0) + P.X(x1)) / 2, P.Y(y0) - 12, api.css('--hot'), 'center', 14);
          api.label(g, 'x₀', P.X(x0), P.Y(0) + 14, api.css('--hot'), 'center', 13);
          const K = [P.X(x1), P.Y(y0)];
          const hot = f.anim('k', f.dragging || f.nearHandle ? 1 : 0);
          api.knob(g, K, api.css('--hot'), hot);
          f.P = P; f.K = K;
          readout.innerHTML = `${api.tex('t = ' + t.toFixed(2))}, ${api.tex('a = ' + sp)}: &nbsp; ${api.L({ en: 'the height', ru: 'высота' })} ${api.tex('y = ' + y0.toFixed(3))} ${api.L({ en: 'that was at', ru: 'бывшая в точке' })} ${api.tex('x_0 = ' + x0)} ${api.L({ en: 'is now at', ru: 'теперь в точке' })} ${api.tex('x_0 + at')} = <b>${x1.toFixed(2)}</b>`;
        }, { height: 280 });
        const readout = api.readout(el);
        let sl;
        api.drag(f, () => f.P ? [{ x: f.K[0], y: f.K[1], set: px => { t = Math.max(0, Math.min(6, (f.P.iX(px) - x0) / sp)); sl.set(t); } }] : [], { radius: 22 });
        const c = api.controls(el);
        sl = c.slider({ label: '$t$', min: 0, max: 6, step: 0.01, value: t, format: v => v.toFixed(2), onInput: v => { t = v; f.redraw(); } });
        c.seg({ label: { en: 'Speed $a$', ru: 'Скорость $a$' }, options: [[0.5, '0.5'], [1, '1'], [1.25, '1.25']], value: 1, onChange: v => { sp = v; t = Math.min(t, 6); f.redraw(); } });
      },
    },
    {
      type: 'quiz',
      q: { en: 'A wave on a long rope is $y = f(x + 3t)$. Which way does it travel, and how fast?', ru: 'Волна на длинной верёвке задана как $y = f(x + 3t)$. В какую сторону и с какой скоростью она бежит?' },
      options: [
        { text: { en: 'Towards smaller $x$, at speed $3$', ru: 'В сторону меньших $x$ со скоростью $3$' }, why: '' },
        { text: { en: 'Towards larger $x$, at speed $3$', ru: 'В сторону больших $x$ со скоростью $3$' }, why: { en: 'That is $f(x - 3t)$. Here the value at $x_0$ appears later at $x_0 - 3(t_1 - t_0)$.', ru: 'Это $f(x - 3t)$. Здесь значение из точки $x_0$ появится позже в точке $x_0 - 3(t_1 - t_0)$.' } },
        { text: { en: 'It does not travel; it only grows', ru: 'Она никуда не бежит, а только растёт' }, why: { en: 'Its shape never changes: only where it stands.', ru: 'Её форма вообще не меняется — меняется лишь положение.' } },
      ],
      answer: 0,
      explain: { en: 'For $x + 3t$ to keep the same value as $t$ grows, $x$ must shrink by $3$ for each unit of time. That is the $F(x + at)$ part of Thompson\'s general solution.', ru: 'Чтобы $x + 3t$ сохраняло значение при росте $t$, $x$ должен уменьшаться на $3$ за каждую единицу времени. Это часть $F(x + at)$ общего решения Томпсона.' },
    },
    { type: 'orig', to: 'end' },
  ],
});
}
