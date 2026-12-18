export default {
  name: "plain",
  port: 8770,
  plugins: [],
  styles: ['src/book.css'],
  watch: ['src', 'lessons', 'img'],
  runtime: {
    storageKey: "plain.v1",
    langs: ['en', 'ru'],
    mark: "§",
    paths: true,
    pdf: { en: "build/plain.pdf", ru: "build/plain.ru.pdf" },
    ui: {
      en: { book: "Plain book", author: '', fullTitle: "Plain book: an interactive book." },
      ru: { book: "Простая книга", author: '', fullTitle: "Простая книга: интерактивная книга." },
    },
  },
  site: {
    url: '',
    dir: 'build/site',
    description: { en: "Plain book: an interactive book in English and Russian.", ru: "Простая книга: интерактивная книга на русском и английском." },
    glossaryDescription: { en: "The words of Plain book explained.", ru: "Термины книги «Простая книга»." },
  },
  verify: { browser: true },
};
