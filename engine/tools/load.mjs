import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

/** The engine's own folder (the book's `engine/` submodule). */
export const engineDir = join(dirname(fileURLToPath(import.meta.url)), '..');
/** The book's folder: $BOOK_ROOT, else the folder that holds the engine. */
export const root = resolve(process.env.BOOK_ROOT || join(engineDir, '..'));
export const read = p => readFileSync(join(root, p), 'utf8');
export const readEngine = p => readFileSync(join(engineDir, p), 'utf8');

const DEFAULTS = {
  name: 'book', port: 8770, plugins: [], scripts: [], styles: [], watch: ['src', 'lessons', 'img'],
  runtime: {}, site: {}, verify: {},
};
/** The book's settings from book.config.mjs, merged over the defaults. */
export const config = await (async () => {
  const file = join(root, 'book.config.mjs');
  if (!existsSync(file)) throw new Error(`no book.config.mjs in ${root}`);
  const c = (await import(pathToFileURL(file).href)).default;
  const out = Object.assign({}, DEFAULTS, c);
  out.runtime = Object.assign({ langs: ['en', 'ru'] }, c.runtime || {});
  out.site = Object.assign({ dir: 'build/site' }, c.site || {});
  out.verify = Object.assign({ browser: true }, c.verify || {});
  return out;
})();
export const langs = config.runtime.langs;
/** Picks the value for `lang` from a { en, ru } object (or returns a plain value). */
export const Ls = (x, lang) => (x && typeof x === 'object' && !Array.isArray(x) ? (x[lang] !== undefined ? x[lang] : x.en) : x);
/** A book UI string (runtime.ui) for a language, with the English fallback. */
export const ui = (key, lang) => { const u = config.runtime.ui || {}; return (u[lang] && u[lang][key]) ?? (u.en && u.en[key]); };
export const siteDir = resolve(root, config.site.dir);

export const lessonFiles = () => readdirSync(join(root, 'lessons')).filter(f => f.endsWith('.js')).sort();
export const imageFiles = () => existsSync(join(root, 'img')) ? readdirSync(join(root, 'img')).filter(f => /\.(png|jpe?g|svg|webp)$/i.test(f)).sort() : [];

/** Runs every lesson file in a sandbox with a stub Course and returns what they registered. */
export function loadLessons() {
  const out = { lessons: [], glossary: {}, autoterms: [], hero: null, files: {} };
  const Course = {
    kit: {},
    lesson(l) { out.lessons.push(l); },
    glossary(o) { Object.assign(out.glossary, Object.fromEntries(Object.entries(o).map(([k, v]) => [k.toLowerCase(), v]))); },
    autoterm(list) { out.autoterms.push(...list); },
  };
  const ctx = vm.createContext({ Course, Math, console });
  for (const f of lessonFiles()) {
    const before = out.lessons.length;
    vm.runInContext(read('lessons/' + f), ctx, { filename: f });
    out.lessons.slice(before).forEach(l => { out.files[l.id] = f; });
  }
  out.hero = Course.hero || null;
  out.lessons.sort((a, b) => a.num - b.num);
  return out;
}

/** Every block of a lesson, including the blocks nested in `details`, with a path like "4" or "4.2". */
export function allBlocks(blocks, prefix = '') {
  return blocks.flatMap((b, i) => {
    const path = prefix + i;
    return [{ b, path }, ...(b.type === 'details' && Array.isArray(b.blocks) ? allBlocks(b.blocks, path + '.') : [])];
  });
}

/** The build-time side of every plug-in the book turns on: { name, dir, preScripts, preStyles, data, verify, strip, plain, types }. */
export async function loadPlugins() {
  const out = [];
  for (const name of config.plugins) {
    const dir = join(engineDir, 'plugins', name);
    if (!existsSync(dir)) throw new Error(`unknown plug-in “${name}” (no ${dir})`);
    const tools = existsSync(join(dir, 'tools.mjs')) ? (await import(pathToFileURL(join(dir, 'tools.mjs')).href)).default({ root, config, engineDir }) : {};
    out.push(Object.assign({ name, dir, types: [] }, tools));
  }
  return out;
}

/** A package file resolved from the book's node_modules, else the engine's. */
export function modulePath(...parts) {
  for (const base of [root, engineDir]) { const p = join(base, 'node_modules', ...parts); if (existsSync(p)) return p; }
  throw new Error(`cannot find node_modules/${parts.join('/')}: run bun install`);
}
