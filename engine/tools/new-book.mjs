import { mkdirSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const engineDir = resolve(fileURLToPath(import.meta.url), '..', '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const dir = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!dir) {
  console.log('Usage: node tools/new-book.mjs <dir> [--plugins math,code] [--title "English title|Русское название"] [--url https://you.github.io/name/] [--port 8770] [--engine <git url or path>] [--no-git]');
  process.exit(1);
}
const root = resolve(dir);
if (existsSync(root) && readdirSync(root).length) { console.error(`${root} is not empty`); process.exit(1); }
const name = basename(root).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const plugins = (opt('plugins', '') || '').split(',').map(s => s.trim()).filter(Boolean);
for (const p of plugins) if (!existsSync(join(engineDir, 'plugins', p))) { console.error(`unknown plug-in ${p}; there are: ${readdirSync(join(engineDir, 'plugins')).join(', ')}`); process.exit(1); }
const [titleEn, titleRu] = (opt('title', `${name}|${name}`)).split('|');
const port = +opt('port', 8770);
const url = opt('url', '');
const J = x => JSON.stringify(x);
const files = {};

files['book.config.mjs'] = `export default {
  name: ${J(name)},
  port: ${port},
  plugins: ${J(plugins)},
  styles: ['src/book.css'],
  watch: ['src', 'lessons', 'img'],
  runtime: {
    storageKey: ${J(name + '.v1')},
    langs: ['en', 'ru'],
    mark: ${J(plugins.includes('math') ? '∫' : plugins.includes('code') ? '{}' : '§')},
    paths: true,
    pdf: { en: ${J(`build/${name}.pdf`)}, ru: ${J(`build/${name}.ru.pdf`)} },
    ui: {
      en: { book: ${J(titleEn)}, author: '', fullTitle: ${J(`${titleEn}: an interactive book.`)} },
      ru: { book: ${J(titleRu || titleEn)}, author: '', fullTitle: ${J(`${titleRu || titleEn}: интерактивная книга.`)} },
    },
  },
  site: {
    ${url ? `url: ${J(url)},` : `url: '',`}
    dir: 'build/site',
    description: { en: ${J(`${titleEn}: an interactive book in English and Russian.`)}, ru: ${J(`${titleRu || titleEn}: интерактивная книга на русском и английском.`)} },
    glossaryDescription: { en: ${J(`The words of ${titleEn} explained.`)}, ru: ${J(`Термины книги «${titleRu || titleEn}».`)} },
  },
  verify: { browser: true },
};
`;

const mathBlocks = plugins.includes('math') ? `
    { type: 'text', html: { en: '<p>Formulas are written in TeX between dollar signs: the area of a square of side $x$ is $x^2$.</p>', ru: '<p>Формулы пишутся на TeX между знаками доллара: площадь квадрата со стороной $x$ равна $x^2$.</p>' } },
    { type: 'check', id: 'area', q: { en: 'The area of a square of side $2x$?', ru: 'Площадь квадрата со стороной $2x$?' }, answer: '4x^2' },` : '';
const codeBlocks = plugins.includes('code') ? `
    { type: 'code', lang: 'sh', code: '$ make dev', title: { en: 'Start the dev server', ru: 'Запустить сервер разработки' }, notes: { 1: { en: 'Builds the book and reloads the page on every change.', ru: 'Собирает книгу и перезагружает страницу при каждом изменении.' } } },` : '';
files['lessons/00-start.js'] = `{
Course.glossary({
  'chapter': { term: { en: 'chapter', ru: 'глава' }, en: 'One page of the book: a lesson file in <b>lessons/</b>. Each chapter has an id, a number and blocks.', ru: 'Одна страница книги: файл урока в <b>lessons/</b>. У каждой главы есть id, номер и блоки.' },
});
Course.autoterm([
  [{ en: /\\bchapter\\b/i, ru: /глав\\p{L}*/iu }, 'chapter'],
]);

Course.lesson({
  id: 'ch1', num: 1, label: '1', minutes: 5,
  part: { en: 'Start', ru: 'Начало' },
  title: { en: 'The first chapter', ru: 'Первая глава' },
  summary: { en: 'What a chapter is made of.', ru: 'Из чего состоит глава.' },
  blocks: [
    { type: 'text', html: { en: '<p>This chapter is a sample. Replace its blocks with your own; the engine README lists every block type.</p>', ru: '<p>Эта глава — образец. Замените её блоки своими; все типы блоков перечислены в README движка.</p>' } },
    { type: 'h', id: 'blocks', text: { en: 'A chapter is a list of blocks', ru: 'Глава — это список блоков' } },
    { type: 'key', label: { en: 'The rule', ru: 'Правило' }, html: { en: '<p>Every reader-visible string is { en, ru }.</p>', ru: '<p>Каждая строка, которую видит читатель, — это { en, ru }.</p>' } },${mathBlocks}${codeBlocks}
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
`;
files['src/book.css'] = '';
files['Makefile'] = `PORT ?= ${port}

help:
\t@$(MAKE) -s engine-help

include engine/book.mk
`;
files['package.json'] = JSON.stringify({ name, type: 'module', private: true, devDependencies: Object.assign({ 'playwright-core': '^1.66.0' }, plugins.includes('math') ? { katex: '^0.19.1' } : {}) }, null, 2) + '\n';
files['.gitignore'] = 'node_modules/\nbuild/\n.DS_Store\n';

for (const [f, text] of Object.entries(files)) { mkdirSync(join(root, f, '..'), { recursive: true }); writeFileSync(join(root, f), text); }
mkdirSync(join(root, 'img'), { recursive: true });
if (!args.includes('--no-git')) {
  execFileSync('git', ['init', '-q', '-b', 'main'], { cwd: root });
  execFileSync('git', ['-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', opt('engine', engineDir), 'engine'], { cwd: root, stdio: 'inherit' });
}
console.log(`Created ${root} with plug-ins: ${plugins.join(', ') || 'none'}.\nNext: cd ${dir} && bun install && make build && make verify && make dev`);
