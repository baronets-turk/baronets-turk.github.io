import { config, langs, ui, Ls } from './load.mjs';

const S = config.site;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const LOCALE = Object.assign({ en: 'en_GB', ru: 'ru_RU' }, S.locale || {});
/** The site's base URL with a trailing slash ('' when the book sets none). */
export const SITE_URL = S.url ? S.url.replace(/\/?$/, '/') : '';
/** Path of a page under SITE_URL: '' for the first language's home, 'ru/' for another home, 'en/ch5/' for a chapter, 'en/glossary/' for the glossary. */
export const pagePath = (lang, id) => id ? `${lang}/${id}/` : lang === langs[0] ? '' : `${lang}/`;
/** The book's name in a language. */
export const bookName = lang => ui('book', lang) || config.name;
/** The home page's <title> in a language: the `homeTitle` UI string, else the book's name. */
export const homeTitle = lang => ui('homeTitle', lang) || bookName(lang);
/** The home page's description in a language. */
export const homeDescription = lang => Ls(S.description, lang) || ui('fullTitle', lang) || bookName(lang);
const analytics = id => /^GTM-/.test(id)
  ? `<script>if(/\\.github\\.io$/.test(location.hostname)){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtm.js?id=${id}';document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());}</script>`
  : `<script>if(/\\.github\\.io$/.test(location.hostname)){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtag/js?id=${id}';document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${id}');}</script>`;

/** Structured data (schema.org) for a page: the Book on a home page, a Chapter of it on a chapter page, the glossary as a DefinedTermSet. */
export function structured({ lang, id, title, lesson }) {
  const url = SITE_URL + pagePath(lang, id);
  const book = { '@type': 'Book', name: bookName(lang), inLanguage: lang, url: SITE_URL + pagePath(lang) };
  if (S.author) book.author = { '@type': 'Person', name: S.author };
  if (S.published) book.datePublished = S.published;
  if (S.structured) Object.assign(book, S.structured);
  if (!id) return Object.assign({ '@context': 'https://schema.org' }, book, { url });
  if (id === 'glossary') return { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: title, inLanguage: lang, url, isPartOf: book };
  const ch = { '@context': 'https://schema.org', '@type': 'Chapter', name: Ls(lesson.title, lang), headline: title, inLanguage: lang, url, isPartOf: book };
  if (lesson.num !== undefined) ch.position = lesson.num;
  return ch;
}

/** On the published site, a page in the first language sends a reader whose browser is set to another of the book's languages to the same page in that language, until the reader picks a language with the button. Never the other way, so crawlers (English browsers) still see every page. */
function langRedirect(lang, id) {
  if (lang !== langs[0] || langs.length < 2) return '';
  const to = Object.fromEntries(langs.slice(1).map(l => [l, SITE_URL + pagePath(l, id)]));
  const key = JSON.stringify(config.runtime.storageKey + '.langChosen');
  return `<script>try{if(location.hostname===${JSON.stringify(new URL(SITE_URL).hostname)}&&!localStorage.getItem(${key})){var u=${JSON.stringify(to)}[(navigator.language||'').slice(0,2).toLowerCase()];if(u)location.replace(u+location.hash)}}catch(e){}</script>\n`;
}

/** The <head> tags that search engines and link previews read: title, description, canonical address, language versions, Open Graph, Twitter card, structured data. */
export function seoHead({ lang, id, title, description, home, lesson }) {
  const icon = S.icon ? `\n<link rel="icon" href="${S.icon}">` : '';
  if (!SITE_URL) return `<title>${esc(title)}</title>\n<meta name="description" content="${esc(description)}">${icon}`;
  const url = SITE_URL + pagePath(lang, id);
  const alt = langs.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE_URL + pagePath(l, id)}">`).join('\n');
  const ld = `\n<script type="application/ld+json">${JSON.stringify(structured({ lang, id, title, lesson }))}</script>`;
  return `${langRedirect(lang, id)}<title>${esc(title)}</title>
${S.analytics ? analytics(S.analytics) + '\n' : ''}${S.verification ? `<meta name="google-site-verification" content="${esc(S.verification)}">\n` : ''}<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${alt}
<link rel="alternate" hreflang="x-default" href="${SITE_URL + pagePath(langs[0], id)}">
<meta property="og:type" content="${home ? 'book' : 'article'}">
<meta property="og:site_name" content="${esc(bookName(lang))}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}assets/og.png">
<meta property="og:locale" content="${LOCALE[lang] || lang}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">${icon}${ld}`;
}
