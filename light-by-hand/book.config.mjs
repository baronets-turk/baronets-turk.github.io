import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import verifyExercises from './tools/verify-exercises.mjs';

const URL = 'https://baronets-turk.github.io/light-by-hand/';
const ICON = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cdefs%3E%3CradialGradient id='g' cx='.38' cy='.35' r='.7'%3E%3Cstop offset='0' stop-color='%23ffd2a8'/%3E%3Cstop offset='.45' stop-color='%23f26b21'/%3E%3Cstop offset='1' stop-color='%23a33a08'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='16' cy='16' r='13' fill='url(%23g)'/%3E%3C/svg%3E`;
const SUB = 'Learn 3D rendering from zero by writing a physically based path tracer yourself, right here in the page. Math, physics and code, one small step at a time.';

/** Pages at the addresses of the old site (lessons/<id>/, glossary/) that send the reader to the same page under en/. */
function redirects(root, lessons) {
  const site = join(root, 'build', 'site');
  const page = (to, rel) => `<!doctype html>
<html><head><meta charset="utf-8"><title>Redirect</title>
<link rel="canonical" href="${URL}${to}">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${rel}">
<script>location.replace('${rel}' + location.hash);</script>
</head><body><a href="${rel}">${URL}${to}</a></body></html>
`;
  for (const l of lessons) {
    mkdirSync(join(site, 'lessons', l.id), { recursive: true });
    writeFileSync(join(site, 'lessons', l.id, 'index.html'), page(`en/${l.id}/`, `../../en/${l.id}/`));
  }
  mkdirSync(join(site, 'glossary'), { recursive: true });
  writeFileSync(join(site, 'glossary', 'index.html'), page('en/glossary/', '../en/glossary/'));
}

export default {
  name: 'light-by-hand',
  port: 8772,
  plugins: [],
  scripts: ['src/runtime.js', 'src/lbh.js'],
  styles: ['src/book.css'],
  watch: ['src', 'lessons'],
  runtime: {
    storageKey: 'lightbyhand.v1',
    langs: ['en'],
    mark: '',
    paths: true,
    sidebarToc: true,
    ui: {
      en: {
        book: 'Light by Hand',
        homeTitle: 'Light by Hand: learn 3D rendering by writing a path tracer',
        fullTitle: SUB,
        chapter: 'Lesson', chapters: 'Lessons', contents: 'The map', reference: 'Extras',
        start: 'Start lesson 0', solvedCount: 'exercises and quizzes', saved: 'Progress saved in this browser',
        chComplete: 'Lesson complete.', bookComplete: 'You finished the course!',
        failed: 'This experiment failed to start: ',
      },
    },
  },
  site: {
    url: URL,
    dir: 'build/site',
    icon: ICON,
    analytics: 'GTM-M6NPD649',
    verification: 'D7VQWYTaBgmdngYfN_KKd0q25vsst70jBnUuf95q4PQ',
    description: { en: 'A free interactive course: learn 3D rendering from zero by writing a physically based path tracer yourself, right in the browser. Math, physics and code, one small step at a time.' },
    glossaryDescription: { en: 'Every term of the Light by Hand rendering course explained in plain words: rays, radiance, BRDF, importance sampling, path tracing and more.' },
    structured: { '@type': 'Course', isAccessibleForFree: true, educationalLevel: 'Beginner', teaches: '3D rendering, ray tracing, physically based path tracing' },
  },
  verify: { types: ['math', 'code'], raw: ['starter', 'solution', 'prelude', 'glslPrelude', 'check', 'slots'] },
  build({ lessons, root }) {
    redirects(root, lessons);
    return '';
  },
  check: verifyExercises,
};
