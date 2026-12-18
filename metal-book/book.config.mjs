import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import verifyBook from './tools/verify-book.mjs';

const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231b1b1d'/%3E%3Ctext x='16' y='22' font-size='15' font-weight='600' font-family='Georgia,serif' fill='%23ffffff' text-anchor='middle'%3ECu%3C/text%3E%3C/svg%3E`;
const URL = 'https://baronets-turk.github.io/metal-book/';

/** Pages at the addresses of the old static site (ch1.html, ru/ch1.html, ru/index.html is the engine's own) that send the reader to the same chapter on the new one. */
function redirects(root) {
  const page = (to, rel) => `<!doctype html>
<html><head><meta charset="utf-8"><title>Redirect</title>
<link rel="canonical" href="${URL}${to}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${rel}">
<script>location.replace('${rel}' + location.hash);</script>
</head><body><a href="${rel}">${URL}${to}</a></body></html>
`;
  for (const n of [1, 2, 3, 4]) {
    writeFileSync(join(root, `ch${n}.html`), page(`en/ch${n}/`, `en/ch${n}/`));
    if (!existsSync(join(root, 'ru'))) mkdirSync(join(root, 'ru'));
    writeFileSync(join(root, 'ru', `ch${n}.html`), page(`ru/ch${n}/`, `ch${n}/`));
  }
}

export default {
  name: 'metal-book',
  port: 8766,
  plugins: [],
  scripts: ['src/places.js', 'src/mb.js', 'src/ch1.js', 'src/ch2.js', 'src/ch3.js', 'src/ch4.js', 'src/metal.js', 'src/feedback.js'],
  styles: ['src/book.css'],
  watch: ['src', 'lessons'],
  runtime: {
    storageKey: 'metalbook.v1',
    langs: ['en', 'ru'],
    mark: 'Cu',
    paths: true,
    sidebarToc: true,
    autotermBlocks: false,
    ui: {
      en: {
        book: 'Metal: from nugget to single crystal',
        author: 'An interactive textbook',
        fullTitle: 'For ten thousand years, people have been learning to work metal. This book follows their discoveries and the changes inside the metal. Each chapter begins with something people noticed. Then we try their method, explore what they thought was happening, and look inside to see what really happens.',
      },
      ru: {
        book: 'Металл: от самородка до монокристалла',
        author: 'Интерактивный учебник',
        fullTitle: 'Десять тысяч лет люди учатся работать с металлом. Эта книга рассказывает об их открытиях и о переменах внутри металла. Каждая глава начинается с того, что люди заметили. Затем мы пробуем их приём, разбираем их представления и смотрим внутрь, чтобы понять, что происходит на самом деле.',
      },
    },
  },
  site: {
    url: URL,
    dir: '.',
    icon: ICON,
  },
  verify: { types: ['intro', 'sub', 'photo', 'sources'] },
  build({ root }) {
    redirects(root);
    return '';
  },
  check: verifyBook,
};
