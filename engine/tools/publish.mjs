import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
import { root, config, siteDir } from './load.mjs';

const dry = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');
const branch = config.site.branch || 'gh-pages';
const remote = config.site.remote || 'origin';
const git = (args, input) => execFileSync('git', args, { cwd: root, encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] }).trim();

if (siteDir === root) { console.error('site.dir is the book folder itself: the site is committed with the book, so publish by pushing the branch GitHub Pages serves'); process.exit(1); }
if (!existsSync(join(siteDir, 'sitemap.xml'))) { console.error(`no site in ${relative(root, siteDir)}: run make site first`); process.exit(1); }
if (!dry && !force && git(['status', '--porcelain', '--', '.'])) { console.error('the book has uncommitted changes: commit them first (or --force)'); process.exit(1); }

let files = 0;
/** Writes `dir` into git as a tree object (blobs with `git hash-object`) and returns its hash; with --dry-run nothing is written. */
function tree(dir) {
  const lines = readdirSync(dir).sort().map(name => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return `040000 tree ${tree(p)}\t${name}`;
    files++;
    return `100644 blob ${git(['hash-object', ...(dry ? [] : ['-w']), p])}\t${name}`;
  });
  return git(['mktree', ...(dry ? ['--missing'] : [])], lines.join('\n') + '\n');
}
const t = tree(siteDir);
if (dry) { console.log(`Dry run: ${files} files from ${relative(root, siteDir)} make tree ${t}; nothing written or pushed.`); process.exit(0); }

try { git(['fetch', '-q', remote, branch]); } catch (e) {}
let parent = '';
try { parent = git(['rev-parse', '-q', '--verify', `${remote}/${branch}`]); } catch (e) {}
if (parent && git(['rev-parse', `${parent}^{tree}`]) === t) { console.log(`${branch} is up to date`); process.exit(0); }
const head = git(['rev-parse', '--short', 'HEAD']);
const commit = git(['commit-tree', t, ...(parent ? ['-p', parent] : []), '-m', `Book from ${head}`]);
git(['push', '-q', remote, `${commit}:refs/heads/${branch}`]);
console.log(`Published ${files} files from ${head} to ${remote}/${branch}`);
