export const SITE_URL = 'https://baronets-turk.github.io/light-by-hand/';
export const BOOK = 'Light by Hand';
export const HOME_TITLE = 'Light by Hand: learn 3D rendering by writing a path tracer';
export const HOME_DESCRIPTION = 'A free interactive course: learn 3D rendering from zero by writing a physically based path tracer yourself, right in the browser. Math, physics and code, one small step at a time.';
export const GLOSSARY_DESCRIPTION = 'Every term of the Light by Hand rendering course explained in plain words: rays, radiance, BRDF, importance sampling, path tracing and more.';

const GTM_ID = 'GTM-M6NPD649';
const ANALYTICS = `<script>if(/\\.github\\.io$/.test(location.hostname)){var g=document.createElement('script');g.async=true;g.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';document.head.appendChild(g);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());}</script>`;
const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3CradialGradient id='g' cx='.38' cy='.35' r='.7'%3E%3Cstop offset='0' stop-color='%23ffd2a8'/%3E%3Cstop offset='.45' stop-color='%23f26b21'/%3E%3Cstop offset='1' stop-color='%23a33a08'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='16' cy='16' r='13' fill='url(%23g)'/%3E%3C/svg%3E`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Path of a page under SITE_URL: '' for the home, 'lessons/<id>/' for a lesson, 'glossary/' for the glossary. */
export const pagePath = route => route.kind === 'lesson' ? `lessons/${route.id}/` : route.kind === 'glossary' ? 'glossary/' : '';

/** Plain text of lesson markup: no tags, glossary links reduced to their visible words. */
export const plain = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').replace(/\s+/g, ' ').trim();

/** The <head> tags that search engines and link previews read: title, description, canonical address, Open Graph, structured data. */
export function seoHead({ route, title, description }) {
  const url = SITE_URL + pagePath(route);
  const home = route.kind === 'home';
  const ld = home ? `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Course', name: BOOK, description, url, inLanguage: 'en', isAccessibleForFree: true, educationalLevel: 'Beginner', teaches: '3D rendering, ray tracing, physically based path tracing' })}</script>` : '';
  return `<title>${esc(title)}</title>
${ANALYTICS}
<meta name="google-site-verification" content="D7VQWYTaBgmdngYfN_KKd0q25vsst70jBnUuf95q4PQ">
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${home ? 'website' : 'article'}">
<meta property="og:site_name" content="${BOOK}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}assets/og.png">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICON}">${ld}`;
}
