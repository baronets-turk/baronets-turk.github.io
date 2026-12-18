{
Course.lesson({
  id: 'table', num: 23, label: '', chapter: 'table', minutes: 5,
  part: { en: 'Afterword', ru: 'Послесловие' },
  title: { en: 'Table of Standard Forms', ru: 'Таблица стандартных форм' },
  summary: { en: 'Thompson\'s farewell passport: common functions in the middle, their differential coefficients on the left, their integrals on the right.', ru: 'Прощальный паспорт от Томпсона: частые функции посередине, их дифференциальные коэффициенты слева, интегралы справа.' },
  blocks: [
    { type: 'orig', to: 'end', notes: { b1: {
      en: 'Notation of 1914: $\\epsilon$ is the number now written $e$, $\\log_\\epsilon x$ is $\\ln x$, and cotan is $\\cot$. Three rows near the end are misprinted. The differential coefficients of $\\sin^2 ax$ and $\\cos^2 ax$ are $a\\sin 2ax$ and $-a\\sin 2ax$ (not $2a$). The last column for $\\sin mx\\cdot\\sin nx$ repeats the function itself, $\\tfrac12\\cos(m-n)x - \\tfrac12\\cos(m+n)x$; its integral is $\\dfrac{\\sin(m-n)x}{2(m-n)} - \\dfrac{\\sin(m+n)x}{2(m+n)} + C$.',
      ru: 'Обозначения 1914 года: $\\epsilon$ — это число, которое теперь пишут как $e$, $\\log_\\epsilon x$ — это $\\ln x$, а cotan — это $\\operatorname{ctg}$. В трёх строках ближе к концу опечатки. Дифференциальные коэффициенты $\\sin^2 ax$ и $\\cos^2 ax$ равны $a\\sin 2ax$ и $-a\\sin 2ax$ (а не $2a$). В последнем столбце для $\\sin mx\\cdot\\sin nx$ повторена сама функция, $\\tfrac12\\cos(m-n)x - \\tfrac12\\cos(m+n)x$; её интеграл равен $\\dfrac{\\sin(m-n)x}{2(m-n)} - \\dfrac{\\sin(m+n)x}{2(m+n)} + C$.',
    } } },
    {
      type: 'widget',
      title: { en: 'Three columns, three curves', ru: 'Три столбца — три кривые' },
      caption: {
        en: 'Pick a row of the table. The middle curve is the function $y$; above it is its integral $\\int y\\,dx$ (drawn with $C = 0$; any other $C$ only lifts it), below it the differential coefficient $\\dfrac{dy}{dx}$. The red tangent on each curve is as steep as the curve below it is high at the red dot. Reading down the figure is differentiating, reading up is integrating.',
        ru: 'Выберите строку таблицы. Средняя кривая — функция $y$; над ней её интеграл $\\int y\\,dx$ (нарисован при $C = 0$; любая другая $C$ лишь поднимает его), под ней дифференциальный коэффициент $\\dfrac{dy}{dx}$. Красная касательная на каждой кривой так же крута, как высока кривая под ней у красной точки. Читать рисунок сверху вниз — значит дифференцировать, снизу вверх — интегрировать.',
      },
      setup(el, api) {
        const E = Math.exp, LN = Math.log;
        const rows = {
          sq: { x: [-2, 2], x0: 1, fs: [x => x ** 3 / 3, x => x * x, x => 2 * x], tex: ['\\tfrac13 x^3', 'x^2', '2x'] },
          sqrt: { x: [0.1, 4], x0: 1.5, fs: [x => 2 / 3 * x ** 1.5, x => Math.sqrt(x), x => 0.5 / Math.sqrt(x)], tex: ['\\tfrac23 x^{3/2}', '\\sqrt{x}', '\\dfrac{1}{2\\sqrt{x}}'] },
          inv: { x: [0.3, 4], x0: 1, fs: [LN, x => 1 / x, x => -1 / (x * x)], tex: ['\\log_\\epsilon x', '\\dfrac1x', '-\\dfrac{1}{x^2}'] },
          exp: { x: [-2, 1.5], x0: 0.5, fs: [E, E, E], tex: ['\\epsilon^x', '\\epsilon^x', '\\epsilon^x'] },
          nexp: { x: [-1.5, 2], x0: 0.5, fs: [x => -E(-x), x => E(-x), x => -E(-x)], tex: ['-\\epsilon^{-x}', '\\epsilon^{-x}', '-\\epsilon^{-x}'] },
          log: { x: [0.2, 4], x0: 2, fs: [x => x * LN(x) - x, LN, x => 1 / x], tex: ['x(\\log_\\epsilon x - 1)', '\\log_\\epsilon x', '\\dfrac1x'] },
          sin: { x: [0, 2 * Math.PI], x0: 1, fs: [x => -Math.cos(x), Math.sin, Math.cos], tex: ['-\\cos x', '\\sin x', '\\cos x'] },
          cos: { x: [0, 2 * Math.PI], x0: 1, fs: [Math.sin, Math.cos, x => -Math.sin(x)], tex: ['\\sin x', '\\cos x', '-\\sin x'] },
        };
        const names = ['∫y dx', 'y', 'dy/dx'];
        let s = rows.sq, x0 = s.x0;
        const ranges = () => s.fs.map(fn => {
          let lo = 0, hi = 0;
          for (let i = 0; i <= 200; i++) { const v = fn(s.x[0] + (s.x[1] - s.x[0]) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); }
          const m = (hi - lo) * 0.12;
          return [lo - m, hi + m];
        });
        let R = ranges();
        const f = api.fig(el, (g, W, H, f) => {
          const padL = 52, padR = 16, top = 8, gap = 12, bottom = 24;
          const ph = (H - top - bottom - gap * 2) / 3;
          const X = x => padL + (x - s.x[0]) / (s.x[1] - s.x[0]) * (W - padL - padR);
          const iX = px => s.x[0] + (px - padL) / (W - padL - padR) * (s.x[1] - s.x[0]);
          const panels = R.map((r, i) => { const t0 = top + i * (ph + gap); return { t0, Y: y => t0 + (1 - (y - r[0]) / (r[1] - r[0])) * ph }; });
          const inPlot = f.ptr.in && f.ptr.x >= padL && f.ptr.x <= W - padR && !f.dragging && !f.nearHandle;
          const hx = inPlot ? Math.max(s.x[0], Math.min(s.x[1], iX(f.ptr.x))) : x0;
          const ink = api.css('--ink'), mute = api.css('--mute'), blue = api.css('--accent'), hot = api.css('--hot');
          panels.forEach((p, i) => {
            const ay = Math.max(p.t0, Math.min(p.t0 + ph, p.Y(0)));
            api.arrow(g, [padL - 4, ay], [W - padR + 8, ay], ink, 1);
            if (s.x[0] <= 0) api.line(g, [X(0), p.t0], [X(0), p.t0 + ph], api.alpha(ink, 0.5), 1);
            g.strokeStyle = ink; g.lineWidth = 1; g.beginPath();
            for (let x = Math.ceil(s.x[0]); x <= s.x[1] + 1e-9; x++) { g.moveTo(X(x), ay); g.lineTo(X(x), ay + 4); }
            g.stroke();
            if (i === 2) for (let x = Math.ceil(s.x[0]); x <= s.x[1] + 1e-9; x++) if (x) api.text(g, String(x).replace('-', '−'), X(x), H - 10, mute, 'center', 11.5, 400);
            const hov = f.ptr.in && f.ptr.y >= p.t0 && f.ptr.y <= p.t0 + ph;
            const lift = f.anim('p' + i, hov ? 1 : 0);
            api.label(g, names[i], 4, p.t0 + ph / 2, hov ? ink : mute, 'left', 14 + lift);
            g.save(); g.beginPath(); g.rect(padL, p.t0 - 2, W - padL - padR, ph + 4); g.clip();
            g.strokeStyle = blue; g.lineWidth = 2 + 0.6 * lift; g.lineJoin = 'round'; g.beginPath();
            const N = Math.max(80, Math.round(W));
            for (let k = 0; k <= N; k++) { const x = s.x[0] + (s.x[1] - s.x[0]) * k / N, y = p.Y(s.fs[i](x)); if (k) g.lineTo(X(x), y); else g.moveTo(X(x), y); }
            g.stroke();
            const yv = s.fs[i](hx);
            if (i < 2) {
              const sl = s.fs[i + 1](hx), w = (s.x[1] - s.x[0]) * 0.14;
              api.line(g, [X(hx - w), p.Y(yv - w * sl)], [X(hx + w), p.Y(yv + w * sl)], hot, 1.8);
            }
            g.restore();
            if (i > 0) api.circle(g, [X(hx), p.Y(yv)], 4.5, null, hot);
          });
          api.line(g, [X(hx), top], [X(hx), H - bottom], api.alpha(mute, 0.5), 1, [3, 4]);
          const K = [X(x0), panels[1].Y(s.fs[1](x0))];
          api.knob(g, K, blue, f.anim('k', f.dragging || (!inPlot && api.near(f.ptr, K[0], K[1], 20)) || f.nearHandle ? 1 : 0));
          f.K = K; f.iX = iX;
          const v = s.fs.map(fn => fn(hx));
          const fmt = n => (Math.abs(n) < 5e-3 ? '0' : (+n.toFixed(2)).toString()).replace('-', '−');
          readout.innerHTML = `${api.tex('x = ' + hx.toFixed(2))}: &nbsp; ${api.tex('\\int y\\,dx = ' + s.tex[0])} = ${fmt(v[0])}, &nbsp; ${api.tex('y = ' + s.tex[1])} = <b>${fmt(v[1])}</b>, &nbsp; ${api.tex('\\dfrac{dy}{dx} = ' + s.tex[2])} = ${fmt(v[2])}`;
        }, { height: 420 });
        const readout = api.readout(el);
        const setX = px => { if (f.iX) x0 = Math.max(s.x[0], Math.min(s.x[1], f.iX(px))); };
        api.drag(f, () => f.K ? [{ x: f.K[0], y: f.K[1], set: setX }] : [], { radius: 22, onEmpty: setX });
        const c = api.controls(el);
        const groups = [];
        const pick = v => { s = rows[v]; x0 = s.x0; R = ranges(); groups.forEach(gr => gr.set(v)); f.redraw(); };
        groups.push(c.seg({ label: { en: 'Powers', ru: 'Степени' }, options: [['sq', '$x^2$'], ['sqrt', '$\\sqrt{x}$'], ['inv', '$x^{-1}$']], value: 'sq', onChange: pick }));
        groups.push(c.seg({ label: { en: '$\\epsilon$ and logarithms', ru: '$\\epsilon$ и логарифмы' }, options: [['exp', '$\\epsilon^x$'], ['nexp', '$\\epsilon^{-x}$'], ['log', '$\\log_\\epsilon x$']], value: 'sq', onChange: pick }));
        groups.push(c.seg({ label: { en: 'Waves', ru: 'Волны' }, options: [['sin', '$\\sin x$'], ['cos', '$\\cos x$']], value: 'sq', onChange: pick }));
      },
    },
  ],
});
}
