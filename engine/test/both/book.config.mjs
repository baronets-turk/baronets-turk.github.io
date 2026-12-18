export default {
  name: "both",
  port: 8770,
  plugins: ["math","code"],
  styles: ['src/book.css'],
  watch: ['src', 'lessons', 'img'],
  runtime: {
    storageKey: "both.v1",
    langs: ['en', 'ru'],
    mark: "∫",
    paths: true,
    pdf: { en: "build/both.pdf", ru: "build/both.ru.pdf" },
    ui: {
      en: { book: "Test book", author: '', fullTitle: "Test book: an interactive book." },
      ru: { book: "Тестовая книга", author: '', fullTitle: "Тестовая книга: интерактивная книга." },
    },
  },
  site: {
    url: "https://example.github.io/both/",
    dir: 'build/site',
    description: { en: "Test book: an interactive book in English and Russian.", ru: "Тестовая книга: интерактивная книга на русском и английском." },
    glossaryDescription: { en: "The words of Test book explained.", ru: "Термины книги «Тестовая книга»." },
  },
  verify: { browser: true },
};
