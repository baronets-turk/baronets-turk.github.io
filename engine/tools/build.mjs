import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { root, read, readEngine, config, langs, siteDir, imageFiles, lessonFiles, loadLessons, loadPlugins } from './load.mjs';
import { seoHead, homeTitle, homeDescription } from './seo.mjs';

const js = s => s.replace(/<\/script/gi, '<\\/script');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };

/** Builds the book into `dir`: one offline index.html; in the site folder also assets/book.js and assets/book.css (used by the prerendered pages) and the home snapshot for crawlers. Returns the scripts and styles. */
export async function build(dir = root) {
  dir = resolve(dir);
  const isSite = dir === siteDir;
  const { lessons } = loadLessons();
  const plugins = await loadPlugins();
  const runtime = Object.assign({}, config.runtime);
  const imgCalls = imageFiles().map(name => `Course.image(${JSON.stringify(name)},"data:${MIME[extname(name).toLowerCase()]};base64,${readFileSync(join(root, 'img', name)).toString('base64')}");`);
  const data = [...plugins.map(p => p.data ? p.data(lessons) : ''), config.build ? await config.build({ lessons, root, langs }) : '', imgCalls.join('\n')].filter(Boolean).join('\n');
  const scripts = [
    ...plugins.flatMap(p => p.preScripts ? p.preScripts() : []),
    readEngine('core/core.js'),
    `Course.config(${JSON.stringify(runtime)});`,
    readEngine('core/kit.js'),
    ...plugins.map(p => readEngine(`plugins/${p.name}/${p.name}.js`)),
    ...config.scripts.map(read),
    data,
    ...lessonFiles().map(f => `/* ${f} */\n${read('lessons/' + f)}`),
  ];
  const styles = [
    ...plugins.flatMap(p => p.preStyles ? p.preStyles() : []),
    readEngine('core/core.css'),
    ...plugins.filter(p => existsSync(join(p.dir, p.name + '.css'))).map(p => readEngine(`plugins/${p.name}/${p.name}.css`)),
    ...config.styles.map(read),
  ];
  const snapFile = join(siteDir, 'assets', `home-${langs[0]}.html`);
  const snapshot = isSite && existsSync(snapFile) ? readFileSync(snapFile, 'utf8') : '';
  const lang = langs[0];
  const html = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${seoHead({ lang, title: homeTitle(lang), description: homeDescription(lang), home: true })}
${styles.map(s => `<style>\n${s}\n</style>`).join('\n')}
</head>
<body>
${snapshot}
${scripts.map(s => `<script>\n${js(s)}\n</script>`).join('\n')}
<script>Course.boot();</script>
</body>
</html>
`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), html);
  if (isSite) {
    mkdirSync(join(dir, 'assets'), { recursive: true });
    writeFileSync(join(dir, 'assets', 'book.js'), scripts.join('\n;\n'));
    writeFileSync(join(dir, 'assets', 'book.css'), styles.join('\n'));
  }
  console.log(`Built ${join(dir, 'index.html').replace(root + '/', '')}: ${lessons.length} chapters, ${imgCalls.length} images, plug-ins: ${plugins.map(p => p.name).join(', ') || 'none'}, ${(html.length / 1024).toFixed(0)} KB`);
  return { scripts, styles };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await build(process.argv[2] ? resolve(process.argv[2]) : root);
