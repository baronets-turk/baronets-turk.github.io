import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { allBlocks } from '../../tools/load.mjs';

const LANGS = ['rust', 'asm', 'ld', 'dts', 'toml', 'c', 'sh', 'console', 'txt'];

/** The build-time side of the code plug-in: source files quoted from git tags (`from: 'tag:path'`) and code block checks. */
export default ({ root, config }) => {
  const repo = resolve(root, (config.code && config.code.repo) || '.');
  const cache = new Map();
  /** The text of `path` at `tag` in the book's git repository (`git show tag:path`), or null. */
  const gitShow = key => {
    if (cache.has(key)) return cache.get(key);
    let text = null;
    try { text = execFileSync('git', ['show', key], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 << 20 }); } catch (e) { text = null; }
    cache.set(key, text);
    return text;
  };
  const keysOf = lessons => [...new Set(lessons.flatMap(l => allBlocks(l.blocks).filter(({ b }) => b.type === 'code' && b.from).map(({ b }) => b.from)))].sort();
  return {
    types: ['code'],
    gitShow,
    strip: s => String(s).replace(/<code>[\s\S]*?<\/code>/g, ''),
    data(lessons) {
      return keysOf(lessons).map(key => {
        const text = gitShow(key);
        if (text === null) { console.error(`warning: git show ${key} failed; the code block will show an error`); return ''; }
        return `Course.source(${JSON.stringify(key)},${JSON.stringify(text)});`;
      }).join('\n');
    },
    verify({ err, allBlocks: all, selected, files }) {
      for (const l of selected) for (const { b, path } of all(l.blocks)) {
        if (b.type !== 'code') continue;
        const bw = `${files[l.id]} (${l.id}) block ${path} (code)`;
        if (!b.from && b.code === undefined) { err(bw, 'needs from: "tag:path" or code'); continue; }
        let text = b.code !== undefined ? (typeof b.code === 'string' ? b.code : b.code.en) : null;
        if (b.from) {
          if (!/^[^:\s]+:\S/.test(b.from)) err(bw, `from “${b.from}” must look like tag:path/to/file`);
          text = gitShow(b.from);
          if (text === null) { err(bw, `git show ${b.from} failed: no such tag or file`); continue; }
        }
        const total = text.replace(/\n$/, '').split('\n').length;
        const list = !b.lines ? [[1, total]] : Array.isArray(b.lines) ? b.lines : String(b.lines).split(',').map(x => x.trim().split('-').map(Number));
        const shown = new Set();
        let prev = 0;
        for (const r of list) {
          const [a, z = a] = r;
          if (!(a >= 1 && z <= total && a <= z)) err(bw, `lines ${a}-${z} outside 1-${total}`);
          if (a <= prev) err(bw, 'line ranges must go forward');
          prev = z;
          for (let n = a; n <= z; n++) shown.add(n);
        }
        for (const k of Object.keys(b.notes || {})) {
          const [a, z = a] = k.split('-').map(Number);
          for (let n = a; n <= z; n++) if (!shown.has(n)) { err(bw, `note ${k} covers line ${n}, which the block does not show`); break; }
        }
        if (b.lang && !LANGS.includes(b.lang)) err(bw, `unknown lang ${b.lang}`);
      }
    },
  };
};
