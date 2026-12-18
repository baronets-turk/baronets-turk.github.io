{
Course.lesson({
  id: 'ch1', num: 1, label: 'I', chapter: '01', minutes: 5,
  part: { en: 'Beginnings', ru: 'Начала' },
  title: { en: 'To Deliver You from the Preliminary Terrors', ru: 'Избавляем вас от предварительных страхов' },
  summary: { en: 'The two symbols that frighten everyone: $d$ means “a little bit of”, $\\int$ means “the sum of”.', ru: 'Два знака, которых все боятся: $d$ значит «кусочек», $\\int$ значит «сумма».' },
  blocks: [
    { type: 'orig', to: 'b6' },
    {
      type: 'widget',
      title: { en: 'An hour cut into little bits', ru: 'Час, разрезанный на кусочки' },
      caption: { en: 'Each bit is one $dt$. However finely you cut, adding all the bits back together, $\\int dt$, gives the whole hour. Point at a bit to see its size.', ru: 'Каждый кусочек — это одно $dt$. Как мелко ни режь, сложив все кусочки обратно, $\\int dt$, получишь целый час. Наведите на кусочек, чтобы увидеть его размер.' },
      setup(el, api) {
        const steps = [1, 2, 4, 6, 12, 60, 360, 3600];
        const ru = api.lang === 'ru';
        const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many; };
        let k = 4;
        const f = api.fig(el, (g, W, H, f) => {
          const n = steps[k];
          const x0 = 24, x1 = W - 24, y = H * 0.42, bh = Math.min(70, H * 0.3);
          const w = (x1 - x0) / n;
          const hovI = api.inRect(f.ptr, x0, y - 8, x1 - x0, bh + 8) ? Math.min(n - 1, Math.floor((f.ptr.x - x0) / w)) : -1;
          const gapPx = n <= 60 ? 1 : 0;
          const live = n <= 360, G = Math.min(20, 4 + w * 0.2);
          const shift = i => hovI < 0 || i === hovI ? 0 : Math.sign(i - hovI) * G * (1 - Math.pow(0.5, Math.abs(i - hovI)));
          const open = live ? f.anim('open', hovI >= 0 ? 1 : 0) : 0;
          for (let i = 0; i < n; i++) {
            const dx = live ? f.anim('o' + i, shift(i)) : 0;
            g.fillStyle = i % 2 ? api.alpha(api.css('--x'), 0.22) : api.alpha(api.css('--x'), 0.34);
            g.fillRect(x0 + i * w + gapPx + dx, y, Math.max(w - 2 * gapPx, 0.6), bh);
          }
          g.strokeStyle = api.alpha(api.css('--ink'), 1 - open); g.lineWidth = 1.5; g.strokeRect(x0, y, x1 - x0, bh);
          for (let i = 0; i < n; i++) {
            const lift = live ? f.anim('b' + i, i === hovI ? 1 : 0) : (i === hovI ? 1 : 0);
            if (lift < 0.01) continue;
            const grow = 6 * lift, wide = Math.min(3, w * 0.1) * lift;
            const xx = x0 + i * w - wide, ww = Math.max(w, 1) + 2 * wide;
            g.fillStyle = api.css('--card'); g.fillRect(xx, y - grow, ww, bh + 2 * grow);
            g.fillStyle = api.alpha(api.css('--dx'), 0.25 + 0.6 * lift);
            g.fillRect(xx, y - grow, ww, bh + 2 * grow);
            g.strokeStyle = api.alpha(api.css('--dx'), lift); g.lineWidth = 1.5; g.strokeRect(xx, y - grow, ww, bh + 2 * grow);
          }
          const hour = ru ? '1 час' : '1 hour';
          api.text(g, '0', x0, y + bh + 16, api.css('--mute'), 'center', 12);
          api.text(g, hour, x1, y + bh + 16, api.css('--mute'), 'center', 12);
          const secs = 3600 / n;
          const size = secs >= 60 ? `${+(secs / 60).toFixed(2)} ${ru ? 'мин' : 'min'}` : `${+secs.toFixed(2)} ${ru ? 'с' : 's'}`;
          if (hovI >= 0) {
            const cx = x0 + (hovI + 0.5) * w;
            api.text(g, ru ? `кусочек ${hovI + 1} из ${n}:  dt = ${size}` : `bit ${hovI + 1} of ${n}:  dt = ${size}`, Math.max(90, Math.min(W - 90, cx)), y - 26, api.css('--dx'), 'center', 13, 600);
          }
          const bits = ru ? plural(n, 'кусочек', 'кусочка', 'кусочков') : `bit${n > 1 ? 's' : ''}`;
          api.text(g, `${n} ${bits} × ${size} = ${hour}`, W / 2, y + bh + 44, api.css('--ink'), 'center', 15, 600);
        }, { height: 230 });
        const c = api.controls(el);
        c.slider({ label: { en: 'Number of bits', ru: 'Число кусочков' }, min: 0, max: steps.length - 1, step: 1, value: k, format: v => steps[v].toLocaleString(api.lang), onInput: v => { k = v; f.redraw(); } });
      },
    },
    { type: 'orig', to: 'end' },
    {
      type: 'quiz',
      q: { en: 'What does $\\int dx$ mean?', ru: 'Что значит $\\int dx$?' },
      options: [
        { text: { en: 'The sum of all the little bits of $x$, which is the whole of $x$', ru: 'Сумма всех кусочков $x$, то есть весь $x$ целиком' }, why: '' },
        { text: { en: '$d$ multiplied by $x$, then summed', ru: '$d$, умноженное на $x$, а потом сложенное' }, why: { en: '$d$ is not a number to multiply by. $dx$ is one symbol: a little bit of $x$.', ru: '$d$ — не число, на него не умножают. $dx$ — один знак: кусочек $x$.' } },
        { text: { en: 'A very small part of $x$', ru: 'Очень маленькая часть $x$' }, why: { en: 'That is $dx$ alone. The long S in front means “add them all up”.', ru: 'Это просто $dx$. Вытянутая S впереди значит «сложите их все».' } },
      ],
      answer: 0,
      explain: { en: 'The long S is “the sum of”, and $dx$ is a little bit of $x$, so $\\int dx$ adds every little bit back into the whole.', ru: 'Вытянутая S — это «сумма», а $dx$ — кусочек $x$, так что $\\int dx$ складывает все кусочки обратно в целое.' },
    },
  ],
});
}
