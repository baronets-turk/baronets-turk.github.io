{
Course.glossary({
  'chapter': { term: { en: 'chapter', ru: 'глава' }, en: 'One page of the book: a lesson file in <b>lessons/</b>. Each chapter has an id, a number and blocks.', ru: 'Одна страница книги: файл урока в <b>lessons/</b>. У каждой главы есть id, номер и блоки.' },
});
Course.autoterm([
  [{ en: /\bchapter\b/i, ru: /глав\p{L}*/iu }, 'chapter'],
]);

Course.lesson({
  id: 'ch1', num: 1, label: '1', minutes: 5,
  part: { en: 'Start', ru: 'Начало' },
  title: { en: 'The first chapter', ru: 'Первая глава' },
  summary: { en: 'What a chapter is made of.', ru: 'Из чего состоит глава.' },
  blocks: [
    { type: 'text', html: { en: '<p>This chapter is a sample. Replace its blocks with your own; the engine README lists every block type.</p>', ru: '<p>Эта глава — образец. Замените её блоки своими; все типы блоков перечислены в README движка.</p>' } },
    { type: 'h', id: 'blocks', text: { en: 'A chapter is a list of blocks', ru: 'Глава — это список блоков' } },
    { type: 'key', label: { en: 'The rule', ru: 'Правило' }, html: { en: '<p>Every reader-visible string is { en, ru }.</p>', ru: '<p>Каждая строка, которую видит читатель, — это { en, ru }.</p>' } },
    { type: 'text', html: { en: '<p>Formulas are written in TeX between dollar signs: the area of a square of side $x$ is $x^2$.</p>', ru: '<p>Формулы пишутся на TeX между знаками доллара: площадь квадрата со стороной $x$ равна $x^2$.</p>' } },
    { type: 'check', id: 'area', q: { en: 'The area of a square of side $2x$?', ru: 'Площадь квадрата со стороной $2x$?' }, answer: '4x^2' },
    { type: 'code', lang: 'sh', code: '$ make dev', title: { en: 'Start the dev server', ru: 'Запустить сервер разработки' }, notes: { 1: { en: 'Builds the book and reloads the page on every change.', ru: 'Собирает книгу и перезагружает страницу при каждом изменении.' } } },
    { type: 'widget', title: { en: 'A figure', ru: 'Рисунок' }, caption: { en: 'Point at the circle.', ru: 'Наведите на круг.' }, setup(el, api) {
      api.fig(el, (g, W, H, f) => {
        const k = f.anim('c', api.near(f.ptr, W / 2, H / 2, 40) ? 1 : 0);
        api.circle(g, [W / 2, H / 2], 30 + 4 * k, api.css('--accent'), api.alpha(api.css('--hot'), 0.15 * k));
      }, { height: 160 });
    } },
    { type: 'details', kind: 'more', title: { en: 'More detail', ru: 'Подробнее' }, blocks: [
      { type: 'text', html: { en: '<p>Spoilers are collapsed on screen and open in print.</p>', ru: '<p>Спойлеры свёрнуты на экране и раскрыты в печати.</p>' } },
    ] },
    { type: 'quiz', id: 'q1', q: { en: 'Where do chapters live?', ru: 'Где лежат главы?' }, options: [{ en: 'In lessons/', ru: 'В lessons/' }, { en: 'In engine/', ru: 'В engine/' }], answer: 0, explain: { en: 'The engine is shared; the book owns its lessons.', ru: 'Движок общий, а уроки принадлежат книге.' } },
  ],
});
}
