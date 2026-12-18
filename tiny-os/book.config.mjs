import verifyBook from './tools/verify-book.mjs';

const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%231b1b1d'/%3E%3Ctext x='16' y='21' font-size='14' font-family='Menlo,monospace' fill='%23ffffff' text-anchor='middle'%3E0x%3C/text%3E%3C/svg%3E`;

export default {
  name: 'os-book',
  port: 8768,
  plugins: ['code'],
  styles: ['src/book.css'],
  watch: ['src', 'lessons', 'img'],
  code: { repo: process.env.TINY_OS_REPO || '../../../android/os' },
  runtime: {
    storageKey: 'phoneos.v1',
    langs: ['en', 'ru'],
    mark: '0x',
    paths: true,
    glossaryJump: true,
    sidebarToc: true,
    figureNumbers: true,
    touchHover: false,
    pdf: { en: 'https://baronets-turk.github.io/tiny-os/os-book.pdf', ru: 'https://baronets-turk.github.io/tiny-os/os-book.ru.pdf' },
    ui: {
      en: {
        book: 'How to write your own OS',
        author: 'An old OnePlus 5 and an OS written from scratch in Rust',
        fullTitle: 'I took my old OnePlus 5 and started writing an operating system for it in Rust, from the first instruction. Each chapter is one step that worked on the real phone: the numbers it showed, the code, and the commands that find the same numbers on another Android phone.',
        bookComplete: 'You have read every chapter so far!',
      },
      ru: {
        book: 'Как написать свою ОС',
        author: 'Старый OnePlus 5 и ОС на Rust с нуля',
        fullTitle: 'Я взял свой старый OnePlus 5 и начал писать для него операционную систему на Rust, с первой инструкции. Каждая глава — один шаг, который заработал на настоящем телефоне: числа, которые он показал, код и команды, которыми те же числа находятся на другом Android-телефоне.',
        bookComplete: 'Вы прочитали все готовые главы!',
      },
    },
  },
  site: {
    url: 'https://baronets-turk.github.io/tiny-os/',
    dir: 'build/site',
    icon: ICON,
    description: {
      en: 'A hobby operating system in Rust for an old OnePlus 5 phone, written step by step, in English and Russian.',
      ru: 'Хобби-ОС на Rust для старого телефона OnePlus 5, шаг за шагом, на русском и английском.',
    },
    glossaryDescription: {
      en: 'The words of the book “How to write your own OS” explained: bootloader, fastboot, device tree, exception level, MMIO and more.',
      ru: 'Термины книги «Как написать свою ОС»: загрузчик, fastboot, дерево устройств, уровень исключений, MMIO и другие.',
    },
  },
  verify: { browser: true },
  check: verifyBook,
};
