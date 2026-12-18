import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { seoHead, HOME_TITLE, HOME_DESCRIPTION } from './meta.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(root, '..');
const read = p => readFileSync(join(root, p), 'utf8');
const js = s => s.replace(/<\/script/gi, '<\\/script');
const lessonFiles = readdirSync(join(root, 'lessons')).filter(f => f.endsWith('.js')).sort();

const scripts = [read('src/runtime.js'), read('src/core.js'), ...lessonFiles.map(f => `/* ${f} */\n${read('lessons/' + f)}`)];
const style = read('src/style.css');
const snapFile = join(site, 'assets', 'home.html');
const snapshot = existsSync(snapFile) ? readFileSync(snapFile, 'utf8') : '<noscript>This course needs JavaScript.</noscript>';

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${seoHead({ route: { kind: 'home' }, title: HOME_TITLE, description: HOME_DESCRIPTION })}
<style>
${style}
</style>
</head>
<body>
${snapshot}
${scripts.map(s => `<script>\n${js(s)}\n</script>`).join('\n')}
<script>Course.boot();</script>
</body>
</html>
`;
const out = join(site, 'index.html');
writeFileSync(out, html);
mkdirSync(join(site, 'assets'), { recursive: true });
writeFileSync(join(site, 'assets', 'book.js'), scripts.join('\n;\n'));
writeFileSync(join(site, 'assets', 'book.css'), style);
console.log(`Built ${out} with ${lessonFiles.length} lesson files, ${(html.length / 1024).toFixed(0)} KB`);
