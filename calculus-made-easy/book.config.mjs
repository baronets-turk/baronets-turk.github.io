import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import verifyBook, { chapterText } from './tools/verify-book.mjs';

const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231a1916'/%3E%3Ctext x='16' y='24' font-size='22' font-style='italic' font-family='Georgia,serif' fill='%23fbfaf6' text-anchor='middle'%3E%E2%88%AB%3C/text%3E%3C/svg%3E`;
const PDF = 'https://github.com/baronets-turk/calculus-made-easy/releases/download/pdf/calculus-made-easy';

export default {
  name: 'calculus-made-easy',
  port: 8767,
  plugins: ['math'],
  scripts: ['src/orig.js', 'src/side.js'],
  styles: ['src/book.css'],
  watch: ['src', 'lessons', 'text'],
  runtime: {
    storageKey: 'calcmadeeasy.v1',
    langs: ['en', 'ru'],
    mark: '∫',
    paths: true,
    autotermBlocks: false,
    pdf: { en: PDF + '.pdf', ru: PDF + '.ru.pdf' },
    ui: {
      en: {
        book: 'Calculus Made Easy',
        author: 'Silvanus P. Thompson',
        fullTitle: 'Being a very-simplest introduction to those beautiful methods of reckoning which are generally called by the terrifying names of the Differential Calculus and the Integral Calculus.',
        epigraph: 'What one fool can do, another can.', epigraphSrc: '(Ancient Simian Proverb.)',
        solvedCount: 'exercises and questions solved',
      },
      ru: {
        book: 'Математический анализ — это просто',
        author: 'Сильванус Ф. Томпсон',
        fullTitle: 'Самое простейшее введение в те прекрасные способы счёта, которые обычно называют устрашающими именами дифференциального и интегрального исчисления.',
        epigraph: 'Что может сделать один дурак, может и другой.', epigraphSrc: '(Древняя обезьянья пословица.)',
        solvedCount: 'упражнений и вопросов решено',
      },
    },
  },
  site: {
    url: 'https://baronets-turk.github.io/calculus-made-easy/',
    dir: '.',
    icon: ICON,
    analytics: 'G-FY6FBKZJ1B',
    verification: 'D7VQWYTaBgmdngYfN_KKd0q25vsst70jBnUuf95q4PQ',
    author: 'Silvanus P. Thompson',
    published: '1914',
    description: {
      en: 'Silvanus P. Thompson\'s Calculus Made Easy (1914), the whole book with figures you can move, exercises that check your answers, a glossary and a Russian translation.',
      ru: 'Книга Сильвануса Томпсона «Математический анализ — это просто» (1914) целиком на русском: рисунки, которые можно двигать, упражнения с проверкой ответов и словарь терминов.',
    },
    glossaryDescription: {
      en: 'The old and new terms of Calculus Made Easy explained: differential coefficient, increment, the ε of 1914 and more.',
      ru: 'Старые и новые термины книги «Математический анализ — это просто»: дифференциальный коэффициент, приращение, ε 1914 года и другие.',
    },
  },
  verify: { browser: false, types: ['orig', 'exercises'] },
  /** Thompson's text of every chapter in every language, and the original figure scans the chapters still show. */
  build({ lessons, root, langs }) {
    const chapters = [...new Set(lessons.map(l => l.chapter).filter(Boolean))];
    const calls = [];
    for (const lang of langs) for (const key of chapters) {
      const tx = chapterText(root, lang, key);
      if (tx) calls.push(`Course.text(${JSON.stringify(key)},${JSON.stringify(lang)},${JSON.stringify(tx)});`);
    }
    const images = new Set();
    for (const l of lessons) {
      const tx = chapterText(root, 'en', l.chapter);
      if (!tx) continue;
      const hidden = new Set(l.blocks.filter(b => b.type === 'orig').flatMap(b => [...(b.skip || []), ...Object.keys(b.figs || {})]));
      tx.blocks.filter(b => b.kind === 'fig' && !hidden.has(b.id)).forEach(b => images.add(b.src));
    }
    const img = [...images].map(name => {
      const p = join(root, 'figs', 'orig', name);
      return existsSync(p) ? `Course.image(${JSON.stringify(name)},"data:image/png;base64,${readFileSync(p).toString('base64')}");` : '';
    });
    return calls.join('\n') + '\n' + img.join('\n');
  },
  check: verifyBook,
};
